'use strict';
const modes=[
 ['Aprendiz','Identifica instrumentos y lee sus escalas · 10 retos con pistas',10,0,0,'M2 9l10-5 10 5-10 5zM6 12v5q6 5 12 0v-5M22 9v8'],
 ['Primer oficial','Interpreta rumbos, viento y tiempos · 10 retos',10,30,3,'M3 9l9-5 9 5M3 15l9-5 9 5'],
 ['Comandante','Combina lecturas y calcula rutas por tramos · 15 retos',15,15,3,'M3 8l9-5 9 5M3 14l9-5 9 5M3 20l9-5 9 5'],
 ['Contrarreloj','90 s para lograr 10 aciertos',300,90,0,'M9 2h6M12 2v3M12 9v5l4 2M18 7l2-2M12 5a8.5 8.5 0 1 0 .1 0'],
 ['Supervivencia','3 vidas · Objetivo de 15 aciertos',300,0,3,'M12 21 3 12C-3 3 9 1 12 8 15 1 27 3 21 12Z'],
 ['Examen','50 preguntas · Aprobado con el 80 %',50,0,0,'M5 4h14v18H5zM9 2h6v4H9zM8 13l3 3 5-6']
];
const all=bank();
let selected=0,st,ac,sound=false,sceneStarted=false;
const optionalClock=i=>i===1||i===2;
const recordKey=i=>'sla-cabina-v2-'+i+(optionalClock(i)&&!$('timed').checked?'-libre':'');
function best(i){try{return Number(localStorage.getItem(recordKey(i)))||0}catch{return 0}}
function choose(i){
 selected=i;
 $('timing').hidden=!optionalClock(i);
 $('seconds').textContent='Reloj de '+modes[i][3]+' s por pregunta';
 $('range').textContent=i<3?'100 preguntas de nivel '+modes[i][0]:'300 preguntas de los tres niveles';
 $('modes').innerHTML=modes.map(([title,desc,,,,icon],j)=>`<button aria-pressed="${j===i}"><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${icon}"/></svg></i><strong>${title}</strong><span>${desc}</span><small>Récord · ${best(j)} pts</small></button>`).join('');
 Array.from($('modes').children).forEach((b,j)=>b.onclick=()=>{choose(j);$('modes').children[j].focus({preventScroll:true});$('start').scrollIntoView({block:'nearest'})});
 $('start').textContent='▶  Jugar · '+modes[i][0]
}
function tone(notes){
 if(!sound)return;
 try{ac??=new AudioContext();ac.resume();notes.forEach((f,j)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+j*.13;o.frequency.value=f;g.gain.setValueAtTime(.055,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.23)})}catch{}
}
$('sound').onclick=()=>{sound=!sound;$('sound').setAttribute('aria-pressed',String(sound));$('sound').textContent=sound?'♫ Sí':'♫ Audio';tone([440,660])};
function shuffle(items){const a=items.slice();for(let j=a.length-1;j>0;j--){const i=Math.floor(Math.random()*(j+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const historyKey=i=>'sla-cabina-preguntas-v2-'+i;
const histories=new Map();
function historyFor(i){
 if(!histories.has(i)){
  let ids=[];
  try{const a=JSON.parse(localStorage.getItem(historyKey(i)));if(Array.isArray(a))ids=a.filter(n=>Number.isInteger(n)&&all[n])}catch{}
  histories.set(i,ids);
 }
 return histories.get(i)
}
function remember(i,id){
 const ids=historyFor(i);
 const level=all[id].level;
 if(ids.filter(key=>all[key].level===level).length===200){
  let remove=100;
  for(let j=0;j<ids.length&&remove;){
   if(all[ids[j]].level===level){ids.splice(j,1);remove--}else j++;
  }
 }
 ids.push(id);
 try{localStorage.setItem(historyKey(i),JSON.stringify(ids))}catch{}
}
function deal(mode=selected){
 // Usar primero las tarjetas pendientes y alternar tipos de ejercicio.
 const history=historyFor(mode);
 const piles=[0,1,2].map(level=>{
  const pool=all.filter(q=>q.level===level);
  const recent=history.filter(id=>all[id].level===level);
  const count=recent.length%pool.length;
  const seen=new Set(count?recent.slice(-count):[]);
  const last=new Set(recent.slice(-30));
  const pending=pool.filter(q=>!seen.has(q.id));
  const previous=pool.filter(q=>seen.has(q.id));
  const result=[];
  // Al renovar el banco, dejar para el final las tarjetas más recientes.
  for(const batch of [pending.filter(q=>!last.has(q.id)),pending.filter(q=>last.has(q.id)),previous.filter(q=>!last.has(q.id)),previous.filter(q=>last.has(q.id))]){
   let bag=shuffle(batch);
   while(bag.length){
    const used=new Set(result.slice(-3).map(q=>q.family));
    let idx=bag.findIndex(q=>!used.has(q.family));
    if(idx<0)idx=bag.findIndex(q=>q.family!==result.at(-1)?.family);
    result.push(bag.splice(Math.max(idx,0),1)[0]);
   }
  }
  return result
 });
 if(mode<3)return piles[mode];
 const deck=[];
 for(let j=0;j<100;j++)for(const level of shuffle([0,1,2]))deck.push(piles[level][j]);
 return deck
}
function page(id){for(const k of ['menu','game','result'])$(k).hidden=k!==id;window.scrollTo(0,0)}
function start(){
 const [name,,limit,seconds,lives]=modes[selected];
 const duration=optionalClock(selected)&&!$("timed").checked?0:seconds;
 st={deck:deal().slice(0,limit),seconds:duration,lives,n:0,correct:0,score:0,streak:0,longest:0,left:duration*1000,log:[],phase:'new'};
 $('mode').textContent=name;page('game');tone([330,494,660]);round();if(!sceneStarted){sceneStarted=true;scenery()}
}
function stats(){
 $('count').textContent=selected===3||selected===4?st.correct+' ✓':Math.min(st.n+1,st.deck.length)+' / '+st.deck.length;
 $('lives').textContent='♥'.repeat(st.lives);$('score').textContent=st.score+' pts';
 $('progress').style.width=Math.min(100,100*(selected===3?st.correct/10:selected===4?st.correct/15:st.log.length/st.deck.length))+'%';
 $('clock').textContent=st.seconds?Math.ceil(st.left/1000)+' s':'';
 $('clock').classList.toggle('urgent',st.seconds>0&&st.left<=5000);
}
function round(){
 st.q=st.deck[st.n];st.phase='ask';st.hinted=false;
 if(selected!==3)st.left=st.seconds*1000;
 st.last=performance.now();
 const q=st.q;
 $('topic').textContent=(selected>=3?modes[q.level][0]+' · ':'')+q.topic;$('question').textContent=q.question;
 $('answers').replaceChildren();$('feedback').hidden=$('clue').hidden=true;$('hint').hidden=selected!==0;
 renderPanel(q);refresh();stats();
 if(!q.touch)shuffle(q.options).forEach((option,i)=>{
 const b=document.createElement('button');b.innerHTML='<span>'+String.fromCharCode(65+i)+'</span>';b.append(option);b.dataset.value=option;b.onclick=()=>answer(option);$('answers').append(b)
 });
 $('question').focus({preventScroll:true});window.scrollTo(0,0)
}
function inspect(i){
 if(!st||st.phase!=='ask')return;
 if(st.q.touch){answer(instruments[i]);return}
 popup('Instrumento ampliado','<canvas id="zoom"></canvas><p>'+instruments[i]+'</p>',false);
 draw($('zoom'),i,st.q.values)
}
function tick(){
 if(!st||st.phase!=='ask'||!st.seconds||$('modal').open)return;
 const now=performance.now();st.left=Math.max(0,st.left-now+st.last);st.last=now;stats();
 if(!st.left)answer(null)
}
setInterval(tick,120);
function answer(pick){
 if(!st||st.phase!=='ask')return;
 if(pick!==null){tick();if(st.phase!=='ask')return}
 st.phase='feedback';const q=st.q,correct=q.options[0],ok=pick===correct;
 remember(selected,q.id);st.log.push({q,pick,ok});
 let earned=0;
 if(ok){st.correct++;st.streak++;st.longest=Math.max(st.longest,st.streak);earned=(st.hinted?50:100)+Math.min(5,st.streak-1)*20;st.score+=earned;tone([540,820])}
 else{st.streak=0;if(st.lives)st.lives--;tone([260,170])}
 const list=q.touch?dials:Array.from($('answers').children);
 list.forEach((b,j)=>{let v=q.touch?instruments[j]:b.dataset.value;b.disabled=true;if(v===correct)b.classList.add('right');else if(v===pick)b.classList.add('wrong')});
 $('feedback').hidden=false;$('clue').hidden=$('hint').hidden=true;
 $('verdict').className=ok?'ok':'bad';
 $('verdict').textContent=ok?'¡Correcto! +'+earned+' pts'+(st.streak>1?' · Racha de '+st.streak:''):(pick===null?'Tiempo agotado':'Incorrecto')+' · '+correct;
 $('why').textContent=q.why;stats();
 st.end=st.log.length>=st.deck.length||(modes[selected][4]>0&&!st.lives)||(selected===3&&!st.left);
 $('next').textContent=st.end?'Ver resultado →':'Siguiente →';
 $('next').scrollIntoView({block:'nearest'})
}
function won(i,correct,lives){
 if(i===3)return correct>=10;
 if(i===4)return correct>=15;
 return correct>=Math.ceil(modes[i][2]*.8)&&(!modes[i][4]||lives>0)
}
function finish(){
 st.phase='done';const win=won(selected,st.correct,st.lives),old=best(selected),high=Math.max(st.score,old);
 let saved=true;try{localStorage.setItem(recordKey(selected),high)}catch{saved=false}
 $('result').className=win?'win':'loss';$('badge').textContent=win?'🏆':'↻';$('grade').textContent=modes[selected][0];
 $('summary').textContent=win?'¡Misión cumplida!':'Misión no superada';
 $('detail').textContent=st.correct+' de '+st.log.length+' respuestas correctas. '+goal();
 $('totals').innerHTML=[[st.score,'Puntos'],[Math.round(100*st.correct/st.log.length)+' %','Precisión'],[st.longest,'Mejor racha']].map(([n,label])=>'<div><strong>'+n+'</strong>'+label+'</div>').join('');
 $('record').textContent=saved?(high>old?'¡Nuevo récord! ':'Récord personal · ')+high+' pts':'No se pudo guardar el récord en este navegador.';
 $('review').open=false;$('errors').replaceChildren();
 for(const {q,pick,ok} of st.log){
 const p=document.createElement('p');p.textContent=(ok?'✓ ':'✗ ')+q.question+' · '+(pick??'Sin respuesta')+(ok?'':' → '+q.options[0])+'. '+q.why;$('errors').append(p)
 }
 document.querySelectorAll('.confetti').forEach(e=>e.remove());
 if(win)for(let j=0;j<40;j++){let el=document.createElement('i');el.className='confetti';el.style.cssText='left:'+Math.random()*100+'%;background:'+['#ffca77','#79e5c4','#50bdff'][j%3]+';animation-delay:'+Math.random()+'s';$('badge').parentNode.append(el)}
 tone(win?[440,554,660,880]:[392,330,247]);page('result')
}
function goal(){return selected===3?'Objetivo de 10 aciertos en 90 segundos de respuesta.':selected===4?'Objetivo de 15 aciertos antes de perder las tres vidas.':'Necesitas '+Math.ceil(modes[selected][2]*.8)+' aciertos de '+modes[selected][2]+' para aprobar.'}
function popup(title,body,quit=true){
 $('title').textContent=title;$('body').innerHTML=body;$('leave').hidden=!quit||!st||st.phase==='done';$('modal').showModal()
}
function menu(){st=null;choose(selected);page('menu')}
$('modal').onclose=()=>{if(st)st.last=performance.now()};
$('resume').onclick=()=>$('modal').close();
$('leave').onclick=()=>{$('modal').close();menu()};
$('pause').onclick=()=>popup('En pausa','<p>'+goal()+'</p>');
$('home').onclick=()=>st&&st.phase!=='done'?$('pause').click():menu();
$('help').onclick=()=>popup('Cómo jugar','<p>'+goal()+'</p><p>Elige A, B o C. Toca una esfera para ampliarla. En los retos de identificación, toca directamente el instrumento correcto o usa las teclas 1 a 6, de izquierda a derecha.</p><p>Ganas 100 puntos por acierto y hasta 100 extra por racha. Usar una pista reduce la base a 50. En los modos con vidas, cada error cuesta un corazón.</p><p>El reloj se detiene durante explicaciones, pausas y ampliaciones. El paisaje 3D es decorativo. Usa las lecturas del panel para responder.</p>');
$('hint').onclick=()=>{st.hinted=true;$('clue').textContent=st.q.hint;$('clue').hidden=false;$('hint').hidden=true};
$('next').onclick=()=>{if(st.phase!=='feedback')return;if(st.end)finish();else{st.n++;round()}};
$('start').onclick=$('again').onclick=start;$('back').onclick=menu;
document.addEventListener('keydown',e=>{
 if(e.repeat||!st||$('modal').open||e.altKey||e.ctrlKey||e.metaKey)return;
 if(st.phase==='ask'){if(st.q.touch&&/^[1-6]$/.test(e.key))inspect(+e.key-1);else if(/^[abc]$/i.test(e.key))$('answers').children[e.key.toUpperCase().charCodeAt(0)-65]?.click()}
 if(e.key==='Escape'&&st.phase!=='done')$('pause').click()
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&st?.phase==='ask'&&!$('modal').open)$('pause').click()});
$('timed').onchange=()=>choose(selected);
choose(0);
