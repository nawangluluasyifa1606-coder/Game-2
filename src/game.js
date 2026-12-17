import {Weather,MusicBox} from './Ambience.js';
const c=document.querySelector('#game'),g=c.getContext('2d');g.imageSmoothingEnabled=false;
const W=960,H=540,T=32,$=id=>document.getElementById(id);
let world,areaId='village',area,cam={x:0,y:0},keys={},touch={},inventory=[],items=[],started=false,last=0,toastTime=0;
let p={x:5*T,y:15*T,name:'Ari',dir:'down',frame:0,anim:0};
const weather=new Weather(),music=new MusicBox(),terrain=new Image(),hero=new Image(),mira=new Image();
terrain.src='./assets/terrain.png';hero.src='./assets/hero.png';mira.src='./assets/mira.png';
const animator={dirs:{down:0,left:1,right:2,up:3},update(dt,moving){if(moving){this.elapsed=(this.elapsed||0)+dt;if(this.elapsed>145){this.elapsed=0;p.frame=(p.frame+1)%4;}}else p.frame=0;},draw(img,x,y){if(img.complete&&img.naturalWidth)g.drawImage(img,p.frame*32,this.dirs[p.dir]*40,32,40,x-24,y-40,48,60);}};
let weatherMode=0,scene=null,sceneStep=0,ambientTime=0,dialogueChoices=[];
const weatherNames=['Cerah','Hujan','Salju'];
$('weather-btn').onclick=()=>{weatherMode=(weatherMode+1)%3;weather.set(['clear','rain','snow'][weatherMode]);$('weather-btn').textContent='Cuaca: '+weatherNames[weatherMode];toast('Cuaca berubah: '+weatherNames[weatherMode]);};
$('music-btn').onclick=()=>{if(music.enabled){music.stop();$('music-btn').textContent='♫ Musik: Off';}else{music.start();$('music-btn').textContent='♫ Musik: On';}};

