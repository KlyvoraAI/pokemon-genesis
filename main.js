import { WORLD, TILE, tileAt, isBlocked } from "./world.js";

const canvas=document.querySelector("#game"), ctx=canvas.getContext("2d");
const dialog=document.querySelector("#dialog"), dialogText=document.querySelector("#dialogText");
const menu=document.querySelector("#menu"), menuInfo=document.querySelector("#menuInfo");
const toast=document.querySelector("#toast"), saveState=document.querySelector("#saveState");
const SIZE=16, VIEW_W=30, VIEW_H=20;
let player={x:WORLD.spawn.x,y:WORLD.spawn.y,dir:"up"};
let dialogLines=[], dialogIndex=0, toastTimer=null, menuOpen=false;
const saveKey="pokemon-genesis-save-v2";

function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function cameraX(){return Math.max(0,Math.min(WORLD.width-VIEW_W,player.x-Math.floor(VIEW_W/2)))}
function cameraY(){return Math.max(0,Math.min(WORLD.height-VIEW_H,player.y-Math.floor(VIEW_H/2)))}
function drawTile(id,px,py,x,y){
  if(id===TILE.GRASS){rect(px,py,SIZE,SIZE,"#78ad60");if((x*7+y*11)%5===0)rect(px+4,py+8,2,3,"#91c876");if((x+y)%7===0)rect(px+12,py+3,1,2,"#548d4d");}
  if(id===TILE.PATH){rect(px,py,SIZE,SIZE,"#c6aa78");rect(px+3,py+4,2,2,"#ddc796");rect(px+11,py+10,2,2,"#ad8e61");}
  if(id===TILE.TREE){rect(px,py,SIZE,SIZE,"#47764c");rect(px+1,py+1,14,11,"#286b40");rect(px+3,py+2,10,8,"#39864c");rect(px+6,py+10,4,6,"#755338");}
  if(id===TILE.WATER){rect(px,py,SIZE,SIZE,"#438eae");rect(px+2,py+4,7,1,"#a4dce3");rect(px+9,py+11,5,1,"#75c3d4");}
  if(id===TILE.FLOWERS){rect(px,py,SIZE,SIZE,"#78ad60");rect(px+5,py+5,3,3,"#f5df83");rect(px+10,py+10,2,2,"#e9a6c5");}
  if(id===TILE.SIGN){rect(px,py,SIZE,SIZE,"#c6aa78");rect(px+4,py+2,8,8,"#8b603e");rect(px+5,py+3,6,6,"#e8d29b");rect(px+7,py+10,2,6,"#76583c");}
  if(id===TILE.WALL){rect(px,py,SIZE,SIZE,"#c8b18b");rect(px,py+7,SIZE,1,"#aa906c");}
}
function drawBuilding(b){
  const px=(b.x-cameraX())*SIZE, py=(b.y-cameraY())*SIZE;
  const w=b.w*SIZE,h=b.h*SIZE;
  rect(px-3,py-5,w+6,11,"#493c38");
  rect(px,py-5,w,9,b.kind==="lab"?"#8e5b50":"#745044");
  rect(px+3,py+3,w-6,h-3,b.kind==="lab"?"#e2d5b7":"#dfc69c");
  rect(px+6,py+8,5,Math.max(6,h-12),"#b69b75");
  rect(px+w/2-5,py+h-17,10,17,"#74503a");
  rect(px+w/2-3,py+h-15,6,8,"#b8d9d8");
  if(b.w>=4){rect(px+8,py+12,8,7,"#9acbd2");rect(px+w-16,py+12,8,7,"#9acbd2");}
  if(b.kind==="lab"){rect(px+w/2-7,py-10,14,5,"#d9e6df");rect(px+w/2-4,py-9,8,3,"#6c9f9b");}
  // Front step and door are visible from the path.
  rect(px+w/2-7,py+h,14,3,"#9b815f");
}
function drawCharacter(x,y,color,isPlayer=false,dir="down"){
  const px=(x-cameraX())*SIZE,py=(y-cameraY())*SIZE;
  rect(px+4,py+2,8,5,"#e8b98b");
  rect(px+3,py,10,4,isPlayer?"#28394f":"#60463b");
  rect(px+3,py+7,10,7,color);
  rect(px+2,py+8,3,5,"#e8b98b");rect(px+11,py+8,3,5,"#e8b98b");
  rect(px+4,py+14,3,2,"#34435a");rect(px+9,py+14,3,2,"#34435a");
  if(dir==="up")rect(px+6,py+3,4,1,"#28394f");
  else {rect(px+5,py+4,1,1,"#293442");rect(px+10,py+4,1,1,"#293442");}
}
function render(){
  rect(0,0,canvas.width,canvas.height,"#78ad60");
  for(let y=0;y<VIEW_H;y++)for(let x=0;x<VIEW_W;x++){
    const wx=x+cameraX(),wy=y+cameraY();
    drawTile(tileAt(wx,wy),x*SIZE,y*SIZE,wx,wy);
  }
  // Forest canopy frames the village, with a softer clearing around homes.
  for(const b of WORLD.buildings)drawBuilding(b);
  for(const npc of WORLD.npcs)drawCharacter(npc.x,npc.y,npc.color,false);
  drawCharacter(player.x,player.y,"#527eb7",true,player.dir);
  rect(8,8,154,23,"#173026e8");ctx.fillStyle="#f5edcf";ctx.font="bold 10px monospace";ctx.fillText("MOSSBELL VILLAGE",15,23);
}
function showToast(msg){toast.textContent=msg;toast.classList.remove("hidden");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.add("hidden"),1800)}
function startDialog(lines){dialogLines=Array.isArray(lines)?lines:[lines];dialogIndex=0;dialogText.textContent=dialogLines[0];dialog.classList.remove("hidden")}
function advanceDialog(){if(dialog.classList.contains("hidden"))return;dialogIndex++;if(dialogIndex>=dialogLines.length){dialog.classList.add("hidden");return}dialogText.textContent=dialogLines[dialogIndex]}
function nearestTarget(){
  const d={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[player.dir];
  const x=player.x+d[0],y=player.y+d[1];
  const npc=WORLD.npcs.find(n=>n.x===x&&n.y===y);
  if(npc)return npc;
  const sign=WORLD.signs.find(s=>s.x===x&&s.y===y);
  if(sign)return {text:sign.text};
  const building=WORLD.buildings.find(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h);
  if(building)return {text:building.text};
  if(x>=WORLD.exit.x-1&&y===WORLD.exit.y)return {text:["The road to Brookmere continues east.","The next town will be available in a later development build."]};
  return null;
}
function interact(){
  if(!dialog.classList.contains("hidden")){advanceDialog();return}
  const target=nearestTarget();
  if(!target){showToast("There's nothing to interact with here.");return}
  if(target.id==="rival"){startDialog(target.text);return}
  if(target.name==="Professor Maple"){startDialog(target.text);return}
  if(target.text)startDialog(typeof target.text==="function"?target.text():target.text);
}
function move(dir){
  if(menuOpen||!dialog.classList.contains("hidden"))return;
  player.dir=dir;const d={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[dir];
  const nx=player.x+d[0],ny=player.y+d[1];
  if(!isBlocked(nx,ny)&&!WORLD.npcs.some(n=>n.x===nx&&n.y===ny)){
    player.x=nx;player.y=ny;render();
  }
}
function toggleMenu(force){menuOpen=force??!menuOpen;menu.classList.toggle("hidden",!menuOpen)}
function saveGame(){localStorage.setItem(saveKey,JSON.stringify({player,location:WORLD.name,version:2}));saveState.textContent="SAVED";showToast("Game saved in this browser.");}
function loadGame(){try{const data=JSON.parse(localStorage.getItem(saveKey));if(data?.player){player={...player,...data.player};saveState.textContent="SAVE FOUND"}}catch{}}
function keyDown(e){
  const key=e.key.toLowerCase();
  if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(key))e.preventDefault();
  if(key==="escape"||key==="x"){toggleMenu();return}
  if(key===" "||key==="enter"||key==="z"){interact();return}
  const dirs={arrowup:"up",w:"up",arrowdown:"down",s:"down",arrowleft:"left",a:"left",arrowright:"right",d:"right"};
  if(dirs[key])move(dirs[key]);
}
document.addEventListener("keydown",keyDown);
document.querySelectorAll("[data-dir]").forEach(b=>b.addEventListener("pointerdown",e=>{e.preventDefault();move(b.dataset.dir)}));
document.querySelector("#interactButton").addEventListener("click",interact);
document.querySelector("#menuButton").addEventListener("click",()=>toggleMenu());
document.querySelector("#saveButton").addEventListener("click",saveGame);
document.querySelector("#dialogNext").addEventListener("click",advanceDialog);
menu.querySelectorAll("[data-menu]").forEach(b=>b.addEventListener("click",()=>{
  const action=b.dataset.menu;
  if(action==="close"){toggleMenu(false);return}
  menuInfo.textContent=action==="team"?"You haven't received your first Pokémon yet.":action==="bag"?"Your Bag is empty. Your first Poké Balls will come later in Brookmere.":"Mossbell Village is your home, beside the eastern edge of the great forest.";
}));
loadGame();render();
startDialog(["Welcome to Pokémon Genesis!","Your adventure begins in Mossbell Village, a peaceful hometown beside the region's largest forest.","Explore the village, talk to its residents, and visit Professor Maple's laboratory. Use the arrow keys or WASD to move. Press Space or Enter to interact."]);
