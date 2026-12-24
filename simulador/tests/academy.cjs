const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const course=require('../public_html/academy.json');
const nodes={};
const element=id=>nodes[id]??={querySelector(q){return q==='.lab'?element('lab'):null},value:'',focus(){},scrollIntoView(){},querySelectorAll(){return []}};
const sandbox={URL,document:{getElementById:element},window:{pilotAPI:{user:()=>null},addEventListener(){},scrollTo(){}},location:{hash:''},localStorage:{setItem(){}},assert,course,console};
const source=fs.readFileSync(__dirname+'/../public_html/academy.js','utf8');
const labSource=fs.readFileSync(__dirname+'/../public_html/lab.js','utf8');
const plates=fs.readFileSync(__dirname+'/../public_html/plates.js','utf8');
vm.runInNewContext(plates+labSource+'\n'+source.slice(0,source.lastIndexOf('run(load)'))+`
levels=course.levels;lessons=course.lessons;ids=Object.keys(lessons);local=data={done:[],passed:[],attempts:[]};
assert.equal(ids.length,39);
assert.equal(levels.length,6);
intro();topicPage();
for(const id of ids){
 const pins=platePoints[id].map((_,i)=>({dataset:{pin:String(i)},setAttribute(key,v){this.pressed=v}}));
 root.querySelectorAll=q=>q==="[data-pin]"?pins:[];
 const item=lessons[id];lesson(id);
 for(const pin of pins){pin.onclick();assert.equal(pin.pressed,"true");assert($("meaning").innerHTML.includes(esc(platePoints[id][+pin.dataset.pin][0])))}
 assert(root.innerHTML.includes('assets/academy/'+id+'.svg'));
 assert(plateEntries(id,item).length>=2);
 assert.equal(plateEntries(id,item).length,platePoints[id].length);
 assert(labs.interactive[id]||labs.targets[id],id);
 assert(!root.innerHTML.includes('Pruébalo en el simulador'));
 let last=-1;
 for(const part of ['1. Explicación del tema',esc(item.body),'2. Ejemplo resuelto',esc(item.example),'3. Práctica','id="judgement"','4. Examen de la lección','#examen/lesson:'+id]){
  const pos=root.innerHTML.indexOf(part);assert(pos>last,id+' '+part);last=pos
 }
 assert(item.refs.length&&item.refs.every(r=>r[1].startsWith('https://')));
 assert.equal(new Set(item.terms.map(t=>t[0])).size,5);
 assert.equal(questions('lesson:'+id).length,5);
}
for(const [id,lab] of Object.entries(labs.interactive)){
 let reachable=false;
 const check=(v=[])=>{
 if(v.length===lab.controls.length){if(lab.ok(...v))reachable=true;return}
 const [,low,high,step]=lab.controls[v.length];
 for(let n=low;n<=high&&!reachable;n+=step)check([...v,n]);
 };
 check();assert(reachable,id);
 for(const index of [1,2,4])assert(!/NaN|undefined|Infinity/.test(lab.draw(...lab.controls.map(c=>c[index]))),id)
}
assert(labs.section('l1_3',lessons.l1_3).includes('fuerzas.mp4'));
assert(labs.section('l1_2',lessons.l1_2).includes('data-zone'));
assert(!labs.section('l1_2',lessons.l1_2).includes('herramientas.html'));
assert(labs.section('l4_4',{...lessons.l4_4,video:'https://youtu.be/ABCDEFGHIJK'}).includes('data-film'));
for(let n=1;n<=6;n++){
 level(n);assert.equal(groups(n).length,2);
 for(const g of groups(n)){
 const key=entries(n).find(k=>lessons[k].group===g);
 assert.equal(questions('module:'+key).length,15)
 }
 assert.equal(questions('level:'+n).length,25)
}
for(let i=0;i<50;i++)assert.equal(new Set(questions('final').map(x=>x.join('/'))).size,50);
connected=true;examine('final');assert(root.innerHTML.includes('Iniciar sesión'));
connected=false;examine('final');
progress();assert(!root.innerHTML.includes('Imprimir o guardar'));
data.done=ids;data.passed=['final',...levels.map((_,i)=>'level:'+(i+1))];progress();
assert(root.innerHTML.includes('Imprimir o guardar'));
console.log('OK: 39 lessons, 12 modules, 6 levels, 50-question final and certificate gate');
`,sandbox);