let gear={weapon:'Wooden Star',charm:'None'},combat=null,sfxCtx=null,emote='';let emoteUntil=0;
function sound(type){
 try{ sfxCtx=sfxCtx||new (window.AudioContext||window.webkitAudioContext)();let o=sfxCtx.createOscillator(),v=sfxCtx.createGain();o.connect(v);v.connect(sfxCtx.destination);let now=sfxCtx.currentTime;let freq={hit:180,win:660,collect:880,menu:420,ouch:110}[type]||440;o.frequency.setValueAtTime(freq,now);o.frequency.exponentialRampToValueAtTime(freq*1.5,now+.09);v.gain.setValueAtTime(.0001,now);v.gain.exponentialRampToValueAtTime(.09,now+.012);v.gain.exponentialRampToValueAtTime(.0001,now+.16);o.start(now);o.stop(now+.17);}catch{}
}
function setEmote(symbol){emote=symbol;emoteUntil=performance.now()+1100;}
function refreshGear(){
 $('gear-status').textContent=`Senjata: ${gear.weapon} · Jimat: ${gear.charm}`;
 let box=$('gear-options');box.innerHTML='';
 [['weapon','Wooden Star'],['weapon','Moon Blade'],['charm','None'],['charm','Moon Charm']].forEach(([slot,item])=>{
 let b=document.createElement('button');b.textContent=(gear[slot]===item?'✓ ':'')+item;
 b.disabled=(item==='Moon Blade'&&!inventory.includes('shadowtoken'))||(item==='Moon Charm'&&!inventory.includes('mooncharm'));
 b.onclick=()=>{gear[slot]=item;save();refreshGear();sound('menu');};box.appendChild(b);
 });
}
$('gear-btn').onclick=()=>{refreshGear();$('gear-panel').classList.remove('hidden');};
$('close-gear').onclick=()=>$('gear-panel').classList.add('hidden');
function beginCombat(){
 if(combat)return;combat={hp:38,max:38,enemy:36,enemyMax:36,turn:0,guard:false};
 $('combat-title').textContent='Penjaga Reruntuhan';
 $('combat-desc').textContent='Bayangan kecil menjaga jalan rahasia. Pilih tindakanmu.';
 $('combat-panel').classList.remove('hidden');renderCombat();sound('menu');
}
function renderCombat(){
 if(!combat)return;
 $('combat-hp').textContent=`${combat.hp}/${combat.max}`;
 $('combat-fill').style.width=(combat.hp/combat.max*100)+'%';
 $('combat-actions').innerHTML='';
 [['Serang',()=>combatTurn('attack')],['Bertahan',()=>combatTurn('guard')],['Ramuan',()=>combatTurn('potion')]].forEach(([label,fn])=>{let b=document.createElement('button');b.textContent=label;b.disabled=label==='Ramuan'&&!inventory.includes('potion');b.onclick=fn;$('combat-actions').appendChild(b);});
}
function combatTurn(action){
 if(!combat)return;
 if(action==='attack'){let dmg=gear.weapon==='Moon Blade'?17:10;combat.enemy=Math.max(0,combat.enemy-dmg);sound('hit');$('combat-desc').textContent=`Kamu menyerang dan memberi ${dmg} damage. Musuh: ${combat.enemy}/${combat.enemyMax} HP.`;}
 if(action==='guard'){combat.guard=true;$('combat-desc').textContent='Kamu bersiap menahan serangan berikutnya.';sound('menu');}
 if(action==='potion'&&inventory.includes('potion')){inventory.splice(inventory.indexOf('potion'),1);combat.hp=Math.min(combat.max,combat.hp+16);$('combat-desc').textContent='Ramuan memulihkan 16 HP.';save();sound('collect');}
 if(combat.enemy<=0){if(!inventory.includes('shadowtoken'))inventory.push('shadowtoken');save();combat=null;$('combat-panel').classList.add('hidden');checkAchievements();setEmote('✦');toast('Penjaga dikalahkan! Shadow Token diperoleh.');sound('win');return;}
 let damage= combat.guard?3:8;combat.guard=false;combat.hp=Math.max(0,combat.hp-damage);
 if(combat.hp<=0){combat=null;$('combat-panel').classList.add('hidden');p.x-=T;p.y-=T;toast('Kamu mundur untuk memulihkan tenaga. Coba lagi!');setEmote('…');return;}
 renderCombat();
}
$('combat-run').onclick=()=>{combat=null;$('combat-panel').classList.add('hidden');toast('Kamu meninggalkan pertarungan.');};

