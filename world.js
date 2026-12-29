// Mossbell Village — first playable location in Pokémon Genesis.
export const TILE = { GRASS:0, PATH:1, TREE:2, WATER:3, FLOWERS:4, SIGN:5, WALL:6 };
export const WORLD = {
  name: "Mossbell Village",
  width: 36, height: 24,
  spawn: { x: 17, y: 19 },
  // The village sits beside the eastern edge of the region's largest forest.
  paths: [
    {x:15,y:8,w:5,h:14},
    {x:8,y:14,w:20,h:4},
    {x:4,y:8,w:8,h:3},
    {x:23,y:8,w:8,h:3},
    {x:14,y:5,w:7,h:5}
  ],
  water: [{x:2,y:3,w:5,h:3}],
  buildings: [
    {id:"player-home",name:"Your Home",x:7,y:6,w:4,h:3,kind:"home",text:"This is your home. Your adventure in the Aldera Region begins here."},
    {id:"maple-lab",name:"Professor Maple's Laboratory",x:15,y:3,w:7,h:4,kind:"lab",text:"Professor Maple's laboratory. Her research focuses on Pokémon habitats and how they adapt to their environments."},
    {id:"rival-home",name:"Rival's Home",x:25,y:6,w:4,h:3,kind:"home",text:"Your rival's home. You've known each other for years."},
    {id:"cottage-west",name:"Village Home",x:3,y:11,w:3,h:3,kind:"home",text:"A small, peaceful home. You can hear someone moving around inside."},
    {id:"cottage-east",name:"Village Home",x:30,y:12,w:3,h:3,kind:"home",text:"A cozy village home with flower boxes beneath the windows."},
    {id:"cottage-south",name:"Village Home",x:9,y:19,w:3,h:3,kind:"home",text:"A quiet home near the southern edge of the village."}
  ],
  signs: [
    {x:17,y:22,text:"MOSSBELL VILLAGE\nA peaceful home beside the great forest."},
    {x:33,y:16,text:"BROOKMERE TOWN\nThe road east leads toward Brookmere."}
  ],
  npcs: [
    {id:"rival",x:23,y:10,name:"Christina / Jaxon",color:"#d69a63",text:["There you are! I've been waiting for you.","Come on. Professor Maple wanted us to stop by her lab today.","I bet she's finally ready to show us something exciting!"]},
    {id:"villager-west",x:8,y:15,name:"Village Resident",color:"#8cba9b",text:["It's always peaceful here in Mossbell.","The forest just beyond the village is full of Pokémon."]},
    {id:"villager-east",x:28,y:17,name:"Village Resident",color:"#c58eb2",text:["Professor Maple has spent years studying Pokémon habitats.","She says every Pokémon has a place where it feels at home."]},
    {id:"maple",x:18,y:8,name:"Professor Maple",color:"#e7c6a0",text:["Oh, hello! It's lovely to see you.","I've been preparing something special for you and your friend.","When you're both ready, come visit me inside the laboratory!"]}
  ],
  exit:{x:34,y:17,name:"Brookmere Road"}
};
export function tileAt(x,y) {
  if (x<0 || y<0 || x>=WORLD.width || y>=WORLD.height) return TILE.TREE;
  if (WORLD.buildings.some(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)) return TILE.WALL;
  if (WORLD.water.some(r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h)) return TILE.WATER;
  if (WORLD.signs.some(s=>s.x===x&&s.y===y)) return TILE.SIGN;
  if (WORLD.paths.some(r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h)) return TILE.PATH;
  if (x<2||y<2||x>WORLD.width-3||y>WORLD.height-3) return TILE.TREE;
  if ((x*7+y*11)%37===0 || (x*13+y*5)%53===0) return TILE.FLOWERS;
  return TILE.GRASS;
}
export function isBlocked(x,y) {
  const t=tileAt(x,y);
  return t===TILE.TREE||t===TILE.WATER||t===TILE.WALL||t===TILE.SIGN;
}
