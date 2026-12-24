(()=>{
'use strict';
const el=id=>document.getElementById(id);
if(typeof flightModule==='undefined'||!flightModule.airports){
 el('plan').textContent='No se pudo cargar el catálogo. Vuelve a cargar la página.';
 return;
}
const {airports,airportNames:names,distance}=flightModule;
// Valores de juego por familia. No son prestaciones certificadas.
const fleet={};
function family(speed,cap,gradient,range,models){
 for(const model of models.split('|'))fleet[model]=[speed,cap,gradient,range];
}
family(420,35000,6,3300,'Airbus A320neo|Airbus A320-200|Airbus A319|Airbus A318|Airbus A321-200|Boeing 737-700|Boeing 737-800|Boeing 737-900ER');
family(430,37000,6,3600,'Airbus A220-100|Airbus A220-300|Airbus A319neo|Airbus A321neo|Boeing 737 MAX 8|Boeing 737 MAX 9');
family(435,37000,6,4500,'Airbus A321LR|Airbus A321XLR|Boeing 757-200|Boeing 757-300');
family(465,37000,7,6800,'Airbus A330-200|Airbus A330-300|Airbus A340-300|Airbus A340-600|Boeing 777-200ER|Boeing 747-400|Boeing 787-10');
family(480,39000,7,7800,'Airbus A350-900|Airbus A350-1000|Airbus A380-800|Boeing 747-8|Boeing 777-300ER|Boeing 777-200LR|Boeing 787-8|Boeing 787-9|Airbus A330-900neo|Airbus A330-800neo');
family(440,35000,7,4700,'Airbus A310-304|Airbus A300-600|Boeing 767-300ER|Boeing 767-400ER|McDonnell Douglas MD-11');
family(400,33000,6,2100,'Boeing 727-200|Boeing 737-200|Boeing 737-300|Boeing 737-400|Boeing 737-500|McDonnell Douglas MD-80|Boeing 717|Fokker 100|BAe 146-300');
family(395,33000,6,1800,'Embraer ERJ 145|Embraer E170|Embraer E175|Embraer E190|Embraer E195|Embraer E190-E2|Embraer E195-E2|Bombardier CRJ200|Bombardier CRJ700|Bombardier CRJ900|Bombardier CRJ1000');
family(255,23000,6,750,'ATR 72-600|ATR 42-600|ATR 72-500|ATR 42-500|Saab 340|Fokker 50|De Havilland Dash 8-300');
family(315,25000,6,1100,'De Havilland Dash 8 Q400|Saab 2000|Dornier 328|Embraer EMB 120');
family(255,27000,6,1500,'Pilatus PC-12|Pilatus PC-12 NGX|Beechcraft King Air 350i|Beechcraft King Air 200|Beechcraft King Air C90|Piper M500|Piper M600');
family(300,29000,6,1500,'Daher TBM 850|Daher TBM 930|Daher TBM 960|Epic E1000');
family(155,12000,7,700,'Cessna 208 Caravan|Cessna 208B Grand Caravan EX|DHC-6 Twin Otter|Daher Kodiak 100|Pilatus PC-6|Britten-Norman Islander');
family(160,14000,7,1000,'Diamond DA62|Diamond DA42|Cirrus SR22|Beechcraft Bonanza G36|Piper PA-34 Seneca|Cessna 310R');
family(175,14000,7,900,'Baron G58|Beechcraft Baron 58|Piper PA-44 Seminole|Cessna 210|Piper PA-28 Arrow');
family(110,9000,8,500,'Cessna 172|Cessna 172 G1000|Cessna 152|Cessna 150|Diamond DA20|Piper PA-28 Warrior|Piper PA-28 Archer|Tecnam P92|Robin DR400|Van’s RV-12');
family(135,12000,8,750,'Diamond DA40|Diamond DA40 NG|Cessna 182|Cessna 206|Cirrus SR20|Tecnam P2006T|Mooney M20|Van’s RV-7');
family(90,7000,8,350,'Piper J-3 Cub|Piper Super Cub|CubCrafters XCub|Zlin Savage Cub|DHC-2 Beaver|Aviat Husky');
family(290,28000,6,1100,'Cirrus Vision Jet G2|Cessna Citation Mustang|Eclipse 500|Embraer Phenom 100');
family(385,37000,6,1800,'HondaJet HA-420|Pilatus PC-24|Cessna Citation CJ4|Embraer Phenom 300|Cessna Citation CJ3|Learjet 45');
family(430,39000,7,3200,'Cessna Citation Longitude|Cessna Citation Latitude|Cessna Citation X|Bombardier Challenger 350|Bombardier Challenger 650|Embraer Praetor 600');
family(465,41000,7,6500,'Gulfstream G650|Gulfstream G700|Bombardier Global 7500|Dassault Falcon 8X|Dassault Falcon 7X');
family(105,6000,9,260,'Airbus H125|Airbus H135|Airbus H145|Bell 206|Bell 407|Robinson R44|Robinson R66|Guimbal Cabri G2');
family(135,8000,9,400,'Airbus H160|Leonardo AW109|Leonardo AW139|Sikorsky S-76|Bell 429');
const plan=el('plan'),dep=el('dep'),arr=el('arr'),plane=el('plane');
const countries={LE:'España',GC:'España',LP:'Portugal',LF:'Francia',LI:'Italia',EG:'Reino Unido',EH:'Países Bajos',ED:'Alemania',LS:'Suiza',SK:'Colombia',MP:'Panamá',SE:'Ecuador',SP:'Perú',KM:'Estados Unidos',KJ:'Estados Unidos',MM:'México',SC:'Chile',SA:'Argentina'};
const country=n=>countries[n.slice(0,2)];
const city=n=>({'LEAS':'Castrillón','GCLP':'Telde','GCTS':'Granadilla de Abona','GCRR':'San Bartolomé','LEMH':'Mahón','LFPO':'París','LEST':'Santiago de Compostela'}[n.slice(0,4)]||n.split(' · ')[1]);
const sorted=list=>[...new Set(list)].sort((a,b)=>a.localeCompare(b,'es',{numeric:true}));
function fill(node,items,value){
 node.replaceChildren(...items.map(n=>new Option(n,n)));
 node.value=items.includes(value)?value:items[0];
}
const iata='BCN MAD PMI IBZ MAH VLC ALC BIO SDR OVD SCQ AGP SVQ GRO REU LPA TFS ACE LIS OPO TLS ORY LYS NCE FCO MXP LHR AMS FRA ZRH MDE EOH BOG CLO CTG BAQ SMR PEI BGA APO ADZ CUC PTY UIO LIM MIA JFK MEX SCL EZE'.split(' ');
const clean=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
function locationPicker(field,id,initial){
 const list=el(id+'List'),hint=el(id+'Hint');
 function update(name){
  field.value=name;
  field.dataset.airport=name;
  hint.textContent=name?name+' · '+iata[names.indexOf(name)]+' · '+country(name):'Selecciona un aeropuerto';
 }
 field.onfocus=()=>field.select();
 field.oninput=()=>{
  const q=clean(field.value);
  const hits=names.filter((n,i)=>clean(n+' '+city(n)+' '+iata[i]).includes(q));
  list.replaceChildren(...hits.map(n=>new Option(iata[names.indexOf(n)]+' · '+country(n)+' · '+clean(city(n)),n)));
  const exact=hits.find(n=>[n,n.slice(0,4),iata[names.indexOf(n)]].some(s=>clean(s)===q));
  const match=exact||(q.length>=3&&hits.length===1?hits[0]:'');
  field.dataset.airport=match;
  hint.textContent=match?match+' · '+iata[names.indexOf(match)]:hits.length?hits.length+' coincidencias · elige una':'Sin coincidencias en el catálogo';
  reset();
 };
 field.onchange=()=>{if(field.dataset.airport)update(field.dataset.airport)};
 update(initial);
}
locationPicker(dep,'dep',names[0]);locationPicker(arr,'arr',names[1]);
const search=el('airSearch'),models=sorted(Object.keys(fleet));
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
function filterPlanes(){
 const query=norm(search.value);
 const found=models.filter(n=>norm(n).includes(query));
 el('airCount').textContent=found.length?found.length+' modelos':'Sin coincidencias. Se mantiene la selección.';
 fill(plane,found.length?found:models,plane.value||'Airbus A320neo');
}
filterPlanes();
search.oninput=()=>{const old=plane.value;filterPlanes();if(old!==plane.value)inputs.forEach(i=>i.value='');render()};
const extra=new Map();
const point=n=>extra.get(n)||airports[names.indexOf(n)],code=n=>n.slice(0,4);
const nm=d=>d.toFixed(1).replace('.',',')+' NM';
let endpointPair='';
const mode=el('routeMode'),manual=[],catalog={},pending=new Set();
const validName=s=>/^[A-Z0-9_-]{1,12}$/.test(s);
function miles([,,a,b],[,,x,y]){
 const r=Math.PI/180;
 const h=Math.sin((x-a)*r/2)**2+Math.cos(a*r)*Math.cos(x*r)*Math.sin((y-b)*r/2)**2;
 return 2*6371.0088/1.852*Math.asin(Math.sqrt(Math.min(1,h)));
}
function parseCatalog(csv,ifr){
 const lines=csv.split(/\r?\n/),keys=lines.shift().replaceAll('"','').split(',');
 const col=k=>keys.indexOf(k),id=col('ident'),type=col('type'),lat=col('latitude_deg'),lon=col('longitude_deg');
 const out=[];
 for(const line of lines){
  const row=(line.match(/("(?:[^"]|"")*"|[^,]+|(?<=,)(?=,))/g)||[]).map(v=>v.replaceAll('"',''));
  if(!validName(row[id]||'')||!(ifr?/^(VOR|NDB)/:/^(small|medium|large)_airport$/).test(row[type]))continue;
  const x=parseFloat(row[lat]),y=parseFloat(row[lon]);
  if(!ifr&&Math.abs(x)<85&&Math.abs(y)<=180&&/^[A-Z]{4}$/.test(row[id])&&/^(medium|large)_airport$/.test(row[type])&&row[keys.indexOf('scheduled_service')]==='yes'&&!airports.some(p=>p[0]===row[id])){
   const city=(row[keys.indexOf('municipality')]||'Aeropuerto').replace(/[^\p{L}\p{M} .'-]/gu,'').slice(0,40);
   extra.set(row[id],[row[id],city,x,y]);
  }
  if(Math.abs(x)<85&&Math.abs(y)<=180)out.push([row[id],((ifr?row[type]:'Aeródromo')+' · '+(row[col('name')]||'')).replace(/[^\p{L}\p{M}0-9 .·\/-]/gu,'').slice(0,48),x,y]);
 }
 return out;
}
function requestPoints(key){
 if(!el('dispatch').open||catalog[key]||pending.has(key))return;
 pending.add(key);
 const url='https://davidmegginson.github.io/ourairports-data/'+(key==='IFR'?'navaids':'airports')+'.csv';
 source(url).then(csv=>{catalog[key]=parseCatalog(csv,key==='IFR')}).catch(()=>catalog[key]=[]).finally(()=>{
  pending.delete(key);cache.delete(url);
  if(key==='VFR'||rules.value===key)render();
 });
}
function automatic(a,b,d){
 const ifr=rules.value==='IFR',steps=Math.min(10,Math.max(1,Math.ceil(d/(ifr?105:35))-1));
 const points=[],arc=arcPoints(a,b),pool=catalog[rules.value]||[];
 const radius=Math.min(ifr?40:12,d/(steps+1)*.39);
 for(let i=1;i<=steps;i++){
  const target=[(ifr?'SIM':'VIS')+i,'Punto virtual',...arc[Math.round(i*64/(steps+1))]];
  let best=target,limit=radius;
  for(const p of pool){
   if(Math.abs(p[2]-target[2])>radius/59||p[0]===a[0]||p[0]===b[0])continue;
   const delta=miles(target,p);
   if(delta<limit&&!points.some(q=>q[0]===p[0])){best=p;limit=delta}
  }
  if(best!==target)points.push(best);
 }
 return points;
}
function create(a,b){
 const direct=distance(a,b),start=point(a),end=point(b);
 const candidates=names.filter(n=>n!==a&&n!==b).map(n=>({n,d:distance(b,n)})).sort((x,y)=>x.d-y.d);
 for(const [n,p] of extra){
  const d=miles(end,p);
  if(d<=150)candidates.push({n,d});
 }
 candidates.sort((x,y)=>x.d-y.d);
 const near=candidates.filter(x=>x.d<=150&&!(mode.value==='manual'&&manual.some(p=>p[0]===code(x.n)))).slice(0,3);
 const alts=near;
 const fixes=mode.value==='manual'?manual:automatic(start,end,direct);
 const path=[start,...fixes,end];
 return {a,b,alts,path,c:Math.cos((start[2]+end[2])*Math.PI/360),d:path.slice(1).reduce((sum,p,i)=>sum+miles(path[i],p),0)};
}
function editList(){
 el('editor').hidden=mode.value!=='manual';
 el('fixList').innerHTML=manual.map(([id,label],i)=>'<div class="layers" style="align-items:center"><b>'+id+'</b><small>'+label+'</small>'+['↑','↓','Quitar'].map((s,k)=>'<button type="button" data-i="'+i+'" data-action="'+k+'" aria-label="'+['Subir','Bajar','Quitar'][k]+' '+id+'" '+((!i&&!k||k===1&&i===manual.length-1)?'disabled':'')+'>'+s+'</button>').join('')+'</div>').join('');
}
el('fixList').onclick=e=>{
 const btn=e.target.closest('button');if(!btn)return;
 const i=+btn.dataset.i,k=+btn.dataset.action;
 const [p]=manual.splice(i,1);
 if(k!==2)manual.splice(i+(k?1:-1),0,p);
 render();
};
let available=[];
const finder=el('findFix');
function selectFix(p){
 if(!p||manual.includes(p))return;
 manual.push(p);
 finder.value='';
 render();
}
function suggestions(){
 const q=clean(finder.value);
 const found=available.filter(({p})=>!q||clean(p[0]+' '+p[1]).includes(q))
 .sort((a,b)=>Number(clean(b.p[0])===q)-Number(clean(a.p[0])===q)||a.score-b.score).slice(0,6);
 el('choices').innerHTML=found.map(({p,i})=>'<button type="button" data-pick="'+i+'">+ '+p[0]+' · '+p[1]+'</button>').join('')||
 (pending.has(rules.value)?'Cargando puntos…':'Sin coincidencias cerca de la ruta.');
}
finder.oninput=suggestions;
el('choices').onclick=e=>{
 const btn=e.target.closest('[data-pick]');
 if(btn)selectFix(available[+btn.dataset.pick]?.p);
};
function prepareChoices(path){
 const first=path[0],last=path.at(-1),prev=path.at(-2);
 const direct=miles(first,last);
 available=[];
 if(mode.value!=='manual')return;
 const pool=catalog[rules.value]?.length?catalog[rules.value]:airports;
 for(const p of pool){
  if(path.some(q=>q[0]===p[0]))continue;
  const from=miles(first,p),to=miles(p,last);
  if(from+to>direct+Math.max(120,direct*.25)||path.some(q=>miles(q,p)<.1))continue;
  const leg=miles(prev,p);
  available.push({p,i:available.length,score:leg+to+Math.abs(leg-Math.min(60,miles(prev,last)/3))*.4});
 }
 suggestions();
}
function showChoices(m,path,t){
 if(mode.value!=='manual')return;
 const group=window.L.layerGroup().addTo(m);
 function draw(){
  group.clearLayers();
  const bounds=m.getBounds(),occupied=[...path,t].filter(Boolean).map(p=>m.latLngToContainerPoint(p.slice(2)));
  for(const {p} of available.filter(({p})=>bounds.contains(p.slice(2))).sort((a,b)=>a.score-b.score)){
   if(t&&p[0]===t[0])continue;
   const pos=m.latLngToContainerPoint(p.slice(2));
   if(occupied.some(o=>Math.abs(pos.x-o.x)<68&&Math.abs(pos.y-o.y)<44))continue;
   occupied.push(pos);
   window.L.circleMarker(p.slice(2),{radius:8,color:'#fff',weight:2,fillOpacity:1,fillColor:'#0064bc'})
    .bindTooltip(p[0],{permanent:true,direction:'top',className:'pickTag',offset:[0,-6]})
    .on('click',()=>selectFix(p)).addTo(group);
   if(occupied.length>55)break;
  }
 }
 m.on('moveend',draw);draw();
}
mode.onchange=()=>{finder.value='';render()};
function chart({path,c},alt){
 const pts=[...path,point(alt)].filter(Boolean).map(([id,,y,x])=>[x*c,-y,id]);
 const last=path.length;
 const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
 const center=z=>(Math.min(...z)+Math.max(...z))/2;
 const scale=Math.min(440/(Math.max(...xs)-Math.min(...xs)),196/(Math.max(...ys)-Math.min(...ys)));
 const xy=pts.map(([x,y])=>[290+(x-center(xs))*scale,150+(y-center(ys))*scale]);
 const route=(indices,on)=>'<polyline points="'+indices.map(i=>xy[i].join(',')).join(' ')+'" fill="none" stroke="'+(on?'#ffcb78':'#8296b1')+'" stroke-width="'+(on?4:2)+'" stroke-dasharray="'+(on?'none':'6 6')+'"/>';
 const labels=[];
 const markers=xy.map(([x,y],i)=>{
  let tx=x,ty=y-18;
  for(const [dx,dy] of [[0,-18],[0,32],[44,6],[-44,6],[0,-44],[0,55]]){
   if(y+dy<18||y+dy>291||x+dx<32||x+dx>548)continue;
   if(labels.every(([u,v])=>Math.abs(x+dx-u)>62||Math.abs(y+dy-v)>23)){tx=x+dx;ty=y+dy;break}
  }
  labels.push([tx,ty]);
  return '<g fill="'+(i===last?'#85e7dc':'#ffcb78')+'"><circle cx="'+x+'" cy="'+y+'" r="7" stroke="#071320" stroke-width="3"/><text x="'+tx+'" y="'+ty+'" text-anchor="middle" stroke="#071320" stroke-width="5" paint-order="stroke" font-family="monospace" font-size="21" font-weight="bold">'+pts[i][2]+'</text></g>'
 }).join('');
 return '<svg viewBox="0 0 580 330" role="img" aria-label="Esquema de las rutas y el alterno elegido"><text x="16" y="24" fill="#aec4db">↑ N</text>'+route(path.map((_,i)=>i),true)+(alt?'<path d="M'+xy[last-1]+'L'+xy[last]+'" stroke="#85e7dc" stroke-width="3" stroke-dasharray="4 5"/>':'')+markers+'<text x="18" y="318" fill="#ffcb78" font-size="17">━ Ruta elegida</text><text x="196" y="318" fill="#85e7dc" font-size="17">┄ Alterno</text></svg>'
}
const rules=el('rules'),sector=el('sector'),variation=el('variation');
function bearing([,,a,b],[,,x,y]){
 const r=Math.PI/180,l=(y-b)*r;
 return (360+Math.atan2(Math.sin(l)*Math.cos(x*r),Math.cos(a*r)*Math.sin(x*r)-Math.sin(a*r)*Math.cos(x*r)*Math.cos(l))/r)%360
}
function level(track,spanish,vfr,limit){
 const odd=spanish?track>=90&&track<270:track<180;
 const offset=vfr?500:0;
 let k=Math.floor((Math.min(limit,vfr?18500:41000)-offset)/1000);
 if(k%2!==Number(odd))k--;
 return {odd,ft:k>=3?k*1000+offset:0}
}
let current=null,lastRoute='',lastAlternate='';
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const duration=min=>String(Math.floor(min/60)).padStart(2,'0')+':'+String(min%60).padStart(2,'0');
function sheet(){
 const box=el('ofp');
 box.hidden=!current;
 if(!current){box.innerHTML='';return}
 const {a,b,path,alt,d,altMiles,cruise,speed,range,mins,routeText,data}=current;
 const read=id=>escapeText(el(id).value.trim())||'—';
 const stat=(label,value)=>'<div><small>'+label+'</small><b>'+value+'</b></div>';
 const [stock,rate,reserve,taxi]=inputs.map(i=>i.valueAsNumber);
 const validRate=rate>0&&Number.isFinite(rate);
 const kg=n=>Number.isFinite(n)&&n>=0?Math.ceil(n)+' kg':'—';
 const need=alt&&validRate&&reserve>=0&&taxi>=0?Math.ceil((d+altMiles)/speed*rate+reserve+taxi):NaN;
 const etd=el('etd').value;
 const utc=min=>{
  if(!etd)return '—';
  const [h,m]=etd.split(':').map(Number),t=h*60+m+min;
  return duration(t%1440)+(t>=1440?' +'+Math.floor(t/1440)+' d':'');
 };
 const warnings=new Set();
 if(mode.value==='auto'&&path.length===2)warnings.add('Ruta directa sin puntos intermedios.');
 if(pending.size)warnings.add('Datos en carga. Revisa la ruta al terminar.');
 if(!alt)warnings.add('Sin alterno en 150 NM. No se calcula el total de combustible.');
 if(d+altMiles>range)warnings.add('La distancia supera el alcance estimado de la aeronave.');
 if(!Number.isFinite(need)||!(stock>=0))warnings.add('Combustible pendiente de comprobar.');
 else if(stock<need)warnings.add('Faltan '+kg(need-stock)+' de combustible.');
 const vfr=rules.value==='VFR',es=country(a)==='España'&&country(b)==='España';
 const mag=variation.value!=='',offset=Number(variation.value);
 const bad=variation.validity?.badInput||Math.abs(offset)>180;
 if(bad)warnings.add('Revisa la declinación magnética.');
 let cumulative=0;
 const levels=new Set();
 const rows=[...path,...(alt?[point(alt)]:[])].slice(1).map((p,i)=>{
  const from=path[i],divert=i===path.length-1,dist=miles(from,p);
  cumulative+=dist;
  const track=(bearing(from,p)-offset+360)%360;
  const {odd,ft}=level(track,es,vfr,cruise);
  const manualLevel=sector.value==='manual';
  const height=manualLevel?el('manualFt').valueAsNumber:ft;
  let altitude='—';
  if(!divert&&!bad){
   if(!(Number.isSafeInteger(height)&&height>0))warnings.add('Crucero pendiente o sin nivel compatible.');
   else{
    altitude=height+' ft';levels.add(altitude);
    if(manualLevel&&height%2000!==(odd?1000:0)+(vfr?500:0))warnings.add('El crucero manual no coincide con la tabla en '+from[0]+' → '+p[0]+'.');
    if(height>Math.min(cruise,vfr?18500:41000))warnings.add('Crucero superior al perfil estimado.');
   }
  }
  const course=bad?'—':String(Math.round(track)%360).padStart(3,'0')+'°'+(mag?'M':'T');
  return '<tr class="'+(divert?'divert':'')+'">'+[(divert?'ALT · ':'')+from[0]+' → '+p[0],course,nm(dist),altitude,duration(Math.round(dist*60/speed)),utc(Math.round(cumulative*60/speed)),validRate?kg(dist/speed*rate):'—'].map(v=>'<td>'+v+'</td>').join('')+'</tr>';
 }).join('');
 const cruiseText=levels.size===1?[...levels][0]:levels.size?'Por tramo':'Pendiente';
 const count=id=>el(id).valueAsNumber>=0&&el(id).validity?.valid!==false?read(id):'—';
 box.innerHTML='<div class="routeBar"><strong>04 · SKYLUXE / DESPACHO DE VUELO</strong><button type="button" id="printFlight">Imprimir / Guardar PDF</button></div>'+
 '<small>SOLO SIMULACIÓN · '+read('flightId')+' · '+escapeText(plane.value)+' · '+rules.value+' · '+(mode.value==='manual'?'Ruta manual':'Ruta automática')+'</small>'+
 '<h2>'+code(a)+' → '+code(b)+'</h2>'+point(a)[1]+' → '+point(b)[1]+
 '<div class="stats">'+stat('Distancia',nm(d))+stat('Tiempo en vuelo',duration(mins))+stat('Despegue UTC',read('etd'))+stat('Llegada UTC',utc(mins))+stat('Crucero',cruiseText)+stat('Velocidad media',speed+' kt')+'</div>'+
 '<strong>'+routeText+'</strong><div class="divert">'+(alt?'Alterno · '+code(b)+' → '+code(alt)+' · '+point(alt)[1]+' · '+nm(altMiles)+' · '+duration(Math.round(altMiles*60/speed)):'Sin alterno')+'</div>'+
 '<div class="notice">'+[...warnings].map(w=>'<div>• '+w+'</div>').join('')+'</div>'+
 '<div class="paperRoute">'+chart(data,alt).replaceAll('#ffcb78','#573000').replaceAll('#85e7dc','#007669').replaceAll('#071320','#ffffff')+'</div><h3>Registro de navegación</h3><div class="scroll"><table><thead><tr><th>Tramo</th><th>Derrota</th><th>Distancia</th><th>Crucero</th><th>Tiempo</th><th>ETA UTC</th><th>Consumo</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
 '<small>Derrota inicial '+(mag?'magnética':'verdadera')+' · Tabla '+(es?'española':'general')+' · Tiempos hh:mm sin viento. La fila ALT supone desvío inmediato desde el destino. Valores redondeados por tramo.</small>'+
 '<h3>Combustible y carga</h3><div class="stats">'+stat('Ruta',validRate?kg(d/speed*rate):'—')+stat('Desvío',alt&&validRate?kg(altMiles/speed*rate):'—')+stat('Rodaje',kg(taxi))+stat('Reserva',kg(reserve))+stat('Total estimado',kg(need))+stat('A bordo',kg(stock))+stat('Pasajeros',count('pax'))+stat('Carga (kg)',count('bags'))+'</div>'+
 '<small>Consumo medio '+(validRate?rate+' kg/h':'pendiente')+' · Sin contingencias ni verificación de peso y centrado.</small>'+
 '<h3>Procedimientos y revisión previa</h3><div class="stats">'+stat('Salida',read('departureProc'))+stat('Llegada',read('arrivalProc'))+stat('Alterno',alt?read('alternateProc'):'—')+'</div>'+
 '<div style="white-space:pre-wrap">'+read('remarks')+'</div><small>Revisa meteorología, NOTAM, pistas, mínimos, terreno y prestaciones en el simulador. Los datos introducidos no se validan automáticamente.</small>';
 el('printFlight').onclick=()=>window.print();
}
for(const id of ['flightId','etd','pax','bags','departureProc','arrivalProc','alternateProc','remarks'])el(id).oninput=sheet;
// Interpolar el arco de círculo máximo entre puntos del simulador.
function arcPoints(a,b){
 const r=Math.PI/180,vec=([,,y,x])=>[Math.cos(y*r)*Math.cos(x*r),Math.cos(y*r)*Math.sin(x*r),Math.sin(y*r)];
 const u=vec(a),v=vec(b);
 return Array.from({length:65},(_,i)=>{
 const [x,y,z]=u.map((n,j)=>n*(64-i)+v[j]*i);
 return [Math.atan2(z,Math.hypot(x,y))/r,Math.atan2(y,x)/r]
 })
}
let map,loading=false;
function geography(data,alt){
 const box=el('geo');
 if(!box||!el('dispatch').open)return;
 if(!window.L){
  if(loading)return;
  loading=true;
  const js=document.createElement('script');
  js.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
  js.onload=render;
  js.onerror=()=>{loading=false;if(el('mapNote'))el('mapNote').textContent='Mapa sin conexión · vista esquemática'};
  document.head.append(js);return
 }
 const L=window.L;
 const a=point(data.a),b=point(data.b),t=point(alt);
 const xy=p=>p.slice(2);
 box.hidden=false;
 el('chart').hidden=true;
 map=L.map(box,{scrollWheelZoom:false,attributionControl:true});
 const active=map;
 const pane=map.createPane('route');
 pane.style.zIndex='450';pane.style.pointerEvents='none';
 map.createPane('routeDots').style.zIndex='460';
 const renderer=L.canvas({pane:'route',padding:.4});
 layers(active,[a,b,t].filter(Boolean));
 const tiles=el('terrain').checked?L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',{maxNativeZoom:17,maxZoom:19,attribution:'© OpenStreetMap · SRTM · OpenTopoMap (CC-BY-SA)'}).addTo(map):L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
 let loaded=0;
 tiles.on('tileload',()=>{loaded++});
 tiles.on('tileerror',()=>{if(map===active)el('mapNote').textContent='Cartografía incompleta · revisa la conexión.'});
 tiles.on('load',()=>{
  if(map!==active||loaded)return;
  box.hidden=true;el('fitRoute').hidden=true;el('chart').hidden=false;
  el('mapNote').textContent='Mapa sin conexión · vista esquemática'
 });
 const primary=data.path.slice(1).flatMap((p,i)=>arcPoints(data.path[i],p)),alternate=t?arcPoints(b,t):[];
 const fit=()=>active.fitBounds(L.latLngBounds([...primary,...alternate]),{padding:[48,50],maxZoom:12});
 fit();
 el('fitRoute').hidden=false;el('fitRoute').onclick=fit;
 if(typeof ResizeObserver!=='undefined'){
  const observer=new ResizeObserver(()=>{if(map===active)active.invalidateSize()});
  observer.observe(box);active.once('unload',()=>observer.disconnect());
 }
 const line=(path,color,dashArray,weight)=>L.polyline(path,{renderer,pane:'route',color,dashArray,weight,interactive:false,smoothFactor:0,lineCap:'round'}).addTo(map);
 line(primary,'#092344',null,10);
 line(primary,'#ffb32b',null,6);
 if(t){
  line(alternate,'#fff','10 7',7);
  line(alternate,'#007669','10 7',4);
 }
 showChoices(map,data.path,t);
 for(const p of [...data.path,t].filter(Boolean)){
  const id=p[0];
  L.circleMarker(xy(p),{pane:'routeDots',radius:7,color:'#081828',weight:2,fillColor:p===t?'#48efd3':'#ffc04a',fillOpacity:1}).addTo(map).bindTooltip(id,{permanent:true,direction:p===a||p===t?'bottom':'top',className:'icaoTag',offset:[0,p===a||p===t?6:-6]}).bindPopup(p[1]);
 }
}
let tripHours=null,overlay=null;
const inputs=[0,1,2,3].map(i=>el('fuel'+i));
function fuel(){
 const [stock,rate,reserve,taxi]=inputs.map(i=>i.valueAsNumber);
 const total=Math.ceil(tripHours*rate+reserve+taxi);
 el('balance').textContent=!tripHours?'Selecciona una ruta.':inputs.some(i=>!(i.valueAsNumber>=0))||!rate?'Completa los cuatro campos con el consumo medio de tu avión.':'Ruta + alterno + reserva + rodaje ≈ '+total+' kg · '+(stock<total?'Faltan '+Math.ceil(total-stock):'Sobran '+Math.floor(stock-total))+' kg. Sin viento ni contingencias.';
}
inputs.forEach(i=>i.oninput=()=>{fuel();sheet()});
plane.addEventListener('change',()=>inputs.forEach(i=>i.value=''));
for(const id of ['terrain','fir','rwy'])el(id).onchange=render;
el('overlay').onchange=async e=>{
 overlay=null;
 try{
  const file=e.target.files[0];
  if(!file||file.size>15000000)throw Error();
  const obj=JSON.parse(await file.text());
  if(obj.type!=='FeatureCollection'||!obj.features?.length||!obj.features.every(f=>/^(Multi)?(LineString|Polygon)$/.test(f.geometry?.type)))throw Error();
  overlay=obj;el('fileStatus').textContent=obj.features.length+' elementos · violeta';
 }catch{el('fileStatus').textContent='Selecciona una colección GeoJSON de líneas o polígonos de hasta 15 MB.'}
 render();
};
const cache=new Map();
function source(url){
 if(!cache.has(url))cache.set(url,fetch(url).then(r=>{if(!r.ok)throw Error();return r.text()}).catch(err=>{cache.delete(url);throw err}));
 return cache.get(url);
}
function layers(m,points){
 const L=window.L;
 function draw(data,color){
  L.geoJSON(data,{style:{weight:2,color,fillOpacity:.07},onEachFeature(f,l){
   const label=document.createElement('span');
   label.textContent=Object.entries(f.properties||{}).filter(([,v])=>typeof v==='string'||typeof v==='number').map(([k,v])=>k+' · '+v).join(' | ').slice(0,600)||'Sin información';
   l.bindPopup(label);
  }}).addTo(m);
 }
 if(overlay)try{draw(overlay,'#8e35b9')}catch{el('fileStatus').textContent='Geometría no válida';overlay=null}
 if(el('fir').checked){
  const note=el('firNote');note.textContent='Cargando regiones de vuelo…';
  source('https://raw.githubusercontent.com/vatsimnetwork/vatspy-data-project/master/Boundaries.geojson').then(s=>{
   if(map!==m)return;
   draw(JSON.parse(s),'#146db0');
   note.textContent='Azul · FIR de VAT-Spy / VATSIM. No incluye todos los espacios locales.';
  }).catch(()=>note.textContent='FIR no disponibles. Consulta las cartas ENR.');
 }
 if(!el('rwy').checked)return;
 const note=el('stripNote');note.textContent='Consultando pistas de OurAirports…';
 source('https://davidmegginson.github.io/ourairports-data/runways.csv').then(s=>{
  if(map!==m)return;
  const rows=s.split(/\r?\n/),keys=rows.shift().replaceAll('"','').split(',');
  const ids=points.map(p=>p[0]),info=ids.map(()=>[]);
  for(const row of rows){
   const i=ids.indexOf(row.split(',',3)[2]?.replaceAll('"',''));
   if(i<0)continue;
   const cols=row.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map(v=>v.replaceAll('"',''));
   const get=k=>cols[keys.indexOf(k)];
   if(get('closed')==='1')continue;
   const name=(get('le_ident')||'?')+'/'+(get('he_ident')||'?')+(+get('length_ft')?' · '+Math.round(get('length_ft')*.3048)+' m':'');
   info[i].push(name);
   const coords=['le','he'].map(k=>['latitude','longitude'].map(v=>parseFloat(get(k+'_'+v+'_deg'))));
   if(coords.flat().every(Number.isFinite))L.polyline(coords,{color:'#be2945',weight:5}).bindTooltip(document.createTextNode(name)).addTo(m);
  }
  note.textContent='OurAirports · rojo al ampliar donde hay coordenadas';
  points.forEach(([id,,lat,lon],i)=>{
   const btn=document.createElement('button');btn.type='button';
   btn.textContent=id+' · '+(info[i].join(' · ')||'Sin datos');
   btn.onclick=()=>m.setView([lat,lon],13);
   note.append(document.createElement('br'),btn);
  });
 }).catch(()=>note.textContent='Pistas sin conexión. Consulta la ficha de cada aeropuerto.');
}
let index=0,chosenAlt='';
function render(){
 editList();
 el('routeInfo').textContent='';available=[];el('choices').innerHTML='';
 if(map){map.remove();map=null}
 el('customLevel').hidden=sector.value!=='manual';
 const a=dep.dataset.airport,b=arr.dataset.airport;
 current=null;sheet();tripHours=null;fuel();
 if(!a||!b){plan.textContent='Selecciona origen y destino para ver el despacho.';return}
 if(a===b){plan.textContent='Elige un destino distinto del origen.';return}
 const pair=[a,b].sort().join('|');
 if(pair!==endpointPair){manual.length=0;finder.value='';editList();endpointPair=pair}
 requestPoints('VFR');
 if(rules.value==='IFR')requestPoints('IFR');
 const data=create(a,b),{path,alts,d}=data;
 index=Math.max(0,alts.findIndex(x=>x.n===chosenAlt));
 const routeText=path.map(p=>p[0]).join(' → ');
 const alt=alts[index]?.n,altMiles=alts[index]?.d||0;
 prepareChoices(path);
 const kind=rules.value==='IFR'?'radioayudas VOR y NDB':'aeródromos como referencias visuales';
 el('routeInfo').textContent=(mode.value==='manual'?'Pulsa los puntos azules del mapa o elige uno de la lista. Amplía el mapa para ver más. ':'')+
 (pending.has(rules.value)?'Cargando '+kind+'…':catalog[rules.value]?.length?'OurAirports · '+kind+'.':'Sin datos externos. Solo aeropuertos locales y trazado directo en automático.')+
 (path.length===2?' Ruta directa.':'');
 if(path.some((p,i)=>i&&miles(path[i-1],p)<.001)){plan.textContent='Dos puntos consecutivos coinciden. Quita el punto repetido.';return}
 const [speed,cap,gradient,range]=fleet[plane.value];
 const mins=Math.round(d*60/speed);
 const cruise=Math.min(cap,d*.8/gradient*1000);
 const button=(key,i,active,title,subtitle)=>'<button data-airport="'+alts[i].n+'" data-'+key+'="'+i+'" aria-pressed="'+active+'">'+title+'<small>'+subtitle+'</small></button>';
 plan.innerHTML='<div class="routeBar"><strong>'+routeText+'</strong><span>'+nm(d)+' · '+duration(mins)+'</span><button type="button" id="fitRoute" hidden>Centrar ruta</button><a href="#ofp">Ver despacho ↓</a></div><div id="deck"><div class="mapFrame"><div id="geo" hidden></div><div id="chart">'+chart(data,alt)+'</div><small id="mapNote"></small><small class="legend22"><b style="color:#ffb32b">━━ Ruta principal</b> · <b style="color:#85e7dc">┄┄ Destino a alterno</b></small></div><div>'+
 (!alt&&!pending.has('VFR')?'<small>Sin alternos disponibles a menos de 150 NM del destino.</small>':'')+
 '<h3>Posibles alternos desde '+code(b)+'</h3><small>'+(pending.has('VFR')?'Buscando aeropuertos cercanos…':extra.size?'Catálogo y OurAirports · comprueba pistas y condiciones.':'Solo catálogo local · cobertura limitada.')+'</small><div class="dalt">'+alts.map(({n,d},i)=>button('alt',i,index===i,code(n),point(n)[1]+'<br>'+nm(d))).join('')+'</div><div id="brief">'+(alt?code(b)+' → ALT '+code(alt)+' · '+nm(altMiles):'Sin alterno')+'</div></div></div>';
 if(lastRoute&&lastRoute!==a+'|'+b){
  for(const key of ['departureProc','arrivalProc','remarks','alternateProc'])el(key).value='';
 }
 if(lastAlternate&&lastAlternate!==alt)el('alternateProc').value='';
 lastRoute=a+'|'+b;lastAlternate=alt;
 current={a,b,path,alt,d,altMiles,cruise,speed,range,mins,routeText,data};
 sheet();
 tripHours=alt?(d+altMiles)/speed:null;fuel();if(!alt)el('balance').textContent='Sin alterno cercano para calcular el combustible total.';
 const frame=plan.querySelector('.mapFrame');
 frame.insertAdjacentHTML('beforeend','<small id="firNote"></small><small id="stripNote"></small><details class="resources"><summary>Cartas y mínimos</summary><div class="linksOFP"></div></details>');
 const dest=point(b);
 frame.querySelector('.linksOFP').innerHTML=[a,b,alt].filter(Boolean).map(n=>'<a target="_blank" rel="noopener" href="https://ourairports.com/airports/'+code(n)+'/">'+code(n)+' ↗</a>').join(' · ')+'<br><a target="_blank" rel="noopener" href="https://skyvector.com/?ll='+dest.slice(2).join(',')+'&chart=302&zoom=3">Aerovías IFR · SkyVector ↗</a> · <a target="_blank" rel="noopener" href="https://aip.enaire.es/aip/aip-es.html">España · AIP ENAIRE ↗</a><small>Consulta ENR 2 para espacios, ENR 3 para rutas y AD 2 para pistas y cartas de aproximación. Busca DA/H o MDA/H según procedimiento y categoría.</small>';
 geography(data,alt);
}
plan.onclick=e=>{
 const btn=e.target.closest('button');
 if(!btn||btn.dataset.alt===undefined)return;
 chosenAlt=btn.dataset.airport;
 render();plan.querySelector('[data-alt][aria-pressed=true]').focus({preventScroll:true})
};
function reset(){chosenAlt='';index=0;render()}
plane.onchange=render;
el('swap').onclick=()=>{manual.reverse();const x=dep.value;dep.value=arr.value;arr.value=x;dep.oninput();arr.oninput()};
rules.onchange=()=>{manual.length=0;finder.value='';render()};
el('manualFt').oninput=sector.onchange=variation.oninput=render;
el('dispatch').ontoggle=()=>{if(el('dispatch').open)render()};
if(location.hash==='#dispatch')el('dispatch').open=true;
render();
})();
