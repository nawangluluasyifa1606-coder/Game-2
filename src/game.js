(()=>{
const $=id=>document.getElementById(id), screens=["start","creator","game","ending"];
function show(id){screens.forEach(s=>$(s).classList.toggle("active",s===id))}
const preview=$("preview").getContext("2d"), world=$("world"),ctx=world.getContext("2d");
let player={x:320,y:230,name:"Adventurer",hair:"#392a26",shirt:"#e98b78"}, stars=0, npcNear=false,dialogueIndex=0, keys={}, collected=new Set(), last=0;
const pickups=[{x:140,y:115},{x:490,y:100},{x:520,y:290}];
function drawPerson(c,x,y,scale=1,shirt=player.shirt,hair=player.hair,dir="down"){
 c.save();c.translate(x,y);c.scale(scale,scale);c.fillStyle="#24342a";c.fillRect(-7,8,14,4);
 c.fillStyle="#d9a47e";c.fillRect(-5,-9,10,17);c.fillRect(-7,-5,2,5);c.fillRect(5,-5,2,5);
 c.fillStyle=shirt;c.fillRect(-7,0,14,9);c.fillRect(-9,1,3,7);c.fillRect(6,1,3,7);
 c.fillStyle=hair;c.fillRect(-6,-11,12,5);c.fillRect(-6,-8,3,4);c.fillRect(3,-8,3,4);
 c.fillStyle="#29251f";if(dir==="down"){c.fillRect(-3,-4,2,2);c.fillRect(2,-4,2,2)}else if(dir==="left")c.fillRect(-5,-4,2,2);else if(dir==="right")c.fillRect(3,-4,2,2);
 c.restore();
}
function previewDraw(){preview.clearRect(0,0,128,128);preview.fillStyle="#263e32";preview.fillRect(0,0,128,128);drawPerson(preview,64,70,3,player.shirt,player.hair)}
$("hair").onchange=e=>{player.hair=e.target.value;previewDraw()};$("shirt").onchange=e=>{player.shirt=e.target.value;previewDraw()};
$("playerName").oninput=e=>player.name=e.target.value||"Adventurer";
$("play").onclick=()=>{show("creator");previewDraw()};
$("enter").onclick=()=>{show("game");draw()};
function tile(x,y,color){ctx.fillStyle=color;ctx.fillRect(x,y,32,32)}
function draw(){
 ctx.clearRect(0,0,640,384);
 for(let y=0;y<384;y+=32)for(let x=0;x<640;x+=32){let n=((x*7+y*13)%5);tile(x,y,["#79a965","#75a260","#80ad6a","#729b5c","#7ca968"][n]);}
 // paths and pond
 ctx.fillStyle="#c4ae7b";ctx.fillRect(0,260,640,64);ctx.fillRect(285,0,64,384);
 ctx.fillStyle="#579ba0";ctx.fillRect(430,0,210,68);ctx.fillStyle="#76c0b7";for(let x=440;x<630;x+=34)ctx.fillRect(x,18,18,3);
 // trees
 for(const [x,y] of [[55,50],[95,50],[570,125],[70,340],[590,340],[385,335]]){ctx.fillStyle="#79583b";ctx.fillRect(x+12,y+20,9,22);ctx.fillStyle="#315e3e";ctx.fillRect(x,y,34,30);ctx.fillStyle="#47794a";ctx.fillRect(x+5,y-7,24,25)}
 // house
 ctx.fillStyle="#e3c58d";ctx.fillRect(220,40,145,95);ctx.fillStyle="#805044";ctx.fillRect(208,30,170,24);ctx.fillStyle="#624638";ctx.fillRect(276,85,30,50);ctx.fillStyle="#a6c4b2";ctx.fillRect(235,65,25,22);ctx.fillRect(325,65,25,22);
 // flowers
 for(let i=0;i<16;i++){let x=(i*73+23)%630,y=(i*47+150)%230;ctx.fillStyle=i%2?"#f3d477":"#f3a6a6";ctx.fillRect(x,y,4,4)}
 // NPC
 drawPerson(ctx,395,190,1.35,"#8e9fc5","#e6c77a","down");ctx.fillStyle="#fff3d6";ctx.font="11px monospace";ctx.fillText("MIRA",378,168);
 pickups.forEach((p,i)=>{if(!collected.has(i)){ctx.fillStyle="#f5d66d";ctx.beginPath();ctx.moveTo(p.x,p.y-10);ctx.lineTo(p.x+4,p.y-3);ctx.lineTo(p.x+11,p.y);ctx.lineTo(p.x+4,p.y+4);ctx.lineTo(p.x,p.y+11);ctx.lineTo(p.x-4,p.y+4);ctx.lineTo(p.x-11,p.y);ctx.lineTo(p.x-4,p.y-3);ctx.closePath();ctx.fill();ctx.fillStyle="#fff3bb";ctx.fillRect(p.x-1,p.y-6,2,5)}});
 drawPerson(ctx,player.x,player.y,1.4,player.shirt,player.hair,player.dir||"down");
 $("stars").textContent=stars;$("quest").textContent=stars>=3?"✧ Quest complete — temui Mira!":`✧ Quest: Temukan ${3-stars} bintang lagi`;
}
function move(dt){let dx=0,dy=0;if(keys.left||keys.ArrowLeft)dx--;if(keys.right||keys.ArrowRight)dx++;if(keys.up||keys.ArrowUp)dy--;if(keys.down||keys.ArrowDown)dy++;if(dx||dy){let l=Math.hypot(dx,dy);player.x+=dx/l*105*dt;player.y+=dy/l*105*dt;player.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up")}player.x=Math.max(20,Math.min(620,player.x));player.y=Math.max(25,Math.min(360,player.y))}
function loop(t){let dt=Math.min(.04,(t-last)/1000||0);last=t;if($("game").classList.contains("active")&&!$("dialog").classList.contains("hidden")){}else if($("game").classList.contains("active")){move(dt);pickups.forEach((p,i)=>{if(!collected.has(i)&&Math.hypot(player.x-p.x,player.y-p.y)<22){collected.add(i);stars++;}});npcNear=Math.hypot(player.x-395,player.y-190)<48;draw();if(stars>=3&&npcNear)$("talk").textContent="HADIAH";else $("talk").textContent=npcNear?"BICARA":"INTERAKSI"}requestAnimationFrame(loop)}
function talk(){if(npcNear){$("speaker").textContent="Mira";$("dialogText").textContent=stars>=3?"Kamu berhasil mengumpulkan semua bintang! Ada satu kejutan lagi... Selamat ulang tahun! ❤️":"Hai, "+player.name+"! Ada tiga bintang ajaib tersembunyi di sekitar desa. Bisa bantu kumpulkan?";$("dialog").classList.remove("hidden");}else if(stars>=3){$("speaker").textContent="Mira";$("dialogText").textContent="Terima kasih sudah menyelesaikan petualangan ini. Selamat ulang tahun! ❤️";$("dialog").classList.remove("hidden")}}
$("talk").onclick=talk;$("action").onclick=()=>{if(npcNear)talk();else {pickups.forEach((p,i)=>{if(!collected.has(i)&&Math.hypot(player.x-p.x,player.y-p.y)<38){collected.add(i);stars++}});draw()}};
$("closeDialog").onclick=()=>{$("dialog").classList.add("hidden");if(stars>=3&&npcNear){show("ending");$("dialog").classList.add("hidden")}};
document.querySelectorAll("[data-dir]").forEach(b=>{let d=b.dataset.dir;b.addEventListener("pointerdown",e=>{e.preventDefault();keys[d]=true});["pointerup","pointerleave","pointercancel"].forEach(ev=>b.addEventListener(ev,()=>keys[d]=false))});
window.addEventListener("keydown",e=>{keys[e.key]=true});window.addEventListener("keyup",e=>keys[e.key]=false);
$("again").onclick=()=>{stars=0;collected.clear();player.x=320;player.y=230;show("game");draw()};
previewDraw();draw();requestAnimationFrame(loop);
})();