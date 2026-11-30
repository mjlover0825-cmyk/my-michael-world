
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const fs = require('fs');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' }, maxHttpBufferSize: 1e5 });
const PORT = process.env.PORT || 3000;
const DB = path.join(__dirname, 'data.json');
let db = { friends: {}, users: {}, weekly: {} };
try { if (fs.existsSync(DB)) db = { ...db, ...JSON.parse(fs.readFileSync(DB, 'utf8')) }; } catch {}
if(!db.users)db.users={}; if(!db.weekly)db.weekly={};
function save(){ fs.writeFileSync(DB, JSON.stringify(db, null, 2)); }
const rooms = new Map(), profiles = new Map(), socketRoom = new Map();
const clean = v => String(v || '').trim().slice(0, 10);
function roomList(){ return [...rooms.values()].filter(r=>r.visibility==='public').map(r=>({id:r.id,name:r.name,count:r.members.size,max:r.maxPlayers||50,kind:r.kind||'world',gameMode:r.gameMode||null})); }
function emitRooms(){ io.emit('room:list', roomList()); }
function friendsFor(nick){
  const list = db.friends[nick] || [];
  return list.map(n=>({nick:n,online:[...profiles.values()].some(p=>p.nick===n)}));
}
function sendFriendList(nick){ const s=[...profiles.entries()].find(([,p])=>p.nick===nick); if(s)io.to(s[0]).emit('friends:list',friendsFor(nick)); }
function leave(socket){
  const id=socketRoom.get(socket.id); if(!id)return;
  const r=rooms.get(id); if(r){r.members.delete(socket.id);socket.leave(id);if(!r.members.size)rooms.delete(id);else broadcastPlayers(r);}
  socketRoom.delete(socket.id);emitRooms();
}
function broadcastPlayers(r){
  const players={};for(const sid of r.members){const p=profiles.get(sid);if(p)players[sid]={...p};}
  io.to(r.id).emit('players:update',players);
}
function enter(socket,r){
  const nick=profiles.get(socket.id)?.nick;
  // 동일 닉네임의 중복 접속 캐릭터는 한 방에 한 개만 표시
  for(const sid of [...r.members]){if(sid!==socket.id&&profiles.get(sid)?.nick===nick){r.members.delete(sid);const oldSocket=io.sockets.sockets.get(sid);if(oldSocket)oldSocket.leave(r.id);socket.to(r.id).emit('player:removed',{id:sid});socketRoom.delete(sid);}}
  if(r.members.size>=(r.maxPlayers||50))return socket.emit('room:error',{message:'이 방은 가득 찼어요 (최대 '+(r.maxPlayers||50)+'명)'});
  leave(socket);r.members.add(socket.id);socket.join(r.id);socketRoom.set(socket.id,r.id);
  const players={};for(const sid of r.members){const p=profiles.get(sid);if(p)players[sid]={...p};}
  socket.emit('room:state',{room:{id:r.id,name:r.name,visibility:r.visibility,kind:r.kind||'world',gameMode:r.gameMode||null},players});
  broadcastPlayers(r);emitRooms();
}
const patchNeverland = require('./neverland-patch');
const enhanceClient = require('./client-enhancements');
app.get('/', (req, res) => {
  try {
    const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
    res.type('html').send(enhanceClient(patchNeverland(html)));
  } catch (err) {
    console.error('Neverland Ranch patch failed:', err);
    res.sendFile(path.join(__dirname, 'index.html'));
  }
});
app.use(express.static(__dirname));
app.get('/health',(_,res)=>res.json({ok:true,service:'My Michael World online'}));
io.on('connection',socket=>{
  socket.on('profile:set',d=>{const nick=clean(d&&d.nick)||'손님';const avatarIndex=Number(d&&d.avatarIndex);
    profiles.set(socket.id,{nick,x:innerWidthSafe(),y:400,moving:false,facing:1,avatarIndex:Number.isInteger(avatarIndex)&&avatarIndex>=0&&avatarIndex<=2?avatarIndex:0});socket.data.nick=nick;sendFriendList(nick)});
  socket.on('rooms:list',()=>socket.emit('room:list',roomList()));
  socket.on('data:load',()=>{const n=socket.data.nick||'손님';socket.emit('data:loaded',db.users[n]||{coins:100,skins:[0],ownedFurniture:[],furniture:[],wins:0,plays:0,achievements:[],weeklyPoints:0})});
  socket.on('data:save',d=>{const n=socket.data.nick||'손님';if(!d||typeof d!=='object')return;const old=db.users[n]||{};db.users[n]={...old,coins:Math.max(0,Math.min(1e9,Number(d.coins)||0)),skins:Array.isArray(d.skins)?d.skins.slice(0,100):[0],ownedFurniture:Array.isArray(d.ownedFurniture)?d.ownedFurniture.slice(0,100):[],furniture:Array.isArray(d.furniture)?d.furniture.slice(0,100):[],wins:Math.max(0,Number(d.wins)||0),plays:Math.max(0,Number(d.plays)||0),achievements:Array.isArray(d.achievements)?d.achievements.slice(0,100):[],weeklyPoints:Math.max(0,Number(d.weeklyPoints)||0),updatedAt:Date.now()};save();socket.emit('data:saved',{ok:true})});
  socket.on('leaderboard:get',()=>{const rows=Object.entries(db.users).map(([nick,u])=>({nick,coins:u.coins||0,wins:u.wins||0,weeklyPoints:u.weeklyPoints||0}));const all=[...rows].sort((a,b)=>b.wins-a.wins).slice(0,50);const weekly=[...rows].sort((a,b)=>b.weeklyPoints-a.weeklyPoints).slice(0,50);socket.emit('leaderboard:data',{all,weekly})});
  socket.on('room:create',d=>{
    const visibility=d&&d.visibility==='private'?'private':'public',pin=String(d&&d.pin||'');
    if(visibility==='private'&&!/^\d{4,6}$/.test(pin))return socket.emit('room:error',{message:'PIN 형식이 올바르지 않아요'});
    const id='r_'+Math.random().toString(36).slice(2,10);
    const kind=d&&d.kind==='minigame'?'minigame':'world';
    const gameMode=['race','hide','tag'].includes(d&&d.gameMode)?d.gameMode:null;
    const maxPlayers=kind==='minigame'?Math.max(2,Math.min(50,Number(d&&d.maxPlayers)||4)):50;
    const name=kind==='minigame'?String(d&&d.name||'미니게임 방').trim().slice(0,24)||'미니게임 방':(visibility==='public'?'공개 서버 '+id.slice(-4):'PIN 서버');
    if(kind==='minigame'&&!gameMode)return socket.emit('room:error',{message:'미니게임 종류를 선택해 주세요'});
    const r={id,name,visibility,pin:visibility==='private'?pin:null,kind,gameMode,maxPlayers,members:new Set()};
    rooms.set(id,r);enter(socket,r);
  });
  socket.on('room:join',d=>{const r=rooms.get(String(d&&d.roomId));if(!r||r.visibility!=='public')return socket.emit('room:error',{message:'서버를 찾을 수 없어요'});enter(socket,r)});
  socket.on('room:join-pin',d=>{const pin=String(d&&d.pin||'');const r=[...rooms.values()].find(x=>x.visibility==='private'&&x.pin===pin);if(!r)return socket.emit('room:error',{message:'해당 PIN의 방이 없어요'});enter(socket,r)});
  socket.on('race:score',d=>{
    const rid=socketRoom.get(socket.id),r=rid&&rooms.get(rid),p=profiles.get(socket.id);
    const score=Math.max(0,Math.min(10000,Math.floor(Number(d&&d.score)||0)));
    if(!r||!p||r.kind!=='minigame'||r.gameMode!=='race')return;
    io.to(r.id).emit('race:score',{nick:p.nick,score});
  });
  socket.on('player:skin',d=>{
    const p=profiles.get(socket.id);if(!p)return;
    const index=Number(d&&d.avatarIndex);
    if(!Number.isInteger(index)||index<0||index>2)return;
    p.avatarIndex=index;
    const rid=socketRoom.get(socket.id),r=rid&&rooms.get(rid);
    if(r)broadcastPlayers(r);
  });
  socket.on('player:move',d=>{const p=profiles.get(socket.id);if(!p||!socketRoom.has(socket.id))return;if(p.emotingUntil&&p.emotingUntil>Date.now()){p.moving=false;return;}p.emotingUntil=0;const x=Number(d.x),y=Number(d.y);if(!Number.isFinite(x)||!Number.isFinite(y))return;p.x=Math.max(0,Math.min(10000,x));p.y=Math.max(0,Math.min(10000,y));p.moving=!!d.moving;p.facing=d.facing===-1?-1:1;p.ph=Number(d.ph)||0;p.animTime=Number(d.animTime)||0;const r=rooms.get(socketRoom.get(socket.id));if(r)broadcastPlayers(r)});
  socket.on('friend:add',d=>{const nick=clean(d&&d.nick),me=socket.data.nick;if(!nick||nick===me)return socket.emit('friend:result',{ok:false,error:'다른 닉네임을 입력해 주세요'});if(!db.friends[me])db.friends[me]=[];if(!db.friends[me].includes(nick))db.friends[me].push(nick);if(!db.friends[nick])db.friends[nick]=[];if(!db.friends[nick].includes(me))db.friends[nick].push(me);save();socket.emit('friend:result',{ok:true});sendFriendList(me);sendFriendList(nick)});
  socket.on('friends:get',()=>socket.emit('friends:list',friendsFor(socket.data.nick)));
  socket.on('friend:invite',d=>{const target=clean(d&&d.nick),rid=socketRoom.get(socket.id);if(!rid)return;const targetEntry=[...profiles.entries()].find(([,p])=>p.nick===target);if(!targetEntry)return socket.emit('invite:sent',{ok:false,error:'친구가 온라인이 아니에요'});io.to(targetEntry[0]).emit('invite:received',{from:socket.data.nick,roomId:rid});socket.emit('invite:sent',{ok:true})});
  socket.on('friends:invite-room',()=>{const rid=socketRoom.get(socket.id);if(!rid)return;let count=0;for(const n of (db.friends[socket.data.nick]||[])){const entry=[...profiles.entries()].find(([,p])=>p.nick===n);if(entry){io.to(entry[0]).emit('invite:received',{from:socket.data.nick,roomId:rid});count++}}socket.emit('invite:sent',{ok:count>0,error:'온라인 친구가 없어요'})});
  socket.on('invite:accept',d=>{const r=rooms.get(String(d&&d.roomId));if(r)enter(socket,r);else socket.emit('room:error',{message:'초대된 방이 이미 닫혔어요'})});
  // Room chat: validate and relay messages only to players in the sender's room.
  socket.on('chat:send',d=>{
    const rid=socketRoom.get(socket.id),p=profiles.get(socket.id);
    if(!rid||!p||!d||typeof d.text!=='string')return;
    const message=d.text.replace(/[\\u0000-\\u001f\\u007f]/g,' ').trim().slice(0,180);
    if(!message)return;
    io.to(rid).emit('chat:message',{nick:p.nick,text:message,at:Date.now()});
  });
  // Emotes temporarily lock only the sender's movement; other players remain unaffected.
  socket.on('player:emote',d=>{
    const p=profiles.get(socket.id);if(!p)return;
    const duration=Math.max(500,Math.min(5000,Number(d&&d.duration)||1800));
    p.emotingUntil=Date.now()+duration;p.moving=false;
    const rid=socketRoom.get(socket.id),r=rid&&rooms.get(rid);
    if(r)broadcastPlayers(r);
    setTimeout(()=>{
      const current=profiles.get(socket.id);
      if(!current||current!==p||current.emotingUntil>Date.now())return;
      current.emotingUntil=0;
      const roomId=socketRoom.get(socket.id),room=roomId&&rooms.get(roomId);
      if(room)broadcastPlayers(room);
    },duration+20);
  });
  socket.on('disconnect',()=>{leave(socket);const p=profiles.get(socket.id);profiles.delete(socket.id);if(p)sendFriendList(p.nick)});
});
function innerWidthSafe(){return 360}
server.listen(PORT,()=>console.log('My Michael World server listening on '+PORT));
