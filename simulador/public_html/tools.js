const $=id=>document.getElementById(id);
const rad=Math.PI/180,feet=1852/.3048,pressure=33.8638866667;
const num=(n,d=2)=>n.toLocaleString('es-ES',{maximumFractionDigits:d});
const pad=n=>String(n).padStart(2,'0');
function duration(minutes){
 const t=Math.round(minutes*60);
 return Math.floor(t/3600)+' h '+pad(Math.floor(t/60)%60)+' min '+pad(t%60)+' s'
}
const gs=['Velocidad GS (kt)',150,1,1500],dist=['Distancia (NM)',180,.01,25000];
const tools=[
{title:'Descenso',sub:'Distancia, tiempo y velocidad vertical.',icon:'M3 5l5 4 3-1 6 6 4 2-1 2L5 12zM3 21h18',
fields:[['Altitud actual (ft)',9000,-1500,65000],['Altitud objetivo (ft)',3000,-1500,65000],gs,['Ángulo (°)',3,.1,30]],
calc:([a,b,v,g])=>{
 if(a<=b)throw Error('La altitud objetivo debe ser menor que la actual.');
 const d=(a-b)/(feet*Math.tan(g*rad)),t=60*d/v;
 return {'Inicio del descenso':num(d)+' NM antes','Velocidad vertical':'−'+num((a-b)/t,0)+' ft/min','Tiempo':duration(t),'Altura que perder':num(a-b)+' ft'}
},lesson:['Resta la altitud objetivo de la actual. Ambas deben usar la misma referencia.','Distancia en NM = diferencia en pies ÷ (6.076,12 × tangente del ángulo).','Minutos = 60 × distancia ÷ GS. Divide los pies que pierdes entre los minutos para obtener el régimen de descenso. El signo negativo indica descenso.','El punto de inicio se mide desde donde quieres alcanzar la altitud objetivo. Se suponen velocidad y ángulo constantes.']},
{title:'Ascenso',sub:'Tiempo y distancia hasta el crucero.',icon:'M2 14l5-1 8-7q6-4 7-1L9 17H4zM4 22Q14 23 20 13',
fields:[['Altitud inicial (ft)',1000,-1500,65000],['Altitud de crucero (ft)',9000,-1500,65000],gs,['Régimen (ft/min)',800,1,15000]],
calc:([a,b,v,r])=>{
 if(b<=a)throw Error('Elige una altitud de crucero mayor que la inicial.');
 const t=(b-a)/r,d=t*v/60;
 return {'Tiempo hasta crucero':duration(t),'Distancia recorrida':num(d)+' NM','Ángulo':num(Math.atan((b-a)/(feet*d))/rad)+'°','Altura ganada':num(b-a)+' ft'}
},lesson:['Minutos = (altitud de crucero − altitud inicial) ÷ régimen de ascenso.','Distancia en NM = GS × minutos ÷ 60. El ángulo es el arcotangente de la altura ganada dividida por la distancia horizontal, ambas en pies.','El modelo mantiene constantes el régimen y la velocidad sobre el suelo.']},
{title:'Combustible',sub:'Consumo, alternativo y reservas.',icon:'M3 22V3h11v19M1 22h15M3 10h11m0 3q4 0 4 3v2a2 2 0 0 0 4 0V8l-4-4M19 6v4h3',
fields:[['Unidad',['kg','L','gal US']],['Consumo total por hora',60,.01,50000],dist,gs,['Contingencia (%)',5,0,100],['Al alternativo (min)',20,0,1000],['Reserva (min)',30,0,1000],['Rodaje y extras (unidad elegida)',5,0,50000]],
calc:([u,c,d,v,p,a,r,e])=>{
 let trip=c*d/v,con=trip*p/100,alt=c*a/60,res=c*r/60;
 const f=x=>num(x)+' '+u;
 return {'Total estimado':f(trip+con+alt+res+e),'Trayecto':f(trip),'Contingencia':f(con),'Alternativo':f(alt),'Reserva':f(res),'Rodaje y extras':f(e)}
},lesson:['Trayecto = consumo horario de todos los motores × distancia ÷ GS. Usa el consumo de tu simulador con la carga seleccionada.','Contingencia = trayecto × porcentaje ÷ 100. Para alternativo y reserva multiplica los minutos de cada tramo por el consumo horario y divide entre 60.','Suma todas las cantidades y el rodaje. Cambiar la unidad interpreta los números en la nueva unidad, sin convertirlos.','El consumo es uniforme. Los valores iniciales son ejemplos ficticios, sin mínimos reglamentarios ni perfiles de aeronave.']},
{title:'Tiempo de vuelo',sub:'Duración y hora de llegada.',icon:'M21 14a9 9 0 1 1-18 0 9 9 0 1 1 18 0M10 2h4m-2 0v3m0 9 3-5M19 7l2-2',
fields:[dist,gs,['Salida (UTC)','14:30']],
calc:([d,v,clock])=>{
 const [h,m]=clock.split(':').map(Number),t=60*d/v,seconds=Math.round(t*60)+h*3600+m*60,days=Math.floor(seconds/86400);
 return {'Duración':duration(t),'Llegada UTC':pad(Math.floor(seconds/3600)%24)+':'+pad(Math.floor(seconds/60)%60)+':'+pad(seconds%60)+(days?' (+'+days+' d)':''),'Horas decimales':num(t/60,4)+' h','Minutos':num(t)}
},lesson:['Horas = distancia en millas náuticas ÷ velocidad sobre el suelo en nudos.','Multiplica la fracción decimal por 60 para convertirla a minutos. Por ejemplo, 0,71 h equivalen a 42 min y 36 s.','Suma la duración a la salida en UTC. El cálculo no incluye esperas ni rodaje.']},
{title:'Conversor QNH',sub:'Convierte entre hPa e inHg.',icon:'M2 19a10 10 0 1 1 20 0H2zm10-5 5-5M5 11l1 1m6-6v2',
fields:[['Convertir desde',['hPa','inHg']],['Presión',1014,.01,2000]],
calc:([u,x])=>{
 let h=u==='hPa'?x:x*pressure;
 return {'Presión en hPa':num(h,3)+' hPa','Presión en inHg':num(h/pressure,3)+' inHg','A dos decimales':(h/pressure).toFixed(2).replace('.',',')+' inHg','Referencia estándar':'1013,25 hPa'}
},lesson:['El QNH es un ajuste de presión del altímetro. El conversor representa la misma presión en dos unidades.','inHg = hPa ÷ 33,86389. Para volver a hPa, multiplica por el mismo factor.','La presión estándar de 1013,25 hPa equivale aproximadamente a 29,92 inHg.']},
{title:'Viento cruzado',sub:'Componentes de viento en pista.',icon:'M3 22V3l18 3v6L3 15M8 4v10m5-9v8m4-7v6',
fields:[['Rumbo de pista (°)',270,0,360],['Viento desde (°)',300,0,360],['Intensidad (kt)',20,0,300]],
calc:([p,w,v])=>{
 const angle=(w-p)*rad,cross=v*Math.sin(angle),head=v*Math.cos(angle);
 return {'Viento cruzado':num(Math.abs(cross),1)+' kt'+(Math.abs(cross)<.05?'':cross>0?' desde la derecha':' desde la izquierda'),[head<-.05?'Viento de cola':'Viento de cara']:num(Math.abs(head),1)+' kt','Diferencia angular':num(Math.acos(Math.cos(angle))/rad,1)+'°'}
},lesson:['Introduce el rumbo en grados, por ejemplo 270° para el ejercicio de la pista 27. Usa la dirección desde la que viene el viento y la misma referencia de norte para ambos datos.','Diferencia = dirección del viento − rumbo de pista. Componente lateral = intensidad × seno de la diferencia. Un resultado positivo indica viento desde la derecha.','Componente longitudinal = intensidad × coseno de la diferencia. Un resultado negativo indica viento de cola.']}
];
// Un único archivo para que el catálogo no dependa del orden de descarga.
const flightModule=(()=>{
'use strict';
// Coordenadas redondeadas, exclusivamente para distancias de juego.
const airports=[
 ['LEBL','Barcelona',41.297,2.078],['LEMD','Madrid',40.472,-3.561],['LEPA','Palma',39.552,2.739],['LEIB','Ibiza',38.873,1.373],['LEMH','Menorca',39.863,4.219],['LEVC','Valencia',39.489,-.482],['LEAL','Alicante',38.282,-.558],['LEBB','Bilbao',43.301,-2.911],['LEXJ','Santander',43.427,-3.82],['LEAS','Asturias',43.563,-6.034],['LEST','Santiago',42.896,-8.415],['LEMG','Málaga',36.675,-4.499],['LEZL','Sevilla',37.418,-5.893],['LEGE','Girona',41.901,2.761],['LERS','Reus',41.147,1.167],['GCLP','Gran Canaria',27.932,-15.387],['GCTS','Tenerife Sur',28.045,-16.573],['GCRR','Lanzarote',28.945,-13.605],
 ['LPPT','Lisboa',38.774,-9.134],['LPPR','Oporto',41.248,-8.681],['LFBO','Toulouse',43.629,1.364],['LFPO','París Orly',48.723,2.379],['LFLL','Lyon',45.726,5.091],['LFMN','Niza',43.658,7.215],['LIRF','Roma',41.8,12.239],['LIMC','Milán',45.63,8.723],['EGLL','Londres',51.47,-.454],['EHAM','Ámsterdam',52.309,4.764],['EDDF','Fráncfort',50.033,8.571],['LSZH','Zúrich',47.458,8.549],
 ['SKRG','Medellín · Rionegro',6.165,-75.423],['SKMD','Medellín · Olaya',6.22,-75.591],['SKBO','Bogotá',4.702,-74.147],['SKCL','Cali',3.543,-76.382],['SKCG','Cartagena',10.442,-75.513],['SKBQ','Barranquilla',10.89,-74.781],['SKSM','Santa Marta',11.12,-74.231],['SKPE','Pereira',4.813,-75.74],['SKBG','Bucaramanga',7.127,-73.185],['SKLC','Apartadó',7.812,-76.716],['SKSP','San Andrés',12.584,-81.711],['SKCC','Cúcuta',7.928,-72.511],
 ['MPTO','Panamá',9.071,-79.383],['SEQM','Quito',-.129,-78.358],['SPJC','Lima',-12.022,-77.114],['KMIA','Miami',25.796,-80.287],['KJFK','Nueva York',40.64,-73.779],['MMMX','Ciudad de México',19.436,-99.072],['SCEL','Santiago de Chile',-33.393,-70.786],['SAEZ','Buenos Aires',-34.822,-58.536]
];
const airportNames=airports.map(([id,n])=>id+' · '+n);
function distance(a,b){
 const [,,x,y]=airports[airportNames.indexOf(a)],[,,u,v]=airports[airportNames.indexOf(b)];
 const h=Math.sin((u-x)*rad/2)**2+Math.cos(x*rad)*Math.cos(u*rad)*Math.sin((v-y)*rad/2)**2;
 return 2*6371.0088/1.852*Math.asin(Math.sqrt(Math.min(1,h)))
}
function routes([region,origin,min,max,speed],previous){
 if(min>max)throw Error('La distancia mínima supera la máxima.');
 const zone=x=>region==='Mundo'||(region==='España'?/^(LE|GC)/:region==='Colombia'?/^SK/:region==='Europa'?/^(L|E|GC)/:/^(S|M|K)/).test(x);
 const pairs=[];
 for(const a of airportNames)if(origin==='Cualquiera'?zone(a):a===origin)
 for(const b of airportNames)if(b!==a&&zone(b)){
  const d=distance(a,b);if(d>=min&&d<=max)pairs.push([a,b,d])
 }
 if(!pairs.length)throw Error('No hay coincidencias. Amplía la distancia o cambia la región de destino.');
 const choices=pairs.length>1?pairs.filter(([a,b])=>a+b!==previous):pairs;
 const [a,b,d]=choices[Math.floor(Math.random()*choices.length)];
 return {Salida:a,Destino:b,'Distancia directa':num(d,1)+' NM','Tiempo a GS constante':duration(d*60/speed),'Para el simulador':a.slice(0,4)+' DCT '+b.slice(0,4),'Combinaciones':pairs.length}
}
function metar(raw){
 const words=raw.trim().toUpperCase().replace(/=+$/,'').split(/\s+/);
 if(!raw.trim()||raw.length>700)throw Error('Pega un solo METAR de hasta 700 caracteres.');
 const out={},unknown=[],windUnits={KT:'kt',MPS:'m/s',KMH:'km/h'},sky={FEW:'Escasas',SCT:'Dispersas',BKN:'Fragmentadas',OVC:'Cubierto',VV:'Visibilidad vertical'};
 const weather={RA:'lluvia',DZ:'llovizna',SN:'nieve',SG:'granos de nieve',PL:'hielo granulado',GR:'granizo',GS:'granizo pequeño',BR:'neblina',FG:'niebla',HZ:'calima',FU:'humo',DU:'polvo',SA:'arena',VA:'ceniza volcánica',TS:'tormenta',SH:'chubascos',FZ:'engelante',BC:'bancos',MI:'baja',BL:'levantado por viento',SQ:'turbonada',FC:'nube embudo',DS:'tormenta de polvo',SS:'tormenta de arena'};
 const push=(k,s)=>out[k]=out[k]?out[k]+' · '+s:s;
 if(['METAR','SPECI'].includes(words[0]))out.Tipo=words.shift();
 if(words[0]==='COR')out.Corrección=words.shift();
 if(/^[A-Z][A-Z0-9]{3}$/.test(words[0])&&!['AUTO','CAVOK','NOSIG','TEMPO','BECMG','SPECI'].includes(words[0]))out.Estación=words.shift();
 for(let j=0;j<words.length;j++){
  const w=words[j];let m;
  if(['RMK','TEMPO','BECMG','NOSIG','PROB30','PROB40'].includes(w)){out['Tendencia o notas sin interpretar']=words.slice(j).join(' ');break}
  if(['AUTO','COR','NIL'].includes(w))push('Informe',{AUTO:'Automático',COR:'Corregido',NIL:'Sin informe'}[w]);
  else if((m=w.match(/^(0[1-9]|[12]\d|3[01])([01]\d|2[0-3])([0-5]\d)Z$/)))out.Observación='Día '+m[1]+', '+m[2]+':'+m[3]+' UTC';
  else if((m=w.match(/^(VRB|[0-3]\d\d)(\d{2,3})(?:G(\d{2,3}))?(KT|MPS|KMH)$/))&&!(+m[1]>360))out.Viento=+m[2]===0?'Calma':(m[1]==='VRB'?'Variable':'Desde '+m[1]+'°')+' a '+Number(m[2])+' '+windUnits[m[4]]+(m[3]?', rachas de '+Number(m[3])+' '+windUnits[m[4]]:'');
  else if(/^\d{3}V\d{3}$/.test(w))out.Variación=w.replace('V','° a ')+'°';
  else if(w==='CAVOK')out.CAVOK='Visibilidad ≥ 10 km, sin tiempo significativo ni nubes de importancia operativa.';
  else if(/^\d{4}$/.test(w))out.Visibilidad=w==='9999'?'10 km o más':w==='0000'?'Menos de 50 m':+w+' m';
  else if(/^\d+$/.test(w)&&/^\d+\/\d+SM$/.test(words[j+1]||''))out.Visibilidad=w+' '+words[++j].slice(0,-2)+' millas terrestres';
  else if(/^[MP]?\d+(\/\d+)?SM$/.test(w))out.Visibilidad=w.slice(0,-2).replace(/^M/,'Menos de ').replace(/^P/,'Más de ')+' millas terrestres';
  else if((m=w.match(/^(FEW|SCT|BKN|OVC|VV)(\d{3}|\/\/\/)(CB|TCU)?$/)))push('Nubes',sky[m[1]]+(m[2]==='///'?' a altura desconocida':' a '+(+m[2]*100)+' ft sobre el aeródromo')+(m[3]==='CB'?' (cumulonimbos)':m[3]?' (cúmulos de gran desarrollo)':''));
  else if(['NSC','NCD','CLR','SKC'].includes(w))push('Nubes',{NSC:'Sin nubes significativas',NCD:'Sin nubes detectadas',CLR:'Sin nubes bajo el límite del sensor',SKC:'Cielo despejado'}[w]);
  else if((m=w.match(/^(M?\d\d)\/(M?\d\d|\/\/)?$/))){out.Temperatura=+m[1].replace('M','-')+' °C';out.Rocío=!m[2]||m[2]==='//'?'Sin dato':+m[2].replace('M','-')+' °C'}
  else if((m=w.match(/^([QA])(\d{4})$/))){let h=m[1]==='Q'?+m[2]:+m[2]*pressure/100;out.QNH=num(h,1)+' hPa · '+(h/pressure).toFixed(2)+' inHg'}
  else{
   const codes=w.replace(/^(-|\+|VC)/,'').match(/.{1,2}/g);
   if(codes&&codes.every(x=>Object.hasOwn(weather,x)))push('Fenómenos',(w.startsWith('-')?'Leve · ':w.startsWith('+')?'Fuerte · ':w.startsWith('VC')?'En las proximidades · ':'')+codes.map(x=>weather[x]).join(' / '));
   else unknown.push(w)
  }
 }
 if(unknown.length)out['Grupos sin interpretar']=unknown.join(' ');
 return out
}
function expandTools(){
 const unit=['Unidad',['L','kg','gal US']],rate=['Consumo total por hora',60,.01,50000],time=['Tiempo (min)',90,.01,10000],heading=['Rumbo (°)',275,0,360];
 const icons=['M2 5l19 13H2zM7 18v-3','M3 16L16 3l5 5L8 21zM12 7l3 3M8 11l2 2','M6 17a4 4 0 1 1 0-8A6 6 0 0 1 18 9a4 4 0 0 1 0 8zM7 20v2m5-2v2m5-2v2','M3 21L11 4l9 15M8 19h8M4 13h16','M21 5H3v14h18zM21 10h-6v4h6','M12 2A10 10 0 1 0 22 12M12 6v6l4 4','M3 17a9 9 0 1 1 18 0M12 16l5-8M6 20h12','M4 3h16M4 21h16M6 3q0 7 6 9-6 2-6 9M18 3q0 7-6 9 6 2 6 9','M4 4v16h16M4 4l16 16M14 4h6v6','M12 2a10 10 0 1 1-.1 0M8 16l3-6 6-3-3 6z','M12 2Q-4 22 12 22T12 2M8 15q0 3 3 3','M3 18q3-24 18 0M3 14v7M21 14v7M3 19h18'];
 const add=(title,sub,group,fields,calc,lesson,exercise)=>tools.push({title,sub,group,fields,calc,lesson,exercise,icon:icons[tools.length-6]});
 const plan='Planificación',profile='Ascenso y descenso',convert='Conversores',met='Meteorología';
 tools.forEach((t,i)=>t.group=[profile,profile,plan,plan,met,met][i]);
 tools[0].title='Inicio de descenso · TOD';tools[0].sub='Calcula dónde empezar a bajar con un ángulo ajustable.';
 const slope=feet*Math.tan(3*rad);
 add('Descenso de 3°','Altitud sobre la senda y régimen por velocidad.',profile,[gs,['Distancia al objetivo (NM)',10,.01,500],['Altitud objetivo (ft)',1000,-1500,65000]],
 ([v,d,a])=>({'Régimen vertical':'−'+num(v*slope/60,0)+' ft/min','Altitud en la senda':num(a+d*slope,0)+' ft','Altura sobre objetivo':num(d*slope,0)+' ft','Tiempo restante':duration(d*60/v),'Por milla':num(slope,1)+' ft/NM'}),
 ['La senda geométrica de 3° cambia unos 318,4 pies por milla náutica. Usa la GS, no la IAS.','Suma la altura calculada a la altitud del punto de referencia. El modelo supone GS constante.'],n=>['A 120 kt, ¿cuántas NM recorres en '+n+' minutos?',2*n,'Recorres dos millas por minuto.']);
 add('Millas náuticas','Convierte NM, kilómetros, metros y millas terrestres.',convert,[['Desde',['NM','km','m','mi']],['Distancia',100,0,1e7]],
 ([u,x])=>{const m=x*({NM:1852,km:1000,m:1,mi:1609.344})[u];return {'Millas náuticas':num(m/1852,5)+' NM','Kilómetros':num(m/1000,5)+' km','Metros':num(m,3)+' m','Millas terrestres':num(m/1609.344,5)+' mi'}},
 ['Una milla náutica equivale exactamente a 1852 metros. Una milla terrestre equivale a 1609,344 metros.'],n=>['¿Cuántos metros son '+n+' NM?',1852*n,'Multiplica por 1852.']);
 add('Decodificador METAR','Pega un informe y lee sus grupos en español.',met,[],([raw])=>metar(raw),
 ['Pega un informe de una estación. Se interpretan grupos habituales de viento, visibilidad, nubes, fenómenos, temperatura y presión.','Las tendencias, observaciones y grupos no compatibles quedan sin interpretar. No consulta datos en vivo ni valida un informe completo.','<a class="source" href="https://aviationweather.gov/help/data/" target="_blank" rel="noopener">Guía METAR del Aviation Weather Center ↗</a>'],n=>['¿A cuántos pies está la base en SCT0'+n+'0?',1000*n,'Multiplica los tres dígitos por 100.']);
 add('Ruta aleatoria','Encuentra un vuelo por región, origen y distancia.',plan,[['Región de destino',['Europa','España','Colombia','América','Mundo']],['Salida',['Cualquiera',...airportNames]],['Mínimo (NM)',100,0,12000],['Máximo (NM)',600,0,12000],gs],routes,
 ['Con salida libre, ambos aeropuertos pertenecen a la región elegida. Con salida fija, la región solo limita el destino.','50 aeropuertos con posiciones aproximadas. El tramo DCT une dos puntos para un juego. No incluye aerovías, terreno, restricciones ni procedimientos.'],n=>['Un tramo de '+n*30+' NM a 180 kt, ¿cuántos minutos dura?',10*n,'Divide las millas entre 3.']);
 add('Coste de vuelo virtual','Combustible, alquiler, tasas y coste por pasajero.',plan,[['Moneda',['EUR','USD','COP']],['Combustible consumido (L)',120,0,1e6],['Precio por litro',1.8,0,1e6],time,['Alquiler por hora sin combustible',95,0,1e9],['Tasas y extras',25,0,1e9],['Pasajeros',3,0,1000]],
 ([u,l,p,t,r,f,n])=>{if(!Number.isInteger(n))throw Error('Indica un número entero de pasajeros.');const cost=l*p+t*r/60+f,m=x=>num(x)+' '+u;return {'Total virtual':m(cost),Combustible:m(l*p),Alquiler:m(t*r/60),'Tasas y extras':m(f),'Por pasajero':n?m(cost/n):'Sin pasajeros','Por hora':m(cost*60/t)}},
 ['Usa precios ficticios en la misma moneda. Si el alquiler incluye combustible, deja su precio por litro en cero.'],n=>['A 80 €/h, ¿qué cuesta alquilar durante '+n+' horas?',80*n,'Multiplica la tarifa por las horas.']);
 add('Autonomía y alcance','Tiempo y millas con una reserva separada.',plan,[unit,['Cantidad disponible',180,0,1e6],rate,['Reserva (min)',30,0,3000],gs],
 ([u,f,c,r,v])=>{const t=60*f/c-r;if(t<0)throw Error('La cantidad disponible no cubre la reserva indicada.');return {'Tiempo sin reserva':duration(t),'Alcance teórico':num(v*t/60)+' NM','Cantidad reservada':num(r*c/60)+' '+u,'Tiempo total':duration(t+r)}},
 ['Usa la misma unidad para combustible y consumo total. Tiempo disponible = cantidad ÷ consumo horario menos la reserva. Se supone consumo y GS constantes.'],n=>['Con '+n*40+' L y 40 L/h, ¿cuántas horas hay sin descontar reserva?',n,'Divide los litros por el consumo horario.']);
 add('Velocidades','Convierte nudos, km/h, mph y metros por segundo.',convert,[['Desde',['kt','km/h','mph','m/s']],['Velocidad',145,0,5000]],
 ([u,x])=>{const k=x*({kt:1.852,'km/h':1,mph:1.609344,'m/s':3.6})[u];return {Nudos:num(k/1.852,3)+' kt','Kilómetros por hora':num(k,3)+' km/h','Millas por hora':num(k/1.609344,3)+' mph','Metros por segundo':num(k/3.6,3)+' m/s'}},
 ['Un nudo equivale a 1,852 km/h. Cambiar de unidad no convierte IAS en GS.'],n=>['¿Cuántas NM recorres en una hora a '+n*20+' kt?',n*20,'Un nudo es una milla náutica por hora.']);
 add('Horas decimales','Pasa de 0,71 h a minutos y segundos o al revés.',convert,[['Desde',['Horas','Minutos','Segundos']],['Valor',.71,0,10000]],
 ([u,x])=>{const t=x*({Horas:60,Minutos:1,Segundos:1/60})[u];return {'Duración':duration(t),'Horas decimales':num(t/60,6)+' h',Minutos:num(t,4)+' min',Segundos:num(t*60,2)+' s'}},
 ['Multiplica la parte decimal de las horas por 60. Repite con la fracción de minuto para obtener segundos.'],n=>['¿Cuántos minutos son 0,'+n+' h?',n*6,'Multiplica las horas por 60.']);
 add('Descenso por distancia','Calcula el ángulo y los ft/min con las NM disponibles.',profile,[tools[0].fields[0],tools[0].fields[1],['Distancia restante (NM)',20,.01,5000],gs],
 ([a,b,d,v])=>{if(a<=b)throw Error('La altitud de destino debe ser inferior.');const t=60*d/v;return {'Régimen necesario':'−'+num((a-b)/t,0)+' ft/min','Ángulo geométrico':num(Math.atan((a-b)/(d*feet))/rad)+'°','Tiempo':duration(t),'Gradiente':num((a-b)/d,1)+' ft/NM'}},
 ['Divide los pies que pierdes entre los minutos disponibles. El ángulo usa la distancia horizontal convertida a pies. El modelo no comprueba si el perfil es viable.'],n=>['Pierdes '+n*1000+' ft en 20 NM. ¿Cuántos ft/NM?',50*n,'Divide la pérdida entre la distancia.']);
 add('Rumbos y virajes','Rumbo recíproco y giro más corto entre dos direcciones.',plan,[heading,['Nuevo rumbo (°)',20,0,360]],
 ([h,b])=>{const d=(b-h+540)%360-180,f=a=>String(Math.floor(a)%360).padStart(3,'0')+'°';if(!Number.isInteger(h)||!Number.isInteger(b))throw Error('Usa grados enteros.');return {'Recíproco inicial':f(h+180),'Giro más corto':Math.abs(d)+'°',Sentido:d===0?'Sin giro':d===-180?'Ambos iguales':d<0?'Izquierda':'Derecha','Recíproco final':f(b+180)}},
 ['El rumbo recíproco se obtiene sumando 180° y restando 360° si se completa una vuelta. Emplea la misma referencia de norte.'],n=>['¿Cuál es el recíproco de '+n*10+'°?',180+n*10,'Suma 180 grados.']);
 add('Unidades de combustible','Pasa de litros a kg, libras y galones US.',convert,[['Desde',['L','kg','lb','gal US']],['Cantidad',100,0,1e7],['Densidad del simulador (kg/L)',.8,.01,5]],
 ([u,x,r])=>{const l=x*({L:1,kg:1/r,lb:.45359237/r,'gal US':3.785411784})[u];return {Volumen:num(l,3)+' L',Masa:num(l*r,3)+' kg',Libras:num(l*r/.45359237,3)+' lb','Galones US':num(l/3.785411784,3)+' gal US'}},
 ['Introduce la densidad de tu simulador. El valor inicial es ilustrativo. Masa en kg = litros × densidad en kg/L.'],n=>['Con 0,8 kg/L, ¿cuántos kg son '+10*n+' L?',8*n,'Multiplica el volumen por 0,8.']);
 add('Entre aeropuertos','Mide la distancia directa y el tiempo entre dos puntos.',plan,[['Origen',airportNames],['Destino',[airportNames[1],airportNames[0],...airportNames.slice(2)]],gs],
 ([a,b,v])=>{if(a===b)throw Error('Selecciona dos aeropuertos diferentes.');const d=distance(a,b);return {'Distancia directa':num(d,1)+' NM','Kilómetros':num(d*1.852,1)+' km','Tiempo teórico':duration(d*60/v),'Par de aeropuertos':a.slice(0,4)+' – '+b.slice(0,4)}},
 ['Se estima el arco más corto entre coordenadas aproximadas sobre una esfera. Una ruta de simulador puede ser más larga.'],n=>['¿Cuántas NM recorres en media hora a '+n*20+' kt?',10*n,'Divide los nudos entre dos.']);
}

expandTools();
return {metar, routes, distance, airportNames, airports};
})();
function exercise(i){
 const n=2+Math.floor(Math.random()*8);
 if(tools[i].exercise)return tools[i].exercise(n);
 return [
 ['Desciendes '+n*1000+' ft en 10 minutos. ¿Cuántos ft/min pierdes en valor absoluto?',n*100,'Divide la altura perdida entre 10.'],
 ['Subes '+n*1000+' ft a 500 ft/min. ¿Cuántos minutos tardas?',n*2,'Divide la altura entre 500.'],
 ['El consumo es de '+n*10+' L/h durante 90 minutos. ¿Cuántos litros consumes?',n*15,'Multiplica el consumo por 1,5 horas.'],
 ['Vuelas '+n*20+' NM a 120 kt. ¿Cuántos minutos tardas?',n*10,'A 120 kt recorres 2 NM por minuto.'],
 ['Convierte '+(1000+n*2)+' hPa a inHg con dos decimales.',Number(((1000+n*2)/pressure).toFixed(2)),'Divide la presión entre 33,86389.'],
 ['Pista 270°, viento desde 300° a '+n*4+' kt. ¿Cuántos nudos de viento cruzado hay?',n*2,'El seno de 30° es 0,5. Multiplica la intensidad por 0,5.']
 ][i]
}
const tabs=[...document.querySelectorAll('.tabs button')],scores=tools.map(()=>[0,0]);
$('toggle').onclick=()=>$('toggle').setAttribute('aria-expanded',$('links').classList.toggle('open'));
const groups=['Todas',...new Set(tools.map(t=>t.group)),'Favoritas'];
let current='Todas',favorites=[];
try{const saved=JSON.parse(localStorage.getItem('sky-tools'));if(Array.isArray(saved))favorites=saved}catch{}
const clean=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const aliases=['tod top of descent bajar','toc subir','fuel consumo','duración ete eta','presión barométrica','crosswind','tres grados 3 grados senda','nm km mi','meteo','generador de rutas aleatorias','precio gastos','combustible','nudos','tiempo','ángulo','opuesto','fuel masa','ruta distancia'];
function catalog(){
 const query=clean($('findTool')?.value||'').trim().split(/\s+/);
 if($('groups')) $('groups').innerHTML=groups.map((g,j)=>'<button aria-pressed="'+(g===current)+'" data-group="'+j+'">'+g+'</button>').join('');
 const cards=tools.map((t,i)=>{
  const favorite=favorites.includes(i);
  if(current!=='Todas'&&(current==='Favoritas'?!favorite:t.group!==current))return '';
  const text=clean([t.title,t.sub,t.group,aliases[i]].join(' '));
  if(!query.every(s=>text.includes(s)))return '';
  const art=i<6?'<span class="art" style="--pos:'+20*i+'%"></span>':illustrate(i);
  return `<article class="toolBox"><button class="card" data-open="${i}"><span class="heading"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${t.icon}"/></svg><span><strong>${t.title}</strong>${t.sub}</span></span>${art}<span class="open">Abrir herramienta →</span></button><button class="star" data-star="${i}" aria-label="Favorita · ${t.title}" aria-pressed="${favorite}">${favorite?'★':'☆'}</button></article>`
 }).filter(Boolean);
 if($('total')) $('total').textContent=cards.length+' de '+tools.length;
 $('catalog').innerHTML=cards.join('')||'<p class="empty">'+(current==='Favoritas'&&!favorites.length?'Pulsa ☆ en una tarjeta para guardar tus favoritas en este navegador.':'Sin coincidencias. Prueba otra búsqueda o categoría.')+'</p>';
}
function illustrate(i){
 const [txt,sub,shape]=[
 ['3°','SENDA','M8 28L182 86H8ZM140 86q0-12 5-12'],
 ['1 NM','1,852 km','M10 55H185M10 40V70M185 40V70M55 48v14M100 48v14M145 48v14'],
 ['Q1014','27012KT','M32 65a19 19 0 1 1 1-38A34 34 0 0 1 97 36a20 20 0 1 1 4 38H32M34 83l-5 10M65 83l-5 10M95 83l-5 10'],
 ['DCT','VUELO LIBRE','M15 88Q77 -15 179 40M10 80v14h14M170 30h14v14'],
 ['€ / h','COSTE','M20 85h170M36 76V51h20v25M80 76V32h20v44M124 76V17h20v59'],
 ['NM','ALCANCE','M26 88a68 68 0 1 1 136 0M94 88l41-52M47 64l-12-5M94 34v-9'],
 ['KT','km/h  ·  mph','M20 33h78M51 53h127l-26-20M178 53l-26 20M14 73h94'],
 ['0,71 h','42 min 36 s','M100 15a40 40 0 1 1-1 0M100 27v29l23 13'],
 ['FT/MIN','PERFIL','M20 20V87H184M21 21l160 65M163 68l18 18-21 1'],
 ['HDG','000° – 359°','M100 15a40 40 0 1 1-1 0M75 80l15-36 35-14-14 35z'],
 ['KG / L','DENSIDAD','M55 20h70v68H55zM55 39h70M125 49q23-7 23 22a9 9 0 0 0 18 0V36l-11-12'],
 ['ICAO','DISTANCIA','M16 77Q97 -33 184 77M18 77h164M15 67v20M185 67v20']
 ][i-6];
 return `<svg class="graphic" aria-hidden="true" viewBox="0 0 360 110"><path d="${shape}"/><text x="270" y="52">${txt}</text><text x="270" y="77" class="caption">${sub}</text></svg>`
}
if($('groups')) $('groups').onclick=e=>{if(e.target.dataset.group===undefined)return;current=groups[e.target.dataset.group];catalog();$('groups').querySelector('[aria-pressed=true]').focus({preventScroll:true})};
if($('findTool')) $('findTool').oninput=catalog;
$('catalog').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.open!==undefined){openTool(+b.dataset.open);return}
 const i=+b.dataset.star;
 favorites=favorites.includes(i)?favorites.filter(n=>n!==i):[...favorites,i];
 try{localStorage.setItem('sky-tools',JSON.stringify(favorites))}catch{}
 catalog();$('catalog').querySelector('[data-star="'+i+'"]')?.focus({preventScroll:true})
};
catalog();
$('close').onclick=()=>$('tool').close();
function tab(i){
 tabs.forEach((b,j)=>{b.setAttribute('aria-pressed',j===i);$(['calc','learn','practice'][j]).hidden=j!==i})
}
tabs.forEach((b,i)=>b.onclick=()=>tab(i));
function graph(i,v){
 let path='';
 if(i<2){
 const drop=i===0,angle=drop?v[3]:Math.atan(v[3]*60/(v[2]*feet))/rad;
 const h=Math.min(86,Math.tan(angle*rad)*780),a=drop?96-h:96,b=drop?96:96-h;
 path='<path stroke="#53758e" stroke-dasharray="4 5" d="M10 96H310"/><path d="M10 '+a+'L310 '+b+'"/><circle cx="10" cy="'+a+'" r="4"/><circle cx="310" cy="'+b+'" r="4"/>'
 }else if(i===5){
 path='<rect x="148" y="5" width="24" height="100" stroke="#69869e"/><path stroke-dasharray="6" d="M160 10V100"/>'+(v[2]?'<path transform="rotate('+(v[1]-v[0])+' 160 55)" d="M160 9V55m-6-8 6 8 6-8"/>':'')
 }else return '';
 return '<svg viewBox="0 0 320 112" style="color:#ffcb78" role="img" aria-label="'+(i===5?'Viento respecto al eje de pista':'Perfil ilustrativo sin escala')+'">'+path+'</svg>'
}
const sample='METAR LEBL 121250Z 27012G20KT 9999 SCT025 BKN045 18/12 Q1014 NOSIG';
let previous='';
function calculate(i){
 try{
 const v=i===8?[$('reportText').value]:[...$('fields').querySelectorAll('input,select')].map((e,j)=>{
 if(!e.value.trim()||!e.checkValidity())throw Error('Completa todos los campos.');
 if(e.type!=='text')return e.value;
 const [name,,min,max]=tools[i].fields[j],x=Number(e.value.trim().replace(',','.'));
 if(!Number.isFinite(x)||x<min||x>max)throw Error(name+' debe estar entre '+num(min,5)+' y '+num(max)+'.');
 return x
 });
 const result=tools[i].calc(v,previous);
 if(i===9)previous=result.Salida+result.Destino;
 const box=$('results');box.replaceChildren();
 for(const [key,value] of Object.entries(result)){
  const cell=document.createElement('div'),label=document.createElement('span'),out=document.createElement('output');
  label.textContent=key;out.textContent=value;cell.append(label,out);box.append(cell)
 }
 box.insertAdjacentHTML('beforeend',graph(i,v));
 if(i!==8&&i!==9){
 const detail=tools[i].fields.map(([name],j)=>name+' · '+v[j]).concat(Object.entries(result).map(x=>x.join(' · '))).join('\n');
 window.addPilotSave?.(box,'calculation',tools[i].title,null,detail);
 }
 }catch(e){$('results').textContent=e.message}
}
function fields(i){
 const f=$('fields');
 f.oninput=null;
 if(i===8){
 f.innerHTML='<label class="wide">Informe METAR de ejemplo · reemplázalo por el tuyo<textarea id="reportText" rows="3" maxlength="700" spellcheck="false">'+sample+'</textarea></label><p class="wide">Lectura parcial de un informe pegado. Sin consulta en vivo. Revisa los grupos sin interpretar.</p>';
 f.oninput=()=>calculate(i);calculate(i);return
 }
 f.innerHTML=tools[i].fields.map(([name,d])=>'<label>'+name+(Array.isArray(d)?'<select>'+d.map(x=>'<option>'+x+'</option>').join('')+'</select>':'<input required '+(typeof d==='number'?'type="text" inputmode="decimal"':'type="time"')+' value="'+d+'">')+'</label>').join('');
 if(i===9){
 f.insertAdjacentHTML('beforeend','<button class="btn gold wide" id="randomize">Generar otra ruta</button><p class="wide">Trayecto directo entre aeropuertos del simulador, sin aerovías ni procedimientos.</p>');
 $('randomize').onclick=()=>calculate(9);
 }
 f.oninput=()=>calculate(i);
 if(i===4)f.querySelector('select').onchange=e=>{
 const input=f.querySelector('input'),value=Number(input.value.replace(',','.'));
 if(value>0&&value<=2000)input.value=+(value*(e.target.value==='hPa'?pressure:1/pressure)).toFixed(6);
 calculate(i)
 };
 calculate(i)
}
function practice(i){
 const [q,a,why]=exercise(i),score=scores[i];
 $('practice').innerHTML='<p id="score"></p><form><label>'+q+'<input required inputmode="decimal"></label><button class="btn gold">Comprobar</button></form><div role="status" id="feedback"></div>';
 const show=()=>$('score').textContent='Aciertos en esta sesión · '+score.join(' / ');show();
 $('practice').querySelector('form').onsubmit=e=>{
 e.preventDefault();const input=e.target.querySelector('input'),v=input.value.trim().replace(',','.');
 if(!v||!Number.isFinite(Number(v))){$('feedback').textContent='Introduce un número.';return}
 const ok=Math.abs(Number(v)-a)<.00001;
 score[1]++;if(ok)score[0]++;show();input.disabled=true;e.target.querySelector('button').remove();
 $('feedback').innerHTML='<b>'+(ok?'¡Correcto!':'La respuesta es '+num(a)+'.')+'</b> '+why+'<br><button class="btn" onclick="practice('+i+')">Otro ejercicio</button>';
 window.addPilotSave?.($('feedback'),'practice','Práctica · '+tools[i].title,ok?100:0,q+' · Respuesta correcta: '+a);
 }
}
function openTool(i){
 const t=tools[i];$('name').textContent=t.title;
 $('learn').innerHTML=t.lesson.map(x=>'<p>'+x+'</p>').join('');
 $('reset').onclick=()=>fields(i);
 fields(i);practice(i);tab(0);$('tool').showModal();$('tool').scrollTop=0
}

const slugs=['tod','ascenso','combustible','duracion','qnh','viento','3-grados','millas','metar','rutas','coste','autonomia','velocidad','horas','perfil','rumbos','unidades','aeropuertos'];
function fromHash(){
 const key=location.hash.slice(1),id=/^\d+$/.test(key)?Number(key):slugs.indexOf(key);
 if(tools[id])openTool(id)
}
window.addEventListener('hashchange',fromHash);fromHash();
