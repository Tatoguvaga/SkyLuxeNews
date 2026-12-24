const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const load=f=>fs.readFileSync(__dirname+'/../public_html/'+f,'utf8');
const nodes={};
const mock={document:{querySelectorAll:()=>[],getElementById:id=>nodes[id]??={value:''}},location:{hash:''},window:{addEventListener(){}},assert,console};
vm.runInNewContext(load('tools.js')+`
const {metar,routes,distance,airportNames}=flightModule;
assert.equal(tools.length,18);
assert.equal(airportNames.length,50);
assert.equal(($('catalog').innerHTML.match(/data-open=/g)||[]).length,18);
for(const [i,t] of tools.entries()){
 let args=t.fields.map(([,d])=>Array.isArray(d)?d[0]:d);
 const res=t.calc(i===8?[sample]:args);
 assert(!/NaN|undefined|Infinity/.test(JSON.stringify(res)),t.title);
 assert(t.icon&&t.lesson.length&&Number.isFinite(exercise(i)[1]),t.title);
}
assert.equal(tools[0].calc([9000,3000,150,3])['Inicio del descenso'],'18,84 NM antes');
assert.equal(tools[6].calc([150,10,1000])['Régimen vertical'],'−796 ft/min');
assert.equal(tools[7].calc(['NM',1]).Metros,'1852 m');
assert.equal(tools[13].calc(['Horas',.71]).Duración,'0 h 42 min 36 s');
assert.equal(tools[10].calc(['EUR',100,2,60,100,20,0])['Total virtual'],'320 EUR');
assert.equal(tools[15].calc([350,10])['Giro más corto'],'20°');
assert.equal(tools[4].calc(['hPa',1014])['A dos decimales'],'29,94 inHg');
const r=metar(sample);assert(r.Nubes.includes('2500')&&r.Viento.includes('20 kt'));
assert.equal(metar('KJFK 101230Z VRB05KT 1 1/2SM -RA M02/M05 A2992').Temperatura,'-2 °C');
assert(metar('LEBL CAVOK XYZ').CAVOK);
assert.equal(metar('LEBL CAVOK XYZ')['Grupos sin interpretar'],'XYZ');
assert.throws(()=>routes(['España','Cualquiera',900,10,120]));
for(let i=0;i<50;i++){
 const a=routes(['Colombia','Cualquiera',100,600,150]);
 assert(a.Salida!==a.Destino&&a.Destino.startsWith('SK')&&a.Salida.startsWith('SK'));
 const d=distance(a.Salida,a.Destino);assert(d>=100&&d<=600)
}
console.log('OK: 18 tools, 50 airports, METAR and unit checks')
`,mock)

// A previous page can still include flight.js or lack the search toolbar.
for(const legacy of ['',load('flight.js')]){
 const cards={};
 vm.runInNewContext(legacy+'\n'+load('tools.js'),{...mock,document:{...mock.document,getElementById:id=>['groups','findTool','total'].includes(id)?null:(cards[id]??={})}});
 assert.equal(cards.catalog.innerHTML.match(/data-open=/g).length,18);
}
const elements={};
const doc={querySelectorAll:()=>[],getElementById:id=>elements[id]??={value:'',dataset:{},addEventListener(){},querySelector(){return {...this}},insertAdjacentHTML(){},replaceChildren(...opts){this.opts=opts}}};
const dispatchTest=load('dispatch.js').replace("let index=0,chosenAlt='';",`
for(const [track,std,es] of [[0,true,false],[89.99,true,false],[90,true,true],[179.99,true,true],[180,false,true],[269.99,false,true],[270,false,false],[359.99,false,false]]){
 for(const spanish of [false,true]){
  const odd=spanish?es:std;
  assert.equal(level(track,spanish,false,8500).ft,odd?7000:8000);
  assert.equal(level(track,spanish,true,8500).ft,odd?7500:8500);
  assert.equal(level(track,spanish,true,8000).ft,odd?7500:6500);
  assert.equal(level(track,spanish,true,3000).ft,0);
 }
}
assert.equal(bearing([0,0,0,0],[0,0,0,1]),90);
assert.equal(bearing([0,0,0,0],[0,0,0,-1]),270);
for(const a of names)for(const b of names){
 if(a===b)continue;
 const data=create(a,b);
 assert(data.d>0&&Math.abs(data.d-distance(a,b))<0.01);
 assert(data.alts.length<=3);
 assert(data.alts.every(x=>x.d<=150&&x.d===distance(b,x.n)));
 assert(data.alts.every(({n,d},i)=>n!==a&&n!==b&&(!i||d>=data.alts[i-1].d)));
 assert(!/NaN|undefined|Infinity/.test(chart(data,data.alts[0]?.n)));
}
let index=0,chosenAlt='';`);
vm.runInNewContext(load('tools.js')+';'+dispatchTest,{...mock,document:doc,Option:function(name,value){this.value=value}});
assert(elements.plan.innerHTML.includes('LEBL → LEMD'));
elements.swap.onclick();
assert(elements.plan.innerHTML.includes('LEMD → LEBL'));
elements.plane.value='Diamond DA62';
elements.plane.onchange();
assert(elements.ofp.innerHTML.includes('160 kt'));
elements.arr.value=elements.dep.value;
elements.arr.oninput();
assert(elements.plan.textContent.includes('distinto'));
console.log('OK: 2450 airport pairs, aircraft, swap and invalid destination');
elements.dep.value='MDE';
elements.dep.oninput();
elements.arr.value='Bogota';
elements.arr.oninput();
assert(elements.plan.innerHTML.includes('SKRG → SKBO'));
elements.routeMode.value='manual';
elements.routeMode.onchange();
assert(elements.choices.innerHTML.includes('data-pick'));
elements.choices.onclick({target:{closest:()=>({dataset:{pick:0}})}});
assert(elements.fixList.innerHTML.includes('Quitar'));
assert(elements.ofp.innerHTML.includes('Registro de navegación'));
elements.airSearch.value='da 62';
elements.airSearch.oninput();
assert.equal(elements.plane.value,'Diamond DA62');
