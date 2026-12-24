'use strict';
const $=id=>document.getElementById(id);
const amber='#ffca67',silver='#e8f4ff',cyan='#73dff5',dark='#08111a',rad=Math.PI/180;
function draw(canvas,i,v){
 const c=canvas.getContext('2d');canvas.width=canvas.height=480;c.scale(2,2);c.translate(120,120);
 function rotate(a,fn){c.save();c.rotate(a*rad);fn();c.restore()}
 function disk(r,f){c.fillStyle=f;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill()}
 function line(x,y,u,z,w=2,f=silver){c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,z);c.stroke()}
 function label(s,x,y,n=15,f=silver){c.font='bold '+n+'px Arial';c.fillStyle=f;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)}
 function windowText(t,y){c.fillStyle='#01060a';c.fillRect(-51,y-14,102,28);label(t,0,y,22,cyan)}
 function mark(a,s,r=75,n=16){label(s,Math.sin(rad*a)*r,-Math.cos(rad*a)*r,n)}
 function pointer(a){rotate(a,()=>{line(0,19,0,-89,5,amber);line(0,-89,0,-95,2,amber)});disk(11,'#4d6574');disk(6,dark)}
 function tick(a,major){rotate(a,()=>line(0,-101,0,major?-87:-94,major?3:1.6))}
 const rim=c.createLinearGradient(-99,-80,80,90);rim.addColorStop(0,'#a8b8c5');rim.addColorStop(.4,'#101721');rim.addColorStop(1,'#667381');
 for(const x of [-97,97])for(const y of [-97,97]){c.save();c.translate(x,y);disk(6,rim);line(-3,2,3,-2,2,dark);c.restore()}
 disk(114,'#03060b');disk(110,rim);disk(105,dark);
 if(i===1){
  c.save();c.beginPath();c.arc(0,0,80,0,Math.PI*2);c.clip();
  rotate(-v.bank,()=>{c.translate(0,v.pitch*3);c.fillStyle='#187cba';c.fillRect(-170,-180,340,180);c.fillStyle='#98522f';c.fillRect(-170,0,340,180);line(-130,0,130,0,3);
  for(let n=-4;n<=4;n++)if(n&&Math.abs(v.pitch*3+15*n)<56){let w=n%2?16:32;line(-w,15*n,w,15*n);if(!(n%2))label(Math.abs(n*5),44,15*n,11)}});
  c.restore();for(let j=-9;j<=9;j++){tick(j*5,j%2===0);if(j&&j%2===0)mark(j*5,Math.abs(j*5),81,11)}
  rotate(v.bank,()=>{c.fillStyle='white';c.beginPath();c.moveTo(0,-104);c.lineTo(6,-89);c.lineTo(-6,-89);c.fill()});
  for(const s of [-1,1]){line(s*75,0,s*26,0,6,amber);line(s*26,0,s*26,11,6,amber)}
  disk(5,amber);label('ATT',0,92,14);
 }else if(i===4){
  for(let j=0;j<36;j++){let a=j*10-v.hdg;tick(a,j%3===0);if(j%3===0)mark(a,({0:'N',9:'E',18:'S',27:'W'})[j]||j*10,74,16)}
  label('▼',0,-96,22,amber);line(0,-41,0,32,5,amber);line(-35,-8,35,-8,5,amber);line(-13,26,13,26,4,amber);label('HDG',0,47,14);
 }else if(i===5){
  for(let j=-20;j<=20;j++){let a=-90+6.5*j;tick(a,j%5===0);if(j%5===0)mark(a,(j>0?'+':'')+j*100,74,13)}
  label('VSI',0,-32,17);label('ft/min',0,33,14,cyan);pointer(-90+v.vs*.065);
 }else{
  const [max,step,big,value,title,unit]=i===0?[240,5,20,v.ias,'IAS','kt']:i===2?[1000,20,100,v.alt%1000,'ALT','ft']:[35,1,5,v.rpm/100,'RPM','× 100'];
  const angle=n=>i===2?n*.36:210+n*300/max;
  for(let j=0;j<max+(i===2?0:1);j+=step){tick(angle(j),j%big===0);if(j%big===0)mark(angle(j),i===2?j/100:j,74,15)}
  label(title,0,-36,18);label(unit,0,i===2?52:39,16,cyan);pointer(angle(value));if(i===2)windowText(v.alt,27);
 }
}
const dials=instruments.map((name,i)=>{
 const b=document.createElement('button'),c=document.createElement('canvas');b.append(c);$('panel').append(b);
 b.onclick=()=>inspect(i);return b
});
function renderPanel(q){
 dials.forEach((b,i)=>{b.className=i===q.focus&&!q.touch?'focus':'';b.disabled=false;b.setAttribute('aria-label',q.touch?'Instrumento '+(i+1):'Ampliar '+instruments[i]);draw(b.firstChild,i,q.values)});
 $('wind').textContent=q.touch?'SELECCIONA':'PULSA PARA AMPLIAR';
}
// Paisaje 3D opcional. Los instrumentos y las preguntas funcionan sin la descarga.
let refresh=()=>{};
async function scenery(){
 if(!window.WebGL2RenderingContext)return perspective();
 try{
 const T=await import('https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js');
 const el=$('sky'),scene=new T.Scene(),camera=new T.PerspectiveCamera(42,5,.1,300);
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true});renderer.setPixelRatio(Math.min(2,devicePixelRatio));
 scene.fog=new T.FogExp2(0xffc399,.009);camera.position.set(0,9,10);
 const geo=new T.PlaneGeometry(460,220,95,55);geo.rotateX(-Math.PI/2);
 const pos=geo.attributes.position;
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i);
  pos.setY(i,Math.max(0,Math.min(1,(Math.abs(x)-8)/38))*(14+7*Math.sin(x*.13+z*.15)+4*Math.cos(x*.27)+Math.random()*5));
 }
 geo.computeVertexNormals();
 const land=new T.Mesh(geo,new T.MeshStandardMaterial({color:0x425878,flatShading:true}));land.position.z=-100;scene.add(land);
 const sun=new T.DirectionalLight(0xffd69a,3);sun.position.set(60,12,-30);scene.add(sun,new T.HemisphereLight(0xd8efff,0x354773,1.3));
 const runway=new T.Mesh(new T.PlaneGeometry(4,70),new T.MeshBasicMaterial({color:0x242c38}));runway.rotation.x=-Math.PI/2;runway.position.set(0,.1,-57);scene.add(runway);
 for(let j=0;j<15;j++){const stripe=new T.Mesh(new T.PlaneGeometry(.21,2.4),new T.MeshBasicMaterial({color:0xffffff}));stripe.rotation.x=-Math.PI/2;stripe.position.set(0,.15,-24-j*4.5);scene.add(stripe)}
 el.prepend(renderer.domElement);$('view').hidden=false;
 let on=true;
 refresh=(x=0)=>{if(!el.clientWidth||!on)return;const w=el.clientWidth,h=el.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);camera.position.x=x*4;camera.lookAt(x*7,4,-72);renderer.render(scene,camera)};
 $('view').onclick=()=>{on=!on;renderer.domElement.hidden=!on;$('mountains').hidden=on;$('view').textContent=on?'3D':'2D';refresh()};
 $('mountains').hidden=true;
 el.onpointermove=e=>refresh((e.clientX-el.getBoundingClientRect().left)/el.clientWidth-.5);
 el.onpointerleave=()=>refresh();new ResizeObserver(()=>refresh()).observe(el);refresh();
 }catch{ perspective() }
}
// Proyección de una pista tridimensional en Canvas sin aceleración gráfica.
function perspective(){
 const sky=$('sky'),button=$('view'),plane=document.createElement('canvas'),ctx=plane.getContext('2d');
 sky.append(plane);button.hidden=false;button.textContent='3D';
 refresh=(eye=0)=>{
  if(!sky.clientWidth||plane.hidden)return;
  const w=plane.width=sky.clientWidth*2,h=plane.height=sky.clientHeight*2;
  const project=(x,y,z)=>[w/2+(x-eye*9)*h*1.35/z,h*.59+(8-y)*h*1.35/z];
  const poly=(points,color)=>{
   ctx.fillStyle=color;ctx.beginPath();
   points.forEach(([x,y,z],i)=>{const [u,v]=project(x,y,z);if(i)ctx.lineTo(u,v);else ctx.moveTo(u,v)});
   ctx.closePath();ctx.fill()
  };
  function strip(x,width,a,b,color){
   poly([[x-width,0,a],[x+width,0,a],[x+width,0,b],[x-width,0,b]],color)
  }
  strip(0,950,19,350,'#263847');
  for(let n=13;n>0;n--){
   const z=18+n*9;
   strip(0,7,z,z+9,n%2?'#4b5560':'#48515a');
   strip(0,.15,z,z+5,'#fffae7');
   for(const side of [-1,1]){
    strip(side*6.6,.1,z,z+9,'#d7eaff');
    const [u,v]=project(side*7.5,.4,z);
    ctx.fillStyle='#ffdb83';ctx.beginPath();ctx.arc(u,v,Math.max(1,h*.26/z),0,Math.PI*2);ctx.fill()
   }
  }
  for(const side of [-1,1])for(let n=1;n<6;n++)strip(side*n,.28,32,36,'#eff7ff')
 };
 button.onclick=()=>{plane.hidden=!plane.hidden;button.textContent=plane.hidden?'2D':'3D';refresh()};
 sky.onpointermove=e=>refresh((e.clientX-sky.getBoundingClientRect().left)/sky.clientWidth-.5);
 sky.onpointerleave=()=>refresh();new ResizeObserver(()=>refresh()).observe(sky);refresh()
}
