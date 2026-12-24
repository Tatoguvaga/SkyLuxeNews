// Gráficos didácticos. Las medidas se muestran en las unidades de cada ejercicio.
const labs=(()=>{
const gold='#ffcb72',blue='#6ddffb',white='#eff6ff',muted='#6588a9',pi=Math.PI/180;
const clips={
 l1_3:['fuerzas','En vuelo recto, horizontal y uniforme, las fuerzas verticales y horizontales se compensan.'],
 l2_5:['rumbo','Al girar de 350° a 010° por el norte, el rumbo cambia 20°.'],
 l4_4:['radiales','El radial depende de la posición respecto a la estación, aunque gire el morro.'],
 l5_4:['descenso','A 150 kt de GS, perder 6000 ft con una senda de 3° requiere unas 18,84 NM.']
};
const tool={l1_7:3,l2_3:4,l2_7:3,l3_1:4,l3_2:4,l3_7:5,l5_1:3,l5_3:2,l5_4:0};
function movie(k,url){
 const clip=clips[k];
 let src=resource(url)?url:clip?'assets/'+clip[0]+'.mp4':'';
 if(!src)return '';
 let body='';
 if(/^https:\/\//.test(src)){
  let u;try{u=new URL(src)}catch{return ''}
  const yt=['www.youtube.com','youtube.com','m.youtube.com','youtu.be','www.youtube-nocookie.com'].includes(u.hostname);
  if(yt){
   const code=u.searchParams.get('v')||u.pathname.split('/').filter(Boolean).at(-1);
   if(/^[\w-]{11}$/.test(code))body='<button class="btn" data-film="'+code+'">Cargar vídeo de YouTube</button><small> Al cargarlo conectarás con YouTube.</small>';
  }
  if(!yt&&!/\.(mp4|webm)$/i.test(u.pathname))return link(src,'Ver vídeo externo');
 }
 if(!body)body='<video controls playsinline preload="metadata" aria-label="Vídeo de la lección" src="'+esc(src)+'"></video>';
 return '<section class="film"><h3>Observa en vídeo</h3>'+body+(url?link(src,'Abrir vídeo aparte'):'<small>15 s · Sin audio · '+clip[1]+'</small>')+'</section>'
}
const line=(x,y,a,b,c=muted,w=2,arrow=false)=>`<path d="M${x} ${y}L${a} ${b}" stroke="${c}" stroke-width="${w}" ${arrow?'marker-end="url(#tip)"':''}/>`;
const txt=(x,y,t,c=white,n=17)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${n}">${esc(t)}</text>`;
const circ=(x,y,r,c=muted,f='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="2"/>`;
const turn=(x,y,a,b)=>`<g transform="translate(${x} ${y}) rotate(${a})">${b}</g>`;
const jet=(x,y,a=0)=>turn(x,y,a,'<path fill="#f3f8ff" d="M0 -28 Q5 -26 5 -9L27 6V10L5 5L3 19L10 24V27L0 24L-10 27V24L-3 19L-5 5L-27 10V6L-5 -9L-5 -22Z"/>');
const svg=body=>`<svg class="scene" viewBox="0 0 540 286" aria-hidden="true"><defs><marker id="tip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path fill="${gold}" d="M0 0L10 5 0 10Z"/></marker><clipPath id="round"><circle cx="270" cy="142" r="115"/></clipPath></defs>${body}</svg>`;
function rose(){
 let b=circ(270,142,107);
 for(let d=0;d<360;d+=10)b+=turn(270,142,d,line(0,-106,0,d%30?-99:-91,blue));
 return b+txt(270,24,'N')+txt(270,277,'S')+txt(141,149,'O')+txt(399,149,'E')
}
function scales(heading,controls,draw,goal,ok){
 return {heading,controls,draw,goal,ok}
}
function dial(v,min,max,suffix,label){
 let b=circ(270,139,112,muted,'#081728');
 for(let i=0;i<=10;i++)b+=turn(270,139,i*26-130,line(0,-108,0,-94,blue,3));
 return b+turn(270,139,(v-min)/(max-min)*260-130,line(0,0,0,-90,gold,5))+circ(270,139,6,gold,gold)+txt(270,194,v+' '+suffix,white,22)+txt(270,273,label,blue)
}
const angle=(a)=>String((a+360)%360).padStart(3,'0')+'°';
const heading=['Rumbo',0,355,5,350,'°'],from=['Viento desde',0,360,5,300,'°'],speed=['GS',60,300,10,150,'kt'],bank=['Alabeo',-60,60,5,20,'°'],pitch=['Cabeceo',-20,20,1,5,'°'];
function wind(w){
 let c=(w-270)*pi;
 return rose()+jet(270,142,270)+turn(270,142,w,line(0,-87,0,-33,gold,4,true))+txt(66,126,'Pista 27',blue)+txt(466,127,'Cruzado')+txt(466,155,Math.abs(20*Math.sin(c)).toFixed(1)+' kt',gold)
}
function vsi(r){return dial(r,-1500,1500,'ft/min',r>0?'Ascenso':r<0?'Descenso':'Nivelado')}
const interactive={
 l1_3:scales('Equilibra las cuatro fuerzas',[['Empuje',0,160,10,60,'%'],['Sustentación',40,160,10,140,'%']],(e,s)=>jet(270,143,90)+line(300,143,300+e*.85,143,gold,4,true)+line(240,143,155,143,gold,4,true)+line(270,124,270,124-s*.54,gold,4,true)+line(270,163,270,217,gold,4,true)+txt(461,125,'Empuje')+txt(80,125,'Resistencia')+txt(270,30,'Sustentación')+txt(270,245,'Peso')+txt(270,272,'Balance horizontal '+(e-100)+' · vertical '+(s-100),blue),'Ajusta ambas fuerzas hasta obtener un balance cero. El peso y la resistencia valen 100 unidades cada uno.',(e,s)=>e===100&&s===100),
 l1_4:scales('Explora los ejes',[bank,pitch,['Guiñada',-45,45,5,0,'°']],(b,p,y)=>turn(270,140,y,'<g transform="scale('+Math.cos(b*pi)+' '+Math.cos(p*pi)+') scale(3)">'+jet(0,0)+'</g>'+line(-142,0,142,0,gold)+line(0,-104,0,104,blue))+txt(270,274,'Vista superior · inclinación '+b+'° · cabeceo '+p+'°'),'Devuelve las tres rotaciones a cero.',(b,p,y)=>!b&&!p&&!y),
 l1_7:scales('Distancia en media hora',[speed],v=>line(60,144,480,144)+jet(60+v*1.4,144,90)+txt(270,65,v/2+' NM',gold,30)+txt(270,226,'30 minutos · velocidad constante'),'Recorre 90 NM en media hora.',v=>v===180),
 l2_1:scales('Observa el anemómetro',[['Velocidad indicada',0,200,5,95,'kt']],v=>dial(v,0,200,'kt','IAS · velocidad indicada'),'Coloca la aguja a mitad de la escala de 0 a 200 kt.',v=>v===100),
 l2_2:scales('Horizonte artificial',[bank,pitch],(b,p)=>'<g clip-path="url(#round)">'+turn(270,142,-b,'<rect x="-200" y="-200" width="400" height="400" fill="#227cb4"/><rect x="-200" y="'+p*3+'" width="400" height="200" fill="#a05932"/>'+line(-190,p*3,190,p*3,white,3)+[-10,-5,5,10].map(m=>line(-23,(p-m)*3,23,(p-m)*3,white)).join(''))+'</g>'+circ(270,142,115)+line(185,142,248,142,gold,6)+line(292,142,355,142,gold,6)+circ(270,142,3,gold,gold)+txt(270,279,'Referencia fija en dorado',gold),'Alinea el horizonte con las dos marcas doradas.',(b,p)=>!b&&!p),
 l2_3:scales('Altímetro barométrico',[['Ajuste',980,1040,1,1013,'hPa']],v=>dial(3000+27*(v-1013),2000,4000,'ft','Modelo lineal · 27 ft por hPa'),'Prueba 1003 y después 1023 hPa. Deja una indicación de 3270 ft sin mover el avión.',v=>v===1023),
 l2_4:scales('Coordina el viraje',[['Razón de viraje',-6,6,1,2,'°/s'],['Desplazamiento de la bola',-5,5,1,3,'']],(r,b)=>turn(270,111,r*6,line(-110,0,110,0,white,6)+line(0,0,0,-33,white,5))+line(130,192,410,192)+line(248,173,248,213,gold)+line(292,173,292,213,gold)+circ(270+b*24,192,14,white,blue)+txt(270,258,'Bola '+(b?'descentrada':'centrada')+' · '+Math.abs(r)+'°/s'),'Representa un viraje estándar a la derecha (+3°/s) con la bola centrada.',(r,b)=>r===3&&!b),
 l2_5:scales('Cruza el norte',[heading],v=>rose()+jet(270,142,v)+txt(451,150,angle(v),gold,23),'Desde 350°, avanza 20° a la derecha. Si llegas al extremo, continúa desde 000°.',v=>v===10),
 l2_6:scales('Interpreta el variómetro',[['Régimen',-1500,1500,100,0,'ft/min']],vsi,'Pierde 1500 ft en tres minutos a ritmo constante.',v=>v===-500),
 l2_7:scales('Compara TAS y GS',[['Viento de cola (+) o de cara (−)',-60,60,5,0,'kt']],v=>line(60,90,360,90,blue,5)+line(60,185,360+v*2,185,gold,5)+txt(240,65,'TAS 150 kt',blue)+txt(240,160,'GS '+(150+v)+' kt',gold)+jet(360+v*2,185,90),'Consigue 130 kt de GS manteniendo 150 kt de TAS.',v=>v===-20),
 l3_1:scales('Presión y altitud',[['Altitud',0,10000,500,0,'ft']],v=>dial(Math.round(1013.25*(1-v/145366.45)**5.25588),650,1050,'hPa','Atmósfera estándar aproximada'),'Sube hasta que la presión local baje de 800 hPa.',v=>1013.25*(1-v/145366.45)**5.25588<800),
 l3_2:scales('Compara referencias',[['Referencia',0,2,1,0,'']],v=>dial([1200,0,1500][v],0,2000,'ft',['QNH · elevación del campo','QFE · referencia local','Estándar · ejemplo de altitud de presión'][v]),'Campo a 1200 ft. Encuentra la referencia que marca cero en tierra. El tercer valor es ficticio.',v=>v===1),
 l3_7:scales('Viento sobre la pista',[from],wind,'Con 20 kt de viento, consigue 10 kt laterales desde la derecha y componente de cara en la pista 27.',v=>v===300),
 l4_1:scales('Localiza un punto',[['Latitud norte',0,90,.5,32,'°'],['Longitud este',0,180,1,60,'°']],(a,b)=>Array.from({length:7},(_,i)=>line(60+i*70,30,60+i*70,240)+line(60,30+35*i,480,30+35*i)).join('')+circ(60+b*420/180,240-a*210/90,6,gold,gold)+txt(270,270,a+'° N · '+b+'° E',gold),'Sitúa el punto en 41°30′ N y 2° E. Divide los minutos entre 60.',(a,b)=>a===41.5&&b===2),
 l4_2:scales('Rumbo y trayectoria',[['Trayectoria',60,120,5,90,'°']],v=>rose()+jet(270,142,90)+turn(270,142,v,line(0,-30,0,-90,gold,4,true))+txt(270,278,'HDG 090° · TRK '+angle(v),gold),'Representa una deriva de 10° a la derecha del rumbo 090°.',v=>v===100),
 l4_4:scales('Explora los radiales',[['Radial',0,355,5,45,'°'],heading],(r,h)=>rose()+circ(270,142,7,blue,blue)+turn(270,142,r,line(0,0,0,-100,gold,3,true)+jet(0,-68,h-r))+txt(68,145,'VOR',blue)+txt(457,145,'R '+angle(r),gold),'Sitúate al este de la estación y apunta el morro al oeste. Observa que el radial depende de la posición.',(r,h)=>r===90&&h===270),
 l4_5:scales('Sigue la ruta RNAV',[['Avance',0,100,5,0,'%']],v=>line(60,205,270,74,blue,3)+line(270,74,480,205,blue,3)+txt(60,246,'A')+txt(270,39,'B')+txt(480,246,'C')+jet(60+4.2*v,74+Math.abs(v-50)*2.62,v<50?58:122),'Detente en el punto que comparten los tramos AB y BC.',v=>v===50),
 l5_1:scales('Dos tramos de 60 NM',[['GS del segundo tramo',60,240,10,120,'kt']],v=>line(46,156,246,156,blue,7)+line(246,156,246+24000/v,156,gold,7)+txt(270,74,'Tiempo total '+(30+3600/v).toFixed(1)+' min',gold,25)+txt(270,214,'Primer tramo · 30 min a 120 kt'),'Ajusta el segundo tramo para completar la ruta en 50 minutos.',v=>v===180),
 l5_3:scales('Consumo constante',[['Duración',0,180,5,30,'min']],v=>'<rect x="65" y="106" width="410" height="67" rx="8" fill="#183850"/><rect x="65" y="106" height="67" rx="8" width="'+v*410/180+'" fill="#55bdda"/>'+txt(270,75,'Consumo acumulado',white,22)+txt(270,223,(v*40/60).toFixed(1)+' L',gold,26),'Consumo conjunto de 40 L/h. ¿Qué duración corresponde a 60 L?',v=>v===90),
 l5_4:scales('Senda de descenso',[speed,['Ángulo',1,5,.5,2,'°']],(v,a)=>line(50,56,50,207)+line(50,207,490,207)+line(50,56,50+80/Math.tan(a*pi)*.09,207,gold,4)+txt(270,243,(6000/6076.12/Math.tan(a*pi)).toFixed(2)+' NM · −'+Math.round(v*6076.12*Math.tan(a*pi)/60)+' ft/min',gold,22)+txt(270,274,'6000 ft de diferencia · sin escala'),'Ajusta una senda de 3° y 150 kt. Baja la velocidad, observa el cambio y vuelve a 150 kt.',(v,a)=>v===150&&a===3),
 l5_5:scales('Centro de gravedad',[['Brazo de la segunda carga',1,5,.5,2,'m']],v=>line(60,172,480,172,white,5)+circ(140,148,19,blue,blue)+circ(60+80*v,148,19,blue,blue)+line(60+40*(1+v),224,60+40*(1+v),177,gold,4,true)+txt(270,75,'Centro · '+((1+v)/2)+' m',gold,26),'Dos cargas iguales. La primera está a 1 m. Sitúa el centro en 2 m.',v=>v===3),
 l6_4:scales('Límites verticales',[['Altitud',0,9000,500,2500,'ft']],v=>'<rect x="48" y="100" width="444" height="75" fill="#17465e"/>'+txt(437,95,'6000 ft')+txt(437,198,'3000 ft')+jet(243,250-v/40,90)+txt(270,278,v<3000?'Por debajo':v>6000?'Por encima':'Dentro o en el límite',gold),'Sitúa la aeronave a mitad de la franja entre 3000 y 6000 ft.',v=>v===4500),
 l6_5:scales('Guía lateral y vertical',[['Desvío lateral',-4,4,1,-2,''],['Desvío vertical',-4,4,1,3,'']],(x,y)=>circ(270,141,114)+line(160,141,380,141)+line(270,31,270,251)+line(270+x*22,55,270+x*22,227,gold,4)+line(184,141+y*22,356,141+y*22,blue,4)+circ(270,141,8,white),'Centra ambas barras en el círculo blanco. La dorada representa la guía lateral y la azul la vertical.',(x,y)=>!x&&!y)
};
const targets={
 l1_1:['Reconoce las aeronaves','¿Cuál se sostiene principalmente mediante rotores?',3,['Aeronave','Avión','Planeador','Helicóptero','Perfil alar']],
 l1_2:['Localiza las partes del avión','Busca el conjunto de cola.',2],
 l1_5:['Explora las superficies de control','Localiza el mando principal de alabeo.',0],
 l1_6:['Dos formas de clasificar','¿Qué tipo de motor mueve una hélice exterior con una turbina?',3,['C172','DA62','Motor alternativo','Turbohélice','Turbofán']],
 l3_3:['Descifra el METAR','Selecciona el grupo que indica la presión.',4],
 l3_4:['Lee el pronóstico','Se esperan cambios temporales. Selecciona la abreviatura que los indica.',2],
 l3_5:['Compara las formas de las nubes','Localiza la nube de tormenta con forma de yunque.',3],
 l3_6:['Explora los fenómenos','El viento cambia de dirección en muy poca distancia. Identifica el fenómeno.',2],
 l4_3:['Reglas y condiciones','Un piloto vuela bajo reglas instrumentales con cielo despejado. Elige la etiqueta que describe las reglas.',1],
 l4_6:['Interpreta la carta','Busca el dibujo que utilizarías para identificar calles de rodaje.',3],
 l5_2:['Un cambio de destino','Hay niebla en destino. Selecciona el informe que anticipa el tiempo en otro aeropuerto.',1],
 l5_6:['Descifra un NOTAM','En el aviso ficticio, pulsa la abreviatura de cerrado.',2],
 l6_1:['Deletrea el indicativo SLA','Escucha las letras y encuentra la palabra que corresponde a la L.',1],
 l6_2:['Escucha la radio','El piloto pide que repitan el mensaje. Elige la expresión inglesa.',2],
 l6_3:['Reconoce el intercambio','Encuentra el mensaje en el que el piloto repite la autorización recibida.',2,['SLA 458','121,700 MHz','«Repito lo autorizado…»','Torre','ATIS']],
 l6_6:['Identifica la situación','La tripulación revisa la misión después de aterrizar. Selecciona el concepto.',4]
};
const scenes={
 l3_3:'METAR   ·   121250Z   27012KT   9999   SCT025   18/12   Q1014',
 l3_4:'TAF   ·   1212/1312   27012KT   TEMPO 1214/1218 SHRA',
 l4_3:'PLAN DE VUELO   ·   IFR     /     TIEMPO   ·   VMC',
 l5_2:'DESTINO   ·   NIEBLA     /     ALTERNATIVO   ·   ¿PRONÓSTICO?',
 l5_6:'NOTAM   ·   RWY 09/27 CLSD   ·   12:00–15:00 UTC',
 l6_1:'S   ·   L   ·   A     /     SIERRA   ·   ?   ·   ALFA',
 l6_2:'COM 1     /     «¿PUEDE REPETIR EL MENSAJE?»',
 l6_3:'TORRE    ⇄    SLA 458     /     COM 1',
 l6_6:'SLA 458   ·   EN TIERRA   ·   REVISIÓN DE LA MISIÓN'
};
const icons={
 l1_1:['◇','✈','⌁','✣','◒'],l1_6:['× 1','× 2','▥','✳','◎'],l3_6:['⛰','⇅','⇆','❄','❅'],l4_6:['≡','1:50','◷','╫','A—B']
};
function airframe(k){
 const side=k==='l1_2',points=side?[[270,116],[405,139],[270,234],[203,157],[336,96]]:[[439,155],[316,245],[270,224],[371,150],[232,247]];
 const body='<path fill="#86abc6" stroke="#bae2fa" d="M259 93L65 141L68 163L255 136H285L472 163L475 141L281 93Z M266 208L192 242L196 253L270 237L344 253L348 242L274 208Z"/><g fill="#527999" stroke="#a9d8fa"><rect x="191" y="74" width="25" height="62" rx="11"/><rect x="324" y="74" width="25" height="62" rx="11"/></g><path fill="#dbeaf3" d="M270 19Q253 22 253 75L257 179L270 262L283 179L287 75Q287 22 270 19"/><path fill="#294968" d="M257 53Q270 43 283 53L282 61H258Z M265 205L270 245L275 205"/>'+
 (side?'<g fill="#03111f" stroke="#adc1da"><rect x="198" y="148" width="10" height="20" rx="4"/><rect x="332" y="148" width="10" height="20" rx="4"/></g>':line(405,153,471,160,blue,7)+line(294,137,398,152,gold,7)+line(280,236,342,250,gold,7)+line(267,208,270,240,blue,5)+line(212,247,247,239,blue,5));
 return '<div class="airframe">'+svg(body)+points.map(([x,y],j)=>`<button class="hot" aria-label="Zona ${j+1}" data-zone="${j}" style="left:${x/5.4}%;top:${y/2.86}%">${j+1}</button>`).join('')+'</div>'
}
function diagram(k,l){
 const cloud=k==='l3_5',plane=k==='l1_2'||k==='l1_5';
 if(plane)return airframe(k);
 if(cloud)return '<div class="clouds">'+['Filamentos altos','Capa gris uniforme','Montículos blancos','Torre con yunque'].map((alt,j)=>'<button data-zone="'+j+'" aria-label="'+alt+'" style="background-position:'+((j%2)*100)+'% '+(j>1?100:0)+'%"><span>'+(j+1)+'</span></button>').join('')+'</div><small>Recreaciones ilustrativas de cuatro tipos de nube.</small>';
 const radio=['l6_1','l6_2'].includes(k);
 return (scenes[k]?'<div class="transmission">'+esc(scenes[k])+'</div>':'')+'<div class="chips">'+l.terms.map(([a],j)=>`<button data-zone="${j}">${icons[k]?'<b>'+esc(icons[k][j]||'')+'</b>':''}${esc(targets[k]?.[3]?.[j]||a)}</button>`).join('')+'</div>'+(radio&&'speechSynthesis' in window?'<small>Selecciona una palabra para oír su pronunciación con la voz del navegador.</small>':'')
}
function section(k,l){
 const lab=interactive[k],target=targets[k];
 const prompt=lab?.goal||target?.[1]||'Selecciona el concepto que corresponde a esta descripción. '+l.terms[0][1];
 const extra=Object.hasOwn(tool,k)?'<div class="actions"><a class="textlink" href="herramientas.html?v=22#'+tool[k]+'" target="_blank" rel="noopener">Abrir '+['calculadora de descenso','calculadora de ascenso','calculadora de combustible','tiempo de vuelo','conversor QNH','calculadora de viento'][tool[k]]+'</a>'+(k==='l5_4'?' · <a class="textlink" href="herramientas.html?v=22#1" target="_blank" rel="noopener">Abrir calculadora de ascenso</a>':'')+'</div>':'';
 return movie(k,l.video)+'<h2>3. Práctica</h2><section class="panel lab"><span class="eyebrow">'+esc(lab?.heading||target?.[0]||'Relaciona conceptos')+'</span><p>'+esc(prompt)+'</p>'+
 (lab?'<div id="sketch"></div>'+lab.controls.map(([name,min,max,step,v,u],j)=>`<label>${name} <output id="out${j}">${v} ${u}</output><input type="range" min="${min}" max="${max}" step="${step}" value="${v}"></label>`).join(''):diagram(k,l))+
 '<div role="status" id="judgement"></div><button id="restartLab" class="textlink">Reiniciar práctica</button></section>'+
 extra
}
function attach(k,l){
 const button=root.querySelector('[data-film]');
 if(button)button.onclick=()=>{
 const frame=document.createElement('iframe');frame.src='https://www.youtube-nocookie.com/embed/'+button.dataset.film;frame.title='Vídeo de '+l.title;frame.allowFullscreen=true;button.nextElementSibling.remove();button.replaceWith(frame)
 };
 const lab=interactive[k],panel=root.querySelector('.lab'),notice=$('judgement');
 if(lab){
 const sliders=Array.from(panel.querySelectorAll('input'));
 const render=()=>{
 const v=sliders.map((s,i)=>{$('out'+i).textContent=s.value+' '+lab.controls[i][5];return +s.value});
 $('sketch').innerHTML=svg(lab.draw(...v));
 notice.textContent=lab.ok(...v)?'✓ Objetivo conseguido. Puedes seguir experimentando.':'Ajusta los controles para completar el reto.';
 };
 sliders.forEach(s=>s.oninput=render);
 $('restartLab').onclick=()=>{sliders.forEach((s,i)=>s.value=lab.controls[i][4]);render()};render()
 }else{
 const zones=panel.querySelectorAll('[data-zone]');
 const set=j=>{
 zones.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.zone===j));
 if(j<0){notice.textContent='Pulsa sobre una opción para explorar.';return}
 const [name,meaning]=l.terms[j],ok=j===(targets[k]?.[2]??0);
 notice.textContent=(ok?'✓ Correcto. ':'Sigue buscando. ')+name+' · '+meaning;
 if(['l6_1','l6_2'].includes(k)&&window.speechSynthesis){
 const u=new SpeechSynthesisUtterance(name);u.lang='en-US';window.speechSynthesis.cancel();window.speechSynthesis.speak(u)
 }
 };
 zones.forEach(b=>b.onclick=()=>set(+b.dataset.zone));$('restartLab').onclick=()=>set(-1);set(-1)
 }
}
return {section,attach,interactive,targets}
})();
