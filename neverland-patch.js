module.exports = function patchNeverland(html) {
  const once = (source, before, after, label) => { const at=source.indexOf(before); if(at<0) throw new Error('Neverland patch anchor missing: '+label); return source.slice(0,at)+after+source.slice(at+before.length); };
  const scene = "// ---------- NEVERLAND RANCH ----------\nconst RANCH={active:false,w:6000,h:4500,camX:3000,camY:2400};\nconst RANCH_PORTALS=[\n {id:'race',name:'달리기',x:3000,y:2050,color:'#ff9b43',icon:'🏃'},\n {id:'hide',name:'숨바꼭질',x:3190,y:2050,color:'#64c9ff',icon:'🙈'},\n {id:'tag',name:'술래잡기',x:3380,y:2050,color:'#c18aff',icon:'🏷️'}\n];\nlet miniScene='';\nfunction drawMiniScene(){\n const g=ctx.createLinearGradient(0,0,0,H);\n if(miniScene==='race'){g.addColorStop(0,'#8fd5ef');g.addColorStop(1,'#d9e7a0')}\n else if(miniScene==='hide'){g.addColorStop(0,'#142d3b');g.addColorStop(1,'#315a48')}\n else {g.addColorStop(0,'#8d9bd0');g.addColorStop(1,'#6c9b7c')}\n ctx.fillStyle=g;ctx.fillRect(0,0,W,H);\n if(miniScene==='race'){\n  ctx.fillStyle='#4b9b58';ctx.fillRect(0,H*.58,W,H*.42);ctx.fillStyle='#c8b28b';ctx.fillRect(0,H*.68,W,H*.18);\n  for(let i=0;i<8;i++){const x=((i*190-T*180)%(W+220)+W+220)%(W+220)-100;ctx.fillStyle=i%2?'#e6a34b':'#fff0c5';ctx.fillRect(x,H*.63,34,70);ctx.fillStyle='#6d4d32';ctx.fillRect(x+8,H*.59,18,16)}\n  ctx.fillStyle='#fff';ctx.font='bold 30px system-ui';ctx.textAlign='center';ctx.fillText('NEVERLAND RACE COURSE',W/2,H*.2);\n }else if(miniScene==='hide'){\n  ctx.fillStyle='#183e35';ctx.fillRect(0,H*.48,W,H*.52);\n  for(let i=0;i<16;i++){const x=(i*137)%W,y=H*.56+(i*79)%(H*.38);ranchTree(x,y,.6+(i%3)*.15)}\n  ctx.fillStyle='rgba(20,25,35,.75)';ctx.fillRect(W*.1,H*.1,W*.8,H*.14);ctx.fillStyle='#e9f4df';ctx.font='bold 28px system-ui';ctx.textAlign='center';ctx.fillText('WHISPERING FOREST',W/2,H*.2);\n }else{\n  ctx.fillStyle='#477d5d';ctx.fillRect(0,H*.55,W,H*.45);\n  for(let i=0;i<7;i++){const x=60+i*W/7;ctx.fillStyle='#8d7354';ctx.fillRect(x,H*.5,55,H*.25);ctx.fillStyle='#b4a080';ctx.fillRect(x-12,H*.48,80,18)}\n  ctx.fillStyle='#fff';ctx.font='bold 30px system-ui';ctx.textAlign='center';ctx.fillText('TAG ARENA',W/2,H*.2);\n }\n FD=1;drawAvatar({x:W/2,y:H*.82,moving:me.moving,ph:me.ph,animTime:me.animTime,facing:me.facing,avatarIndex},G.nick||'');FD=0;\n ctx.fillStyle='rgba(15,20,30,.62)';ctx.fillRect(12,12,210,38);ctx.fillStyle='#fff';ctx.font='15px system-ui';ctx.textAlign='left';ctx.fillText('미니게임 구역 · 종료 후 랜치 복귀',22,37);\n}\nfunction ranchPath(points,width=90){\n ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);\n ctx.strokeStyle='#c7ad7b';ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();ctx.strokeStyle='rgba(255,239,190,.28)';ctx.lineWidth=width*.72;ctx.stroke();\n}\nfunction ranchTree(x,y,s=1){\n ctx.fillStyle='rgba(12,45,36,.28)';ctx.beginPath();ctx.ellipse(x+12*s,y+22*s,34*s,17*s,0,0,7);ctx.fill();ctx.fillStyle='#69452f';ctx.fillRect(x-7*s,y-5*s,14*s,42*s);\n for(const [dx,dy,r,c] of [[0,-22,34,'#245c43'],[-22,-4,25,'#2f7650'],[20,-2,27,'#347e53'],[2,-44,22,'#438b5d']]){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x+dx*s,y+dy*s,r*s,0,7);ctx.fill()}\n}\nfunction ranchBuilding(x,y,w,h,label,roof='#743d57'){\n ctx.fillStyle='rgba(0,0,0,.22)';ctx.fillRect(x+18,y+18,w,h);ctx.fillStyle='#e7d7b8';ctx.fillRect(x,y,w,h);\n ctx.fillStyle=roof;ctx.beginPath();ctx.moveTo(x-18,y+8);ctx.lineTo(x+w/2,y-h*.38);ctx.lineTo(x+w+18,y+8);ctx.closePath();ctx.fill();\n ctx.fillStyle='#594331';ctx.fillRect(x+w*.43,y+h*.48,w*.14,h*.52);ctx.fillStyle='#a8d9e9';for(let i=0;i<3;i++)ctx.fillRect(x+24+i*(w-60)/3,y+28,28,32);\n ctx.fillStyle='#fff1d4';ctx.font='bold 25px system-ui';ctx.textAlign='center';ctx.fillText(label,x+w/2,y+h+34);\n}\nfunction drawRanch(){\n const camX=Math.max(W/2,Math.min(RANCH.w-W/2,me.x)),camY=Math.max(H/2,Math.min(RANCH.h-H/2,me.y));RANCH.camX=camX;RANCH.camY=camY;\n ctx.save();ctx.translate(W/2-camX,H/2-camY);ctx.fillStyle='#397c52';ctx.fillRect(0,0,RANCH.w,RANCH.h);\n for(let y=0;y<RANCH.h;y+=260)for(let x=0;x<RANCH.w;x+=260){ctx.fillStyle=((x/260+y/260)%2===0)?'rgba(165,210,125,.055)':'rgba(10,60,42,.045)';ctx.fillRect(x,y,260,260)}\n ctx.fillStyle='#2e6948';for(const [x,y,rx,ry] of [[500,500,430,300],[5200,600,520,360],[700,3700,500,390],[5200,3700,520,420],[3000,4200,700,240]]){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,7);ctx.fill()}\n ctx.fillStyle='#4ca2b0';ctx.beginPath();ctx.ellipse(4850,1250,520,360,-.25,0,7);ctx.fill();ctx.strokeStyle='rgba(210,245,240,.45)';ctx.lineWidth=16;ctx.stroke();\n ctx.fillStyle='#4b9bba';ctx.beginPath();ctx.ellipse(1150,3200,390,250,.4,0,7);ctx.fill();\n ranchPath([[3000,2500],[3000,2200],[3000,1850],[2600,1500],[1800,1200],[900,900]],105);ranchPath([[3000,2500],[3500,2800],[4200,3100],[5000,3300]],105);ranchPath([[3000,2500],[2400,3000],[1800,3400],[1100,3800]],105);ranchPath([[3000,2500],[3700,1800],[4300,1200],[5100,850]],105);\n for(let i=0;i<110;i++){const a=i*2.399,rad=800+(i%11)*210,x=3000+Math.cos(a)*rad,y=2300+Math.sin(a)*rad*.78;if(Math.hypot(x-3000,y-2500)>900)ranchTree(x,y,.65+(i%4)*.16)}\n ranchBuilding(2700,2450,600,300,'네버랜드 저택','#76435e');ranchBuilding(600,760,300,190,'숲속 오두막','#4e6846');ranchBuilding(4850,740,330,210,'별빛 전망대','#526a91');ranchBuilding(4700,3200,370,230,'호숫가 카페','#8b6243');\n ctx.fillStyle='#6d8c79';ctx.fillRect(900,2650,480,120);ctx.fillStyle='#65c4d5';ctx.fillRect(1080,2770,90,400);ctx.fillStyle='rgba(220,250,255,.45)';for(let i=0;i<5;i++)ctx.fillRect(1090+i*16,2780,5,370);\n for(let i=0;i<180;i++){const x=1600+(i*73)%1000,y=3500+(i*47)%650;ctx.fillStyle=['#f5d98c','#e9a9c5','#d8d8ff'][i%3];ctx.beginPath();ctx.arc(x,y,4+(i%3),0,7);ctx.fill()}\n ctx.fillStyle='#b99a70';ctx.beginPath();ctx.ellipse(3190,2050,430,300,0,0,7);ctx.fill();ctx.fillStyle='#d8c29a';ctx.beginPath();ctx.ellipse(3190,2050,370,245,0,0,7);ctx.fill();\n for(const p of RANCH_PORTALS){ctx.save();ctx.shadowColor=p.color;ctx.shadowBlur=34;ctx.fillStyle=p.color;ctx.beginPath();ctx.ellipse(p.x,p.y,48,72,0,0,7);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#211a3d';ctx.beginPath();ctx.ellipse(p.x,p.y,32,57,0,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(p.x,p.y,40,64,0,0,7);ctx.stroke();ctx.fillStyle='#fff';ctx.font='bold 24px system-ui';ctx.textAlign='center';ctx.fillText(p.icon,p.x,p.y+9);ctx.font='bold 22px system-ui';ctx.fillText(p.name,p.x,p.y+105);ctx.restore()}\n ctx.fillStyle='#4b3528';ctx.fillRect(3600,2400,20,140);ctx.fillStyle='#f2dfb7';ctx.fillRect(3540,2350,140,75);ctx.fillStyle='#503b2c';ctx.font='bold 18px system-ui';ctx.textAlign='center';ctx.fillText('YOU ARE HERE',3610,2395);\n ctx.strokeStyle='#b3d08a';ctx.lineWidth=34;ctx.strokeRect(35,35,RANCH.w-70,RANCH.h-70);ctx.fillStyle='rgba(255,255,255,.72)';ctx.font='bold 42px Georgia';ctx.textAlign='center';ctx.fillText('NEVERLAND RANCH',3000,430);ctx.font='24px system-ui';ctx.fillText('별빛 호수',4850,1260);ctx.fillText('꽃의 초원',2100,3890);ctx.fillText('폭포 계곡',1120,2640);\n FD=1;if(started)drawAvatar(me,G.nick||'');if(mpSocket&&mpSocket.connected){for(const [sid,p] of Object.entries(mpPlayers)){if(sid!==mpSocket.id)drawAvatar({x:p.x,y:p.y,moving:!!p.moving,ph:p.ph||0,animTime:p.animTime||0,facing:p.facing||1,avatarIndex:Number.isInteger(p.avatarIndex)?p.avatarIndex:0},p.nick||'친구')}}FD=0;ctx.restore();\n ctx.fillStyle='rgba(20,28,35,.68)';ctx.fillRect(W-176,16,160,116);ctx.strokeStyle='#e8e1c7';ctx.strokeRect(W-176,16,160,116);ctx.fillStyle='#fff';ctx.font='bold 12px system-ui';ctx.textAlign='left';ctx.fillText('랜치 지도',W-164,35);ctx.fillStyle='#4a9b69';ctx.fillRect(W-164,45,136,76);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(W-164+136*me.x/RANCH.w,45+76*me.y/RANCH.h,4,0,7);ctx.fill();ctx.font='12px system-ui';ctx.fillText('이동: 화면 탭 · 포탈: E',16,H-20);\n}\nfunction ranchPortalNearby(){return RANCH_PORTALS.find(p=>Math.hypot(me.x-p.x,me.y-p.y)<125)}\nfunction useRanchPortal(){const p=ranchPortalNearby();if(!p){toast('포탈 가까이에서 E 키를 눌러 주세요');return}if(p.id==='race')startRace();else if(p.id==='hide')startHide();else startTag()}\nfunction activateRanch(room){RANCH.active=!!(room&&room.visibility==='public');if(RANCH.active){BG='neverland';me.x=3000;me.y=2500;me.tx=me.ty=null;me.vx=me.vy=0;toast('네버랜드 랜치에 입장했어요! 넓은 목장을 탐험해 보세요.')}}\naddEventListener('keydown',e=>{if((e.key==='e'||e.key==='E')&&RANCH.active&&!md.classList.contains('show'))useRanchPortal()});\n";
  html=once(html, "  me.tx=Math.min(W-20,Math.max(20,e.clientX));me.ty=Math.min(H-120,Math.max(horizon()+20,e.clientY));", "  if(RANCH.active){me.tx=Math.max(60,Math.min(RANCH.w-60,RANCH.camX-W/2+e.clientX));me.ty=Math.max(60,Math.min(RANCH.h-60,RANCH.camY-H/2+e.clientY));}else{me.tx=Math.min(W-20,Math.max(20,e.clientX));me.ty=Math.min(H-120,Math.max(horizon()+20,e.clientY));}", 'pointer');
  html=once(html, 'let last=0;', scene+'\nlet last=0;', 'scene');
  html=once(html, "  const hz=horizon();drawBG(hz);stepMe(dt);if(!started)drawMascot();\n  const list=[...(started?[{y:me.y,f:()=>drawAvatar(me,G.nick||'')}]:[])].sort((a,b)=>a.y-b.y);\n  list.forEach(o=>o.f());\n  if(mpSocket&&mpSocket.connected){for(const [sid,p] of Object.entries(mpPlayers)){if(sid!==mpSocket.id){drawAvatar({x:p.x,y:p.y,moving:!!p.moving,ph:p.ph||0,animTime:p.animTime||0,facing:p.facing||1,avatarIndex:Number.isInteger(p.avatarIndex)?p.avatarIndex:0},p.nick||'친구')}}}", "  const hz=horizon();stepMe(dt);\n  if(RANCH.active&&miniScene){drawMiniScene()}\n  else if(RANCH.active){drawRanch()}\n  else{drawBG(hz);if(!started)drawMascot();\n    const list=[...(started?[{y:me.y,f:()=>drawAvatar(me,G.nick||'')}]:[])].sort((a,b)=>a.y-b.y);list.forEach(o=>o.f());\n    if(mpSocket&&mpSocket.connected){for(const [sid,p] of Object.entries(mpPlayers)){if(sid!==mpSocket.id){drawAvatar({x:p.x,y:p.y,moving:!!p.moving,ph:p.ph||0,animTime:p.animTime||0,facing:p.facing||1,avatarIndex:Number.isInteger(p.avatarIndex)?p.avatarIndex:0},p.nick||'친구')}}}}", 'frame');
  html=once(html, "mpSocket.on('room:state',d=>{mpRoom=d.room;mpPlayers=d.players||{};worldLoad();});", "mpSocket.on('room:state',d=>{mpRoom=d.room;mpPlayers=d.players||{};activateRanch(d.room);worldLoad();});", 'room state');
  html=once(html, "function miniGamesUI(){showModal(`<h2>미니게임</h2><p>원하는 게임을 선택해 플레이하세요.</p><button class=\"pri\" onclick=\"startRace()\">🏃 달리기</button><button onclick=\"startHide()\">🙈 숨바꼭질</button><button onclick=\"startTag()\">🏷️ 술래잡기</button><p><small>미니게임 결과는 코인과 플레이 기록에 반영됩니다.</small></p>`)}", "function miniGamesUI(){showModal(`<h2>포탈 광장</h2><p>네버랜드 랜치의 포탈을 통해 각 미니게임 공간으로 이동해요.</p><button class=\"pri\" onclick=\"startRace()\">🟠 달리기 포탈</button><button onclick=\"startHide()\">🔵 숨바꼭질 포탈</button><button onclick=\"startTag()\">🟣 술래잡기 포탈</button><p><small>랜치 안에서는 포탈 앞에서 E 키를 눌러도 입장할 수 있어요. 게임이 끝나면 랜치로 돌아옵니다.</small></p>`)}", 'portal menu');
  html=once(html, 'function startRace(){closeModal();', "function startRace(){miniScene='race';closeModal();", 'race');
  html=once(html, 'function startHide(){mini=', "function startHide(){miniScene='hide';mini=", 'hide');
  html=once(html, 'function startTag(){mini=', "function startTag(){miniScene='tag';mini=", 'tag');
  html=once(html, "function miniFinish(name,score,reward){mini.mode='';clearTimeout(mini.timer);", "function miniFinish(name,score,reward){mini.mode='';miniScene='';if(RANCH.active){me.x=3000;me.y=2240;me.tx=me.ty=null;}clearTimeout(mini.timer);", 'finish');

  // ---------- SPACE MASH BATTLE + CUSTOM MINI ROOMS ----------
  html=once(html, "  return html;\n};", `
  let mash={active:false,left:0,count:0,results:{},timer:null};
  function startRace(){
    miniScene='race';closeModal();mash={active:true,left:15,count:0,results:{},timer:null};
    toast('15초 동안 스페이스바를 최대한 빠르게 연타하세요!');
    mash.timer=setInterval(()=>{if(!mash.active)return;mash.left=Math.max(0,mash.left-.1);if(mash.left<=0){mash.active=false;clearInterval(mash.timer);if(mpSocket&&mpSocket.connected)mpSocket.emit('race:score',{score:mash.count});toast('연타 종료! 내 기록: '+mash.count+'회');}},100);
  }
  addEventListener('keydown',e=>{
    if(!mash.active||e.code!=='Space'||e.repeat)return;
    e.preventDefault();mash.count++;
  });
  const oldDrawMiniScene=drawMiniScene;
  drawMiniScene=function(){
    oldDrawMiniScene();
    if(miniScene==='race'&&mash.active){
      ctx.fillStyle='rgba(12,20,32,.82)';ctx.fillRect(W*.2,H*.27,W*.6,H*.35);
      ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold 25px system-ui';ctx.fillText('SPACE MASH BATTLE',W/2,H*.34);
      ctx.font='bold 56px system-ui';ctx.fillText(mash.count+'회',W/2,H*.47);
      ctx.font='bold 23px system-ui';ctx.fillText('남은 시간 '+mash.left.toFixed(1)+'초',W/2,H*.55);
      ctx.font='17px system-ui';ctx.fillText('스페이스바를 연타하세요!',W/2,H*.59);
    }
  };
  function miniGamesUI(){
    showModal('<h2>미니게임 광장</h2>'+
      '<p>혼자 바로 시작하거나, 직접 방을 만들어 친구들과 대결하세요.</p>'+
      '<button class="pri" onclick="startRace()">⌨️ 스페이스 연타 배틀</button>'+
      '<button onclick="startHide()">🙈 숨바꼭질</button><button onclick="startTag()">🏷️ 술래잡기</button>'+
      '<hr><h3>미니게임 방 만들기</h3>'+
      '<input id="miniRoomName" maxlength="24" placeholder="방 이름" value="스페이스 연타 대결">'+
      '<select id="miniRoomGame"><option value="race">스페이스 연타 배틀</option><option value="hide">숨바꼭질</option><option value="tag">술래잡기</option></select>'+
      '<select id="miniRoomMax"><option value="2">2명</option><option value="4" selected>4명</option><option value="8">8명</option><option value="12">12명</option><option value="50">50명</option></select>'+
      '<button class="pri" onclick="createMiniRoom()">방 만들기</button>'+
      '<h3>공개 미니게임 방</h3><div id="miniRoomList">방 목록 불러오는 중...</div>'+
      '<button onclick="refreshMiniRooms()">새로고침</button>');
    refreshMiniRooms();
  }
  function createMiniRoom(){
    if(!mpSocket||!mpSocket.connected)return toast('온라인 서버에 먼저 접속해 주세요');
    const name=(document.getElementById('miniRoomName')?.value||'미니게임 방').trim().slice(0,24);
    const gameMode=document.getElementById('miniRoomGame')?.value||'race';
    const maxPlayers=Number(document.getElementById('miniRoomMax')?.value||4);
    mpSocket.emit('room:create',{visibility:'public',kind:'minigame',name,gameMode,maxPlayers});
    closeModal();
  }
  let miniRoomCache=[];
  function refreshMiniRooms(){
    if(!mpSocket||!mpSocket.connected){const el=document.getElementById('miniRoomList');if(el)el.textContent='온라인 서버에 접속해 주세요.';return}
    mpSocket.emit('rooms:list');
  }
  function renderMiniRooms(rows){
    miniRoomCache=(rows||[]).filter(r=>r.kind==='minigame');
    const el=document.getElementById('miniRoomList');if(!el)return;
    if(!miniRoomCache.length){el.innerHTML='<p>현재 공개 미니게임 방이 없어요.</p>';return}
    el.innerHTML=miniRoomCache.map((r,i)=>'<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;margin:7px 0;padding:8px;background:#252b39;border-radius:9px"><span>'+String(r.name).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))+' · '+({race:'연타 배틀',hide:'숨바꼭질',tag:'술래잡기'}[r.gameMode]||'미니게임')+' · '+r.count+'/'+r.max+'</span><button onclick="joinMiniRoom('+i+')">참가</button></div>').join('');
  }
  function joinMiniRoom(i){
    const r=miniRoomCache[i];if(!r||!mpSocket)return;
    mpSocket.emit('room:join',{roomId:r.id});closeModal();
    setTimeout(()=>{if(r.gameMode==='race')startRace();else if(r.gameMode==='hide')startHide();else startTag()},350);
  }
  if(mpSocket){
    mpSocket.on('room:list',renderMiniRooms);
    mpSocket.on('race:score',d=>{if(d&&d.nick)toast(d.nick+': '+d.score+'회')});
  }
  const oldRacePortal=useRanchPortal;
  useRanchPortal=function(){const p=ranchPortalNearby();if(!p){toast('포탈 가까이에서 E 키를 눌러 주세요');return}if(p.id==='race')startRace();else if(p.id==='hide')startHide();else startTag()};
  `+ "  return html;\n};", 'custom mini-game features');
  return html;
};
