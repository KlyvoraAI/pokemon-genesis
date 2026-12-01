import { WORLD, TILE, tileAt, isBlocked } from "./world.js";

const canvas=document.querySelector("#game"), ctx=canvas.getContext("2d");
const dialog=document.querySelector("#dialog"), dialogText=document.querySelector("#dialogText");
const menu=document.querySelector("#menu"), menuInfo=document.querySelector("#menuInfo");
const toast=document.querySelector("#toast"), saveState=document.querySelector("#saveState");
const SIZE=16, SCALE=2, VIEW_W=15, VIEW_H=10;
let player={x:WORLD.spawn.x,y:WORLD.spawn.y,dir:"down",moving:false};
let dialogLines=[], dialogIndex=0, toastTimer=null, menuOpen=false;
const held=new Set();
const saveKey="pokemon-genesis-save-v1";

function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function drawTile(id,px,py,x,y){
  const s=SIZE;
  if(id===TILE.GRASS){rect(px,py,s,s,"#70ad59");rect(px+2,py+4,2,2,"#8cc66a");rect(px+11,py+11,2,2,"#57954c");}
  if(id===TILE.PATH){rect(px,py,s,s,"#c6a66d");rect(px+3,py+4,2,2,"#d8bd88");rect(px+11,py+10,2,2,"#a8895c");}
  if(id===TILE.TREE){rect(px,py,s,s,"#426f48");rect(px+2,py+1,12,10,"#2d7847");rect(px+4,py+3,8,7,"#398b50");rect(px+6,py+10,4,6,"#76583c");rect(px+3,py+5,2,2,"#69a95b");}
  if(id===TILE.WATER){rect(px,py,s,s,"#3d8fb0");rect(px+2,py+4,6,1,"#9bd9df");rect(px+9,py+11,5,1,"#6cb9cf");}
  if(id===TILE.FLOWERS){rect(px,py,s,s,"#70ad59");rect(px+5,py+5,3,3,"#f5e28a");rect(px+4,py+4,2,2,"#fff2bf");rect(px+10,py+10,2,2,"#e9a6c5");}
  if(id===TILE.SIGN){rect(px,py,s,s,"#c6a66d");rect(px+4,py+3,8,7,"#8b603e");rect(px+5,py+4,6,5,"#e4c68a");rect(px+7,py+10,2,5,"#76583c");}
  if(id===TILE.WALL){rect(px,py,s,s,"#d9c7a0");rect(px,py+7,s,1,"#b59d76");rect(px+7,py,1,s,"#b59d76");}
}
function drawHouse(){
  for(const b of WORLD.buildings){
    const px=(b.x-cameraX())*SIZE,py=(b.y-cameraY())*SIZE;
    rect(px-2,py-5,b.w*SIZE+4,9,"#603d43");rect(px+2,py-4,b.w*SIZE-4,7,b.kind==="lab"?"#a94f4c":"#6b555b");
    rect(px+4,py+2,b.w*SIZE-8,b.h*SIZE-2,"#e0c99e");
    rect(px+12,py+16,18,24,"#74513c");rect(px+14,py+18,14,12,"#a9d4dc");
    rect(px+42,py+16,12,12,"#9acbd4");rect(px+44,py+18,8,8,"#d9f1e9");
  }
}
function cameraX(){return Math.max(0,Math.min(WORLD.width-VIEW_W,player.x-Math.floor(VIEW_W/2)))}
function cameraY(){return Math.max(0,Math.min(WORLD.height-VIEW_H,player.y-Math.floor(VIEW_H/2)))}
function drawCharacter(x,y,color,isPlayer=false,dir="down"){
  const px=(x-cameraX())*SIZE,py=(y-cameraY())*SIZE;
  // Original placeholder pixel-art people; replaceable with sprite sheets later.
  rect(px+4,py+2,8,5,"#e8b98b");rect(px+3,py,10,4,isPlayer?"#28394f":"#684a39");
  rect(px+3,py+7,10,7,color);rect(px+2,py+8,3,5,"#e8b98b");rect(px+11,py+8,3,5,"#e8b98b");
  rect(px+4,py+14,3,2,"#34435a");rect(px+9,py+14,3,2,"#34435a");
  if(dir==="up")rect(px+6,py+3,4,1,"#28394f");else {rect(px+5,py+4,1,1,"#293442");rect(px+10,py+4,1,1,"#293442");}
}
function render(){
  rect(0,0,canvas.width,canvas.height,"#70ad59");
  for(let y=0;y<VIEW_H;y++)for(let x=0;x<VIEW_W;x++){
    const wx=x+cameraX(),wy=y+cameraY();drawTile(tileAt(wx,wy),x*SIZE,y*SIZE,wx,wy);
  }
  drawHouse();
  for(const npc of WORLD.npcs)drawCharacter(npc.x,npc.y,npc.color,false);
  drawCharacter(player.x,player.y,"#527eb7",true,player.dir);
  // location label
  rect(8,8,144,23,"#13283bdc");ctx.fillStyle="#f3e5b7";ctx.font="bold 10px monospace";ctx.fillText(WORLD.name.toUpperCase(),15,23);
}
function showToast(msg){toast.textContent=msg;toast.classList.remove("hidden");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.add("hidden"),1700)}
function startDialog(lines){dialogLines=lines;dialogIndex=0;dialogText.textContent=lines[0];dialog.classList.remove("hidden")}
function advanceDialog(){if(dialog.classList.contains("hidden"))return;dialogIndex++;if(dialogIndex>=dialogLines.length){dialog.classList.add("hidden");return}dialogText.textContent=dialogLines[dialogIndex]}
function nearestTarget(){
  const d={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[player.dir];
  const x=player.x+d[0],y=player.y+d[1];
  const npc=WORLD.npcs.find(n=>n.x===x&&n.y===y);
  if(npc)return npc;
  const sign=WORLD.signs.find(s=>s.x===x&&s.y===y);
  if(sign)return sign;
  const building=WORLD.buildings.find(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h);
  if(building)return {text:building.kind==="lab"?"The research lab is closed for the moment. Professor Rowan must be inside.":"A cozy home. Someone is humming inside."};
  return null;
}
function interact(){if(!dialog.classList.contains("hidden")){advanceDialog();return}const target=nearestTarget();if(!target){showToast("There's nothing to interact with here.");return}if(target.text)startDialog([target.text]);else startDialog(target.text)}
function move(dir){
  if(menuOpen||!dialog.classList.contains("hidden"))return;
  player.dir=dir;const d={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[dir];
  const nx=player.x+d[0],ny=player.y+d[1];
  if(!isBlocked(nx,ny)&&!WORLD.npcs.some(n=>n.x===nx&&n.y===ny)){player.x=nx;player.y=ny;render()}
}
function toggleMenu(force){menuOpen=force??!menuOpen;menu.classList.toggle("hidden",!menuOpen)}
function saveGame(){localStorage.setItem(saveKey,JSON.stringify({player,region:WORLD.name,version:1}));saveState.textContent="SAVED";showToast("Game saved in this browser.");}
function loadGame(){try{const data=JSON.parse(localStorage.getItem(saveKey));if(data?.player){player={...player,...data.player};saveState.textContent="SAVE FOUND"}}catch{}}
function keyDown(e){
  const key=e.key.toLowerCase();if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(key))e.preventDefault();
  if(key==="escape"||key==="x"){toggleMenu();return}
  if(key===" "||key==="enter"||key==="z"){interact();return}
  const dirs={arrowup:"up",w:"up",arrowdown:"down",s:"down",arrowleft:"left",a:"left",arrowright:"right",d:"right"};
  if(dirs[key])move(dirs[key]);
}
document.addEventListener("keydown",keyDown);
document.querySelectorAll("[data-dir]").forEach(b=>{const dir=b.dataset.dir;b.addEventListener("pointerdown",e=>{e.preventDefault();move(dir)})});
document.querySelector("#interactButton").addEventListener("click",interact);
document.querySelector("#menuButton").addEventListener("click",()=>toggleMenu());
document.querySelector("#saveButton").addEventListener("click",saveGame);
document.querySelector("#dialogNext").addEventListener("click",advanceDialog);
menu.querySelectorAll("[data-menu]").forEach(b=>b.addEventListener("click",()=>{
  const action=b.dataset.menu;
  if(action==="close"){toggleMenu(false);return}
  menuInfo.textContent=action==="team"?"Your Pokémon team will appear here once you receive your first partner.":action==="bag"?"Your Bag is empty. Items and Poké Balls will be added in a later development phase.":"You are in Cloverfield Village, in the heart of the Aldera Region.";
}));
loadGame();render();
startDialog(["Welcome to Pokémon Genesis!","Your adventure begins in Cloverfield Village, a small settlement in the original Aldera Region.","Use the arrow keys or WASD to move. Press Space or Enter to talk to people and inspect objects."]);
