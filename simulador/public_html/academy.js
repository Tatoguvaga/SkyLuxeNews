'use strict';
const $=id=>document.getElementById(id),root=$('school'),api=window.pilotAPI;
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const href=(hash,text,style='btn')=>`<a href="#${hash}" class="${style}">${esc(text)}</a>`;
const resource=url=>/^https:\/\//.test(url)||/^material\.php\?id=[a-f0-9]{32}$/.test(url);
const link=(url,title)=>resource(url)?`<a class="source" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)}</a>`:'';
let levels,base,lessons,data={},ids=[],active,connected=false,uid=0,local={},serial=0;
const storageKey='sky-academy-v1';
function persist(){try{localStorage.setItem(storageKey,JSON.stringify(local))}catch{}}
function navigation(){
 return '<div class="crumb">'+href('inicio','Academia','')+href('temas','Temario','')+href('progreso','Mi progreso','')+'<a href="quiz/index.html">Quiz de cabina</a>'+(data.admin?href('admin','Administrar',''):'')+'</div>'
}
function page(html,style=''){
 root.innerHTML='<div class="inner '+style+'">'+navigation()+html+'</div>';
 window.scrollTo(0,0);root.focus({preventScroll:true})
}
function showError(e){
 let alert=$('academyAlert');
 if(!alert){alert=document.createElement('p');alert.id='academyAlert';alert.role='alert';root.prepend(alert)}
 alert.textContent=e.message;alert.scrollIntoView()
}
function run(fn){Promise.resolve().then(fn).catch(showError)}
function entries(n){return ids.filter(k=>lessons[k].level===n)}
function groups(n){return [...new Set(entries(n).map(k=>lessons[k].group))]}
function passed(key){return data.passed.includes(key)}
function meter(list){
 let count=list.filter(k=>data.done.includes(k)).length;
 return `<progress value="${count}" max="${list.length}"></progress><small>${count} de ${list.length} lecciones completadas</small>`
}
function examTitle(key){
 const [type,id]=key.split(':');
 return ({lesson:lessons[id]?.title,module:'Módulo · '+(lessons[id]?.group||''),level:'Nivel '+id+' · '+levels[id-1],final:'Examen final'})[type]||'Evaluación'
}
function examBtn(key,n){
 return href('examen/'+key,(passed(key)?'✓ Repetir':'Evaluación')+' · '+n+' preguntas')
}
function catalog(){
 return '<div class="grid">'+levels.map((name,i)=>{
 const n=i+1,list=entries(n);
 return `<a class="panel" href="#nivel/${n}"><span class="eyebrow">Nivel ${n} ${passed('level:'+n)?'· Aprobado':''}</span><h3>${esc(name)}</h3><p>${groups(n).map(esc).join(' · ')}</p><div>${meter(list)}</div></a>`
 }).join('')+'</div>'
}
function intro(){
 const next=ids.find(k=>!data.done.includes(k));
 root.innerHTML=`<section class="banner"><div class="wrap"><span class="eyebrow">Aprendizaje · SkyLuxe Airway</span><h1>SkyLuxe Academy</h1><p>Aprende a leer la cabina y planifica tu primer vuelo virtual.</p><div class="actions">${href(next?'leccion/'+next:'progreso',data.done.length?'Continuar mi formación':'Comenzar desde cero','btn gold')}${href('temas','Aprender por temas')}</div></div></section>
 <div class="inner">${navigation()}<div class="panel"><div class="row"><h3>Tu ruta de aprendizaje</h3>${href('progreso','Consultar progreso','textlink')}</div>${meter(ids)}<p>${uid?'Progreso de tu cuenta. Cada evaluación se guarda automáticamente.':connected?'Estudia y practica gratis. Entra en tu cuenta para hacer los exámenes y guardar el progreso entre dispositivos.':'Modo de práctica local. Los avances se guardan en este navegador mientras las cuentas estén desactivadas.'}</p></div>
 <h2>Los seis niveles</h2>${catalog()}<div class="actions">${href('examen/final','Examen final · 50 preguntas')}</div><small>La nota mínima es del 80 %. Formación recreativa para simuladores. Las referencias internacionales pueden diferir de las normas locales.</small></div>`;
 window.scrollTo(0,0)
}
function topicPage(){
 page('<h1>Aprender por temas</h1><p>Busca un instrumento, una sigla o un concepto. Puedes abrir las lecciones en cualquier orden.</p><input type="search" id="search" aria-label="Buscar lecciones" placeholder="Ej. altímetro, METAR o VOR"><div id="matches"></div>');
 const clean=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 $('search').oninput=()=>{
 let found=ids.filter(k=>clean([lessons[k].title,lessons[k].group,lessons[k].terms.flat().join(' ')].join(' ')).includes(clean($('search').value.trim())));
 $('matches').innerHTML=found.map(k=>`<a class="line" href="#leccion/${k}"><b>${esc(lessons[k].title)}</b><small>Nivel ${lessons[k].level} · ${esc(lessons[k].group)}</small></a>`).join('')||'No hay coincidencias.'
 };$('search').oninput()
}
function level(n){
 page('<span class="eyebrow">Nivel '+n+'</span><h1>'+esc(levels[n-1])+'</h1>'+meter(entries(n))+
 groups(n).map(g=>{
 let list=entries(n).filter(k=>lessons[k].group===g);
 return '<h2>'+esc(g)+'</h2><div class="panel">'+list.map(k=>`<a class="line" href="#leccion/${k}">${esc(lessons[k].title)}<small>${data.done.includes(k)?'✓ Completada':'Estudiar'}</small></a>`).join('')+'<div class="actions">'+(list.length>=3?examBtn('module:'+list[0],15):'')+'</div></div>'
 }).join('')+'<h2>Examen de nivel</h2>'+examBtn('level:'+n,25))
}
function plateEntries(k,l){
 return (Object.hasOwn(platePoints,k)?platePoints[k]:[]).map(([name,x,y],i)=>({name,x,y,i,term:l.terms.find(t=>t[0]===name)})).filter(e=>e.term)
}
function illustration(k,l){
 const list=plateEntries(k,l);
 if(!list.length)return '';
 const pins=list.map(({i,x,y,name})=>`<button class="pin" data-pin="${i}" style="left:${x/8}%;top:${y/4.2}%" aria-label="${i+1}. ${esc(name)}"></button>`).join('');
 const keys=list.map(({i,name})=>`<button data-pin="${i}">${i+1} · ${esc(name)}</button>`).join('');
 return `<figure class="plate"><div class="drawing"><img width="800" height="420" alt="${esc(l.title)}. ${esc(list.map(p=>p.name).join(', '))}" src="assets/academy/${k}.svg">${pins}</div><figcaption>Selecciona un número o un nombre para explorar la imagen.<div class="keys">${keys}</div><div class="meaning" aria-live="polite" id="meaning"></div></figcaption></figure>`
}
function bindPlate(k,l){
 const list=plateEntries(k,l),buttons=root.querySelectorAll('[data-pin]');
 if(!list.length)return;
 function show(i){
  const item=list.find(e=>e.i===i);
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.pin===i)));
  $('meaning').innerHTML='<strong>'+esc(item.name)+'</strong> · '+esc(item.term[1])
 }
 buttons.forEach(b=>b.onclick=()=>show(+b.dataset.pin));show(list[0].i)
}
function lesson(k){
 const l=lessons[k],next=ids[ids.indexOf(k)+1];
 page(href('nivel/'+l.level,'Nivel '+l.level+' · '+l.group,'eyebrow')+'<h1>'+esc(l.title)+'</h1>'+
 '<h2>1. Explicación del tema</h2>'+illustration(k,l)+'<p>'+esc(l.body)+'</p>'+
 (resource(l.image)?'<img alt="'+esc(l.title)+'" referrerpolicy="no-referrer" src="'+esc(l.image)+'">':'')+
 '<details><summary>Glosario del tema</summary><dl class="conceptos">'+l.terms.map(([a,b])=>'<div><dt>'+esc(a)+'</dt><dd>'+esc(b)+'</dd></div>').join('')+'</dl></details>'+
 '<details><summary>Bibliografía y recursos</summary>'+l.refs.map(([a,b])=>link(b,a)).join('')+link(l.pdf,'Material de lectura · PDF')+'<small>Consulta · '+esc(l.date)+' · Texto didáctico de SkyLuxe.</small></details>'+
 '<h2>2. Ejemplo resuelto</h2><div class="panel caso"><p>'+esc(l.example)+'</p></div>'+labs.section(k,l)+
 '<div class="actions"><button id="done" class="btn">'+(data.done.includes(k)?'✓ Completada':'Marcar como estudiada')+'</button></div>'+
 '<h2>4. Examen de la lección</h2><p>Responde cinco preguntas. Necesitas cuatro aciertos para aprobar.</p><div class="actions">'+href('examen/lesson:'+k,passed('lesson:'+k)?'Repetir examen':'Empezar examen','btn gold')+'</div>'+
 (next?href('leccion/'+next,'Siguiente · '+lessons[next].title,'textlink'):href('progreso','Ver progreso')),'read');
 bindPlate(k,l);labs.attach(k,l);
 $('done').onclick=()=>run(async()=>{
 if(data.done.includes(k))return;
 if(uid)await api.request('academy_done',{id:k});
 data.done.push(k);if(!uid)persist();$('done').textContent='✓ Completada';$('done').disabled=true
 })
}
function shuffle(a){
 const out=a.slice();
 for(let i=out.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}
 return out
}
function questions(key){
 const [type,id]=key.split(':'),count={lesson:5,module:15,level:25,final:50}[type];
 const pool=ids.filter(k=>type==='final'||type==='level'&&lessons[k].level===+id||type==='lesson'&&id===k||type==='module'&&lessons[id]?.level===lessons[k].level&&lessons[id].group===lessons[k].group).flatMap(k=>lessons[k].terms.map((_,i)=>[k,i]));
 return shuffle(pool).slice(0,count)
}
function examine(key){
 let items=questions(key);
 if(!items.length)return intro();
 if(!uid&&connected&&!key.startsWith('lesson:')){
 page('<h1>'+esc(examTitle(key))+'</h1><p>Inicia sesión para guardar tu evaluación y optar al certificado. Las prácticas de cada lección siguen abiertas.</p><button class="btn gold" id="enter">Iniciar sesión</button>');
 $('enter').onclick=()=>api.login();return
 }
 page('<span class="eyebrow">Evaluación</span><h1>'+esc(examTitle(key))+'</h1><p>'+items.length+' preguntas aleatorias · Aprobado con el 80 %. Al terminar podrás revisar cada respuesta.</p><button class="btn gold" id="begin">Comenzar evaluación</button>');
 $('begin').onclick=()=>run(async()=>{
 let pack=uid?await api.request('academy_start',{exam:key}):{items};
 active={...pack,key,index:0,answers:[]};question()
 })
}
function question(){
 const {index,items,answers}=active,[id,i]=items[index],l=lessons[id],all=l.terms.map((_,j)=>j);
 const opts=shuffle([i,...shuffle(all.filter(j=>j!==i)).slice(0,2)]);
 page('<span class="eyebrow">Pregunta '+(index+1)+' de '+items.length+' · '+esc(l.title)+'</span><progress max="'+items.length+'" value="'+(index+1)+'"></progress><h2>'+esc(l.terms[i][1])+'</h2><p>Elige la respuesta que corresponde a esta descripción.</p>'+opts.map(j=>'<button class="choice" aria-pressed="false" data-option="'+j+'">'+esc(l.terms[j][0])+'</button>').join('')+'<button disabled class="btn gold" id="next">'+(index===items.length-1?'Ver resultado':'Siguiente')+'</button>','read');
 const choices=root.querySelectorAll('.choice');
 choices.forEach(b=>b.onclick=()=>{answers[index]=+b.dataset.option;choices.forEach(c=>c.setAttribute('aria-pressed',c===b));$('next').disabled=false});
 $('next').onclick=()=>run(async()=>{
 if(index+1<items.length){active.index++;question();return}
 const btn=$('next');btn.disabled=true;
 try{
 const errors=items.filter((x,j)=>x[1]!==answers[j]);
 const score=uid?(await api.request('academy_finish',{nonce:active.nonce,answers})).score:Math.floor(100*(items.length-errors.length)/items.length);
 const exam=active.key;
 data.attempts.unshift({exam,score,date:new Date().toISOString().slice(0,19),errors});data.attempts.length=Math.min(100,data.attempts.length);
 if(score>=80&&!passed(exam))data.passed.push(exam);
 if(!uid)persist();
 page('<span class="eyebrow">'+(score>=80?'Aprobado':'Sigue practicando')+'</span><h1>'+score+' %</h1><p>'+(items.length-errors.length)+' de '+items.length+' aciertos.</p><div class="actions">'+href('progreso','Mi progreso','btn gold')+'<button class="btn" id="again">Repetir evaluación</button></div><h2>Revisión</h2>'+items.map(([id,i],j)=>{
 const l=lessons[id],ok=answers[j]===i;
 return '<details '+(ok?'':'open')+'><summary>'+(ok?'✓':'✗')+' '+esc(l.terms[i][1])+'</summary><p>Tu respuesta · '+esc(l.terms[answers[j]][0])+'</p><p>'+esc(l.terms[i][0])+' · '+esc(l.terms[i][1])+'</p>'+href('leccion/'+id,'Repasar '+l.title,'textlink')+'</details>'
 }).join(''),'read');
 $('again').onclick=()=>examine(exam)
 }finally{btn.disabled=false}
 })
}
function progress(){
 const complete=ids.every(k=>data.done.includes(k))&&levels.every((_,i)=>passed('level:'+(i+1)))&&passed('final');
 let badges=levels.filter((_,i)=>passed('level:'+(i+1)));
 page('<h1>Mi progreso</h1>'+meter(ids)+'<h2>Insignias de nivel · '+badges.length+'/6</h2><p>'+esc(badges.join(' · ')||'Aprueba el primer examen de nivel para obtener una insignia.')+'</p>'+
 '<h2>Evaluación final</h2><p>Para imprimir el certificado interno, completa las lecturas y aprueba los seis niveles y el examen final con un mínimo del 80 % en cada examen.</p>'+examBtn('final',50)+
 (complete?'<div class="cert"><span class="eyebrow">SkyLuxe Academy</span><h2>Certificado de finalización</h2><p>'+esc(api.user()?.nickname||'Piloto invitado')+' ha completado el recorrido de aviación virtual de SkyLuxe Airway.</p><p>'+new Date().toLocaleDateString('es-ES')+' · '+ids.length+' lecciones · 6 niveles</p><small>Reconocimiento recreativo sin validez oficial · '+(uid?'SLA-'+uid:'Práctica local')+'</small></div><button class="btn gold" onclick="window.print()">Imprimir o guardar PDF</button>':'')+
 '<h2>Últimos intentos</h2>'+(data.attempts.map(a=>'<div class="line"><div>'+esc(examTitle(a.exam))+'<br><small>'+esc(a.date.replace('T',' '))+' UTC</small></div><b class="'+(a.score>=80?'pass':'')+'">'+a.score+' %</b></div>').join('')||'Aquí aparecerán tus resultados.')+
 '<h2>Continuar por niveles</h2>'+catalog())
}
function admin(){
 if(!data.admin)return intro();
 page('<h1>Administrar academia</h1><p>'+data.stats.students+' alumnos evaluados · '+data.stats.attempts+' intentos · Media '+(data.stats.average||0)+' %</p>'+href('editar/nueva','Crear lección','btn gold')+
 '<h2>Contenidos</h2>'+[...new Set([...Object.keys(data.drafts),...ids])].map(k=>href('editar/'+k,(data.drafts[k]?'Borrador · ':'')+(data.drafts[k]||lessons[k]).title,'line')).join(''))
}
function editor(k){
 if(!data.admin)return intro();
 const l=data.drafts[k]||lessons[k]||{title:'',body:'',group:'',example:'',level:1,terms:[],refs:[],date:new Date().toISOString().slice(0,10)};
 const id=k==='nueva'?'extra_'+crypto.randomUUID().replaceAll('-',''):k;
 function input(name,label,v=l[name],type='text'){
 return '<label>'+label+(type==='area'?'<textarea rows="6" name="'+name+'">'+esc(v)+'</textarea>':'<input type="'+type+'" name="'+name+'" value="'+esc(v)+'">')+'</label>'
 }
 const pairs=a=>a.map(x=>x.join(' | ')).join('\n');
 page('<h1>Editar lección</h1><form id="edit">'+input('title','Título')+'<label>Nivel<select name="level">'+levels.map((x,i)=>'<option value="'+(i+1)+'" '+(l.level===i+1?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label>'+
 input('group','Nombre del módulo existente o nuevo')+'<small>Un módulo necesita al menos tres lecciones para ofrecer examen.</small><p>Importar texto plano <input id="import" type="file" accept=".txt,text/plain"></p>'+
 input('body','Texto de la lección',l.body,'area')+input('example','Ejemplo práctico',l.example,'area')+
 input('terms','Preguntas · mínimo cinco líneas. Respuesta | descripción que debe identificar el alumno',pairs(l.terms),'area')+
 input('refs','Bibliografía · una fuente por línea. Autor, título, edición y capítulo | URL https',pairs(l.refs),'area')+
 input('date','Fecha de consulta',l.date,'date')+'<label>Adjuntar imagen o PDF (2 MiB) o vídeo MP4/WebM (8 MiB)<input type="file" id="material" accept="image/png,image/jpeg,application/pdf,video/mp4,video/webm"></label>'+['image','pdf','video'].map((x,i)=>input(x,['Imagen','PDF','Vídeo MP4, WebM o YouTube'][i]+' · enlace HTTPS o archivo adjunto',l[x],'text')).join('')+
 '<div class="actions"><button class="btn" value="draft">Guardar borrador</button><button class="btn gold" value="publish">Publicar lección</button></div><p role="status" id="notice"></p></form>','read');
 const form=$('edit');
 $('import').onchange=async e=>{const file=e.target.files[0];if(file&&file.size<80000)form.elements.body.value=await file.text();else $('notice').textContent='Selecciona un TXT menor de 80 kB.'};
 $('material').onchange=e=>run(async()=>{
 $('notice').textContent=''; const file=e.target.files[0];if(!file)return;
 const limit=file.type.startsWith('video/')?8:2;
 if(file.size>limit*1048576)throw Error('Máximo '+limit+' MiB.');
 const body=new FormData();body.append('material',file);
 const result=await api.request('academy_upload',body);
 if(!['video','pdf','image'].includes(result.field))throw Error('No se pudo completar la carga.');
 form.elements[result.field].value=result.url;
 $('notice').textContent='Archivo adjunto. Guarda el borrador o publica la lección.';
 });
 form.onsubmit=e=>{
 e.preventDefault();run(async()=>{
 if($('material').files.length&&!$('notice').textContent)throw Error('Espera a que termine la carga.');
 const lesson=Object.fromEntries(new FormData(form));lesson.level=+lesson.level;
 for(const f of ['terms','refs'])lesson[f]=lesson[f].split('\n').filter(x=>x.trim()).map(x=>x.split('|').map(v=>v.trim()));
 const publish=e.submitter.value==='publish';
 await api.request('academy_edit',{id,lesson,publish});location.hash='admin';await load()
 })
 }
}
function route(){
 active=null;
 const [part,id]=location.hash.slice(1).split('/');
 if(part==='nivel'&&levels[+id-1])level(+id);
 else if(part==='leccion'&&ids.includes(id))lesson(id);
 else if(part==='temas')topicPage();
 else if(part==='progreso')progress();
 else if(part==='examen'&&id)examine(id);
 else if(part==='admin')admin();
 else if(part==='editar'&&(id==='nueva'||ids.includes(id)||Object.hasOwn(data.drafts||{},id)))editor(id);
 else intro()
}
async function load(){
 const seq=++serial;
 if(!base)base=await (await fetch('academy.json?v=curso39')).json();
 let result;
 try{result=await api.request('academy_list')}catch{}
 if(seq!==serial)return;
 levels=base.levels;connected=!!result;uid=+result?.uid||0;
 lessons=result?.lessons||base.lessons;
 ids=Object.keys(lessons).sort((a,b)=>lessons[a].level-lessons[b].level);
 try{local=JSON.parse(localStorage.getItem(storageKey)||'{}')}catch{}
 if(!Array.isArray(local?.done)||!Array.isArray(local?.passed)||!Array.isArray(local?.attempts))local={done:[],passed:[],attempts:[]};
 data=uid?result:local;
 if(!uid){local.admin=false;local.drafts={}}
 route()
}
$('toggle').onclick=()=>$('toggle').setAttribute('aria-expanded',$('links').classList.toggle('open'));
window.addEventListener('hashchange',()=>{if(ids.length)route()});
window.addEventListener('pilotstate',()=>run(load));
run(load)
