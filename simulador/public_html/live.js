(()=>{
 const modal=document.getElementById('modal');
 const base='https://www.youtube.com/@SkyLuxeFlightSimulator';
 const valid=v=>v&&/^[A-Za-z0-9_-]{11}$/.test(v.id);
 function frame(url,title){
  const node=document.createElement('iframe');
  node.title=title;node.src=url;node.allowFullscreen=true;
  node.allow='encrypted-media; picture-in-picture; fullscreen';
  node.referrerPolicy='strict-origin-when-cross-origin';
  return node;
 }
 function statusTitle(root,live){
  const status=root.querySelector('p');
  status.textContent=live?'EN DIRECTO · '+live.title:'Consulta las emisiones públicas más recientes del canal.';
  status.classList.toggle('onAir',!!live);
 }
 function render(root,data){
  if(data.status!=='ok'){
   root.querySelector('p').textContent='Consulta el estado de la emisión en YouTube.';
   root.querySelector('p').classList.remove('onAir');
   root.querySelector('.broadcast').replaceChildren();
   root.querySelector('.watch').href=base+'/live';
   delete root.dataset.state;
   return;
  }
  const live=valid(data.live)?data.live:null;
  statusTitle(root,live);
  const signature=JSON.stringify([live?.id,live?.embed,live?.chat,data.next,data.past]);
  if(root.dataset.state===signature)return;
  root.dataset.state=signature;
  const area=root.querySelector('.broadcast');
  area.replaceChildren();
  if(live){
   if(live.embed){
    area.append(frame('https://www.youtube.com/embed/'+live.id,'Vuelo en directo'));
    if(live.chat&&location.protocol==='https:'){
     const details=document.createElement('details'),summary=document.createElement('summary');
     summary.textContent='Abrir chat en directo';
     details.append(summary);
     details.ontoggle=()=>{
      if(details.open&&!details.querySelector('iframe'))details.append(frame('https://www.youtube.com/live_chat?v='+live.id+'&embed_domain='+encodeURIComponent(location.hostname),'Chat de YouTube'));
     };
     area.append(details);
    }
   }
   root.querySelector('.watch').href='https://www.youtube.com/watch?v='+live.id;
  }else root.querySelector('.watch').href=base+'/live';
  for(const [key,title] of [['next','Próximos vuelos'],['past','Vuelos anteriores']]){
   const list=data[key].filter(valid);
   if(!list.length)continue;
   const heading=document.createElement('h3');heading.textContent=title;area.append(heading);
   for(const v of list){
    const link=document.createElement('a');
    link.href='https://www.youtube.com/watch?v='+v.id;
    link.rel='noopener';link.target='_blank';
    const date=new Date(v.date);
    link.textContent=(key==='next'&&Number.isFinite(+date)?date.toLocaleString('es-ES',{dateStyle:'medium',timeStyle:'short'})+' · ':'')+v.title;
    area.append(link);
   }
  }
 }
 const badge=document.querySelector('header .live');
 const label=badge.querySelector('span');
 let latest=null,updated=0,busy=false;
 function update(data){
  const active=data.status==='ok'&&!!valid(data.live);
  badge.classList.toggle('is-live',active);
  const title=active?'EN DIRECTO':'Directos';
  if(label.textContent!==title)label.textContent=title;
  const root=modal?.open&&modal.querySelector('#skyLive');
  if(root)render(root,data);
 }
 async function refresh(){
  if(busy||document.hidden)return;
  busy=true;
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),30000);
  try{
   const response=await fetch('live.php',{signal:controller.signal,cache:'no-store'});
   if(!response.ok)throw Error();
   const data=await response.json();
   if(data.status==='ok'&&Array.isArray(data.next)&&Array.isArray(data.past)){
    latest=data;
    updated=Date.now();
    update(data);
    return;
   }
  }catch{/* La navegación y los enlaces a YouTube siguen disponibles. */}
  finally{clearTimeout(timeout);busy=false}
  latest=null;
  update({status:'link'});
 }
 window.startSkyLive=()=>{
  const root=modal?.querySelector('#skyLive');
  if(!root)return;
  modal.classList.add('flightLive');
  if(latest)render(root,latest);
  if(!latest||Date.now()-updated>=60000)refresh();
 };
 modal?.addEventListener('close',()=>{
  modal.classList.remove('flightLive');
  modal.querySelector('.broadcast')?.replaceChildren();
 });
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&Date.now()-updated>=60000)refresh();
 });
 refresh();
 setInterval(refresh,60000);
})();
