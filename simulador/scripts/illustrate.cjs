const fs=require('fs'), course=require('../public_html/academy.json').lessons;
const out=__dirname+'/../public_html/', points={};
const gold='#ffcb78',ice='#75e6fa',white='#effaff',blue='#163856',red='#ff8d79';
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const group=(x,y,s,body,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${body}</g>`;
const path=(d,f='none',c=ice,w=3)=>`<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`;
const line=(x,y,a,b,c=ice,w=3)=>path('M'+x+' '+y+' L'+a+' '+b,'none',c,w);
const circle=(x,y,r,f=blue,c=ice,w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`;
const rect=(x,y,w,h,f=blue,c='#457091',r=12)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${c}" stroke-width="2"/>`;
const txt=(x,y,t,n=24,c=white)=>`<text x="${x}" y="${y}" font-size="${n}" fill="${c}" text-anchor="middle">${t}</text>`;
const arrow=(x,y,a,b,c=gold)=>line(x,y,a,b,c,6)+group(a,b,1,path('M0 0L-17 -9V9Z',c,c),Math.atan2(b-y,a-x)*180/Math.PI);
const jet=(x,y,s=1,r=0)=>group(x,y,s,path('M0 -88Q10 -87 11 -41L12 -24 84 22V35L12 14 7 62 32 78V85L0 78 -32 85V78L-7 62 -12 14 -84 35V22L-12 -24 -11 -41Q-10 -87 0 -88Z','url(#alloy)',white,2)+path('M-8 -57Q0 -66 8 -57L7 -50Q0 -54 -7 -50Z',blue,blue)+[-38,26].map(a=>rect(a,-17,12,25,'#5286a6',white,5)).join('')+line(0,51,0,78,gold,5),r);
const air=(x,y,s=1,gear=false)=>group(x,y,s,
 path('M-176 -9L-213 -98H-180L-99 -6','url(#alloy)',white)+path('M-65 -13L-138 -96H-102L46 -12','#779db8',white)+
 (gear?[-59,142].map(a=>line(a,16,a,62,white,8)+circle(a,62,13,'#0a1421',white,4)+circle(a,62,4,white)).join(''):'')+
 path('M-211 -20H140Q173 -20 188 -6Q227 5 205 17Q190 25 139 25H-106Q-187 14 -211 -20Z','url(#alloy)',white)+
 path('M-183 -3H201L212 4H-161Z','#174167','#174167')+line(-161,7,203,7,gold,3)+
 many(19,i=>rect(-119+i*14,-14,6,8,'#143148','#143148',2))+
 path('M151 -16H170L184 -6H154Z',blue,blue)+path('M-161 -11L-226 -42H-196L-110 -11Z','#91b3c9',white)+
 path('M51 9L-107 96H-150L-55 9Z','url(#alloy)',white)+
 rect(-4,34,72,35,'#31618a',white,16)+path('M54 35Q43 51 54 68', 'none',gold,5));
const cloud=(x,y,s=1)=>group(x,y,s,path('M-78 20Q-103 -19 -54 -21Q-17 -82 23 -34Q60 -49 63 -12Q105 -6 83 21Z','url(#alloy)',white));
const hill=path('M0 350L105 270 186 315 320 198 430 316 559 270 800 352V420H0Z','#244863','#427292');
const ticks=(x,y,r)=>circle(x,y,r,'#081622','#628ba9',9)+many(36,i=>group(x,y,1,line(0,9-r,0,(i%3?17:28)-r,white,i%3?2:5),i*10));
const dial=(x,y,r,v,label)=>ticks(x,y,r)+txt(x,y+47,label,22,ice)+group(x,y,1,arrow(0,0,0,30-r,gold),v)+circle(x,y,9,white);
const runway=(x,y,s=1,r=0)=>group(x,y,s,rect(-39,-120,78,240,'#394d61',white,0)+many(7,i=>line(0,-62+i*24,0,-52+i*24,white,4))+txt(0,-80,'18')+many(6,i=>line(-25+i*10,-112,-25+i*10,-99,white,5)),r);
const box=(x,y,t,v,w=202)=>rect(x-w/2,y-46,w,92)+txt(x,y-8,t,20,ice)+txt(x,y+26,v,26);
const route=(pts)=>path('M'+pts.map(p=>p.join(' ')).join('L'),'none',gold,5)+pts.map(([x,y])=>circle(x,y,10,blue,white,4)).join('');
const wind=(x,y)=>many(3,i=>arrow(x,y+i*26,x+122,y+i*26,ice));
const tower=(x,y)=>group(x,y,1,path('M-17 0L-10 -111H10L17 0Z','#6497b5',white)+path('M-26 -97L-43 -143H43L26 -97Z',blue,white)+line(0,-144,0,-176,white)+circle(0,-178,6,red,red)+line(-33,-122,33,-122,gold,6));
function plate(k,subtitle,art,pins){
 const id='l'+k, title=course[id].title;
 points[id]=pins.map(([i,x,y])=>[course[id].terms[i][0],x,y]);
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 420" width="800" height="420" font-family="Arial,sans-serif" font-weight="bold" stroke-linejoin="round" stroke-linecap="round">
<title>${title}</title><desc>${subtitle}</desc>
<defs><linearGradient id="alloy" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#93b9d1"/></linearGradient><linearGradient id="sky" x2="1" y2="1"><stop stop-color="#173955"/><stop offset="1" stop-color="#071424"/></linearGradient><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#90d5ff" opacity=".12"/></pattern></defs>
<rect width="800" height="420" fill="url(#sky)"/><rect width="800" height="420" fill="url(#grid)"/>
${group(22,16,.72,path('M1 15h28L61 1 36 23H14zm13 11h20l-7 6H21zm15 9L62 8 38 41z',gold,'none'))}
${txt(129,33,'SKYLUXE',22)+txt(129,49,'A I R W A Y',12,gold)+txt(535,41,subtitle,22,ice)}
${art}
${pins.map(([,x,y],j)=>circle(x,y,19,'#09192d',gold,3)+txt(x,y+7,j+1,21,gold)).join('')}
</svg>`;
 fs.writeFileSync(out+'assets/academy/'+id+'.svg',svg);
}
plate('1_1','VUELO DE ALA FIJA',air(289,215,1.08)+wind(580,151)+path('M480 305Q486 239 746 307Q488 330 480 305Z','url(#alloy)',white)+txt(609,364,'Corte del ala'),[[1,333,215],[4,581,293]]);
plate('1_2','ANATOMÍA DEL AVIÓN',air(406,219,1.49,true),[[0,548,217],[1,258,330],[2,118,104],[3,617,311],[4,444,297]]);
plate('1_3','VUELO HORIZONTAL',air(401,215,.81)+arrow(400,200,400,79)+arrow(400,235,400,369,red)+arrow(581,215,730,215)+arrow(211,215,62,215,red)+txt(610,353,'Σ F = 0',30),[[0,400,377],[1,400,83],[2,737,215],[3,57,215],[4,521,345]]);
plate('1_4','TRES EJES DE GIRO',jet(385,221,1.72)+arrow(385,384,385,75)+arrow(128,221,640,221,ice)+circle(385,221,34,'none',red,5)+circle(385,221,7,red,red)+txt(612,337,'Eje vertical',22,red)+line(419,237,538,330,red),[[3,385,116],[4,590,221],[2,385,221]]);
plate('1_5','BORDES MÓVILES',jet(290,223,1.84)+[-1,1].map(s=>path('M'+(290+s*96)+' 263l'+s*53+' 14v10l'+(-s*53)+' -14Z',gold,gold)+line(290+s*31,251,290+s*78,264,ice,12)).join('')+line(241,373,339,373,gold,10)+air(615,223,.68)+path('M470 156h13l24 52h-13Z',gold,gold)+txt(618,339,'Vista lateral'),[[0,158,277],[1,291,373],[2,485,181],[3,346,258]]);
plate('1_6','MOTORES Y PROPULSIÓN',jet(182,222,1.6)+circle(574,229,125,'#09223b',white,10)+many(18,i=>group(574,229,1,path('M0 0Q-52 -66 -16 -112L0 -110Q-23 -66 0 0','#6c95b2',ice,1),20*i))+circle(574,229,23,white),[[1,131,209],[4,574,229]]);
plate('1_7','LECTURAS DE CABINA',air(403,200,.79)+box(146,118,'Distancia','30 NM')+box(653,118,'Velocidad','120 kt')+box(143,335,'Altitud','3500 ft')+box(400,335,'Ascenso','500 ft/min')+box(655,335,'Presión','1014 hPa'),[[0,45,117],[1,552,117],[2,42,335],[3,299,335],[4,554,335]]);
plate('2_1','PRESIÓN Y VELOCIDAD',wind(38,155)+path('M171 180H290V123H471M270 286H411V266H470','none',white,9)+circle(270,286,9)+dial(611,220,147,55,'IAS')+path('M549 310Q620 362 693 298','none',white,10)+txt(215,350,'Presión estática'),[[0,179,180],[1,270,286],[2,611,220],[4,650,326]]);
plate('2_2','REFERENCIA DE ACTITUD',circle(400,237,157,'#307eb3',white,7)+path('M243 237A157 157 0 0 0 557 237Z','#965a3b',white)+many(11,i=>group(400,237,1,line(0,-153,0,i%2?-132:-142,white),10*i-50))+many(7,i=>line(i%2?343:372,162+i*25,i%2?457:428,162+i*25,white))+path('M263 237H348V256M537 237H452V256','none',gold,9)+circle(400,237,6,gold),[[1,400,91],[2,400,185],[3,321,237],[4,505,293]]);
plate('2_3','DOS REFERENCIAS DE ALTURA',hill+air(425,142,.67)+line(0,389,800,389,ice,6)+arrow(451,316,451,180)+arrow(625,389,625,142)+txt(546,274,'2300 ft')+txt(703,235,'3500 ft')+txt(185,376,'Nivel del mar')+dial(129,166,96,44,'ALT')+rect(85,226,88,31)+txt(129,249,'1014',20),[[0,84,241],[4,625,227],[3,451,240]]);
plate('2_4','VIRAJE COORDINADO',ticks(400,228,153)+group(400,204,1,path('M-100 0H100M0 -40V0M-35 -20H35','none',white,9)+circle(0,0,10,white),17)+path('M321 296Q400 330 479 296','none',ice,28)+circle(400,312,13,'#040c18',white)+txt(400,272,'3° / s',23)+txt(150,207,'L',35)+txt(648,207,'R',35),[[0,400,312],[1,491,290],[3,315,248]]);
const compass=ticks(400,232,152)+['N','E','S','W'].map((a,i)=>txt(400+[0,105,0,-105][i],242+[-103,0,103,0][i],a,30)).join('');
plate('2_5','ROSA DE RUMBOS',compass+jet(400,232,.82,45)+box(662,220,'HDG','045°',155),[[0,400,82],[1,549,232],[2,400,383],[3,251,232],[4,664,166]]);
plate('2_6','VELOCIDAD VERTICAL',dial(211,226,147,305,'ft/min')+txt(111,235,'0')+txt(211,141,'+')+txt(211,331,'−')+arrow(441,226,690,96)+arrow(441,226,720,226,ice)+arrow(441,226,690,355,red),[[0,211,225],[1,691,96],[2,690,355],[3,722,226]]);
plate('2_7','AIRE Y TERRENO',dial(136,210,104,61,'IAS')+air(461,164,.74)+arrow(752,158,630,158,red)+arrow(299,266,689,266)+arrow(299,349,624,349,ice)+txt(487,251,'120 kt')+txt(461,334,'100 kt')+txt(703,130,'20 kt'),[[0,136,208],[1,298,266],[2,333,349],[3,710,158]]);
plate('3_1','MAPA DE PRESIÓN',dial(151,230,110,24,'hPa')+many(4,i=>group(538,227,1-i*.19,'<ellipse rx="201" ry="152" stroke="#75e6fa" stroke-width="4" fill="none"/>'))+txt(540,237,'1000')+arrow(625,227,737,227)+txt(662,375,'1016 hPa'),[[0,151,230],[1,536,105],[2,687,227]]);
plate('3_2','AJUSTE DEL ALTÍMETRO',hill+line(0,382,800,382)+box(145,152,'QNH','600 ft')+box(402,152,'QFE','0 ft')+box(654,152,'Estándar','1013,25 hPa',224)+air(310,267,.5)+txt(628,350,'29,92 inHg')+txt(170,365,'Mar'),[[0,44,152],[1,301,152],[3,543,152],[4,523,342]]);
plate('3_3','OBSERVACIÓN METAR',cloud(620,130,.94)+wind(102,106)+tower(364,241)+line(33,242,762,242)+['121250Z','27012KT','9999','SCT025','Q1014'].map((a,i)=>rect(16+i*155,293,145,78)+txt(88+i*155,342,a,26)).join(''),manyPins(5,88,293,155));
function manyPins(n,x,y,d){return Array.from({length:n},(_,i)=>[i,x+i*d,y])}
plate('3_4','EVOLUCIÓN DEL PRONÓSTICO',arrow(67,238,742,238)+txt(151,189,'METAR')+txt(487,120,'TAF',30)+path('M271 172V146H734V172')+rect(269,217,161,42)+txt(348,246,'TEMPO')+line(502,178,502,287,white,5)+txt(502,326,'FM')+txt(650,194,'PROB30')+cloud(656,314,.65),[[0,419,111],[1,152,238],[2,349,286],[3,502,237],[4,652,238]]);
plate('3_5','SILUETAS DE NUBES',many(5,i=>path('M54 '+(122+i*10)+'q150 -72 256 -40','none',white,4))+many(4,i=>rect(47,269+i*15,262,24,'#96b1c5','#a4bdd2'))+cloud(447,295,1.05)+cloud(650,287,1.19)+cloud(654,231,.95)+cloud(658,178,.77)+cloud(650,126,1.38),[[0,160,119],[1,164,293],[2,445,284],[3,655,197]]);
plate('3_6','AIRE EN MOVIMIENTO',hill+wind(47,201)+path('M184 194Q331 39 404 209C465 333 496 155 419 182Q387 216 445 232')+arrow(599,336,599,144,red)+arrow(672,333,672,144,red)+cloud(633,112,.9)+arrow(199,99,68,99),[[0,441,223],[1,637,247],[2,134,160]]);
plate('3_7','VIENTO Y DIRECCIÓN',jet(377,226,1)+arrow(730,227,489,227)+arrow(377,382,377,325)+txt(698,192,'090°')+txt(451,381,'180°')+txt(377,105,'N')+wind(61,188)+txt(118,288,'12 G 22 kt'),[[0,681,227],[1,377,371],[2,529,227],[4,115,213]]);
plate('4_1','COORDENADAS DE LA TIERRA',circle(396,231,156)+many(3,i=>'<ellipse cx="396" cy="231" rx="'+(38+i*45)+'" ry="156" fill="none" stroke="#77afcc" stroke-width="2"/>')+many(5,i=>{let y=(i-2)*52,x=Math.sqrt(156**2-y*y);return line(396-x,231+y,396+x,231+y)})+line(396,75,396,387,gold,5)+line(240,231,552,231,gold,5)+txt(625,179,'20° N')+txt(493,104,'30° E'),[[0,507,179],[1,450,105],[2,283,231],[3,396,303]]);
plate('4_2','EFECTO DE LA DERIVA',arrow(344,346,344,80)+arrow(344,346,519,82,ice)+path('M344 186Q387 184 432 213','none',red,6)+jet(344,309,.77)+wind(85,166)+txt(151,138,'Viento')+txt(591,214,'Deriva',23,red),[[0,344,99],[1,491,124],[2,390,193]]);
plate('4_3','REGLAS Y VISIBILIDAD',hill+circle(148,130,43,gold,gold)+air(200,206,.55)+air(595,205,.57)+cloud(547,189,1)+cloud(674,207,.87)+tower(399,337)+txt(177,356,'VMC')+txt(634,356,'IMC'),[[2,175,287],[3,623,194],[4,400,216]]);
plate('4_4','RADIAL Y DISTANCIA',ticks(228,225,140)+path('M194 225l17 -30h34l17 30 -17 30h-34Z',blue,white)+arrow(263,225,708,225)+jet(604,223,.68,90)+txt(433,190,'090°')+line(228,336,602,336,ice,5)+txt(423,374,'DME · 18 NM')+txt(228,129,'N')+txt(500,285,'FROM'),[[0,227,225],[1,431,336],[2,426,225],[4,568,279]]);
plate('4_5','NAVEGACIÓN POR PUNTOS',many(3,i=>group(135+i*260,110,1,rect(-75,-16,150,32)+rect(-19,-24,38,48,gold)+line(0,29,359-i*260,133,'#517898'),0))+route([[71,350],[274,265],[494,242],[705,337]])+jet(393,249,.42,84)+txt(482,304,'B')+txt(151,393,'RNAV'),[[1,392,110],[2,89,382],[3,495,242],[4,606,289]]);
plate('4_6','LECTURA DE CARTAS',rect(35,82,470,299)+runway(179,219,.93,38)+path('M202 284L268 164H388V280H263','none',gold,7)+rect(339,201,101,44)+line(71,347,209,347,white,6)+txt(289,355,'500 m')+box(645,132,'Vigencia','12 JUN',202)+box(645,254,'Leyenda','▬  Pista',202)+txt(649,365,'TWY · Rodaje',21,gold),[[0,545,254],[1,129,347],[2,545,132],[3,186,212]]);
plate('5_1','TIEMPO Y DISTANCIA',route([[82,242],[274,118],[471,204],[718,118]])+jet(360,156,.41,114)+txt(598,131,'150 NM')+box(256,317,'ETE','1 h 30 min')+box(564,317,'ETA','10:50 UTC'),[[0,82,242],[1,718,118],[2,594,164],[3,155,317],[4,463,317]]);
plate('5_2','RUTA ALTERNATIVA',runway(159,216,.9,45)+runway(665,273,.8)+route([[163,216],[377,132],[617,271]])+jet(486,195,.57,120)+txt(355,272,'35 NM')+txt(164,365,'Destino')+txt(610,394,'Alternativo'),[[0,664,280],[3,356,234],[4,380,132]]);
plate('5_3','COMBUSTIBLE POR ETAPAS',air(216,149,.72)+box(590,142,'Consumo','24 L/h')+['Trayecto','Margen','Desvío','Reserva'].map((a,i)=>rect(37+i*182,266,176,77,[blue,'#2d6177','#38665d','#7d4938'][i])+txt(125+i*182,316,a)).join(''),manyPins(4,125,267,182).map(([i,x,y])=>[i+1,x,y]).concat([[0,489,142]]));
plate('5_4','PERFIL DE VUELO',route([[50,347],[268,126],[486,126],[751,347]])+air(380,102,.34)+arrow(379,147,379,345,ice)+txt(271,265,'6000 ft')+txt(610,154,'−500 ft/min',21)+arrow(485,380,746,380)+txt(605,360,'120 kt'),[[0,378,243],[1,618,236],[2,600,380],[3,486,126],[4,268,126]]);
plate('5_5','MASA Y EQUILIBRIO',air(405,158,1.02)+line(124,92,124,359,ice,5)+line(124,266,712,266,white,8)+path('M405 266l-32 58h64Z',gold,gold)+[264,546].map(x=>rect(x-43,211,86,54)+txt(x,246,'10 kg',21)).join('')+arrow(124,359,546,359)+txt(328,392,'3 m'),[[0,124,149],[1,281,359],[3,405,267]]);
plate('5_6','AVISO DE AERÓDROMO',runway(186,226,1.22)+path('M242 135H366V328H241','none',gold,14)+path('M338 202l56 56M338 258l56 -56','none',red,12)+box(605,149,'TWY B','CLSD')+box(605,305,'UTC','12:00–14:00',236),[[0,188,234],[1,340,135],[2,506,151],[4,486,304]]);
const audio=many(74,i=>{let h=7+Math.abs(Math.sin(i*.27)*Math.cos(i*.11))*56;return line(35+10*i,153-h,35+10*i,153+h,ice,5)});
plate('6_1','CÓDIGO FONÉTICO',audio+['Sierra','Lima','Alfa','Juliett','Zulu'].map((a,i)=>box(96+i*152,311,a[0],a,138)).join(''),manyPins(5,96,262,152));
plate('6_2','MENSAJES DE RADIO',audio+['ROGER','WILCO','SAY AGAIN','STANDBY','NEGATIVE'].map((a,i)=>rect(16+155*i,268,149,74)+txt(91+155*i,313,a,20)).join(''),manyPins(5,91,268,155));
plate('6_3','TORRE Y TRIPULACIÓN',tower(128,328)+air(620,140,.62)+arrow(193,162,454,162)+arrow(483,247,202,247,ice)+txt(314,139,'SLA · Pista 27')+txt(344,286,'Pista 27 · SLA')+box(623,325,'Frecuencia','118.000 MHz',240),[[0,238,160],[1,503,327],[2,353,247],[3,128,203]]);
plate('6_4','VOLUMEN DE ESPACIO AÉREO',path('M117 149L252 78H692L557 149Z','#28557b')+path('M557 149L692 78V261L557 332Z','#123049')+rect(117,149,440,183,blue,ice,0)+air(331,231,.59)+txt(307,120,'4500 ft')+txt(328,379,'2500 ft')+txt(617,211,'D',45),[[0,117,242],[1,331,332],[2,336,149],[3,652,202]]);
plate('6_5','DOS VISTAS DEL ILS',runway(132,133,.68,90)+path('M207 133L736 77V189Z','#204869')+line(207,133,735,133,gold,5)+jet(531,133,.55,-90)+line(55,354,744,354,white)+line(125,354,725,225,gold,5)+group(581,246,.42,'<g transform="scale(-1 1)">'+air(0,0)+'</g>',-12)+txt(171,234,'Vista lateral')+txt(153,88,'Desde arriba'),[[0,368,133],[1,349,306]]);
plate('6_6','ANÁLISIS DE UNA SIMULACIÓN',box(185,133,'Peligro grave','MAYDAY',259)+box(601,133,'Urgencia','PAN PAN',259)+many(2,i=>circle(152+i*153,255,28,blue,white)+rect(105+i*153,289,94,83))+arrow(191,254,265,254)+rect(450,225,279,153)+many(3,i=>line(510,264+i*37,685,264+i*37,ice,6)),[[0,55,132],[1,471,132],[2,232,254],[4,450,300]]);
fs.writeFileSync(out+'plates.js','const platePoints='+JSON.stringify(points,null,1)+';\n');