async function init(){world=await(await fetch('./data/world.json')).json();area=world.areas[areaId];load();$('area-name').textContent=area.name;refreshQuest();requestAnimationFrame(loop);}
function loadArea(){items=(area.items||[]).map(i=>({...i,collected:inventory.includes(i.id)}));}
function load(){try{let s=JSON.parse(localStorage.getItem('bq7'));if(s){areaId=world.areas[s.areaId]?s.areaId:'village';area=world.areas[areaId];Object.assign(p,s.player);inventory=s.inventory||[];achievements=s.achievements||[];gear=s.gear||gear;}}catch{}loadArea();}
function save(){localStorage.setItem('bq7',JSON.stringify({areaId,player:p,inventory,achievements,gear}));}
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');toastTime=1800;}
function stars(){return ['star1','star2','star3'].filter(x=>inventory.includes(x)).length;}
function refreshQuest(){let labels=[['star1','Temukan bintang di taman desa'],['star2','Cari bintang di dekat rumah tua'],['star3','Temukan bintang di kebun timur'],['gift','Buka hadiah di Moonlight Lake']];$('quest-progress').textContent=`Jejak Bintang — ${stars()}/3 bintang terkumpul`;let ul=$('quest-list');ul.innerHTML='';for(let [id,label] of labels){let li=document.createElement('li');li.textContent=label;li.className=inventory.includes(id)?'done':'';ul.appendChild(li);}if(inventory.includes('gift')){$('quest-progress').textContent='Misi selesai! Hadiah sudah ditemukan ♥';}}
function openDialogue(name,line,choices=[]){$('speaker').textContent=name;$('dialogue-text').textContent=line;let box=$('dialogue-choices');box.innerHTML='';dialogueChoices=choices;choices.forEach(ch=>{let b=document.createElement('button');b.textContent=ch.label;b.onclick=()=>{ch.action();$('dialogue').classList.add('hidden');};box.appendChild(b);});$('next-dialogue').style.display=choices.length?'none':'block';$('dialogue').classList.remove('hidden');}
function closeDialogue(){$('dialogue').classList.add('hidden');}
$('start-btn').onclick=()=>{$('start-screen').classList.add('hidden');$('creator').classList.remove('hidden');};
$('enter-world').onclick=()=>{p.name=$('player-name').value||'Petualang';$('creator').classList.add('hidden');started=true;toast('Temukan tiga bintang! Coba puzzle di hutan dan memancing di danau.');};
$('bag-btn').onclick=()=>{$('inventory-content').textContent=inventory.length?inventory.map(x=>x==='gift'?'Hadiah ulang tahun':x==='leaf'?'Daun hutan':x==='moonfish'?'Moonfish':x==='mooncharm'?'Moon Charm':x==='shadowtoken'?'Shadow Token':x==='secretpetal'?'Kelopak Rahasia':x==='gift'?'Hadiah ulang tahun':'Bintang '+x.slice(-1)).join(' • '):'Ransel masih kosong';$('inventory').classList.remove('hidden');};
$('close-bag').onclick=()=>$('inventory').classList.add('hidden');
$('next-dialogue').onclick=closeDialogue;
$('quest-btn').onclick=()=>{refreshQuest();$('quest-panel').classList.remove('hidden');};
$('close-quest').onclick=()=>$('quest-panel').classList.add('hidden');
$('action-btn').onclick=interact;
$('cutscene-next').onclick=()=>{sceneStep++;if(sceneStep===1){$('cutscene-title').textContent='Untuk seseorang yang istimewa';$('cutscene-text').textContent='Di antara semua bintang yang kamu kumpulkan, yang paling berharga adalah setiap kenangan yang kita buat. Semoga hari-harimu selalu punya cahaya, tawa, dan seseorang yang berjalan di sampingmu. Selamat ulang tahun. ♥';$('cutscene-next').textContent='Selesai ♥';}else{$('cutscene').classList.add('hidden');$('cutscene').classList.remove('finale');scene='done';toast('Selamat ulang tahun, '+p.name+'!');setEmote('♥');sound('win');}};
document.querySelectorAll('[data-dir]').forEach(b=>{let d=b.dataset.dir;b.onpointerdown=e=>{e.preventDefault();touch[d]=true;};['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,()=>touch[d]=false));});
onkeydown=e=>{keys[e.key.toLowerCase()]=true;if(e.key===' '||e.key==='Enter')interact();};onkeyup=e=>keys[e.key.toLowerCase()]=false;
function solid(x,y){let tx=Math.floor(x/T),ty=Math.floor(y/T);if(tx<0||ty<0||tx>=area.width||ty>=area.height)return true;return(area.obstacles||[]).some(([a,b,w,h])=>tx>=a&&tx<a+w&&ty>=b&&ty<b+h);}
function move(dx,dy){if(!solid(p.x+dx-8,p.y-8)&&!solid(p.x+dx+8,p.y+8))p.x+=dx;if(!solid(p.x-8,p.y+dy-8)&&!solid(p.x+8,p.y+dy+8))p.y+=dy;}
function transition(e){areaId=e.to;area=world.areas[areaId];p.x=(e.tx+.5)*T;p.y=(e.ty+.5)*T;loadArea();$('area-name').textContent=area.name;toast(area.name);save();}
function near(x,y,r=58){return Math.hypot(p.x-(x+.5)*T,p.y-(y+.5)*T)<r;}

let miniState=null,fishX=0,fishDir=1,fishLast=0,memoryPattern=[2,0,4],memoryInput=[];
function miniOpen(title,instructions){$('mini-title').textContent=title;$('mini-instructions').textContent=instructions;$('minigame').classList.remove('hidden');}
function miniClose(){miniState=null;miniStateData=null;$('minigame').classList.add('hidden');}
$('mini-close').onclick=miniClose;
function startFishing(){
 miniState='fishing';fishX=0;fishDir=1;fishLast=performance.now();
 $('fish-track').classList.remove('hidden');$('mini-actions').innerHTML='';
 miniOpen('Memancing di Moonlight Lake','Tekan KAST saat penanda berada di zona emas!');
 let b=document.createElement('button');b.textContent='KAST!';b.onclick=()=>{if(miniState!=='fishing')return;let good=fishX>=61&&fishX<=80;miniState='';$('fish-track').classList.add('hidden');$('mini-instructions').textContent=good?'Tarikan yang bagus! Kamu mendapatkan Moonfish.':'Ikannya lolos! Coba sekali lagi.';$('mini-actions').innerHTML='';let again=document.createElement('button');again.textContent=good?'Ambil hasil':'Coba lagi';again.onclick=()=>{if(good){if(!inventory.includes('moonfish'))inventory.push('moonfish');save();checkAchievements();toast('Moonfish didapatkan!');miniClose();}else startFishing();};$('mini-actions').appendChild(again);};$('mini-actions').appendChild(b);
}
function startMemoryPuzzle(){
 miniState='memory';memoryInput=[];miniOpen('Puzzle Lentera','Urutkan simbol yang benar: ✦ → ☾ → ♥');
 $('fish-track').classList.add('hidden');$('mini-actions').innerHTML='';
 const grid=document.createElement('div');grid.className='memory-grid';
 ['☾','✦','❀','♥','✧','★'].forEach((sym,i)=>{let b=document.createElement('button');b.textContent=sym;b.onclick=()=>{if(miniState!=='memory')return;memoryInput.push(i);b.classList.add('lit');if(memoryInput.length===3){let ok=memoryInput.join(',')==='1,0,3';miniState='';$('mini-instructions').textContent=ok?'Lentera menyala! Kamu menemukan Moon Charm.':'Urutannya belum tepat. Coba lagi.';let retry=document.createElement('button');retry.textContent=ok?'Ambil Moon Charm':'Ulangi puzzle';retry.onclick=()=>{if(ok){if(!inventory.includes('mooncharm'))inventory.push('mooncharm');save();checkAchievements();toast('Moon Charm didapatkan!');miniClose();}else startMemoryPuzzle();};$('mini-actions').innerHTML='';$('mini-actions').appendChild(retry);}};grid.appendChild(b);});
 $('mini-actions').appendChild(grid);
}
function updateMini(dt){
 if(miniState==='guardian'&&miniStateData){miniStateData.elapsed+=dt;if(miniStateData.elapsed>1250){miniStateData.elapsed=0;miniStateData.windowOpen=true;$('mini-instructions').textContent='SEKARANG! Tekan SERANG!';setTimeout(()=>{if(miniState==='guardian'&&miniStateData){miniStateData.windowOpen=false;$('mini-instructions').textContent='Tunggu kilatan berikutnya...';}},520);}}
 if(miniState==='fishing'){fishX+=fishDir*dt*.075;if(fishX>=100){fishX=100;fishDir=-1;}if(fishX<=0){fishX=0;fishDir=1;}$('fish-marker').style.left=`calc(${fishX}% - 4px)`;}
}


const achievementDefs=[
 ['first_star','Bintang Pertama','Temukan satu bintang.'],
 ['star_collector','Pemburu Bintang','Kumpulkan ketiga bintang.'],
 ['angler','Pemancing Danau','Dapatkan Moonfish.'],
 ['puzzle_master','Penjaga Lentera','Pecahkan Puzzle Lentera.'],
 ['guardian','Penakluk Bayangan','Selesaikan tantangan Penjaga Bayangan.'],
 ['secret_finder','Mata Elang','Temukan kelopak rahasia.'],
 ['birthday','Hari Istimewa','Buka hadiah ulang tahun.']
];
function unlocked(id){return achievements.includes(id);}
let achievements=[];
function checkAchievements(){
 const tests={first_star:stars()>=1,star_collector:stars()>=3,angler:inventory.includes('moonfish'),puzzle_master:inventory.includes('mooncharm'),guardian:inventory.includes('shadowtoken'),secret_finder:inventory.includes('secretpetal'),birthday:inventory.includes('gift')};
 for(const id in tests)if(tests[id]&&!achievements.includes(id))achievements.push(id);
 const ul=$('achievement-list');if(!ul)return;ul.innerHTML='';
 achievementDefs.forEach(([id,name,desc])=>{let li=document.createElement('li');li.className=unlocked(id)?'unlocked':'';li.textContent=(unlocked(id)?'🏅 ':'🔒 ')+name+' — '+desc;ul.appendChild(li);});
 $('achievement-summary').textContent=`${achievements.length}/${achievementDefs.length} pencapaian terbuka`;
}
$('achievement-btn').onclick=()=>{checkAchievements();$('achievement-panel').classList.remove('hidden');};
$('close-achievements').onclick=()=>$('achievement-panel').classList.add('hidden');
function startGuardianChallenge(){
 miniState='guardian';let hits=0,windowOpen=false,elapsed=0;
 $('fish-track').classList.add('hidden');miniOpen('Penjaga Bayangan','Tantang penjaga: tekan SERANG saat cahaya muncul. Butuh 3 serangan tepat.');
 $('mini-actions').innerHTML='<div id="boss-meter"><div id="boss-fill"></div></div>';
 let b=document.createElement('button');b.className='gold';b.textContent='SERANG';b.onclick=()=>{if(miniState!=='guardian')return;if(windowOpen){hits++;windowOpen=false;$('boss-fill').style.width=(100-hits*33.333)+'%';$('mini-instructions').textContent=hits>=3?'Penjaga Bayangan menghilang!':'Serangan tepat! Bersiap untuk berikutnya.';if(hits>=3){miniState='';if(!inventory.includes('shadowtoken'))inventory.push('shadowtoken');save();checkAchievements();let done=document.createElement('button');done.textContent='Ambil Shadow Token';done.onclick=()=>{toast('Shadow Token didapatkan!');miniClose();};$('mini-actions').appendChild(done);}}else{$('mini-instructions').textContent='Meleset! Tunggu kilatan cahaya.';}};$('mini-actions').appendChild(b);
 miniState='guardian';miniStateData={elapsed:0,hits:0,windowOpen:false};
}
let miniStateData=null;
function startSecretPetal(){
 if(inventory.includes('secretpetal')){openDialogue('Rahasia Desa','Kamu sudah menemukan kelopak rahasia ini. Simpan sebagai kenangan kecil.');return;}
 inventory.push('secretpetal');save();checkAchievements();toast('Kelopak Rahasia ditemukan!');openDialogue('Kelopak Rahasia','Di balik pohon tua, kamu menemukan kelopak bunga yang disimpan Mira. Ada pesan kecil: “Setiap perjalanan indah karena kamu menjalaninya.”');
}

function interact(){
 if(!started)return;
 if(miniState)return;
 if(areaId==='forest'&&near(18,20,62)){beginCombat();return;}
 if(areaId==='village'&&near(40,5,62)){startSecretPetal();return;}
 if(areaId==='village'&&near(34,7,55)){if(!inventory.includes('potion')){inventory.push('potion');save();toast('Ramuan ditemukan!');sound('collect');}else toast('Rak ramuan kosong.');return;}
 if(areaId==='lake'&&near(14,20,62)){startFishing();return;}
 if(areaId==='forest'&&near(17,12,62)){startMemoryPuzzle();return;}
 if(!$('dialogue').classList.contains('hidden')){closeDialogue();return;}
 if(!$('quest-panel').classList.contains('hidden')||!$('inventory').classList.contains('hidden'))return;
 const n=area.npc;
 if(n&&near(n.x,n.y)){
   if(areaId==='village')openDialogue('Mira','Hei, '+p.name+'! Aku sedang menyiapkan kejutan. Mau dengar petunjuk?',[
    {label:'Tentu!',action:()=>openDialogue('Mira','Cari tiga bintang yang tersebar di desa, hutan, dan tempat-tempat tersembunyi. Setelah itu, ikuti jalan menuju danau.')},
    {label:'Ada pesan rahasia?',action:()=>openDialogue('Mira','Aku berharap kamu selalu menemukan alasan untuk tersenyum. Kalau suatu hari dunia terasa luas, ingatlah: kamu tidak harus menjelajah sendirian. ♥')},{label:'Nanti dulu',action:()=>toast('Mira tersenyum: sampai jumpa!')}
   ]);
   else if(areaId==='forest')openDialogue(n.name,stars()===3?'Kamu sudah membawa ketiga bintang! Danau menunggumu.':'Hutan menyimpan banyak rahasia. Terus cari bintang kecil yang berkilau.',[
    {label:'Bagaimana menuju danau?',action:()=>openDialogue(n.name,'Ikuti jalan ke selatan dari hutan. Cahaya di tepi danau akan menuntunmu.')},
    {label:'Terima kasih',action:()=>toast('Penjaga hutan mengangguk.')}
   ]);
   else openDialogue(n.name,stars()===3?'Semua bintang sudah terkumpul. Kotak hadiah itu milikmu.':'Tempat ini tenang sekali. Rasanya ada sesuatu yang menunggumu di sini.');
   return;
 }
 const gift=items.find(i=>i.id==='gift'&&!i.collected);
 if(gift&&near(gift.x,gift.y,60)){
   if(stars()===3){gift.collected=true;if(!inventory.includes('gift'))inventory.push('gift');save();refreshQuest();checkAchievements();startCutscene();}
   else openDialogue('Kotak Hadiah','Kotak ini berkilau, tapi belum terbuka. Kamu masih membutuhkan '+(3-stars())+' bintang lagi.');
   return;
 }
 // World objects: signs and landmarks are contextual interactables.
 const props=areaId==='village'?[{x:19,y:15,name:'Papan Pengumuman',text:'Peta kecil: desa di barat, hutan di timur, dan danau di selatan.'},{x:5,y:24,name:'Bunga Matahari',text:'Bunga-bunga bergoyang pelan tertiup angin. Ada tiga bintang yang harus ditemukan.'}]:
 areaId==='forest'?[{x:17,y:11,name:'Batu Berukir',text:'Tulisan di batu: “Hadiah terbaik adalah kenangan yang dibuat bersama.”'},{x:5,y:22,name:'Jamur Bercahaya',text:'Cahaya kecilnya seperti bintang yang jatuh ke bumi.'}]:
 [{x:14,y:19,name:'Tepi Danau',text:'Permukaan danau memantulkan cahaya seperti ribuan bintang.'},{x:24,y:5,name:'Pohon Tua',text:'Di bawah pohon ini, angin terasa hangat dan menenangkan.'}];
 const prop=props.find(o=>near(o.x,o.y,54));if(prop){openDialogue(prop.name,prop.text);return;}
 const exit=(area.exits||[]).find(e=>p.x/T>=e.x-1&&p.x/T<=e.x+e.w+1&&p.y/T>=e.y-1&&p.y/T<=e.y+e.h+1);
 if(exit)openDialogue('Jalur Perjalanan','Jalur menuju '+exit.label+'. Lewati gerbang bercahaya untuk berpindah area.');
}
function startCutscene(){scene='birthday';sceneStep=0;sound('win');$('cutscene').classList.add('finale');$('cutscene-title').textContent='Kamu berhasil!';$('cutscene-text').textContent='Tiga bintang telah menuntunmu ke sebuah hadiah. Ada kejutan kecil yang menunggu di dalamnya.';$('cutscene-next').textContent='Buka hadiah ♥';$('cutscene').classList.remove('hidden');}
function update(dt){weather.update(dt);ambientTime+=dt;updateMini(dt);if(!started||miniState||scene==='birthday'||!$('dialogue').classList.contains('hidden')||!$('inventory').classList.contains('hidden')||!$('quest-panel').classList.contains('hidden')||!$('achievement-panel').classList.contains('hidden')||!$('gear-panel').classList.contains('hidden')||combat)return;
 let dx=0,dy=0;if(keys.w||keys.arrowup||touch.up)dy--;if(keys.s||keys.arrowdown||touch.down)dy++;if(keys.a||keys.arrowleft||touch.left)dx--;if(keys.d||keys.arrowright||touch.right)dx++;
 let moving=!!(dx||dy);if(moving){let l=Math.hypot(dx,dy);dx/=l;dy/=l;move(dx*155*dt/1000,dy*155*dt/1000);p.dir=Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down';}
 animator.update(dt,moving);cam.x=Math.max(0,Math.min(area.width*T-W,p.x-W/2));cam.y=Math.max(0,Math.min(area.height*T-H,p.y-H/2));
 for(let i of items)if(!i.collected&&i.id!=='gift'&&near(i.x,i.y,22)){i.collected=true;if(!inventory.includes(i.id))inventory.push(i.id);toast(i.id.startsWith('star')?'Bintang ditemukan!':'Item ditemukan: '+i.id);save();refreshQuest();checkAchievements();sound('collect');setEmote('✦');}
 for(let e of area.exits||[]){let x=p.x/T,y=p.y/T;if(x>=e.x&&x<e.x+e.w&&y>=e.y&&y<e.y+e.h){transition(e);break;}}
 $('star-count').textContent='☆ '+stars()+'/3';
 if(toastTime>0){toastTime-=dt;if(toastTime<=0)$('toast').classList.remove('show');}
}
function draw(){
 g.fillStyle='#365b45';g.fillRect(0,0,W,H);
 let sx=Math.floor(cam.x/T),sy=Math.floor(cam.y/T);
 for(let y=sy;y<Math.ceil((cam.y+H)/T)+1;y++)for(let x=sx;x<Math.ceil((cam.x+W)/T)+1;x++){
  const tx=x*T-cam.x,ty=y*T-cam.y,idx=area.ground==='sand'?4:area.ground==='forest'?8:Math.abs((x*7+y*11+area.seed)%4);
  if(terrain.complete&&terrain.naturalWidth)g.drawImage(terrain,(idx%4)*32,Math.floor(idx/4)*32,32,32,tx,ty,T,T);
  else{g.fillStyle='#56845b';g.fillRect(tx,ty,T,T);}
 }
 // Detail pass: animated water glints and tiny ground accents.
 if(areaId==='lake'){
  for(let y=0;y<H;y+=32)for(let x=0;x<W;x+=64){
   let px=(x+Math.sin(ambientTime*.0018+y)*7)%W,py=y+Math.sin(ambientTime*.002+x)*2;
   g.fillStyle=`rgba(193,224,205,${.08+.12*(.5+.5*Math.sin(ambientTime*.003+x+y))})`;
   g.fillRect(px,py,18,2);
  }
 }
 for(let y=0;y<H;y+=64)for(let x=0;x<W;x+=64){
  let xx=(x+((Math.floor(cam.x/64)*17)%64)),yy=(y+((Math.floor(cam.y/64)*11)%64));
  if((x+y)%3===0){g.fillStyle='rgba(238,222,164,.12)';g.fillRect(xx,yy,2,2);}
 }
 for(let [x,y,w,h] of area.obstacles||[]){g.fillStyle='#293e36';g.fillRect(x*T-cam.x,y*T-cam.y,w*T,h*T);g.fillStyle='#496b4e';g.fillRect(x*T-cam.x+3,y*T-cam.y+3,w*T-6,5);}
 for(let d of area.decor||[]){let x=(d.x+.5)*T-cam.x,y=(d.y+.5)*T-cam.y;
 if(d.type==='tree'){g.fillStyle='#254638';g.fillRect(x-18,y-23,36,29);g.fillStyle='#315c40';g.fillRect(x-11,y-31+Math.sin(ambientTime*.002+d.x)*2,22,17);g.fillStyle='#59483a';g.fillRect(x-4,y+5,8,14);}else{g.fillStyle='#e6a7ad';g.fillRect(x-5,y-4+Math.sin(ambientTime*.004+d.x)*2,5,5);g.fillRect(x+2,y-7,5,5);}}
 for(let e of area.exits||[]){g.fillStyle='#e8c27a';g.fillRect(e.x*T-cam.x,e.y*T-cam.y,e.w*T,e.h*T);g.fillStyle='#fff0bf';g.fillRect(e.x*T-cam.x+5,e.y*T-cam.y+5,e.w*T-10,e.h*T-10);}
 for(let i of items)if(!i.collected){let x=(i.x+.5)*T-cam.x,y=(i.y+.5)*T-cam.y;g.fillStyle=i.id==='gift'?'#e88b9e':'#f6d77f';g.beginPath();g.moveTo(x,y-10);g.lineTo(x+8,y);g.lineTo(x,y+10);g.lineTo(x-8,y);g.fill();g.fillStyle='#fff7d8';g.fillRect(x-2,y-3,4,6);}
 if(area.npc){let x=(area.npc.x+.5)*T-cam.x,y=(area.npc.y+.5)*T-cam.y;if(mira.complete&&mira.naturalWidth)g.drawImage(mira,0,0,32,40,x-24,y-40,48,60);g.fillStyle='white';g.font='13px system-ui';g.textAlign='center';g.fillText(area.npc.name,x,y-47);}
 // Soft pixel shadow grounds the player and NPCs in the world.
 g.fillStyle='rgba(15,25,22,.28)';g.beginPath();g.ellipse(p.x-cam.x,p.y-cam.y-3,15,5,0,0,Math.PI*2);g.fill();
 animator.draw(hero,p.x-cam.x,p.y-cam.y);
 // Subtle face/emotion accent when standing still.
 if(!keys.w&&!keys.a&&!keys.s&&!keys.d&&!touch.up&&!touch.down&&!touch.left&&!touch.right){
  g.fillStyle='rgba(255,239,196,.75)';g.fillRect(p.x-cam.x-2,p.y-cam.y-31,2,2);
 }
 if(performance.now()<emoteUntil){g.font='20px system-ui';g.textAlign='center';g.fillStyle='#ffe5a3';g.fillText(emote,p.x-cam.x,p.y-cam.y-58);}
 // Ambient fireflies / water shimmer.
 if(areaId==='forest'||areaId==='lake'){for(let i=0;i<12;i++){let x=(i*83+Math.sin(ambientTime*.001+i)*15)%W,y=(i*47+Math.cos(ambientTime*.0014+i)*12)%H;g.fillStyle=`rgba(255,231,150,${.25+.5*(.5+.5*Math.sin(ambientTime*.004+i))})`;g.fillRect(x,y,3,3);}}
 weather.draw(g);
 // Soft vignette + localized lantern glow; keeps the playfield readable.
 let vignette=g.createRadialGradient(W/2,H/2,90,W/2,H/2,Math.max(W,H)*.72);
 vignette.addColorStop(0,'rgba(8,18,25,0)');vignette.addColorStop(1,'rgba(8,18,25,.34)');
 g.fillStyle=vignette;g.fillRect(0,0,W,H);
 if(areaId==='lake'||areaId==='forest'){
  let lx=p.x-cam.x,ly=p.y-cam.y-25,glow=g.createRadialGradient(lx,ly,4,lx,ly,150);
  glow.addColorStop(0,'rgba(255,225,154,.12)');glow.addColorStop(1,'rgba(255,225,154,0)');
  g.fillStyle=glow;g.fillRect(0,0,W,H);
 }
}
function loop(t){let dt=Math.min(40,t-last||16);last=t;update(dt);draw();requestAnimationFrame(loop);}
init().catch(console.error);
