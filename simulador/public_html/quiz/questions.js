'use strict';
const instruments=['Anemómetro','Horizonte artificial','Altímetro','Tacómetro','Indicador de rumbo','Variómetro'];
const descriptions=[
 'IAS indica la velocidad respecto al aire que muestra el instrumento, en nudos.',
 'El horizonte artificial representa la inclinación de las alas y la posición del morro respecto al horizonte.',
 'ALT indica la altitud en pies con la referencia barométrica seleccionada.',
 'RPM indica las revoluciones por minuto del motor representado.',
 'HDG indica hacia dónde apunta el morro. El norte corresponde a 000° o 360°.',
 'El VSI indica el cambio de altitud en pies por minuto. El signo positivo representa ascenso.'
];
const pad=n=>String((n+360)%360).padStart(3,'0')+'°';
const zero={ias:100,bank:0,pitch:0,alt:5000,rpm:2200,hdg:90,vs:0};
function bank(){
 const items=[];
 let level=0,family='';
 function add(topic,question,options,why,focus=-1,values={},hint='',touch=false){
  items.push({id:items.length,level,family:family||question.replace(/[0-9]+/g,"#"),topic,question,options,why,focus,values:{...zero,...values},hint:hint||descriptions[focus]||'Descarta las respuestas que usan unidades o referencias distintas.',touch});
 }
 function numeric(i,question,value,unit,step,why,focus,values,hint){
  const offsets=[[0,-1,1],[0,1,2],[0,-1,-2]][(items.length+i)%3];
  add('Lectura y cálculo',question,offsets.map(d=>(value+d*step)+' '+unit),why,focus,values,hint)
 }
 for(let i=0;i<16;i++){
  const ias=60+10*i,alt=2000+500*i,rpm=1200+100*i,hdg=(i*20+10)%360,vs=(i<8?-1:1)*(1+i%8)*200;
  const bank=(i%2?-1:1)*(1+Math.floor(i/2))*5,pitch=(i%4-2)*5;
  const v={ias,alt,rpm,hdg,vs,bank,pitch},side=bank>0?'derecha':'izquierda';
  level=0;numeric(i,'¿Qué velocidad indicada marca el anemómetro?',ias,'kt',10,'La aguja IAS señala '+ias+' nudos. Cada marca pequeña representa 5 kt.',0,v,'Lee la escala de IAS desde cero en sentido horario.');
  level=0;numeric(i,'¿Qué altitud indica la ventana ALT?',alt,'ft',500,'ALT muestra '+alt+' pies. El VSI indica el cambio por minuto.',2,v,'Busca el número completo de la ventana ALT.');
  level=1;numeric(i,'¿A qué régimen gira el motor?',rpm,'rpm',100,'La aguja señala '+rpm/100+' centenas. Multiplica esa lectura por 100.',3,v,'En este tacómetro, 20 equivale a 2000 rpm.');
  level=0;add('Orientación','¿Qué rumbo señala el índice superior de la brújula?',[pad(hdg),pad(hdg+90),pad(hdg+180)],'La marca superior está en '+pad(hdg)+'. Cada división equivale a 10°.',4,v,'Lee la escala bajo el triángulo dorado.');
  level=0;numeric(i,'¿Qué velocidad vertical marca el VSI?',vs,'ft/min',200,'La lectura es '+vs+' ft/min. El avión está en '+(vs>0?'ascenso.':'descenso.'),5,v,'Mira el signo y la escala. Cada división pequeña equivale a 100 ft/min.');
  level=1;add('Actitud','¿Qué alabeo muestra el horizonte artificial?',[Math.abs(bank)+'° a la '+side,Math.abs(bank)+'° a la '+(bank>0?'izquierda':'derecha'),(Math.abs(bank)+10)+'° a la '+side],'El ala '+side+' está más baja. El índice blanco se ha desplazado '+Math.abs(bank)+'° hacia ese lado.',1,v,'El índice blanco superior marca el lado del alabeo. Cada raya son 5°.');
  level=1;add('Orientación','¿Cuál es el rumbo opuesto al que aparece en HDG?',[pad(hdg+180),pad(hdg-90),pad(hdg+90)],'El rumbo opuesto está a media vuelta de '+pad(hdg)+', es decir, '+pad(hdg+180)+'.',4,v,'Suma 180° y resta 360° si completas una vuelta.');
  const mins=i%3+1,final=alt+vs*mins;
  level=2;numeric(i,'Si el VSI se mantiene durante '+mins+' min, ¿qué altitud indicará ALT al final?',final,'ft',200,alt+' + ('+vs+' × '+mins+') = '+final+' ft.',5,v,'Suma a la altitud inicial el cambio por minuto multiplicado por el tiempo.');
  const gs=90+6*i,time=10*(1+i%4),nm=gs*time/60;
  level=1;numeric(i,'Con una velocidad sobre el suelo de '+gs+' kt, ¿cuántas millas náuticas recorres en '+time+' min?',nm,'NM',5,gs+' × '+time+' ÷ 60 = '+nm+' NM.',-1,v,'Usa la velocidad sobre el suelo de la pregunta. Convierte los minutos a horas.');
  const turn=i%2?60:-40;
  level=1;add('Orientación','Desde el rumbo de HDG, gira '+Math.abs(turn)+'° a la '+(turn>0?'derecha':'izquierda')+'. ¿Cuál será el nuevo rumbo?',[pad(hdg+turn),pad(hdg-turn),pad(hdg+180)],'Desde '+pad(hdg)+(turn>0?' sumas 60°':' restas 40°')+' y llegas a '+pad(hdg+turn)+'.',4,v,'A la derecha los grados aumentan. Tras 359° viene 000°.');
 }
 level=0;family='identificar';
 const find=[
 ['la velocidad indicada en nudos','la actitud del avión','la altitud indicada','las revoluciones del motor','el rumbo actual','el régimen de ascenso o descenso'],
 ['la lectura IAS','la inclinación de las alas','la lectura en pies sobre la referencia ajustada','la escala RPM × 100','la rosa de rumbos','la lectura en ft/min'],
 ['la aguja de velocidad respecto al aire','la posición del morro respecto al horizonte','la ventana ALT','el instrumento que mide el giro del motor','el instrumento con la escala de 360°','el indicador que marca cero en vuelo nivelado estable']
 ];
 find.forEach((list,j)=>list.forEach((name,i)=>add('Identifica en el panel','Toca en la cabina '+name+'.',[instruments[i]],descriptions[i],i,{hdg:90*j,ias:80+j*20,vs:j*500,alt:3500+j*500},descriptions[i],true)));
 const facts=[
 ['¿Cuántos minutos son 0,7 horas?','42','7','70','Multiplica la fracción de hora por 60.'],
 ['¿Qué representa un nudo?','Una milla náutica por hora','Un kilómetro por hora','Un pie por segundo','El nudo expresa velocidad. Una milla náutica equivale a 1852 metros.'],
 ['¿Qué significa GS?','Velocidad sobre el suelo','Velocidad indicada','Velocidad vertical','GS corresponde a ground speed. Es la velocidad respecto al terreno.'],
 ['¿Qué rumbo corresponde al oeste?','270°','090°','180°','La rosa de rumbos sitúa el oeste a 270°.'],
 ['¿Qué rumbo corresponde al sur?','180°','000°','090°','El sur está a media vuelta del norte.'],
 ['¿Qué valor representa el este?','090°','270°','360°','Desde el norte hay un cuarto de vuelta hacia la derecha.'],
 ['¿Qué unidad es hPa?','Hectopascal','Pie por hora','Caballo de potencia','El hectopascal es una unidad de presión.'],
 ['¿Qué significa AGL?','Altura sobre el terreno','Velocidad real','Rumbo geográfico','AGL toma como referencia el terreno debajo del avión.'],
 ['¿Qué significa MSL?','Nivel medio del mar','Nivel de combustible','Masa total','MSL identifica la referencia del nivel medio del mar.'],
 ['¿Qué movimiento eleva o baja el morro?','Cabeceo','Guiñada','Alabeo','El cabeceo gira alrededor del eje transversal.'],
 ['¿Qué giro se produce alrededor del eje vertical?','Guiñada','Alabeo','Cabeceo','La guiñada orienta el morro hacia un lado u otro.'],
 ['¿Qué superficies intervienen principalmente en el alabeo?','Alerones','Tren de aterrizaje','Timón de dirección','Los alerones modifican la sustentación de forma diferente entre las alas.'],
 ['¿Qué fuerza se opone al avance en el aire?','Resistencia','Empuje','Sustentación','La resistencia se opone al movimiento respecto al aire.'],
 ['¿Qué fuerza se dirige hacia el centro de la Tierra?','Peso','Empuje','Sustentación','El peso es la fuerza gravitatoria.'],
 ['¿Qué se espera en vuelo recto, horizontal y a velocidad constante?','Fuerza neta cero','Empuje siempre mayor que resistencia','Peso cero','Sin aceleración, las fuerzas se compensan.'],
 ['¿Qué aparece en un METAR?','Observaciones meteorológicas','Un listado de pasajeros','Un plano de cabina','El METAR describe condiciones observadas en un aeródromo.'],
 ['¿Qué información ofrece un TAF?','Pronóstico de aeródromo','Altitud actual','Posición del avión','Un TAF describe las condiciones previstas para un periodo.'],
 ['En 27012KT, ¿de dónde viene el viento?','Del oeste','Del este','Del norte','270 indica procedencia oeste y 12KT indica 12 nudos.'],
 ['¿Qué significa ETA?','Hora estimada de llegada','Tiempo transcurrido','Cantidad de combustible','ETA es la hora prevista de llegada, mientras que ETE es la duración estimada del trayecto.'],
 ['¿Qué parte del avión suele alojar a los pasajeros?','Fuselaje','Empenaje','Alerón','El fuselaje es el cuerpo principal del avión.'],
 ['¿Cómo se deletrea SLA en el alfabeto aeronáutico?','Sierra Lima Alfa','Sierra London Alfa','Sugar Lima Able','Sierra representa S, Lima representa L y Alfa representa A.'],
 ['¿Qué significa RWY en un plano?','Pista','Calle de rodaje','Plataforma','RWY abrevia runway. Para calle de rodaje se usa TWY.']
 ];
 family='teoría';
 facts.forEach(([q,a,b,c,w],i)=>{level=[0,17,18,21].includes(i)?1:0;add('Cultura aeronáutica',q,[a,b,c],w,-1,{hdg:i*10},'Pista de repaso · '+w)});
 family='';level=1;
 // Primer oficial interpreta una lectura y aplica una relación.
 for(let i=0;i<4;i++){
  const alt=4500+i*1000,h=800+i*200,gs=120+30*i,dist=gs*(i+1)/6,rpm=1800+i*200;
  const v={alt,rpm,ias:gs-10};
  numeric(i,'El terreno está a '+h+' ft MSL. Según ALT, ¿cuántos pies hay hasta el terreno?',alt-h,'ft',200,alt+' − '+h+' = '+(alt-h)+' ft sobre el terreno.',2,v,'');
  numeric(i,'Faltan '+dist+' NM a '+gs+' kt de GS. ¿Cuánto tardas si mantienes esa velocidad?',10*(i+1),'min',5,dist+' ÷ '+gs+' × 60 = '+10*(i+1)+' minutos.',-1,v,'');
  numeric(i,'El motor giraba a '+(rpm+150+i*50)+' rpm. ¿Cuánto ha disminuido el régimen respecto a la lectura anterior?',150+i*50,'rpm',50,'Resta la lectura actual de '+rpm+' rpm a las '+(rpm+150+i*50)+' rpm anteriores.',3,v,'');
  numeric(i,'Con una TAS de '+gs+' kt y viento de cara de '+(10+5*i)+' kt, ¿cuál es la GS?',gs-10-5*i,'kt',10,'Con viento frontal se resta su intensidad a la TAS. '+gs+' − '+(10+5*i)+' = '+(gs-10-5*i)+' kt.',-1,v,'');
 }
 level=2;
 // Comandante combina lecturas, cambios de referencia y tramos sucesivos.
 for(let i=0;i<6;i++){
  const alt=6500+i*500,hdg=[330,350,20,50,280,310][i],vs=-500,gs=120+i*30;
  const v={alt,hdg,vs,ias:100+i*10,rpm:1800+i*100};
  const calc=(q,a,u,d,w,focus=-1)=>numeric(i,q,a,u,d,w,focus,v,'');
  const nav=(q,a,w)=>add('Navegación avanzada',q,[pad(a),pad(a+20),pad(a-20)],w,4,v);
  const rate=gs/60,t=i+2,dist=rate*t*2;
  calc('Con GS de '+gs+' kt, faltan '+dist+' NM. Manteniendo el VSI, ¿qué ALT tendrás al llegar?',alt-1000*t,'ft',500,dist+' NM a '+rate+' NM/min son '+(2*t)+' min. A 500 ft/min pierdes '+1000*t+' ft.',5);
  const drop=300+100*i,target=alt-drop*6;
  calc('Desde la ALT del panel debes llegar a '+target+' ft en '+(rate*6)+' NM a '+gs+' kt. ¿Qué descenso medio en valor absoluto corresponde?',drop,'ft/min',100,'Tienes 6 min para perder '+(alt-target)+' ft. Divide la diferencia entre el tiempo.',2);
  const delay=1+i%3,available=6+i;
  calc('En el simulador quedan '+(available+delay)+' min hasta el punto. Mantienes ALT durante '+delay+' min y después bajas a 400 ft/min. ¿A qué altitud llegas?',alt-400*available,'ft',400,'Solo desciendes durante '+available+' min. Resta '+(400*available)+' ft a '+alt+' ft.',2);
  calc('Desde la ALT actual bajas '+t+' min al VSI indicado. Después subes 2 min a 300 ft/min. ¿Cuál es la altitud final?',alt-500*t+600,'ft',300,alt+' − '+(500*t)+' + 600 = '+(alt-500*t+600)+' ft.',5);
  const terrain=1200+100*i;
  calc('Tras 3 min al VSI actual, el terreno estará a '+terrain+' ft MSL. ¿Qué altura AGL tendrás?',alt-1500-terrain,'ft',500,'Primero pierdes 1500 ft. Después resta la elevación del terreno. '+alt+' − 1500 − '+terrain+' ft.',2);
  nav('Desde HDG, gira 70° a la derecha y 25° a la izquierda. ¿Qué rumbo queda?',hdg+45,'El giro neto es de 45° a la derecha. Desde '+pad(hdg)+' llegas a '+pad(hdg+45)+'.');
  nav('Toma el recíproco del HDG actual y réstale 15°. ¿Qué rumbo resulta?',hdg+165,'El recíproco es '+pad(hdg+180)+'. Al restar 15° queda '+pad(hdg+165)+'.');
  nav('Tu trayectoria es 10° mayor que HDG. ¿Qué curso corresponde a recorrer esa trayectoria en sentido contrario?',hdg+190,'La trayectoria es '+pad(hdg+10)+'. Sumando media vuelta se obtiene '+pad(hdg+190)+'.');
  const tas=140+i*20,wind=20+2*i;
  calc('Con TAS de '+tas+' kt, vuelas 30 min con '+wind+' kt de cara y 15 min con '+wind+' kt de cola. ¿Qué distancia total recorres?',(tas-wind)/2+(tas+wind)/4,'NM',5,'Primer tramo a '+(tas-wind)+' kt durante media hora y segundo a '+(tas+wind)+' kt durante un cuarto de hora.');
  const fuel=90+i*8,burn=24+4*i;
  calc('Partes con '+fuel+' L. Tras 45 min a '+burn+' L/h y 30 min a 20 L/h, ¿cuánto queda?',fuel-burn*.75-10,'L',4,'Se consumen '+burn*.75+' L en el primer tramo y 10 L en el segundo. Resta ambos del total.');
  calc('El modelo consume '+burn+' L/h. Con '+(burn*2+12)+' L iniciales y 12 L apartados, ¿qué distancia cubre a '+gs+' kt de GS con el resto?',2*gs,'NM',20,'Quedan '+(burn*2)+' L para el ejercicio, equivalentes a 2 horas. Multiplica por la GS.');
  const nm=gs/2,extra=15+5*i;
  calc('Primer tramo de '+nm+' NM a '+gs+' kt. Segundo tramo de '+extra+' NM a 60 kt. ¿Cuánto dura el recorrido completo?',30+extra,'min',10,'El primer tramo tarda 30 min. En el segundo se recorre 1 NM cada minuto.');
  const clock=m=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
  const dep=23*60+32+i*4,end=dep+30+t;
  add('Tiempo UTC','Sales a las '+clock(dep)+' UTC. Recorres '+nm+' NM a '+gs+' kt y sumas '+t+' min de espera. ¿A qué hora UTC llegas?',[clock(end),clock(end-10),clock(end+10)],'El vuelo dura 30 min más '+t+' min de espera. Al cruzar medianoche el reloj vuelve a 00:00.',-1,v);
  const arm=3+i;
  calc('Dos masas iguales de 20 kg están a 1 m y '+arm+' m del origen. Si la segunda se aleja 2 m, ¿dónde queda el centro de gravedad?',(arm+3)/2,'m',1,'Con masas iguales se promedian las posiciones finales, 1 m y '+(arm+2)+' m.');
 }
 return items;
}
