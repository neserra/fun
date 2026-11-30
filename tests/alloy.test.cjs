// Headless checks of the exact browser simulation, without external dependencies.
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const elements=new Map();
function element(id){if(!elements.has(id))elements.set(id,{textContent:'',innerHTML:'',style:{},classList:{add(){},remove(){},toggle(){}},append(){},replaceChildren(){},setAttribute(){},getContext(){return {createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}},putImageData(){}}},getBoundingClientRect(){return {width:800,height:600}},value:6});return elements.get(id)}
const storage=new Map();
const context={console,Uint8Array,Float32Array,Uint8ClampedArray,Math,Date,JSON,Number,Set,Array,Error,document:{getElementById:element,createElement:()=>element(Math.random()),createTextNode:s=>s,querySelectorAll:()=>[],activeElement:{tagName:'BODY'}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},window:{addEventListener(){}},requestAnimationFrame(){},setTimeout(){},clearTimeout(){},confirm:()=>true};
vm.createContext(context);
const source=readFileSync('alloy.js','utf8').replace(/\}\)\(\);\s*$/,`globalThis.test={M,recipes,alloy,simulate,reset,put,liquid,paint,found,get grid(){return grid},get temp(){return temp},w,h};})();`);
vm.runInContext(source,context);
const t=context.test;
function pair(a,b,heat,expected){t.reset();t.put(20,20,a,heat);t.put(21,20,b,heat);t.alloy(20*t.w+20,20*t.w+21);assert.equal(t.grid[20*t.w+20],expected)}
pair(1,2,20,1); // No cold bronze.
pair(1,2,1200,14);
pair(1,3,1200,15);
pair(4,11,1600,16);
pair(6,7,1200,17);
pair(9,10,20,19);
pair(14,1,1200,14);
t.reset();t.put(30,30,12,2000);t.simulate();assert(t.grid.includes(21),'Hot sand becomes glass');
t.reset();t.put(30,30,9,150);t.simulate();assert(t.grid.includes(18),'Water boils');
t.reset();t.put(30,30,18,50);t.simulate();assert(t.grid.includes(9),'Steam condenses');
t.reset();t.put(30,30,13,20);for(let i=0;i<30;i++)t.simulate();assert.equal(t.grid[30*t.w+30],13,'Walls do not fall');
t.reset();t.put(30,30,1,20);t.simulate();assert.equal(t.grid[31*t.w+30],1,'Metal powder falls');
element('save').onclick();const saved=Array.from(t.grid);t.reset();element('load').onclick();assert.deepEqual(Array.from(t.grid),saved,'Save/load round trip');
assert.equal(t.found.size,6,'All six discoveries are attainable');
console.log('PASS: cold mixing, four alloys, seeded alloy, salt, glass, boiling, condensation, walls, gravity, save/load, six discoveries');
