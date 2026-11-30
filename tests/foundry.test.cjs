const assert=require('node:assert/strict');const F=require('../foundry-model.js');
const close=(a,b,e=1e-6)=>assert(Math.abs(a-b)<e,`${a} != ${b}`);
let s=F.create();F.add(s,'Cu',.9);F.add(s,'Sn',.1);close(F.mass(s),1);close(F.composition(s)[0].percent,90);assert.equal(F.identify(s.charge).id,'bronze');assert.throws(()=>F.add(s,'Cu',2));assert.throws(()=>F.add(s,'X',.1));assert.throws(()=>F.add(s,'Cu',NaN));assert.throws(()=>F.pour(s));
// Exact energy plateau for pure copper.
let c=F.create();F.add(c,'Cu',1);c.energy=F.solidEnergy(c,1085)+205*.5;let p=F.phase(c);close(p.temperature,1085);close(p.liquid,.5);F.add(c,'Sn',.5);assert(F.phase(c).temperature<1085,'Cold additions consume heat');close(F.mass(c),1.5);
// Power actually adds energy; melting does not instantaneously identify/convert charge.
s.power=100;s.stir=true;for(let i=0;i<2200;i++)F.tick(s,.2);assert(F.phase(s).liquid>.98);assert(s.homogeneity>.85);close(s.charge.Cu,.9);close(s.charge.Sn,.1);const beforeEnergy=s.energy;const cast=F.pour(s);assert.equal(cast.result.id,'bronze');close(cast.mass,1);assert.equal(F.mass(s),0);assert.equal(s.power,0);assert.throws(()=>F.pour(s));assert.throws(()=>F.add(s,'Cu',.1));
for(let i=0;i<3000;i++)F.tick(s,.2);assert.equal(cast.stage,'ready');assert(F.validate(JSON.parse(JSON.stringify(s))));close(cast.mass,1);assert(s.energy<beforeEnergy);
// A hot mixture cannot be poured before homogenization.
c=F.create();F.add(c,'Cu',.5);F.add(c,'Sn',.5);c.energy=F.solidEnergy(c,1200);assert.throws(()=>F.pour(c),/перемешай/);assert.equal(F.identify(c.charge).id,'custom');
for(const [charge,id]of [[{Cu:.9,Sn:.1},'bronze'],[{Cu:.7,Zn:.3},'brass'],[{Au:.5,Ag:.5},'electrum'],[{Cu:.92,Al:.08},'albronze'],[{Fe:1},'Fe'],[{Cu:.7,Sn:.1,Al:.2},'custom']])assert.equal(F.identify(charge).id,id);
// Opening lid increases cooling losses.
let a=F.create(),b=F.create();a.energy=b.energy=F.solidEnergy(a,1000);b.lid=false;F.tick(a,1);F.tick(b,1);assert(a.energy>b.energy);assert.throws(()=>F.tick(a,100));
assert(!F.validate({...s,power:NaN}));assert(!F.validate({...s,charge:{X:1}}));assert(!F.validate({...s,cast:{...s.cast,mass:99}}));assert(!F.validate({...s,cast:{...s.cast,result:{id:'bronze',name:'tampered'}}}));
// Phase and energy inversion across each component transition, including mixed plateaus.
for(const id of Object.keys(F.metals)){let z=F.create();F.add(z,id,1);for(const t of [20,100,F.metals[id].melt-1,F.metals[id].melt+1,1700]){z.energy=F.solidEnergy(z,t);close(F.phase(z).temperature,t,1e-4)}}
let z=F.create();F.add(z,'Cu',1);F.add(z,'Sn',1);for(const t of [20,231,233,500,1084,1086,1800]){z.energy=F.solidEnergy(z,t);close(F.phase(z).temperature,t,1e-4)}
console.log('PASS: mass conservation, composition, heat/phase plateaus, cold loading, four alloys, homogenization, pour, cooling, lid losses, save validation');
