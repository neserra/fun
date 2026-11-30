(()=>{'use strict';
const $=id=>document.getElementById(id),canvas=$('world'),ctx=canvas.getContext('2d',{alpha:false});
// Temperatures and contact reactions are intentionally simplified for play.
const M=[null,
{id:1,name:'Медь',symbol:'Cu',cat:0,color:[192,112,68],melt:1085,density:8.9,desc:'Тёплый металл. Основа бронзы и латуни. Смешивай в расплавленном виде.'},
{id:2,name:'Олово',symbol:'Sn',cat:0,color:[178,193,192],melt:232,density:7.3,desc:'Легкоплавкий металл. Добавь к расплавленной меди, чтобы получить бронзу.'},
{id:3,name:'Цинк',symbol:'Zn',cat:0,color:[137,164,183],melt:420,density:7.1,desc:'Голубоватый металл. Вместе с медью образует золотистую латунь.'},
{id:4,name:'Железо',symbol:'Fe',cat:0,color:[137,147,153],melt:1538,density:7.8,desc:'Прочный металл. Вода вызывает ржавчину; уголь в расплаве даёт сталь.'},
{id:5,name:'Алюминий',symbol:'Al',cat:0,color:[210,220,222],melt:660,density:2.7,desc:'Лёгкий серебристый металл. Плавится раньше меди и железа.'},
{id:6,name:'Золото',symbol:'Au',cat:0,color:[235,192,81],melt:1064,density:19.3,desc:'Тяжёлый благородный металл. Попробуй создать золотую отливку.'},
{id:7,name:'Серебро',symbol:'Ag',cat:0,color:[215,220,231],melt:962,density:10.5,desc:'Блестящий металл. Смешай расплав с золотом и получи электрум.'},
{id:8,name:'Никель',symbol:'Ni',cat:0,color:[164,177,145],melt:1455,density:8.9,desc:'Тугоплавкий металл зеленоватого оттенка. Экспериментируй с отливками.'},
{id:9,name:'Вода',symbol:'H₂O',cat:1,color:[66,133,186],melt:-1,density:1,desc:'Течёт и охлаждает. При 100 °C испаряется. Растворяет соль.'},
{id:10,name:'Соль',symbol:'NaCl',cat:1,color:[225,224,204],melt:801,density:2.1,desc:'Сыпучие кристаллы. При контакте с водой образуют солёную воду.'},
{id:11,name:'Уголь',symbol:'C',cat:1,color:[74,78,69],melt:3500,density:1.8,desc:'Загорается при 500 °C. В расплаве железа превращается в сталь.'},
{id:12,name:'Песок',symbol:'SiO₂',cat:1,color:[199,179,120],melt:1700,density:2.6,desc:'Зернистый материал. Сильный нагрев превращает его в стекло.'},
{id:13,name:'Кирпич',symbol:'▦',cat:2,color:[103,112,84],melt:99999,density:99,desc:'Неподвижная огнеупорная стенка. Рисуй тигли, перегородки и формы.'},
{id:14,name:'Бронза',symbol:'CuSn',color:[193,145,66],melt:950,density:8.7},
{id:15,name:'Латунь',symbol:'CuZn',color:[217,189,85],melt:930,density:8.5},
{id:16,name:'Сталь',symbol:'FeC',color:[173,188,190],melt:1450,density:7.8},
{id:17,name:'Электрум',symbol:'AuAg',color:[222,213,146],melt:1000,density:15},
{id:18,name:'Пар',symbol:'↑',color:[113,136,138],melt:-1,density:-1},
{id:19,name:'Солёная вода',symbol:'NaCl aq',color:[91,163,177],melt:-1,density:1.1},
{id:20,name:'Ржавчина',symbol:'Fe₂O₃',color:[152,77,41],melt:1565,density:5},
{id:21,name:'Стекло',symbol:'SiO₂',color:[132,181,156],melt:1400,density:2.5}];
const recipes=[{id:14,name:'Бронза',formula:'Cu + Sn → CuSn',hint:'Медь + олово · расплав'}, {id:15,name:'Латунь',formula:'Cu + Zn → CuZn',hint:'Медь + цинк · расплав'}, {id:16,name:'Сталь',formula:'Fe + C → FeC',hint:'Железо + уголь · расплав'}, {id:17,name:'Электрум',formula:'Au + Ag → AuAg',hint:'Золото + серебро · расплав'}, {id:19,name:'Солёная вода',formula:'H₂O + NaCl',hint:'Вода + соль · контакт'}, {id:21,name:'Стекло',formula:'SiO₂ + тепло',hint:'Песок · 1700 °C'}];
let found=new Set;try{found=new Set(JSON.parse(localStorage.getItem('alloy-discoveries')||'[]').filter(id=>recipes.some(r=>r.id===id)))}catch{}
let w=240,h=190,N=w*h,grid=new Uint8Array(N),temp=new Float32Array(N).fill(20),moved=new Uint8Array(N),selected=1,category=0,tool='draw',radius=6,paused=false,down=false,pointer=null,lastPoint=null,frames=0,exp=1,lastTime=0,acc=0;
const off=document.createElement('canvas');off.width=w;off.height=h;const ox=off.getContext('2d'),image=ox.createImageData(w,h);let logs=[];
function log(text){logs.unshift({text,time:new Date().toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})});logs=logs.slice(0,12);$('log').replaceChildren(...logs.map(l=>{const d=document.createElement('div'),t=document.createElement('time');t.textContent=l.time;d.append(t,document.createTextNode(l.text));return d}))}
function toast(text){$('toast').textContent=text;$('toast').classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('toast').classList.remove('show'),3200)}
function discover(id){if(found.has(id))return;found.add(id);try{localStorage.setItem('alloy-discoveries',JSON.stringify([...found]))}catch{}renderRecipes();const r=recipes.find(r=>r.id===id);if(r){toast('Открытие: '+r.name+'!');log('Открыто: '+r.name+' / '+r.formula)}}
function renderRecipes(){$('recipes').innerHTML=recipes.map((r,i)=>`<div class="recipe ${found.has(r.id)?'found':''}"><span class="recipe-icon">${found.has(r.id)?M[r.id].symbol:'◇'}</span><div><b>${r.name}</b><small>${found.has(r.id)?r.formula:r.hint}</small></div><span>${found.has(r.id)?'✓':String(i+1).padStart(2,'0')}</span></div>`).join('');$('discoveryCount').textContent=found.size+' / 6';$('progress').style.width=found.size/6*100+'%'}
function renderMaterials(){$('materials').innerHTML=M.filter(m=>m&&m.cat===category).map(m=>`<button class="material ${selected===m.id?'active':''}" data-id="${m.id}" style="--color:rgb(${m.color})"><span class="symbol">${m.symbol}</span><small>${String(m.id).padStart(2,'0')}</small><span class="name">${m.name}</span></button>`).join('');$('materialName').textContent=M[selected].name+' / '+M[selected].symbol;$('materialDesc').textContent=M[selected].desc;$('melting').textContent=selected===13?'Огнеупорный':M[selected].melt.toLocaleString('ru')+' °C'}
$('tabs').innerHTML=['Металлы','Вещества','Строить'].map((s,i)=>`<button data-cat="${i}" class="${i===0?'active':''}">${s}</button>`).join('');$('tabs').onclick=e=>{const b=e.target.closest('[data-cat]');if(!b)return;category=+b.dataset.cat;document.querySelectorAll('[data-cat]').forEach(t=>t.classList.toggle('active',t===b));renderMaterials()};$('materials').onclick=e=>{const b=e.target.closest('[data-id]');if(!b)return;selected=+b.dataset.id;setTool('draw');renderMaterials()};
function setTool(t){tool=t;document.querySelectorAll('[data-tool]').forEach(b=>b.classList.toggle('active',b.dataset.tool===t))}$('tools').onclick=e=>{const b=e.target.closest('[data-tool]');if(b)setTool(b.dataset.tool)};$('brush').oninput=e=>{$('brushValue').textContent=radius=+e.target.value};
function liquid(id,t){return id===9||id===19||id===18||(id!==13&&id!==21&&t>=M[id].melt)||(id===21&&t>=1400)}
function swap(a,b){let z=grid[a];grid[a]=grid[b];grid[b]=z;let t=temp[a];temp[a]=temp[b];temp[b]=t;moved[a]=moved[b]=1}
function put(x,y,id,t=20){if(x<0||x>=w||y<0||y>=h)return;let i=y*w+x;grid[i]=id;temp[i]=t}
function alloy(a,b){const x=grid[a],y=grid[b];let result=0;if((x===1&&y===2)||(x===2&&y===1))result=14;if((x===1&&y===3)||(x===3&&y===1))result=15;if((x===4&&y===11)||(x===11&&y===4))result=16;if((x===6&&y===7)||(x===7&&y===6))result=17;
// Existing alloy seeds absorb both source metals so a contact does not leave only a thin seam.
for(const [id,p,q] of [[14,1,2],[15,1,3],[16,4,11],[17,6,7]])if((x===id&&(y===p||y===q))||(y===id&&(x===p||x===q)))result=id;
if((result&&temp[a]>=M[x].melt&&temp[b]>=M[y].melt)||(result===16&&Math.max(temp[a],temp[b])>=1538)){grid[a]=grid[b]=result;discover(result);return}
if((x===9&&y===10)||(y===9&&x===10)||(x===19&&y===10)||(y===19&&x===10)){grid[a]=grid[b]=19;discover(19)}
if((x===4&&(y===9||y===19))&&Math.random()<.003){grid[a]=20}
}
function simulate(){moved.fill(0);for(let y=h-1;y>=0;y--){const dir=Math.random()<.5?1:-1;for(let k=0;k<w;k++){const x=dir===1?k:w-1-k,i=y*w+x;let id=grid[i];if(!id||moved[i])continue;
let t=temp[i];temp[i]+=(20-t)*.00015;
// A single pairwise heat transfer conserves energy before ambient losses.
let n=x<w-1?i+1:i;if(n!==i&&grid[n]){let dt=(temp[i]-temp[n])*.075;temp[i]-=dt;temp[n]+=dt;alloy(i,n)}
n=y<h-1?i+w:i;if(n!==i&&grid[n]){let dt=(temp[i]-temp[n])*.075;temp[i]-=dt;temp[n]+=dt;alloy(i,n)}
id=grid[i];t=temp[i];if((id===9||id===19)&&t>=100){grid[i]=18;id=18}if(id===18&&t<92){grid[i]=9;id=9}if(id===12&&t>=1700){grid[i]=21;id=21;discover(21)}if(id===11&&t>500){temp[i]=Math.min(2100,temp[i]+25);if(Math.random()<.006){grid[i]=0;continue}}if(id===13)continue;
const gas=id===18,dy=gas?-1:1,ny=y+dy;if(ny<0){grid[i]=0;continue}if(ny>=h)continue;
let below=i+dy*w;const canMove=j=>!grid[j]||(liquid(grid[j],temp[j])&&M[id].density>M[grid[j]].density&&Math.random()<.25);
if(canMove(below)){swap(i,below);continue}
// Solidified melts stay still; powders continue falling and piling.
if((id>=14&&id<=17||id===21)&&!liquid(id,t))continue;
let s=Math.random()<.5?-1:1,movedNow=false;for(const dx of [s,-s]){if(x+dx<0||x+dx>=w)continue;let j=below+dx;if(canMove(j)){swap(i,j);movedNow=true;break}}if(movedNow)continue;
if(liquid(id,t)){for(const dx of [s,-s]){if(x+dx<0||x+dx>=w)continue;let j=i+dx;if(!grid[j]){swap(i,j);break}}}
}}frames++}
function draw(){let count=0;const d=image.data;for(let i=0;i<N;i++){const id=grid[i],p=i*4,x=i%w,y=(i/w)|0;let r=12,g=18,b=14;if(x%12===0&&y%12===0){r=27;g=35;b=25}if(id){count++;const c=M[id].color,t=temp[i],noise=((i*17%13)-6)*1.5;let glow=Math.min(1,Math.max(0,(t-450)/1400));r=c[0]*(1-glow*.38)+255*glow*.65+noise;g=c[1]*(1-glow*.6)+117*glow+noise;b=c[2]*(1-glow*.7)+24*glow+noise;if(id===18){r*=.65;g*=.65;b*=.65}}d[p]=Math.min(255,r);d[p+1]=Math.min(255,g);d[p+2]=Math.min(255,b);d[p+3]=255}ox.putImageData(image,0,0);const box=canvas.getBoundingClientRect(),cw=Math.round(box.width*(devicePixelRatio||1)),ch=Math.round(box.height*(devicePixelRatio||1));if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}ctx.imageSmoothingEnabled=false;ctx.drawImage(off,0,0,canvas.width,canvas.height);if(pointer){ctx.strokeStyle=tool==='heat'?'#f5a45d':tool==='cool'?'#8acbdf':'#d5f59188';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(pointer.x/w*canvas.width,pointer.y/h*canvas.height,radius/w*canvas.width,radius/h*canvas.height,0,0,Math.PI*2);ctx.stroke();const i=Math.min(N-1,Math.max(0,Math.floor(pointer.y)*w+Math.floor(pointer.x)));$('probe').textContent=grid[i]?M[grid[i]].name+' · '+Math.round(temp[i])+' °C':'Воздух · 20 °C'}if(frames%8===0)$('particleCount').textContent=count.toLocaleString('ru')+' частиц'}
function paint(p,erase=false){const rr=radius;for(let y=Math.max(0,Math.floor(p.y-rr));y<Math.min(h,Math.ceil(p.y+rr));y++)for(let x=Math.max(0,Math.floor(p.x-rr));x<Math.min(w,Math.ceil(p.x+rr));x++){if((x-p.x)**2+(y-p.y)**2>rr*rr)continue;const i=y*w+x;if(erase||tool==='erase'){grid[i]=0;temp[i]=20}else if(tool==='heat'){if(grid[i]&&grid[i]!==13)temp[i]=Math.min(2500,temp[i]+90)}else if(tool==='cool'){if(grid[i])temp[i]=Math.max(-30,temp[i]-100)}else if(!grid[i]&&(selected===13||Math.random()<.32)){grid[i]=selected;temp[i]=20}}}
function position(e){let r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*w,y:(e.clientY-r.top)/r.height*h}}
let erasing=false;canvas.oncontextmenu=e=>e.preventDefault();canvas.onpointerdown=e=>{if(e.button!==0&&e.button!==2)return;e.preventDefault();down=true;erasing=e.button===2;pointer=position(e);lastPoint=pointer;canvas.setPointerCapture(e.pointerId);paint(pointer,erasing)};canvas.onpointermove=e=>{pointer=position(e);if(down){const start=lastPoint||pointer,dist=Math.hypot(pointer.x-start.x,pointer.y-start.y),steps=Math.max(1,Math.ceil(dist/Math.max(1,radius/2)));for(let k=1;k<=steps;k++)paint({x:start.x+(pointer.x-start.x)*k/steps,y:start.y+(pointer.y-start.y)*k/steps},erasing);lastPoint=pointer}};canvas.onpointerup=()=>{down=false;lastPoint=null};canvas.onpointercancel=()=>{down=false;lastPoint=null};canvas.onpointerleave=()=>{if(!down)pointer=null};window.addEventListener('blur',()=>{down=false;lastPoint=null});
function pause(){paused=!paused;$('pause').textContent=paused?'▶':'Ⅱ';$('pause').setAttribute('aria-label',paused?'Продолжить':'Пауза');$('simState').textContent=paused?'Симуляция на паузе':'Симуляция активна'}$('pause').onclick=pause;$('step').onclick=()=>{if(!paused)pause();simulate();draw()};
function reset(){grid.fill(0);temp.fill(20);exp++;$('experiment').textContent=String(exp).padStart(3,'0')}
$('clear').onclick=()=>{if(!grid.some(Boolean)||confirm('Очистить камеру? Открытия останутся в журнале.')){reset();log('Камера очищена');toast('Чистый лист. Новый эксперимент.')}};
function crucible(x,y,width,height){for(let yy=y;yy<y+height;yy++)for(let xx=x;xx<x+width;xx++)if(yy>y+height-5||xx<x+4||xx>=x+width-4)put(xx,yy,13)}
function demo(initial=false){reset();if(initial){exp=1;$('experiment').textContent='001'}crucible(22,99,87,65);crucible(135,112,80,52);for(let y=125;y<159;y++)for(let x=28;x<103;x++)if(Math.random()<.9)put(x,y,x<77?1:2,20);for(let y=140;y<159;y++)for(let x=141;x<209;x++)if(Math.random()<.8)put(x,y,12,20);log('Тигель готов: медь + олово');if(!initial){toast('Выбери «Нагреть» и прогрей оба металла до 1100 °C');setTool('heat');radius=16;$('brush').value=16;$('brushValue').textContent=16}}
$('demo').onclick=()=>demo();
$('save').onclick=()=>{try{localStorage.setItem('alloy-scene',JSON.stringify({version:1,w,h,grid:Array.from(grid),temp:Array.from(temp),exp}));toast('Эксперимент сохранён в браузере');log('Снимок камеры сохранён')}catch{toast('Не удалось сохранить: хранилище браузера недоступно')}};
$('load').onclick=()=>{try{const s=JSON.parse(localStorage.getItem('alloy-scene'));if(!s){toast('Пока нет сохранённого эксперимента');return}if(s.version!==1||s.w!==w||s.h!==h||!Array.isArray(s.grid)||s.grid.length!==N||!Array.isArray(s.temp)||s.temp.length!==N||!s.grid.every(v=>Number.isInteger(v)&&v>=0&&v<M.length)||!s.temp.every(v=>Number.isFinite(v)&&v>=-30&&v<=3500))throw Error();grid.set(s.grid);temp.set(s.temp);exp=Number.isInteger(s.exp)?s.exp:1;$('experiment').textContent=String(exp).padStart(3,'0');log('Эксперимент восстановлен');toast('Камера восстановлена')}catch{toast('Не удалось прочитать сохранение')}};
$('help').onclick=()=>$('helpDialog').showModal();$('closeHelp').onclick=$('startHelp').onclick=()=>$('helpDialog').close();window.onkeydown=e=>{if($('helpDialog').open||/INPUT|TEXTAREA|BUTTON/.test(document.activeElement.tagName))return;if(e.code==='Space'){e.preventDefault();pause()}if(['1','2','3','4'].includes(e.key))setTool(['draw','heat','cool','erase'][+e.key-1])};
function loop(now){acc+=Math.min(100,now-lastTime);lastTime=now;let steps=0;while(acc>=1000/30&&steps<3){if(down&&pointer)paint(pointer,erasing);if(!paused)simulate();acc-=1000/30;steps++}draw();requestAnimationFrame(loop)}renderMaterials();renderRecipes();demo(true);requestAnimationFrame(loop);
})();
