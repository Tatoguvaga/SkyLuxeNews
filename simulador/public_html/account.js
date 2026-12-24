(()=>{
'use strict';
const script=document.currentScript;
const accountBase=new URL('.',script.src);
const preview=location.hostname.endsWith('.github.io')||location.protocol==='file:'||script.dataset.preview==='true';
const by=id=>document.getElementById(id);
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const box=document.createElement('dialog');
box.id='pilotDialog';box.setAttribute('aria-labelledby','pilotTitle');document.body.append(box);
const bar=document.createElement('div');bar.className='pilotBar';
const mount=by('accountMount');
if(mount)mount.append(bar);
else document.querySelector('header').insertBefore(bar,by('toggle'));
let state={},pending=null,token='',busy=false;
const offline='Las cuentas aún no están disponibles en este servidor. Puedes seguir utilizando la web como invitado.';
async function request(action,data={}){
 const options={cache:'no-store',credentials:'same-origin'};
 if(data instanceof FormData)Object.assign(options,{method:'POST',headers:{'X-CSRF-Token':state.csrf},body:data});
 else if(action)Object.assign(options,{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':state.csrf},body:JSON.stringify({...data,action})});
 let response;
 try{
  const res=await fetch(new URL('api.php',accountBase),options);
  if(!res.headers.get('content-type')?.includes('application/json'))throw Error();
  response=await res.json();
 }catch{throw Error(offline)}
 if(response.error)throw Error(response.error);
 if(response.enabled===false)throw Error(offline);
 return response
}
const btn=(a,t,c='link')=>'<button type="button" class="'+c+'" data-act="'+a+'">'+t+'</button>';
function header(){
 bar.innerHTML=state.user?btn('profile','Mi perfil','join')+btn('logout','Salir',''):btn('login','Iniciar sesión','')+btn('register','Crear cuenta gratis','join')
}
async function refresh(){state=await request();header();window.dispatchEvent(new CustomEvent('pilotstate',{detail:state.user||null}))}
window.pilotAPI={request,user:()=>state.user,login:()=>bar.querySelector('button').click()};
function view(title,html){
 box.innerHTML='<div class="pilotTop">✈ SKYLUXE AIRWAY'+btn('close','Cerrar')+'</div><h2 id="pilotTitle">'+esc(title)+'</h2>'+html+'<div role="alert" id="pilotError"></div>';
 if(!box.open)box.showModal();
 box.scrollTop=0
}
function auth(type){
 const create=type==='register',login=type==='login',reset=type==='reset',del=type==='delete';
 const label={register:'Crear cuenta gratis',login:'Iniciar sesión',forgot:'Recuperar acceso',reset:'Cambiar contraseña',delete:'Eliminar mi cuenta'}[type];
 const field=(title,key,auto,kind='text')=>'<label>'+title+'<input required name="'+key+'" autocomplete="'+auto+'" type="'+kind+'"></label>';
 view(label,(create?'<p>Una sola cuenta para Noticias y Simulación.</p>':'')+(pending?'<p>Al entrar se guardará tu resultado actual en tu historial privado.</p>':'')+
 (del?'<p>Se borrarán tu cuenta y todos tus registros del servidor de forma permanente.</p>':'')+
 '<form method="post" data-action="'+type+'">'+(create?field('Alias de usuario','nick','nickname'):'')+
 (reset||del?'':field('Correo electrónico','email','email','email'))+
 (type==='forgot'?'':field(create||reset?'Contraseña (mínimo 12 caracteres)':'Contraseña','password',create||reset?'new-password':'current-password','password'))+
 (create||reset?field('Confirma la contraseña','confirmation','new-password','password'):'')+
 (create?'<details><summary>Condiciones y privacidad</summary><p>'+esc(state.owner)+' utiliza tu alias, correo y hash de la contraseña para gestionar el acceso. Los resultados que guardes son privados. En la academia se guardan automáticamente los avances e intentos de tu cuenta. Usamos una cookie de sesión y límites temporales de acceso. La bitácora local de MAYDAY es independiente. Puedes eliminar tu cuenta desde el perfil. Contacto: '+esc(state.contact)+'.</p><p>Uso recreativo. No utilices estas herramientas en vuelos reales.</p></details><label><input name="accept" type="checkbox" required>Acepto las condiciones y he leído la información de privacidad.</label>':'')+
 '<button class="join">'+label+'</button></form>'+
 (login?btn('forgot','Olvidé mi contraseña')+btn('register','Crear cuenta gratis'):del?btn('profile','Cancelar'):btn('login','Ya tengo cuenta'))+
 (pending?btn('close','Seguir sin guardar'):''))
}
async function save(){
 const item=pending;
 await request('save',item.data);
 item.button.textContent='Guardado en mi perfil';item.button.disabled=true;pending=null;
 view('Guardado en tu bitácora','<p>'+esc(item.data.title)+'</p>'+btn('profile','Ver mi perfil','join')+btn('close','Continuar'))
}
window.addPilotSave=(node,kind,title,score,detail)=>{
 const button=document.createElement('button');button.className='savePilot';button.type='button';button.textContent='Guardar en mi perfil';
 let key;
 button.onclick=()=>run(async()=>{
  await refresh();
  key ||= crypto.randomUUID();
  pending={button,data:{kind,title,score,detail,key}};
  if(state.user)await save();
  else view('Conserva tu resultado','<p>'+esc(title)+'</p><p>Guarda tu progreso y consúltalo desde otro dispositivo.</p><div class="pilotActions">'+btn('register','Crear cuenta gratis','join')+btn('login','Iniciar sesión','')+'</div>'+btn('close','Seguir como invitado'))
 });
 node.append(button)
};
const ranks=['Alumno piloto','Piloto privado virtual','Piloto comercial virtual','Segundo oficial','Primer oficial','Comandante','Comandante sénior','Instructor virtual','Leyenda SkyLuxe'];
async function historyPage(before=0){
 const {records,stats,more}=await request('history',{before});
 if(!before){
  let u=state.user,x=Number(stats.xp),rank=[0,500,1500,3000,5000,10000,20000,35000,50000].filter(n=>x>=n).length-1;
  view(u.nickname,'<p>SLA-'+String(u.id).padStart(5,'0')+' · '+ranks[rank]+' · '+x+' XP</p>'+
  (!u.verified_at?'<p>Correo pendiente de confirmar. Revisa tu bandeja de entrada.</p>'+btn('resend','Reenviar enlace'):'')+
  '<div class="pilotMetrics">'+[['Partidas',stats.games],['Mejor partida',stats.best],['Evaluaciones',stats.tests],['Cálculos',stats.calculations]].map(([k,v])=>'<div>'+k+'<b>'+(v||0)+'</b></div>').join('')+'</div><p>Los XP personales suman tus puntuaciones guardadas. La bitácora local de MAYDAY se conserva aparte.</p><h3><a href="'+esc(new URL('academia.html#progreso',accountBase).href)+'">Mi academia</a> · Historial privado UTC</h3><div id="pilotRecords"></div>'+btn('logout','Cerrar sesión')+btn('delete','Eliminar cuenta'))
 }
 by('older')?.remove();
 const list=by('pilotRecords');
 if(!records.length&&!before)list.textContent='Guarda una partida, un cálculo o un ejercicio para verlo aquí.';
 for(const r of records)list.insertAdjacentHTML('beforeend','<details><summary>'+esc(r.title)+(r.score===null?'':' · '+r.score+'/100')+'</summary><p>'+esc(r.created_at)+' UTC</p>'+esc(r.detail)+'</details>');
 if(more){const next=document.createElement('button');next.id='older';next.textContent='Ver anteriores';next.onclick=()=>run(()=>historyPage(records.at(-1).id));list.append(next)}
}
async function run(fn){
 if(busy)return;busy=true;
 try{await fn()}catch(e){
  if(!box.open)view('Cuenta SkyLuxe',btn('close','Continuar'));
  by('pilotError').textContent=e.message
 }finally{busy=false}
}
function action(e){
 const act=e.target.closest('button')?.dataset.act;if(!act||busy)return;
 if(act==='close'){box.close();pending=null;return}
 run(async()=>{
  if(bar.contains(e.target))await refresh();
  if(act==='logout'){await request(act);pending=null;box.close();await refresh()}
  else if(act==='profile')await historyPage();
  else if(act==='resend'){await request(act,{email:state.user.email});view('Revisa tu correo','El enlace caduca en 30 minutos.')}
  else if(act==='verify'){await request('verify',{token});await refresh();view('Correo confirmado',state.user?btn('profile','Ver mi perfil'):btn('login','Iniciar sesión'))}
  else auth(act)
 })
}
box.addEventListener('cancel',e=>{if(busy)e.preventDefault();else pending=null});
bar.onclick=box.onclick=action;
box.onsubmit=e=>{
 e.preventDefault();const form=e.target;
 run(async()=>{
  const data=Object.fromEntries(new FormData(form)),type=form.dataset.action;
  if('confirmation' in data&&data.password!==data.confirmation)throw Error('Las contraseñas no coinciden.');
  delete data.confirmation;
  if(type==='reset')data.token=token;
  await request(type,data);
  if(type==='forgot'){view('Revisa tu correo','Si el correo está registrado recibirás un enlace válido durante 30 minutos.');return}
  await refresh();
  if(type==='delete'){view('Cuenta eliminada','Se han eliminado los datos de tu perfil.');return}
  if(type==='reset'){auth('login');return}
  if(pending)await save();else await historyPage()
 })
};
header();
if(preview){
 window.pilotAPI={user:()=>null,request:async()=>null,login:()=>bar.querySelector('button').click()};
 delete window.addPilotSave;
 bar.onclick=e=>{
  const act=e.target.closest('button')?.dataset.act;
  if(act==='register'||act==='login')view(act==='register'?'Crear cuenta gratis':'Iniciar sesión','<p>Esta es una vista previa. El registro y el acceso estarán disponibles en Hostinger, donde se encuentra el sistema de cuentas.</p>'+btn('close','Continuar','join'));
 };
 box.onclick=e=>{if(e.target.closest('button')?.dataset.act==='close')box.close()};
 box.onsubmit=e=>e.preventDefault();
 return;
}
const match=location.hash.match(/^#(verify|reset)=([a-f0-9]{64})$/);
if(match){
 token=match[2];history.replaceState(null,'',location.pathname);
 run(async()=>{await refresh();if(match[1]==='reset')auth('reset');else view('Verifica tu correo',btn('verify','Confirmar correo','join'))})
}else refresh().catch(()=>{});
})();
