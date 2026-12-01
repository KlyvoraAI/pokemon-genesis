// Tile IDs: 0 grass, 1 path, 2 tree, 3 water, 4 flowers, 5 sign, 6 house wall, 7 roof.
export const TILE = { GRASS:0, PATH:1, TREE:2, WATER:3, FLOWERS:4, SIGN:5, WALL:6, ROOF:7 };
export const WORLD = {
  name: "Cloverfield Village",
  width: 30, height: 20,
  // 30 columns x 20 rows. Keep maps data-driven so the region can grow safely.
  rows: [
    "222222222222222222222222222222",
    "200000000000000000000000000002",
    "200004000000000000000004000002",
    "200000000000000000000000000002",
    "200000000000000000000000000002",
    "200000000000000000000000000002",
    "200000000000000000000000000002",
    "200000000000000000000000000002",
    "200000000000000000000000000002",
    "200000000000000000000000000002",
    "200000000000000000000000000002",
    "200000000000000000000000000002",
    "200000000000000000000000000002",
    "200000000000000000000000000002",
    "200000000000000000000000000002",
    "200000000000000000000000000002",
    "200000000000000000000000000002",
    "200000000000000000000000000002",
    "222222222222222222222222222222",
    "222222222222222222222222222222"
  ].map(row => row.split("").map(Number)),
  paths: [
    {x:13,y:8,w:4,h:9}, {x:8,y:13,w:14,h:3}, {x:13,y:5,w:4,h:4}
  ],
  water: [{x:3,y:3,w:5,h:3},{x:22,y:3,w:4,h:3}],
  buildings: [{x:10,y:5,w:4,h:3,kind:"lab"},{x:18,y:5,w:4,h:3,kind:"home"}],
  signs: [{x:15,y:15,text:"CLOVERFIELD VILLAGE\\nA quiet place at the edge of a big world."}],
  npcs: [
    {id:"guide",x:16,y:11,name:"Mira",color:"#e5a4a0",text:["Hey, new face! Welcome to Cloverfield Village.","The world beyond the village is full of Pokémon.","Professor Rowan is waiting at the research lab to the north."]},
    {id:"neighbor",x:8,y:14,name:"Neighbor",color:"#e7c36e",text:["The old trail to the west is full of tall grass.","You never know what you'll find out there!"]}
  ],
  spawn: {x:15,y:16}
};
export function tileAt(x,y) {
  if (x<0 || y<0 || x>=WORLD.width || y>=WORLD.height) return TILE.TREE;
  if (WORLD.water.some(r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h)) return TILE.WATER;
  if (WORLD.buildings.some(r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h)) return TILE.WALL;
  if (WORLD.paths.some(r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h)) return TILE.PATH;
  if (WORLD.signs.some(s=>s.x===x&&s.y===y)) return TILE.SIGN;
  if ((x*7+y*11)%31===0) return TILE.FLOWERS;
  if (x===0||y===0||x===WORLD.width-1||y===WORLD.height-1) return TILE.TREE;
  return TILE.GRASS;
}
export function isBlocked(x,y) {
  const t=tileAt(x,y);
  return t===TILE.TREE||t===TILE.WATER||t===TILE.WALL||t===TILE.SIGN;
}
