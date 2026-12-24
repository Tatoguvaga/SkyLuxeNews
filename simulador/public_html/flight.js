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
