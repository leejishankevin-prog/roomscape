import * as THREE from 'three';
import {TICK,EYE,player,tick} from './physics.js';
import {faceOf,pick} from './walls.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
const $=s=>document.querySelector(s), KEY='roomscape', clamp=(v,a,b)=>Math.min(Math.max(v,a),Math.max(a,b));
const MATS={'Light oak':['#c9a678',.7],'Dark walnut':['#5a3b28',.6],'Natural wood':['#a97c50',.7],'Black wood':['#24211f',.6],'White wood':['#e8e5df',.6],'Matte black metal':['#222426',.6,.5],'White metal':['#e4e5e6',.4,.4],'Brushed aluminium':['#b9bec2',.45,.6],'Chrome':['#e8edf0',.15,.7],'Glass':['#bcd8e0',.1,0,.3],'Fabric':['#8d8a86',1],'Leather':['#6b4432',.45],'Matte paint':['#d8cfc0',.9]};
const cache={};
const grain=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,256,256);for(let i=0;i<90;i++){x.strokeStyle=`rgba(70,40,20,${.08+Math.random()*.22})`;x.lineWidth=1+Math.random()*3;const p=Math.random()*256;x.beginPath();x.moveTo(0,p);x.bezierCurveTo(80,p+9,170,p-9,256,p);x.stroke();}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;})();
function mat(n,c,o){const [d,r,m=0,a=1]=MATS[n];const k=[n,c,o];return cache[k]??=new THREE.MeshStandardMaterial({map:/oak|wood|walnut/i.test(n)?grain:null,color:c||d,roughness:r,metalness:m,transparent:(o??a)<1,opacity:o??a,depthWrite:(o??a)>.9});}
const ghost=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});
const BOX=new THREE.BoxGeometry(1,1,1),CYL=new THREE.CylinderGeometry(.5,.5,1,14),BALL=new THREE.IcosahedronGeometry(.5,1);
const screen=new THREE.MeshStandardMaterial({color:'#101820',emissive:'#345a78',emissiveIntensity:.5});
function mesh(g,geo,m,w,h,d,x=0,y=0,z=0){const o=new THREE.Mesh(geo,m);o.scale.set(w,h,d);o.position.set(x,y,z);o.castShadow=!m.transparent;o.receiveShadow=true;g.add(o);return o;}

// Builders: origin is bottom centre. a = main material, b = secondary.
const box=(g,m,...p)=>mesh(g,BOX,m,...p), cyl=(g,m,...p)=>mesh(g,CYL,m,...p), ball=(g,m,...p)=>mesh(g,BALL,m,...p);
function legs(g,m,w,d,h,round){for(const x of[-1,1])for(const z of[-1,1])(round?cyl:box)(g,m,.05,h,.05,x*(w/2-.05),h/2,z*(d/2-.05));}
const desk=style=>(g,w,h,d,a,b)=>{box(g,a,w,.04,d,0,h-.02);
 if(style=='float'){box(g,b,w,.12,.03,0,h-.1,-d/2+.02);return;}
 if(style=='stand'){for(const x of[-1,1]){box(g,b,.09,h-.04,.07,x*w*.36,(h-.04)/2);box(g,b,.07,.04,d*.85,x*w*.36,.02);}box(g,b,.14,.03,.06,w*.3,h-.06,d/2-.04);return;}
 if(style=='office'){for(const x of[-1,1])box(g,b,.04,h-.04,d,x*(w/2-.02),(h-.04)/2);for(let i=0;i<3;i++){box(g,a,.4,.2,d-.08,w/2-.24,.14+i*.22);box(g,b,.14,.02,.02,w/2-.24,.14+i*.22,d/2-.03);}return;}
 if(style=='game'){for(const x of[-1,1]){const l=box(g,b,.07,h,.09,x*w*.4,h/2);l.rotation.z=x*.15;box(g,b,.08,.04,d,x*w*.45,.02);}box(g,screen,w*.9,.012,.012,0,h-.02,d/2+.006);return;}
 legs(g,b,w,d,h-.04,style=='compact');if(style=='l'){box(g,a,.55,.04,.8,-w/2+.275,h-.02,d/2+.4);box(g,b,.05,h-.04,.05,-w/2+.05,(h-.04)/2,d/2+.75);}};
const chair=style=>(g,w,h,d,a,b)=>{const s=.46;box(g,a,w,.08,d,0,s);box(g,a,style=='game'?w:w*.85,h-s-.1,.07,0,(h+s)/2,-d/2+.04);
 if(style=='wood'||style=='min'){legs(g,b,w,d,s,style=='min');return;}
 cyl(g,b,.07,s-.08,.07,0,s/2);for(let i=0;i<5;i++){const t=i*1.257,l=box(g,b,.3,.04,.05,Math.cos(t)*.15,.07,Math.sin(t)*.15);l.rotation.y=-t;cyl(g,b,.07,.05,.07,Math.cos(t)*.3,.03,Math.sin(t)*.3);}
 for(const x of[-1,1]){box(g,b,.06,.04,d*.6,x*(w/2+.03),s+.2);box(g,b,.04,.2,.04,x*(w/2+.03),s+.1);if(style=='game')box(g,b,.08,.5,.1,x*w/2,h-.35,-d/2+.06);}};
const bed=(g,w,h,d,a,b)=>{box(g,a,w,.3,d,0,.15);box(g,a,w,h,.08,0,h/2,-d/2+.04);box(g,b,w-.08,.2,d-.14,0,.4,.03);for(const x of w>1.2?[-w/4,w/4]:[0])box(g,mat('White wood'),Math.min(.6,w*.7),.1,.36,x,.54,-d/2+.34);};
const cabinet=(cols,rows)=>(g,w,h,d,a,b)=>{box(g,a,w,h,d,0,h/2);for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const x=-w/2+(i+.5)*w/cols,y=(j+.5)*h/rows;box(g,a,w/cols-.02,h/rows-.02,.02,x,y,d/2+.01);box(g,b,.03,Math.min(.18,h/rows/2),.03,x+(cols>1?(i%2?-1:1)*(w/cols/2-.06):0),y,d/2+.03);}};
const shelf=(n,back)=>(g,w,h,d,a,b)=>{for(let i=0;i<n;i++){const y=n>1?.015+i*(h-.03)/(n-1):h/2;box(g,a,w,.03,d,0,y);if(i<n-1)for(let k=0;k<5;k++)box(g,k%2?b:a,.04,.2,d*.7,-w/2+.1+k*.05,y+.115);}if(back)for(const x of[-1,1])box(g,a,.03,h,d,x*w/2,h/2);};
const sofa=(g,w,h,d,a,b)=>{legs(g,b,w,d,.1);box(g,a,w,.3,d,0,.25);box(g,a,w,h-.4,.2,0,(h+.4)/2,-d/2+.1);for(const x of[-1,1]){box(g,a,.16,.25,d,x*(w/2-.08),.52);box(g,a,(w-.36)/2,.12,d-.24,x*(w-.34)/4,.46,.1);}};
const table=(g,w,h,d,a,b)=>{box(g,a,w,.04,d,0,h-.02);legs(g,b,w,d,h-.04);box(g,a,w*.8,.02,d*.8,0,h*.35);};
const monitor=(g,w,h,d,a,b)=>{box(g,b,w*.4,.015,d,0,.008);box(g,b,.04,h*.5,.03,0,h*.25);box(g,a,w,h*.65,.03,0,h*.67,.01);box(g,screen,w-.02,h*.65-.02,.005,0,h*.67,.028);};
// Arm: origin is the clamp, on the back edge of the desk.
const arm=n=>(g,w,h,d,a,b,it)=>{box(g,b,.09,.015,.08,0,.008,.035);box(g,b,.09,.09,.015,0,-.04,-.008);box(g,b,.07,.012,.06,0,-.08,.022);cyl(g,b,.035,it.height,.035,0,it.height/2,.01);
 for(let i=0;i<n;i++){const x=n>1?(i?1:-1)*(w/2+.02):it.side,z=it.reach,l=box(g,b,Math.hypot(x,z),.035,.035,x/2,it.height,z/2);l.rotation.y=-Math.atan2(z,x);const s=new THREE.Group();s.position.set(x,it.height,z+.03);s.rotation.x=it.tilt*Math.PI/180;g.add(s);box(s,a,w,h,.03);box(s,screen,w-.02,h-.02,.005,0,0,.018);}};
const laptop=(g,w,h,d,a)=>{box(g,a,w,.018,d,0,.009);box(g,mat('Black wood'),w*.85,.004,d*.5,0,.02,-d*.12);const s=box(g,a,w,h,.012,0,h/2,-d/2-.03);s.rotation.x=-.25;const p=box(g,screen,w-.02,h-.02,.003,0,h/2,-d/2-.022);p.rotation.x=-.25;};
const keys=(g,w,h,d,a,b)=>{box(g,a,w,h*.6,d,0,h*.3);for(let i=0;i<12;i++)for(let j=0;j<4;j++)box(g,b,w/14,h*.4,d/5.5,-w/2+(i+.8)*w/12.6,h*.8,-d/2+(j+.7)*d/4.4);};
const slab=(g,w,h,d,a)=>box(g,a,w,h,d,0,h/2);
const mouse=(g,w,h,d,a)=>ball(g,a,w,h*2,d,0,h*.6);
const phones=(g,w,h,d,a,b)=>{for(const x of[-1,1]){cyl(g,a,h*.45,.05,h*.45,x*w/2,h*.22).rotation.z=Math.PI/2;box(g,b,.02,h*.6,.03,x*w/2,h*.6);}box(g,b,w,.025,.035,0,h*.9);};
const speaker=(g,w,h,d,a,b)=>{slab(g,w,h,d,a);for(const[y,s]of[[.32,.7],[.74,.35]])cyl(g,b,w*s,.02,w*s,0,h*y,d/2).rotation.x=Math.PI/2;};
const lamp=(g,w,h,d,a,b)=>{cyl(g,b,w*.7,.025,w*.7,0,.012);cyl(g,b,.025,h*.8,.025,0,h*.4);cyl(g,a,w,h*.2,w,0,h*.88);};
const ceilingLamp=(g,w,h,d,a)=>{cyl(g,a,w,h,w,0,h/2);};
const strip=(g,w,h,d)=>box(g,screen,w,h,d,0,h/2);
const plant=(g,w,h,d,a,b)=>{cyl(g,a,w*.55,h*.3,w*.55,0,h*.15);for(let i=0;i<7;i++){const t=i*2.4;ball(g,b,w*.5,h*.28,w*.5,Math.cos(t)*w*.22,h*(.45+i*.065),Math.sin(t)*w*.22);}};
const vase=(g,w,h,d,a)=>{ball(g,a,w,h*.7,d,0,h*.35);cyl(g,a,w*.4,h*.4,d*.4,0,h*.8);};
const art=style=>(g,w,h,d,a,b)=>{box(g,a,w,h,d,0,h/2);if(style=='mirror'){box(g,mat('Chrome'),w-.06,h-.06,.005,0,h/2,d/2);return;}if(style=='panel'){for(let i=0;i<8;i++)box(g,a,w/16,h,.03,-w/2+(i+.5)*w/8,h/2,d/2);return;}box(g,mat('White wood'),w-.06,h-.06,.005,0,h/2,d/2);box(g,b,w*.5,h*.35,.006,-w*.08,h*.4,d/2+.002);cyl(g,b,w*.25,.006,w*.25,w*.18,h*.68,d/2+.003).rotation.x=Math.PI/2;};
const clock=(g,w,h,d,a,b)=>{cyl(g,a,w,d,h,0,h/2).rotation.x=Math.PI/2;box(g,b,.015,h*.35,.01,0,h*.66,d/2);box(g,b,w*.25,.015,.01,w*.12,h/2,d/2);};

const TOR=new THREE.TorusGeometry(.4,.1,8,24),DOME=new THREE.SphereGeometry(.5,16,8,0,Math.PI*2,0,Math.PI/2);
const leaf=(g,m,l,wd,x,y,z,turn,up)=>{const o=ball(g,m,l,.008,wd,x+Math.cos(turn)*Math.cos(up)*l/2,y+Math.sin(up)*l/2,z-Math.sin(turn)*Math.cos(up)*l/2);o.rotation.order='YZX';o.rotation.set(0,turn,up);};
const flora=kind=>(g,w,h,d,a,b)=>{const hang=kind=='hang',py=hang?h*.55:0,ph=h*(hang?.2:.25);cyl(g,a,w*.5,ph,d*.5,0,py+ph/2);const top=py+ph;
 if(hang)for(const x of[-1,1])box(g,a,.006,h-top,.006,x*w*.12,(h+top)/2);
 for(let i=0;i<22;i++){const t=i*2.4,f=i/22;
 if(kind=='snake')leaf(g,b,(h-ph)*(.6+f*.4),w*.14,Math.cos(t)*w*.12,top,Math.sin(t)*w*.12,t,1.4);
 else if(kind=='succ')leaf(g,b,w*(.5-f*.25),w*.18,0,top,0,t,.2+f);
 else if(kind=='palm'){if(i<6)box(g,b,.012,h*.5,.012,0,top+h*.25);leaf(g,b,w*.6,w*.09,0,top+h*(.3+f*.35),0,t,.25);}
 else if(hang){const R=w*(.25+(i%3)*.07),y=top-(i%8)*h*.06;leaf(g,b,w*.22,w*.14,Math.cos(t)*R,y,Math.sin(t)*R,t,-.5);}
 else{const y=top+f*(h-ph)*.75;box(g,b,.008,y-top+.01,.008,0,(y+top)/2);leaf(g,b,w*.5,w*.34,0,y,0,t,.35);}}};
const fan=(g,w,h,d,a,b)=>{cyl(g,b,w,h*.28,w,0,h*.14);const o=mesh(g,TOR,a,w,h*.72,.6,0,h*.64);};
const mush=(g,w,h,d,a,b)=>{cyl(g,b,w*.3,h*.6,w*.3,0,h*.3);mesh(g,DOME,a,w,h*.8,w,0,h*.6);};
const donut=(g,w,h,d,a,b)=>{box(g,b,w*.5,h*.12,d,0,h*.06);mesh(g,TOR,new THREE.MeshStandardMaterial({color:'#ffe2b8',emissive:'#ffb35c'}),w,h*.88,d*2,0,h*.56);};
const cfan=(g,w,h,d,a,b,it)=>{cyl(g,b,.04,h*.6,.04,0,h*.7);cyl(g,b,.22,h*.3,.22,0,h*.3);for(let i=0;i<4;i++){const t=i*1.571,o=box(g,a,w*.4,.015,.14,Math.cos(t)*w*.3,h*.3,-Math.sin(t)*w*.3);o.rotation.y=t;}if(it.light)mesh(g,DOME,screen,.24,.14,.24,0,h*.15).rotation.x=Math.PI;};
const aircon=(g,w,h,d,a,b)=>{box(g,a,w,h,d,0,h/2);box(g,b,w*.85,.025,.01,0,h*.18,d/2);box(g,b,w*.85,.006,.01,0,h*.7,d/2);};
const door=slide=>(g,it)=>{const{w,h}=it,m=mat(it.a,it.ca),k=mat('Chrome'),white=mat('White wood');for(const x of[-1,1])box(g,white,.06,h,.13,x*(w/2-.03),h/2,-.05);box(g,white,w,.06,.13,0,h-.03,-.05);
 const pw=slide?(w-.08)/2:w-.12,leaf=new THREE.Group();g.add(leaf);g.userData.leaf=leaf;leaf.position.set(slide?(it.ajar?pw/2:-pw/2):-pw/2,0,slide?-.07:-.05);if(!slide&&it.ajar)leaf.rotation.y=1.6;
 box(leaf,m,pw,h-.07,.04,slide?0:pw/2,(h-.07)/2);box(leaf,k,slide?.02:.12,slide?.25:.025,.04,slide?pw*.4:pw-.12,1,.04);if(slide)box(g,m,pw,h-.07,.04,pw/2,(h-.07)/2,-.02);};

// Catalogue: [category,name,width,height,depth,mount,builder,material1,material2,extra]
const C=[];const add=(cat,name,s,mount,fn,a='Natural wood',b='Matte black metal',x={})=>C.push({cat,name,s,mount,fn,a,b,x});
for(const[n,k,w,h,d]of[['Minimalist desk','min',1.4,.75,.7],['Standing desk','stand',1.5,1.05,.7],['L-shaped desk','l',1.6,.75,.65],['Gaming desk','game',1.6,.75,.75],['Office desk','office',1.6,.76,.75],['Floating desk','float',1.2,.75,.5],['Compact desk','compact',.9,.74,.55]])add('Furniture',n,[w,h,d],'floor',desk(k),k=='game'?'Black wood':'Dark walnut','Matte black metal',{top:1});
for(const[n,k,h]of[['Ergonomic chair','ergo',1.1],['Gaming chair','game',1.3],['Minimalist chair','min',.82],['Wooden chair','wood',.95]])add('Furniture',n,[.5,h,.5],'floor',chair(k),k=='wood'?'Light oak':k=='game'?'Leather':'Fabric',k=='wood'?'Light oak':'Matte black metal');
for(const[n,w]of[['Single bed',.95],['Double bed',1.45],['King bed',1.9]])add('Furniture',n,[w,.95,2.05],'floor',bed,'Light oak','Fabric');
add('Furniture','Wardrobe',[1.2,2.1,.6],'floor',cabinet(2,1),'White wood');add('Furniture','Bookshelf',[.9,1.8,.32],'floor',shelf(5,1),'Light oak','Fabric');add('Furniture','Bedside table',[.45,.5,.4],'floor',cabinet(1,2),'Light oak',undefined,{top:1});add('Furniture','Drawer cabinet',[.9,.85,.45],'floor',cabinet(2,3),'White wood',undefined,{top:1});add('Furniture','Storage cabinet',[1.2,.7,.4],'floor',cabinet(3,1),'Black wood',undefined,{top:1});add('Furniture','Sofa',[1.9,.85,.9],'floor',sofa,'Fabric');add('Furniture','Coffee table',[1,.42,.55],'floor',table,'Light oak',undefined,{top:1});
for(const[n,w,h,y,x]of[['Standard window',1.2,1.1,.95],['Floor-to-ceiling window',1.4,2.4,.05],['Full-width glass',3.6,2.3,.08,{panes:4}],['Sliding glass door',2,2.2,0,{panes:2}],['Multi-panel window',2.2,1.3,.8,{panes:4}],['Window with blinds',1.3,1.3,.9,{blinds:.5}],['Window with curtains',1.6,1.6,.7,{curtains:1}]])add('Windows',n,[w,h,.1],'window',null,'Matte black metal','Fabric',{y,frame:.05,glass:.2,panes:1,blinds:0,curtains:0,...x});
add('Electronics','Monitor on stand',[.6,.45,.2],'surface',monitor,'Matte black metal');add('Electronics','Single monitor arm',[.62,.36,.1],'arm',arm(1),'Matte black metal',undefined,{height:.35,reach:.18,tilt:0,side:0});add('Electronics','Dual monitor arm',[.55,.33,.1],'arm',arm(2),'Matte black metal',undefined,{height:.35,reach:.18,tilt:0,side:0});
add('Electronics','Laptop',[.34,.23,.24],'surface',laptop,'Brushed aluminium');add('Electronics','Desktop computer',[.2,.45,.45],'floor',speaker,'Matte black metal','Chrome',{top:1});add('Electronics','Television',[1.2,.75,.22],'surface',monitor,'Matte black metal');
for(const[n,w,h,d,f,a,b,cat]of[['Mechanical keyboard',.36,.045,.13,keys,'Matte black metal','White wood'],['Standard keyboard',.44,.025,.14,keys,'White metal','White wood'],['Mouse',.065,.035,.11,mouse,'Matte black metal'],['Mousepad',.28,.004,.24,slab,'Fabric'],['Desk mat',.85,.005,.38,slab,'Leather'],['Speaker',.13,.24,.14,speaker,'Black wood','Chrome'],['Headphones',.18,.2,.09,phones,'Leather'],['Headphone stand',.14,.28,.14,lamp,'Light oak'],['Desk organiser',.22,.11,.1,cabinet(3,1),'Light oak'],['Phone stand',.08,.12,.07,slab,'Brushed aluminium']])add('Desk Accessories',n,[w,h,d],'surface',f,a,b);
add('Wall Decorations','Picture frame',[.4,.5,.03],'wall',art(),'Black wood','Leather');add('Wall Decorations','Poster',[.6,.85,.01],'wall',art(),'White wood','Matte paint');add('Wall Decorations','Painting',[1.1,.7,.04],'wall',art(),'Natural wood','Fabric');add('Wall Decorations','Mirror',[.55,1.3,.04],'wall',art('mirror'),'Light oak');add('Wall Decorations','Slat panel',[1,1.8,.02],'wall',art('panel'),'Natural wood');add('Wall Decorations','Wall clock',[.34,.34,.04],'wall',clock,'White wood');add('Wall Decorations','Floating shelf',[.8,.04,.22],'wall',shelf(1),'Light oak');add('Wall Decorations','Wall television',[1.2,.7,.04],'wall',(g,w,h,d,a)=>{box(g,a,w,h,d,0,h/2);box(g,screen,w-.03,h-.03,.004,0,h/2,d/2);},'Matte black metal');
add('Decorations','Floor plant',[.5,1.2,.5],'floor',plant,'Matte paint','Fabric');add('Decorations','Desk plant',[.14,.24,.14],'surface',plant,'White wood','Fabric');add('Decorations','Vase',[.16,.3,.16],'surface',vase,'Matte paint');add('Decorations','Books',[.18,.09,.25],'surface',shelf(4),'Leather','Fabric');add('Decorations','Storage box',[.4,.28,.3],'floor',cabinet(1,1),'Fabric');add('Decorations','Cushion',[.42,.13,.38],'surface',mouse,'Fabric');add('Decorations','Rug',[2,.012,1.4],'floor',slab,'Fabric',undefined,{rug:1});
add('Lighting','Desk lamp',[.18,.45,.18],'surface',lamp,'Matte paint',undefined,{light:'#ffc580',power:1.5});add('Lighting','Floor lamp',[.35,1.6,.35],'floor',lamp,'Fabric',undefined,{light:'#ffc580',power:3});add('Lighting','Ceiling light',[.5,.08,.5],'ceiling',ceilingLamp,'White wood',undefined,{light:'#ffd9a8',power:6});add('Lighting','Wall lamp',[.18,.25,.14],'wall',vase,'Matte paint',undefined,{light:'#ffc580',power:1.5});add('Lighting','LED strip',[1.5,.02,.02],'wall',strip,'White metal',undefined,{light:'#8a7dff',power:2});
for(const[n,k,w,h]of[['Monstera','broad',.6,1.1],['Snake plant','snake',.35,.8],['Palm','palm',.8,1.5],['Succulent','succ',.18,.16],['Hanging plant','hang',.4,.9]])add('Decorations',n,[w,h,w],k=='succ'?'surface':k=='hang'?'ceiling':'floor',flora(k),'Matte paint','Fabric',{cb:'#4f8a3c'});
add('Furniture','Bladeless fan',[.3,1,.3],'floor',fan,'White metal','Brushed aluminium');add('Furniture','Five-drawer unit (Alex size)',[.36,.7,.58],'floor',cabinet(1,5),'White wood',undefined,{top:1});add('Furniture','Table top',[1.4,.034,.6],'surface',slab,'Light oak',undefined,{top:1,desk:1});
add('Furniture','Ceiling fan',[1.2,.35,1.2],'ceiling',cfan,'Natural wood');add('Lighting','Ceiling fan with light',[1.2,.35,1.2],'ceiling',cfan,'Natural wood',undefined,{light:'#ffd9a8',power:5});
add('Lighting','Mushroom lamp',[.24,.32,.24],'surface',mush,'Matte paint','White wood',{light:'#ffb870',power:1.5});add('Lighting','Donut lamp',[.28,.3,.08],'surface',donut,'Matte paint','White wood',{light:'#ffb870',power:1.5});
add('Lighting','Monitor backlight',[.5,.02,.02],'addon',strip,'Matte black metal',undefined,{flag:'back'});add('Lighting','Monitor light bar',[.45,.03,.03],'addon',strip,'Matte black metal',undefined,{flag:'bar'});
add('Wall Decorations','Air conditioner',[.9,.3,.2],'wall',aircon,'White wood','Matte black metal',{y:2.1});
add('Doors','Door',[.9,2.1,.1],'window',null,'Natural wood','Fabric',{door:door(false),y:0});add('Doors','Sliding door',[1.6,2.1,.1],'window',null,'Light oak','Fabric',{door:door(true),y:0});
for(const c of C){if(/desk|Table top/i.test(c.name)&&c.x.top)c.x.desk=1;if(c.name=='Desktop computer'){c.mount='surface';delete c.x.top;}if(c.name=='Bookshelf')Object.assign(c.x,{top:1,lv:5});if(['Floating shelf','Headphone stand'].includes(c.name))c.x.top=1;if(c.name=='Floor plant'){c.fn=flora('broad');c.x.cb='#4f8a3c';}if(c.name=='Desk plant'){c.fn=flora('succ');c.x.cb='#4f8a3c';}}
const hangPlant=(g,w,h,d,a,b,it)=>{cyl(g,a,w*.55,h*.6,d*.55,0,h*.3);for(let i=0;i<9;i++){const t=i*.698,c=Math.cos(t),n=Math.sin(t),low=it.y>.2?-h*(.8+(i%3)*.5):.02;
 for(let j=0;j<7;j++){const f=j/6,R=w*(.2+Math.min(f*2,1)*.3),y=f<.3?h*(.65+f*.5):h*.8+(low-h*.8)*(f-.3)/.7;leaf(g,b,w*.17,w*.11,c*R,y,n*R,t+j,-.6);}}};
const cart=(g,w,h,d,a,b)=>{for(let i=0;i<3;i++){const y=.015+i*(h-.03)/2;box(g,a,w,.02,d,0,y);for(const z of[-1,1])box(g,a,w,.06,.012,0,y+.03,z*d/2);}for(const x of[-1,1])for(const z of[-1,1]){box(g,b,.02,h,.02,x*w/2,h/2+.03,z*d/2);ball(g,mat('Matte black metal'),.06,.06,.06,x*w/2,.0,z*d/2);}};
const guitar=(g,w,h,d,a,b)=>{const k=mat('Matte black metal');for(const[y,r]of[[.24,1],[.45,.72]])cyl(g,a,w*r,d*.45,h*.28*r,0,h*y).rotation.x=Math.PI/2;cyl(g,k,w*.25,.01,w*.25,0,h*.34,d*.25).rotation.x=Math.PI/2;box(g,b,.055,h*.4,.03,0,h*.72);box(g,a,.09,h*.1,.03,0,h*.95);for(const x of[-1,1])box(g,k,.02,h*.2,d,x*w*.3,h*.07);box(g,k,w*.7,.02,.02,0,h*.12,d*.3);};
const faces={};const face=round=>faces[round]??=(()=>{const c=document.createElement('canvas');c.width=256;c.height=round?256:128;const x=c.getContext('2d');x.fillStyle='#0b0d10';x.fillRect(0,0,c.width,c.height);x.fillStyle='#7ff0e0';x.font='bold 76px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText('10:08',128,c.height/2);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshBasicMaterial({map:t});})();
const PLANE=new THREE.PlaneGeometry(1,1),DISC=new THREE.CircleGeometry(.5,32);
const rectClock=(g,w,h,d,a)=>{box(g,a,w,h,d,0,h/2);mesh(g,PLANE,face(false),w*.9,h*.85,1,0,h/2,d/2+.002);};
const roundClock=(g,w,h,d,a)=>{cyl(g,a,w,d,h,0,h/2).rotation.x=Math.PI/2;mesh(g,DISC,face(true),w*.9,h*.9,1,0,h/2,d/2+.002);};
const ledMirror=(g,w,h,d,a)=>{cyl(g,mat('Chrome'),w*.9,d,h*.9,0,h/2).rotation.x=Math.PI/2;mesh(g,TOR,glow('#fff0d2'),w,h,.15,0,h/2,d/2);};
C.splice(C.findIndex(c=>c.name=='Hanging plant'),1);
add('Decorations','Hanging plant',[.3,.25,.3],'surface',hangPlant,'Matte paint','Fabric',{cb:'#4f8a3c'});
add('Furniture','Rolling cart',[.45,.78,.3],'floor',cart,'White metal','White metal',{top:1,lv:3});
add('Decorations','Guitar on stand',[.38,1.05,.26],'floor',guitar,'Natural wood','Dark walnut');
add('Wall Decorations','Round LED mirror',[.7,.7,.04],'wall',ledMirror,'Chrome',undefined,{light:'#fff0d2',power:1.5});
for(const[n,sz,f]of[['Rectangle LED clock',[.24,.1,.06],rectClock],['Round LED clock',[.18,.18,.05],roundClock],['Cube LED clock',[.1,.1,.1],rectClock]])add('Decorations',n,sz,'surface',f,'White wood');
const riser=(g,w,h,d,a,b)=>{box(g,a,w,.025,d,0,h-.012);for(const x of[-1,1])box(g,b,.03,h-.025,d*.9,x*(w/2-.03),(h-.025)/2);};
const litMirror=(g,w,h,d,a)=>{box(g,glow('#fff0d2'),w,h,.008,0,h/2,-d/4);box(g,mat('Chrome'),w-.08,h-.08,d,0,h/2);};
const curtain=(g,w,h,d,a,b,it)=>{box(g,b,w+.08,.025,.025,0,h-.012);const o=it.open??.5,pw=w/2*(1-o*.75);for(const s of[-1,1])for(let i=0;i<7;i++)cyl(g,a,pw/6,h-.03,.05+(i%2)*.04,s*(w/2-(i+.5)*pw/7),(h-.03)/2);};
const arcLamp=(g,w,h,d,a,b)=>{const c=new THREE.QuadraticBezierCurve3(new THREE.Vector3(-w/2+.15,0,0),new THREE.Vector3(-w/2,h*1.35,0),new THREE.Vector3(w/2-.15,h*.82,0));const t=new THREE.Mesh(new THREE.TubeGeometry(c,24,.018,8),b);t.userData.own=true;t.castShadow=true;g.add(t);cyl(g,b,.3,.04,.3,-w/2+.15,.02);mesh(g,DOME,a,.3,.28,.3,w/2-.15,h*.82-.12);ball(g,glow('#ffd9a0'),.1,.06,.1,w/2-.15,h*.82-.11);g.userData.lamp=[w/2-.15,h*.82-.2,0];};
const donutLamp=(g,w,h)=>{const m=new THREE.MeshStandardMaterial({color:'#d9792b',emissive:'#b85410',emissiveIntensity:.55,roughness:.12});mesh(g,TOR,m,w,w,h*2.3,0,h*.54).rotation.x=Math.PI/2;cyl(g,mat('Natural wood'),w*.68,h*.14,w*.68,0,h*.07);};
Object.assign(C.find(c=>c.name=='Donut lamp'),{fn:donutLamp,s:[.3,.13,.3]});
add('Desk Accessories','Monitor shelf',[.8,.11,.24],'surface',riser,'Light oak','Matte black metal',{top:1});
add('Wall Decorations','Backlit rectangle mirror',[.6,1.3,.04],'wall',litMirror,'Chrome',undefined,{light:'#fff0d2',power:1.2});
add('Windows','Curtains',[1.8,2.4,.12],'wall',curtain,'Fabric','Matte black metal',{y:.05});
add('Lighting','Arc floor lamp',[1.1,1.8,.35],'floor',arcLamp,'Matte black metal','Brushed aluminium',{light:'#ffc580',power:3});
const rack=(g,w,h,d,a,b)=>{for(const x of[-1,1]){box(g,a,.03,h,.03,x*w/2,h/2);box(g,a,.04,.04,d,x*w/2,.02);}box(g,a,w,.03,.03,0,h-.015);box(g,a,w,.025,.025,0,.15);
 ['#e8e5df','#3d6fb5','#222426','#c0453e','#8d8a86','#4f8a3c','#d8c3a0'].forEach((c,i)=>{const x=-w/2+(i+1)*w/8,m=mat('Fabric',c),len=h*(.42+(i%3)*.06),y=h-.15;
 box(g,a,.006,.1,.006,x,h-.07);box(g,a,.012,.012,d*.75,x,y);box(g,m,.055,len,d*.65,x,y-len/2);for(const z of[-1,1])box(g,m,.045,len*.55,.06,x,y-len*.3,z*d*.37).rotation.x=-z*.18;});};
const beanBag=(g,w,h,d,a)=>{ball(g,a,w,h*.75,d,0,h*.34);ball(g,a,w*.75,h*.7,d*.55,0,h*.6,-d*.2);};
const roundRug=(g,w,h,d,a)=>{cyl(g,a,w,h,d,0,h/2);};
const showLight=(g,w,h,d,a)=>{box(g,a,w*.6,h,.02,0,h/2,-d/2+.01);box(g,a,.02,.02,d*.7,0,h*.8,-d*.15);box(g,a,w,.035,.05,0,h*.8,d*.3);box(g,glow('#fff0d2'),w*.92,.006,.035,0,h*.8-.021,d*.3);g.userData.lamp=[0,h*.75,d*.3];g.userData.spot=true;};
add('Furniture','Clothes rack',[1.1,1.6,.45],'floor',rack,'Matte black metal');
add('Furniture','Bean bag',[.85,.75,.85],'floor',beanBag,'Fabric');
add('Decorations','Circular rug',[1.6,.012,1.6],'floor',roundRug,'Fabric',undefined,{rug:1});
add('Lighting','Wall show light',[.4,.12,.22],'wall',showLight,'Matte black metal',undefined,{light:'#ffd9a8',power:4,y:1.9});
const partition=(g,w,h,d,a,b,it)=>{const m=it.glass?mat('Glass'):mat(S.wall,S.wallC),u=clamp(it.door??0,-w/2+.5,w/2-.5);if(it.glass)for(const y of[.02,h-.02])box(g,mat(it.a,it.ca),w,.04,.1,0,y);if(it.glass)for(let i=0,n=Math.ceil(w);i<=n;i++){const x=-w/2+i*w/n;if(it.solid||Math.abs(x-u)>.5)box(g,mat(it.a,it.ca),.04,h,.1,x,h/2);}
 const holes=S.items.filter(t=>t.wall==it.id).filter(t=>def(t.t).mount=='window').map(t=>{const c=(t.side||1)*t.u;return[c-t.w/2,c+t.w/2,t.y,t.y+t.h];});if(!it.solid)holes.push([u-.45,u+.45,0,2.1]);
 const cuts=(p,q,k)=>[...new Set([p,q,...holes.flatMap(o=>[o[k],o[k+1]])])].filter(v=>v>=p&&v<=q).sort((i,j)=>i-j),xs=cuts(-w/2,w/2,0),ys=cuts(0,h,2);
 for(let i=1;i<xs.length;i++)for(let j=1;j<ys.length;j++){const cx=(xs[i]+xs[i-1])/2,cy=(ys[j]+ys[j-1])/2;if(!holes.some(o=>cx>o[0]&&cx<o[1]&&cy>o[2]&&cy<o[3]))box(g,m,xs[i]-xs[i-1],ys[j]-ys[j-1],.08,cx,cy);}
 if(it.solid)return;
 const sub=new THREE.Group();sub.position.set(u,0,.05);g.add(sub);door(false)(sub,{w:.9,h:2.1,a:'Natural wood',ca:'',ajar:it.ajar});if(it.glass)sub.userData.leaf.children[0].material=m;};
add('Doors','Interior wall with door',[2.5,2.6,.08],'floor',partition,'Matte paint','Fabric',{door:0});add('Doors','Interior wall',[2,2.6,.08],'floor',partition,'Matte paint','Fabric',{solid:true});
const toilet=(g,w,h,d,a,b)=>{box(g,a,w,h*.45,d*.25,0,h*.72,-d*.37);cyl(g,a,w*.5,h*.45,d*.4,0,h*.22);cyl(g,a,w*.85,h*.14,d*.7,0,h*.49,d*.12);cyl(g,b,w*.65,.01,d*.52,0,h*.565,d*.12);};
const basin=(g,w,h,d,a,b)=>{box(g,a,w,h-.05,d,0,(h-.05)/2);box(g,mat('White wood'),w+.02,.05,d+.02,0,h-.025);cyl(g,mat('Brushed aluminium'),w*.5,.006,d*.7,0,h+.003,.03);box(g,b,.03,.18,.03,0,h+.09,-d*.35);box(g,b,.03,.025,.14,0,h+.18,-d*.22);};
const tub=(g,w,h,d,a)=>{box(g,a,w,.12,d,0,.06);for(const z of[-1,1])box(g,a,w,h,.07,0,h/2,z*(d/2-.035));for(const x of[-1,1])box(g,a,.09,h,d,x*(w/2-.045),h/2);box(g,mat('Glass'),w-.18,.01,d-.14,0,h*.65);};
const shower=(g,w,h,d,a,b)=>{box(g,mat('White wood'),w,.06,d,0,.03);box(g,mat('Glass'),.012,h-.1,d,w/2,h/2);for(const z of[-1,1])box(g,a,.025,h,.025,w/2,h/2,z*d/2);box(g,a,.025,h*.8,.025,0,h*.5,-d/2+.03);cyl(g,a,.22,.025,.22,0,h*.9,-d/2+.15);};
const stove=(g,w,h,d,a,b)=>{box(g,a,w,h,d,0,h/2);box(g,b,w*.8,h*.45,.01,0,h*.4,d/2);box(g,a,w*.7,.02,.03,0,h*.68,d/2+.02);for(const x of[-1,1])for(const z of[-1,1])cyl(g,b,w*.3,.012,d*.3,x*w*.23,h+.006,z*d*.23);};
const fridge=(g,w,h,d,a,b)=>{box(g,a,w,h,d,0,h/2);box(g,b,w,.012,.01,0,h*.62,d/2);for(const y of[.42,.78])box(g,b,.025,h*.22,.04,w*.38,h*y,d/2+.02);};
const island=(g,w,h,d,a,b)=>{box(g,a,w-.1,h-.05,d-.25,0,(h-.05)/2,-.1);box(g,b,w,.05,d,0,h-.025);for(let i=0;i<3;i++)box(g,mat('Chrome'),.2,.015,.02,(i-1)*w/3.3,h*.75,-d/2+.015);};
const stool=(g,w,h,d,a,b)=>{cyl(g,a,w,.06,d,0,h-.03);legs(g,b,w*.85,d*.85,h-.05,true);box(g,b,w*.75,.02,.02,0,h*.35,d*.35);};
const hood=(g,w,h,d,a)=>{box(g,a,w,h*.25,d,0,h*.12);box(g,a,w*.35,h*.75,d*.5,0,h*.62,-d*.25);};
const rail=(g,w,h,d,a)=>{box(g,a,w,.05,.07,0,h-.025);box(g,a,w,.03,.04,0,.08);const n=Math.max(2,Math.round(w/.14));for(let i=0;i<=n;i++)box(g,a,.018,h-.05,.018,-w/2+i*w/n,(h-.05)/2);};
for(const[cat,n,sz,fn,a,b,mount='floor',x]of[
['Bathroom','Toilet',[.42,.8,.68],toilet,'White wood','Brushed aluminium'],['Bathroom','Sink vanity',[.8,.85,.48],basin,'Light oak','Chrome'],['Bathroom','Bathtub',[1.7,.55,.75],tub,'White wood'],['Bathroom','Shower',[.9,2.1,.9],shower,'Chrome'],['Bathroom','Bathroom cabinet',[.4,1.7,.35],cabinet(1,3),'White wood','Chrome'],['Bathroom','Towel shelf',[.6,.3,.2],shelf(2),'Light oak','Fabric','wall'],
['Kitchen','Kitchen island',[1.6,.92,.9],island,'Matte paint','Light oak','floor',{top:1}],['Kitchen','Kitchen counter',[1.8,.9,.6],cabinet(3,2),'White wood','Matte black metal','floor',{top:1}],['Kitchen','Kitchen sink',[1.2,.9,.6],basin,'White wood','Chrome'],['Kitchen','Stove and oven',[.6,.9,.6],stove,'Brushed aluminium','Matte black metal'],['Kitchen','Fridge',[.75,1.85,.7],fridge,'Brushed aluminium','Matte black metal'],['Kitchen','Upper cabinets',[1.6,.7,.35],cabinet(4,1),'White wood','Chrome','wall',{y:1.45}],['Kitchen','Range hood',[.7,.8,.45],hood,'Brushed aluminium',undefined,'wall',{y:1.6}],['Kitchen','Bar stool',[.36,.68,.36],stool,'Leather','Matte black metal'],['Kitchen','Dining table',[1.6,.75,.9],table,'Natural wood','Matte black metal','floor',{top:1}],
['Balcony & Glass','Balcony railing',[2,1.05,.07],rail,'Matte black metal',undefined,'floor',{barrier:1}]])add(cat,n,sz,mount,fn,a,b,x);
add('Balcony & Glass','Glass wall',[2,2.6,.08],'floor',partition,'Matte black metal','Fabric',{solid:true,glass:1});add('Balcony & Glass','Glass wall with door',[2.5,2.6,.08],'floor',partition,'Matte black metal','Fabric',{door:0,glass:1});
add('Furniture','Wall cabinet',[.9,.6,.32],'wall',cabinet(2,1),'Light oak','Matte black metal',{y:1.4});
const def=n=>C.find(c=>c.name==n);

const make=(name,o={})=>{const d=def(name);return{id:Math.random().toString(36).slice(2),t:name,x:0,z:0,y:d.mount=='wall'?d.x.y??1.2:0,r:0,wall:0,u:0,w:d.s[0],h:d.s[1],d:d.s[2],a:d.a,b:d.b,ca:'',cb:'',...d.x,...o};};
const fresh=()=>({id:'p'+Date.now(),name:'My bedroom',W:4.2,L:4.8,H:2.6,floor:'Light oak',wall:'Matte paint',floorC:'',wallC:'#e6e0d6',ceil:false,base:true,grid:false,time:13,items:[make('Double bed',{x:-1.1,z:-1.3}),make('Minimalist desk',{x:1.72,z:.3,r:-90}),make('Ergonomic chair',{x:1,z:.3,r:90}),make('Floor-to-ceiling window',{wall:0,u:.9,y:.05}),make('Painting',{wall:3,u:0,y:1.3}),make('Ceiling light'),make('Door',{wall:2,u:-1})]});
const store=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return{}}};
const write=s=>{try{localStorage.setItem(KEY,JSON.stringify(s));return true}catch{alert('Could not save: browser storage is full or blocked.');return false}};
let S=Object.values(store()).pop()||fresh(), sel=null, past=[], future=[], dirty=false;

const view=$('#view'),R=new THREE.WebGLRenderer({antialias:true,powerPreference:'low-power'});R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.shadowMap.enabled=true;R.shadowMap.autoUpdate=false;view.append(R.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(45,1,.05,80),ctl=new OrbitControls(cam,R.domElement);ctl.maxDistance=20;
const hemi=new THREE.HemisphereLight('#fff','#8a7a68',1),sun=new THREE.DirectionalLight('#fff',2);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.001;Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7});scene.add(hemi,sun);
let root=new THREE.Group(),walls=[],objs=new Map(),queued=false;scene.add(root);
const draw=()=>{if(queued||document.hidden)return;queued=true;requestAnimationFrame(()=>{queued=false;cull();R.render(scene,cam);hud();});};
ctl.addEventListener('change',draw);document.addEventListener('visibilitychange',draw);
new ResizeObserver(()=>{const{clientWidth:w,clientHeight:h}=view;R.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();draw();}).observe(view);

grain.wrapS=grain.wrapT=THREE.RepeatWrapping;
const shape=()=>S.pts??=[[-S.W/2,-S.L/2],[S.W/2,-S.L/2],[S.W/2,S.L/2],[-S.W/2,S.L/2]];
const inner=()=>S.items.filter(i=>def(i.t).fn==partition);
const seg=(i,side=1)=>{if(typeof i=='string')return faceOf(S.items.find(k=>k.id==i),side);const p=shape(),a=p[i],b=p[(i+1)%p.length],len=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=len?(b[0]-a[0])/len:1,dz=len?(b[1]-a[1])/len:0;return{len,dx,dz,nx:-dz,nz:dx,x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,th:Math.atan2(-dz,dx)};};
const inside=(x,z)=>{let c=false;const p=shape();for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!=(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c;};
const spot=()=>{const p=shape(),x=p.reduce((a,v)=>a+v[0],0)/p.length,z=p.reduce((a,v)=>a+v[1],0)/p.length;if(inside(x,z))return[x,z];for(let i=0;i<p.length;i++){const g=seg(i),q=[g.x+g.nx*.5,g.z+g.nz*.5];if(g.len>.5&&inside(...q))return q;}return[x,z];};
const fits=(it,x,z)=>{const t=it.r*Math.PI/180,c=Math.cos(t),n=Math.sin(t);return[-1,1].every(i=>[-1,1].every(j=>{const a=i*it.w*.48,b=j*it.d*.48;return inside(x+a*c+b*n,z-a*n+b*c);}));};
function fit(it){const d=def(it.t),m=d.mount;if(d.fn==partition)it.h=S.H;if(m=='wall'||m=='window'){const own=inner().find(k=>k.id==it.wall);let g=own?seg(own.id,it.side):typeof it.wall=='number'&&it.wall<shape().length&&seg(it.wall);if(!g||!own&&g.len<it.w+.02){it.wall=shape().map((_,i)=>i).sort((a,b)=>seg(b).len-seg(a).len)[0];g=seg(it.wall);}it.w=Math.min(it.w,g.len-.02);it.h=Math.min(it.h,S.H-.02);it.u=clamp(it.u,-(g.len-it.w)/2,(g.len-it.w)/2);it.y=clamp(it.y,0,S.H-it.h);}
 else if(m!='arm'){const o=it.ok||spot(),good=[[it.x,it.z],[it.x,o[1]],[o[0],it.z],o,spot()].find(p=>fits(it,...p));if(good)[it.x,it.z]=good;it.ok=[it.x,it.z];}}
const foot=k=>{if(def(k.t).mount!='wall')return k;const g=seg(k.wall,k.side);return{x:g.x+g.dx*k.u+g.nx*k.d/2,z:g.z+g.dz*k.u+g.nz*k.d/2,r:g.th*180/Math.PI,w:k.w,d:k.d};};
const local=(it,x,z)=>{const f=foot(it),t=f.r*Math.PI/180,dx=x-f.x,dz=z-f.z;return[dx*Math.cos(t)-dz*Math.sin(t),dx*Math.sin(t)+dz*Math.cos(t)];};
const levels=k=>{const d=def(k.t),n=d.x.lv||1;if(!d.x.top)return[];return Array.from({length:n},(_,i)=>k.y+(n>1?.03+i*(k.h-.03)/(n-1):k.h));};
const under=(k,x,z)=>{const[a,b]=local(k,x,z);return Math.abs(a)<=k.w/2&&Math.abs(b)<=k.d/2;};
const rests=(k,it)=>{for(let n=0;k&&n<9;n++){if(k==it)return true;k=S.items.find(i=>i.id==k.on);}return false;};
function settle(it,y){let best={v:0};for(const k of S.items)if(!rests(k,it)&&under(k,it.x,it.z))levels(k).forEach((v,i)=>{if(v<=y+.06&&v>best.v)best={v,id:k.id,i};});it.on=best.id;it.lv=best.i;it.y=best.v;}
function place(it,done=new Set()){if(done.has(it))return;done.add(it);const m=def(it.t).mount;
 if(m=='surface'){const k=S.items.find(i=>i.id==it.on);if(k){place(k,done);if(under(k,it.x,it.z)){it.y=levels(k)[it.lv]??levels(k).at(-1);return;}}S.items.filter(i=>i!=it&&!rests(i,it)).forEach(i=>place(i,done));settle(it,k?99:it.y||99);}
 if(m=='floor')it.y=0;if(m=='ceiling')it.y=S.H-it.h;
 if(m=='arm'){const k=S.items.find(i=>i.id==it.desk);if(k){place(k,done);const t=k.r*Math.PI/180;it.along=clamp(it.along??0,-k.w/2+.05,k.w/2-.05);it.x=k.x+it.along*Math.cos(t)-k.d/2*Math.sin(t);it.z=k.z-it.along*Math.sin(t)-k.d/2*Math.cos(t);it.y=k.y+k.h;it.r=k.r;}}}
const locked=i=>S.lock||i?.lock;
const pics={};const picture=u=>pics[u]??=new THREE.MeshBasicMaterial({map:Object.assign(new THREE.TextureLoader().load(u,()=>draw()),{colorSpace:THREE.SRGBColorSpace})});
const glows={};const glow=c=>glows[c]??=new THREE.MeshBasicMaterial({color:c});
const hasScreen=t=>/monitor|Television|Laptop/i.test(t)&&def(t).mount!='addon';
function extras(g,it){if(!hasScreen(it.t))return;const list=[];g.traverse(o=>{if(o.material==screen)list.push(o)});for(const o of list){if(it.scrOff){o.material=mat('Matte paint','#0a0a0c');continue;}if(it.img)o.material=picture(it.img);if(it.t=='Laptop')continue;const p=o.parent,{x,y,z}=o.position,{x:w,y:h}=o.scale,c=it.glow||'#8a7dff';
 if(it.bar){box(p,mat('Matte black metal'),w*.8,.025,.04,x,y+h/2+.025,z+.01);box(p,glow('#fff1d0'),w*.76,.006,.02,x,y+h/2+.01,z+.02);}
 if(it.back){for(const k of[-1,1]){box(p,glow(c),w*.8,.015,.01,x,y+k*h*.38,z-.05);box(p,glow(c),.015,h*.75,.01,x+k*w*.4,y,z-.05);}const l=new THREE.PointLight(c,0,3,1.5);l.position.set(x,y,z-.14);l.userData.power=.8;p.add(l);}}}

function windowModel(g,it){if(def(it.t).x.door){def(it.t).x.door(g,it);if(it.mirror){const s=def(it.t).name=='Sliding door',w=s?(it.w-.08)/2:it.w-.12;box(s?g:g.userData.leaf,mat('Chrome'),w*.75,it.h*.78,.006,w/2,it.h*.52,s?.003:.023);}return;}const f=it.frame,fm=mat(it.a,it.ca),{w,h}=it;for(const y of[f/2,h-f/2])box(g,fm,w,f,.12,0,y,-.05);for(let i=0;i<=it.panes;i++)box(g,fm,f,h,.12,-w/2+f/2+i*(w-f)/it.panes,h/2,-.05);
 box(g,mat('Glass','',it.glass),w,h,.01,0,h/2,-.05);
 if(it.blinds)for(let y=h-.06;y>h*(1-it.blinds);y-=.08)box(g,mat('White wood'),w-.06,.05,.02,0,y,.02);
 if(it.curtains){const m=mat(it.b,it.cb);box(g,fm,w+.4,.025,.025,0,h+.03,.09);for(const s of[-1,1])for(let i=0;i<5;i++)cyl(g,m,.09,h,.07,s*(w/2+.13-i*.065),h/2,.08);}}

function rebuild(){root.traverse(o=>{if(o.isLine||o.userData.own)o.geometry.dispose()});scene.remove(root);root=new THREE.Group();scene.add(root);walls=[];objs.clear(); const p=shape(),xs0=p.map(v=>v[0]),zs=p.map(v=>v[1]),H=S.H;S.W=Math.max(...xs0)-Math.min(...xs0);S.L=Math.max(...zs)-Math.min(...zs);const{W,L}=S;
 const outline=new THREE.Shape(p.map(v=>new THREE.Vector2(v[0],-v[1])));
 const slabOf=(m,y)=>{const geo=new THREE.ExtrudeGeometry(outline,{depth:.08,bevelEnabled:false});geo.rotateX(-Math.PI/2);const o=new THREE.Mesh(geo,m);o.position.y=y;o.receiveShadow=true;o.userData.own=true;root.add(o);return o;};
 slabOf(mat(S.floor,S.floorC),-.08);const ceil=slabOf(mat('White wood'),H);ceil.castShadow=true;if(!S.ceil)ceil.material=ghost;
 for(let i=0;i<p.length;i++){const s0=seg(i),g=new THREE.Group(),len=s0.len;g.position.set(s0.x,0,s0.z);g.rotation.y=s0.th;root.add(g);
  const holes=S.items.filter(t=>t.wall==i&&def(t.t).mount=='window').map(t=>[t.u-t.w/2,t.u+t.w/2,t.y,t.y+t.h]);if(S.open?.includes(i))holes.push([-len/2,len/2,0,H]);
  const cuts=(a,b,k)=>[...new Set([a,b,...holes.flatMap(o=>[o[k],o[k+1]])])].filter(v=>v>=a&&v<=b).sort((m,n)=>m-n);
  const xs=cuts(-len/2,len/2,0),ys=cuts(0,H,2),parts=[];
  for(let x=1;x<xs.length;x++)for(let y=1;y<ys.length;y++){const cx=(xs[x]+xs[x-1])/2,cy=(ys[y]+ys[y-1])/2;if(len<.05||holes.some(o=>cx>o[0]&&cx<o[1]&&cy>o[2]&&cy<o[3]))continue;parts.push(box(g,mat(S.wall,S.wallC),xs[x]-xs[x-1],ys[y]-ys[y-1],.08,cx,cy,-.04));
   if(S.base&&ys[y-1]==0)parts.push(box(g,mat('White wood'),xs[x]-xs[x-1],.08,.015,cx,.04,.008));}
  parts.forEach(q=>{q.userData.wall=i;q.userData.m=q.material;});walls.push({g,n:[-s0.nx,-s0.nz],c:[s0.x,s0.z],parts,items:[]});}
 for(const it of S.items)fit(it);
 const done=new Set();S.items.forEach(i=>place(i,done));
 for(const it of S.items){const d=def(it.t),g=new THREE.Group();g.userData.id=it.id;g.userData.off=it.off;
  if(d.mount=='window')windowModel(g,it);else d.fn(g,it.w,it.h,it.d,mat(it.a,it.ca),mat(it.b,it.cb),it);extras(g,it);
  if(d.mount=='wall'||d.mount=='window'){g.position.set(it.u,it.y,d.mount=='wall'?it.d/2:0);g.rotation.z=d.mount=='wall'?it.r*Math.PI/180:0;if(typeof it.wall=='string'){const f=seg(it.wall,it.side),pv=new THREE.Group();pv.position.set(f.x,0,f.z);pv.rotation.y=f.th;pv.add(g);root.add(pv);}else{walls[it.wall].g.add(g);walls[it.wall].items.push(g);}}else{g.position.set(it.x,it.y+(d.x.rug?.002:0),it.z);g.rotation.y=it.r*Math.PI/180;root.add(g);}
  if(d.x.light){const p=g.userData.spot?new THREE.SpotLight(it.light,0,5,.65,.6,1.2):new THREE.PointLight(it.light,0,7,1.6);p.position.set(0,d.mount=='ceiling'?-.15:it.h*.8,d.mount=='wall'?.2:0);p.userData.power=it.power;if(g.userData.lamp)p.position.set(...g.userData.lamp);g.add(p);if(p.isSpotLight){p.target.position.set(0,p.position.y-2,p.position.z+.1);g.add(p.target);}
   if(it.off||S.lightsOff)g.traverse(o=>{if(o.isMesh&&(o.material.isMeshBasicMaterial||o.material.emissive?.getHex()))o.material=mat('White wood','#b9a58c');});}
  objs.set(it.id,g);}
 if(S.grid){const s=Math.ceil(Math.max(W,L));const gr=new THREE.GridHelper(s,s*4,'#777','#999');gr.position.y=.008;root.add(gr);}
 const o=objs.get(sel);if(o){scene.updateMatrixWorld();const h=new THREE.BoxHelper(o,'#e08a2e');root.add(h);}
 light();}
function cull(){for(const w of walls){const out=!walking&&(cam.position.x-w.c[0])*w.n[0]+(cam.position.z-w.c[1])*w.n[1]>0;w.parts.forEach(p=>p.material=out?ghost:p.userData.m);w.items.forEach(i=>i.visible=!out);}}
function light(){const t=S.time,day=clamp((20-t)/3,0,1)*clamp((t-5)/2,0,1),warm=clamp((t-15)/3,0,1);
 const glass=i=>def(i.t).mount=='window'&&!def(i.t).x.door,win=S.items.find(i=>glass(i)&&typeof i.wall=='number'),n=walls[win?.wall??0].n,across=0;
 sun.position.set(n[0]*7-n[1]*(13-t)*.5+across,7-warm*4.5,n[1]*7+n[0]*(13-t)*.5);sun.color.set('#fff6e8').lerp(new THREE.Color('#ff9440'),warm);sun.intensity=win?2.8*day:.6*day;
 const area=S.items.filter(glass).reduce((s,i)=>s+i.w*i.h,0);
 hemi.intensity=.25+day*(.6+Math.min(area,10)*.09);hemi.color.set('#eef3ff').lerp(new THREE.Color('#ffc18a'),warm);
 scene.background=new THREE.Color('#1b2233').lerp(new THREE.Color(warm>.5?'#e3b58f':'#d9d5ce'),day);
 root.traverse(o=>{if(o.userData.power!=null)o.intensity=(S.lightsOff?0:1)*(o.parent.userData.off?0:1)*o.userData.power*(1-day*.85);});
 R.shadowMap.needsUpdate=true;draw();}

const snap=()=>JSON.stringify(S);
function change(fn){past.push(snap());if(past.length>50)past.shift();future=[];fn();dirty=true;refresh();}
function hist(a,b){if(!a.length)return;b.push(snap());S=JSON.parse(a.pop());dirty=true;refresh();}
function refresh(){rebuild();panel();$('#name').value=S.name;$('#time').value=S.time;}
const cur=()=>S.items.find(i=>i.id==sel);
function remove(){if(!locked(cur()))change(()=>{S.items=S.items.filter(i=>i.id!=sel&&i.desk!=sel&&i.wall!==sel);sel=null;});}
function dupe(){const i=cur();if(i&&!locked(i))change(()=>{const c={...i,id:Math.random().toString(36).slice(2),x:i.x+.25,z:i.z+.25,u:i.u+.3,along:(i.along||0)+.3};S.items.push(c);sel=c.id;});}

function toggleWall(i){change(()=>{const o=S.open||[],g=seg(i),tag='rail'+i;if(o.includes(i)){S.open=o.filter(v=>v!=i);S.items=S.items.filter(t=>t.tag!=tag);}else{S.open=[...o,i];S.items=S.items.filter(t=>t.wall!==i||!/wall|window/.test(def(t.t).mount));S.items.push(make('Balcony railing',{tag,w:g.len-.08,r:g.th*180/Math.PI,x:g.x+g.nx*.06,z:g.z+g.nz*.06}));}sel=null;});}
function panel(){const P=$('#right'),it=cur(),o=it||S,d=it&&def(it.t);P.innerHTML=`<h3>${it?it.t:'Room'}</h3>`;
 const btn=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;P.append(b,' ');return b;};
 if(it){btn(it.lock?'Unlock this item':'Lock this item',()=>change(()=>it.lock=!it.lock));if(locked(it)){P.append(S.lock?' All furniture is locked. Use Unlock all.':'');return;}}
 const field=(label,key,type,opts,signs=['−','+'])=>{if(type=='number'||type=='color'){const l=document.createElement('div');l.className=type=='color'?'pal':'step';l.append(Object.assign(document.createElement('span'),{textContent:label}));
  if(type=='color')for(const c of['','#ffffff','#e6e0d6','#c9a678','#8a5a36','#222426','#8d8a86','#c0453e','#e08a2e','#e8c547','#4f8a3c','#2f7f7a','#3d6fb5','#8a7dff','#d97ba6','#ffc580']){const b=document.createElement('button');b.title=c||'Original';b.style.background=c||'';b.textContent=c?'':'×';b.onclick=()=>change(()=>o[key]=c);l.append(b);}
  else{const by={r:15,panes:1,power:.5,glass:.1,blinds:.1,tilt:5}[key]||.05;signs.forEach((t,i)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>change(()=>{const v=(+o[key]||0)+(i?by:-by);o[key]=+(opts?clamp(v,...opts):v).toFixed(2);});l.append(b);});}
  P.append(l);return;}const l=document.createElement('label');l.textContent=label;const e=document.createElement(type=='select'?'select':'input');
  if(type=='select')opts.forEach(v=>e.add(new Option(v,v)));else{e.type=type;if(type=='number'){e.step=.05;}}
  if(type=='checkbox')e.checked=o[key];else e.value=type=='number'?+(+o[key]||0).toFixed(2):o[key]||(type=='color'?MATS[o[key=='ca'?'a':key=='cb'?'b':key=='floorC'?'floor':'wall']]?.[0]||'#ffc580':o[key]);
  e.onchange=()=>{let v=type=='checkbox'?e.checked:type=='number'?+e.value:e.value;if(type=='number'&&opts)v=clamp(v,...opts);change(()=>{o[key]=v;if(key=='a')o.ca='';if(key=='b')o.cb='';if(key=='floor')o.floorC='';if(key=='wall'&&!it)o.wallC='';});};l.append(e);P.append(l);};
 const M=Object.keys(MATS);
 if(!it){btn(shaping?'Finish shape':'Edit room shape',()=>{shaping=!shaping;refresh();if(shaping){cam.position.set(0,Math.max(S.W,S.L)*2.2,.01);ctl.target.set(0,0,0);ctl.update();}draw();});
  if(shaping)P.append('Drag ✥ to push a wall, ● to move a corner, + to split a wall so one half can be pushed separately.');
  for(const[t,v]of[['Rectangle',[[-2,-2.4],[2,-2.4],[2,2.4],[-2,2.4]]],['L-shape',[[-2.5,-2.5],[2.5,-2.5],[2.5,0],[0,0],[0,2.5],[-2.5,2.5]]],['Entry hallway',[[-2,-3],[2,-3],[2,.5],[-.7,.5],[-.7,3],[-2,3]]]])btn(t,()=>change(()=>S.pts=v));field('Wall height','H','number',[2,4]);shape().forEach((_,i)=>btn((S.open?.includes(i)?'Restore':'Remove')+' wall '+(i+1),()=>toggleWall(i)));
  if(String(sel).startsWith('wall:')){const i=+sel.slice(5);const b=btn('Remove the wall you clicked (balcony)',()=>toggleWall(i));P.querySelector('h3').after(b);}
  field('Floor','floor','select',M);field('Floor colour','floorC','color');field('Wall material','wall','select',M);field('Wall colour','wallC','color');field('Baseboards','base','checkbox');
  const b=document.createElement('button');b.textContent='Reset room';b.onclick=()=>confirm('Reset this room to the default bedroom?')&&change(()=>{S={...fresh(),id:S.id,name:S.name};sel=null;});P.append(b);return;}
 const onWall=d.mount=='wall'||d.mount=='window';
 if(onWall){const l=shape().map((_,i)=>'Wall '+(i+1)),e=document.createElement('label');e.innerHTML='Which wall<select>'+l.map((n,i)=>`<option value="${i}">${n}`).join('')+'</select>';const s=e.querySelector('select');inner().forEach((k,n)=>s.add(new Option('My wall '+(n+1),k.id)));s.value=it.wall;s.onchange=()=>change(()=>it.wall=isNaN(s.value)?s.value:+s.value);P.append(e);if(typeof it.wall=='string')btn('Other side of wall',()=>change(()=>it.side=-(it.side||1)));field('Along wall','u','number');field('Height off floor','y','number');}
 else if(d.mount=='arm'){field('Along desk','along','number');field('Arm height','height','number',[.15,.7]);field('Distance from clamp','reach','number',[.05,.5]);if(it.t.startsWith('Single'))field('Arm sideways','side','number',[-.6,.6]);field('Screen tilt','tilt','number',[-30,30]);}
 else{field('Move sideways','x','number',null,['◀','▶']);field('Move back / forward','z','number',null,['▲','▼']);
  if(d.mount=='surface')for(const[t,k]of[['Up a shelf',1],['Down a shelf',-1]])btn(t,()=>change(()=>{const all=[0,...S.items.filter(s=>s!=it&&under(s,it.x,it.z)).flatMap(levels)].sort((a,b)=>a-b),next=k>0?all.find(v=>v>it.y+.01):all.filter(v=>v<it.y-.01).pop();if(next!=null)settle(it,next);}));}
 if(d.fn==partition&&!it.solid){field('Move door','door','number',null,['◀','▶']);btn(it.ajar?'Close door':'Open door',()=>change(()=>it.ajar=!it.ajar));}
 if(hasScreen(it.t)){btn(it.scrOff?'Turn screen on':'Turn screen off',()=>change(()=>it.scrOff=!it.scrOff));btn('Show a picture',()=>{const f=Object.assign(document.createElement('input'),{type:'file',accept:'image/*'});f.onchange=async()=>{try{const m=await createImageBitmap(f.files[0]),k=Math.min(1,512/Math.max(m.width,m.height)),c=Object.assign(document.createElement('canvas'),{width:m.width*k,height:m.height*k});c.getContext('2d').drawImage(m,0,0,c.width,c.height);change(()=>it.img=c.toDataURL('image/jpeg',.8));}catch{alert('That file could not be read as a picture.')}};f.click();});if(it.img)btn('Remove picture',()=>change(()=>delete it.img));
  if(it.t!='Laptop'){btn(it.bar?'Remove light bar':'Add light bar',()=>change(()=>it.bar=!it.bar));btn(it.back?'Remove backlight':'Add backlight',()=>change(()=>it.back=!it.back));if(it.back)field('Backlight colour','glow','color');}
  if(/Television/.test(it.t))btn(onWall?'Put on a stand':'Mount on wall',()=>change(()=>{if(onWall){Object.assign(it,{t:'Television',d:.22,y:99});return;}const all=[...shape().map((_,i)=>[i,1]),...inner().flatMap(k=>[[k.id,1],[k.id,-1]])].map(([wall,side])=>{const g=seg(wall,side),u=(it.x-g.x)*g.dx+(it.z-g.z)*g.dz,n=(it.x-g.x)*g.nx+(it.z-g.z)*g.nz;return{wall,side,u,d:n<0||g.len<it.w||S.open?.includes(wall)?99:Math.hypot(n,Math.max(0,Math.abs(u)-g.len/2))};}).sort((p,q)=>p.d-q.d)[0];Object.assign(it,{t:'Wall television',d:.04,y:1.1,wall:all.wall,side:all.side,u:all.u,on:null});}));}
 if(d.x.door){field('Width','w','number');field('Height','h','number');field('Door finish','a','select',Object.keys(MATS));field('Door colour','ca','color');}
 if(d.x.door){btn(it.ajar?'Close door':'Open door',()=>change(()=>it.ajar=!it.ajar));btn(it.mirror?'Remove mirror':'Add mirror',()=>change(()=>it.mirror=!it.mirror));btn('Delete',remove);return;}
 if(d.x.light)btn(it.off?'Turn light on':'Turn light off',()=>change(()=>it.off=!it.off));
 if(it.t=='Curtains')for(const[t,v]of[['Open more',.25],['Close more',-.25]])btn(t,()=>change(()=>it.open=clamp((it.open??.5)+v,0,1)));
 if(d.mount!='window'&&d.mount!='arm')field('Rotation (°)','r','number');
 field(d.mount=='arm'?'Screen width':'Width','w','number',[.03,9]);field(d.mount=='arm'?'Screen height':'Height','h','number',[.004,3.9]);if(d.mount!='window'&&d.mount!='arm')field('Depth','d','number',[.005,3]);
 field(d.mount=='window'?'Frame material':'Main material','a','select',M);field('Main colour','ca','color');
 if(d.mount=='window'){field('Frame thickness','frame','number',[.02,.15]);field('Glass opacity','glass','number',[0,.8]);field('Panels','panes','number',[1,8]);field('Blinds (0–1)','blinds','number',[0,1]);field('Curtains','curtains','checkbox');field('Curtain material','b','select',M);field('Curtain colour','cb','color');}
 else{field('Second material','b','select',M);field('Second colour','cb','color');}
 if(d.x.light){field('Light colour','light','color');field('Brightness','power','number',[0,15]);}
 for(const[t,f]of[['Duplicate',dupe],['Delete',remove]]){const b=document.createElement('button');b.textContent=t;b.onclick=f;P.append(b,' ');}}

function addItem(d){if(d.mount=='addon'){const k=cur()&&hasScreen(cur().t)?cur():S.items.find(i=>hasScreen(i.t)&&i.t!='Laptop');if(!k)return alert('Add a monitor or TV first.');if(locked(k))return alert('Unlock the screen first.');return change(()=>{k[d.x.flag]=true;sel=k.id;});}const it=make(d.name);if(d.mount=='arm'){const k=cur()&&def(cur().t).x.desk?cur():S.items.find(i=>def(i.t).x.desk);if(!k)return alert('Add a desk first. The arm clamps to its back edge.');it.desk=k.id;}
 if(d.mount=='surface'){const k=d.name=='Table top'?S.items.find(i=>i.t.startsWith('Five')):S.items.find(i=>def(i.t).x.desk);if(k){it.x=k.x;it.z=k.z;it.r=k.r;}settle(it,k?9:0);}
 if(d.mount=='window'){it.y=d.x.y;it.wall=0;}
 if(/wall|window/.test(d.mount)){const k=inner().find(k=>k.id==sel)||inner().find(k=>k.id==cur()?.wall);if(k){it.wall=k.id;it.side=cur()?.side||1;it.u=0;it.w=Math.min(it.w,k.w-.1);}else{const open=S.open||[];it.wall=String(sel).startsWith('wall:')?+sel.slice(5):shape().findIndex((_,i)=>!open.includes(i));}}change(()=>{S.items.push(it);sel=it.id;});}

// Thumbnails are rendered once, when a category is first opened.
function thumb(d){const s=new THREE.Scene(),g=new THREE.Group(),it=make(d.name);if(d.mount=='window')windowModel(g,it);else d.fn(g,it.w,it.h,it.d,mat(it.a),mat(it.b),it);s.add(g,new THREE.HemisphereLight('#fff','#666',2.5));
 const b=new THREE.Box3().setFromObject(g),c=b.getCenter(new THREE.Vector3()),r=b.getSize(new THREE.Vector3()).length();const k=new THREE.PerspectiveCamera(35,1,.01,50);k.position.set(c.x+r,c.y+r*.7,c.z+r*1.3);k.lookAt(c);
 const size=R.getSize(new THREE.Vector2());R.setSize(100,100,false);R.setClearColor('#e9e5de');R.render(s,k);const url=R.domElement.toDataURL();R.setSize(size.x,size.y,false);draw();return url;}
for(const cat of new Set(C.map(c=>c.cat))){const e=document.createElement('details');e.innerHTML=`<summary>${cat}</summary><div class="cards"></div>`;$('#left').append(e);
 e.ontoggle=()=>{const box=e.lastChild;if(!e.open||box.children.length)return;for(const d of C.filter(c=>c.cat==cat)){const b=document.createElement('button');b.title='Add '+d.name;b.innerHTML=`<img alt="" src="${thumb(d)}">${d.name}`;b.onclick=()=>addItem(d);box.append(b);}};}

const ray=new THREE.Raycaster(),floorPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0);let drag=null;
const aim=e=>{const r=R.domElement.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);};
const onWall=width=>{const faces=shape().map((_,i)=>({wall:i,side:1,...seg(i)})).filter(f=>!S.open?.includes(f.wall));for(const k of inner())for(const side of[1,-1])faces.push({wall:k.id,side,...faceOf(k,side)});return pick(ray.ray.origin,ray.ray.direction,faces.filter(f=>f.len>=width+.02),S.H);};
const owner=o=>{while(o&&!o.userData.id)o=o.parent;return o;};
R.domElement.addEventListener('pointerdown',e=>{if(e.button)return;aim(e);if(walking)return;const hit=ray.intersectObjects(root.children,true).find(h=>h.object.isMesh&&h.object.material!=ghost&&owner(h.object)?.visible!==false);const id=hit&&owner(hit.object)?.userData.id;sel=id||(hit?.object.userData.wall!=null?'wall:'+hit.object.userData.wall:null);
 if(id&&!locked(cur())){ctl.enabled=false;const it=cur();const p=new THREE.Vector3();ray.ray.intersectPlane(floorPlane.set(floorPlane.normal,-hit.point.y),p);drag={before:snap(),y:hit.point.y,dx:it.x-p.x,dz:it.z-p.z,moved:false,sx:e.clientX,sy:e.clientY};const w=/wall|window/.test(def(it.t).mount)&&onWall(0);if(w&&w.wall===it.wall)Object.assign(drag,{wall:w.wall,side:w.side,du:it.u-w.u,dy:it.y-w.y});}
 rebuild();panel();},true);
addEventListener('pointermove',e=>{if(!drag||(!drag.moved&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<5))return;drag.moved=true;aim(e);const it=cur(),m=def(it.t).mount;
 if(m=='wall'||m=='window'){const p=onWall(it.w);if(!p)return;if(drag.wall!==p.wall||drag.side!==p.side)Object.assign(drag,{wall:p.wall,side:p.side,du:0,dy:-it.h/2});it.wall=p.wall;it.side=p.side;it.u=p.u+drag.du;it.y=def(it.t).x.door?0:p.y+drag.dy;fit(it);}
 else if(m=='surface'){const h=ray.intersectObjects(root.children,true).find(h=>{const k=S.items.find(i=>i.id==owner(h.object)?.userData.id);return k&&k!=it&&def(k.t).x.top&&!rests(k,it);}),p=h?.point||ray.ray.intersectPlane(floorPlane.set(floorPlane.normal,0),new THREE.Vector3());if(!p)return;it.x=p.x;it.z=p.z;fit(it);settle(it,h?p.y:0);}
 else{const p=new THREE.Vector3();floorPlane.constant=-drag.y;if(!ray.ray.intersectPlane(floorPlane,p))return;const x=Math.round((p.x+drag.dx)*40)/40,z=Math.round((p.z+drag.dz)*40)/40;
  if(m=='arm'){const k=S.items.find(i=>i.id==it.desk);if(k)it.along=local(k,x,z)[0];}
  else{const ox=it.x,oz=it.z,riders=S.items.filter(i=>i!=it&&def(i.t).mount=='surface'&&rests(i,it));it.x=x;it.z=z;fit(it);riders.forEach(i=>{i.x+=it.x-ox;i.z+=it.z-oz;});}}
 rebuild();});
addEventListener('pointerup',()=>{if(drag?.moved){past.push(drag.before);future=[];dirty=true;panel();}drag=null;ctl.enabled=!walking;});

const home=()=>{cam.position.set(S.W*.55,S.H*2,S.L*1.35);ctl.target.set(0,.8,0);ctl.update();draw();};
$('#cam').onclick=home;$('#undo').onclick=()=>hist(past,future);$('#redo').onclick=()=>hist(future,past);
$('#grid').onclick=()=>change(()=>S.grid=!S.grid);$('#ceil').onclick=()=>change(()=>S.ceil=!S.ceil);
$('#time').oninput=e=>{S.time=+e.target.value;dirty=true;light();};
let anim=0;document.querySelectorAll('[data-hour]').forEach(b=>b.onclick=()=>{cancelAnimationFrame(anim);const from=S.time,to=+b.dataset.hour,t0=performance.now();past.push(snap());future=[];dirty=true;const step=t=>{const k=clamp((t-t0)/600,0,1);S.time=from+(to-from)*k;$('#time').value=S.time;light();if(k<1)anim=requestAnimationFrame(step);};anim=requestAnimationFrame(step);});
$('#name').onchange=e=>change(()=>S.name=e.target.value||'Untitled room');
function save(){const s=store();delete s[S.id];s[S.id]=S;cull();R.render(scene,cam);const c=Object.assign(document.createElement('canvas'),{width:240,height:150});c.getContext('2d').drawImage(R.domElement,0,0,240,150);S.pic=c.toDataURL('image/jpeg',.7);if(write(s)){dirty=false;$('#save').textContent='Saved';setTimeout(()=>$('#save').textContent='Save',1200);}}
$('#save').onclick=save;
$('#shot').onclick=()=>{cull();R.render(scene,cam);R.domElement.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=S.name+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);});};
$('#tl').onclick=()=>$('#left').classList.toggle('off');$('#tr').onclick=()=>$('#right').classList.toggle('off');
const load=p=>{if(dirty&&!confirm('Discard unsaved changes?'))return;S=p;sel=null;past=[];future=[];dirty=false;refresh();home();$('#dash').close();};
function dash(){const L=$('#list'),s=store();L.innerHTML='';for(const p of Object.values(s)){const row=document.createElement('div'),n=document.createElement('span');n.textContent=p.name;const im=new Image();if(p.pic)im.src=p.pic;im.alt=p.pic?p.name:'Save to see a preview';im.onclick=()=>load(p);row.append(im,n);
 for(const[t,f]of[['Open',()=>load(p)],['Duplicate',()=>{const c={...p,id:'p'+Date.now(),name:p.name+' copy'};s[c.id]=c;write(s);dash();}],['Delete',()=>{if(confirm(`Delete “${p.name}”?`)){delete s[p.id];write(s);dash();}}]]){const b=document.createElement('button');b.textContent=t;b.onclick=f;row.append(b);}L.append(row);}
 const plus=document.createElement('button');plus.textContent='+ New project';plus.className='plus';plus.onclick=()=>$('#new').click();L.append(plus);$('#new').hidden=true;if(!$('#dash').open)$('#dash').showModal();}
$('#open').onclick=dash;$('#new').onclick=()=>load(fresh());$('#close').onclick=()=>$('#dash').close();
addEventListener('keydown',e=>{if(walking||e.target.matches('input,select')||$('#dash').open)return;const k=e.key.toLowerCase(),c=e.ctrlKey||e.metaKey;
 if(c&&k=='z'){e.preventDefault();e.shiftKey?hist(future,past):hist(past,future);}else if(c&&k=='y'){e.preventDefault();hist(future,past);}else if(c&&k=='d'){e.preventDefault();dupe();}else if(c&&k=='s'){e.preventDefault();save();}
 else if(cur()&&!locked(cur())&&(k=='delete'||k=='backspace'))remove();else if(cur()&&!locked(cur())&&k=='r')change(()=>cur().r=(cur().r+15)%360);});
addEventListener('beforeunload',e=>{if(dirty)e.preventDefault();});
if(innerWidth<700)$('#right').classList.add('off');
const lightsBtn=()=>{const b=Object.assign(document.createElement('button'),{textContent:'Lights on/off',onclick:()=>change(()=>S.lightsOff=!S.lightsOff)});$('header').append(b);};lightsBtn();
// Drag handles
const hands={};let walking=false;
function handle(key,text,title,start){const b=hands[key]=Object.assign(document.createElement('button'),{textContent:text,title,className:'grip'});view.append(b);
 b.onpointerdown=e=>{e.preventDefault();const before=snap(),move=start(e);let moved=false;const mv=v=>{moved=true;move(v);rebuild();},up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);if(moved){past.push(before);future=[];dirty=true;panel();}};addEventListener('pointermove',mv);addEventListener('pointerup',up);};}
const size=(key,sign,axis)=>e=>{const it=cur(),from=it[key],p=e[axis];return v=>{it[key]=+clamp(from*(1+sign*(v[axis]-p)/150),.01,9).toFixed(3);fit(it);};};
handle('w','↔ Width','Drag sideways',size('w',1,'clientX'));handle('h','↕ Height','Drag up or down',size('h',-1,'clientY'));handle('d','⤢ Depth','Drag sideways',size('d',1,'clientX'));
const screenPos=p=>{const v=p.clone().project(cam);return{x:(v.x+1)/2*view.clientWidth,y:(1-v.y)/2*view.clientHeight,ok:v.z<1};};
handle('r','↻ Rotate','Hold and circle the mouse',e=>{const it=cur(),o=objs.get(sel),c=screenPos(new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3())),rect=view.getBoundingClientRect(),ang=v=>Math.atan2(v.clientY-rect.top-c.y,v.clientX-rect.left-c.x),a=ang(e),from=it.r;return v=>{it.r=Math.round(from-(ang(v)-a)*180/Math.PI);fit(it);};});
let shaping=false;const snapTo=v=>Math.round(v*10)/10;
const ground=v=>{aim(v);floorPlane.constant=0;return ray.ray.intersectPlane(floorPlane,new THREE.Vector3());};
function shapeHandles(i){
 handle('c'+i,'●','Drag corner',()=>v=>{const p=ground(v);if(p)shape()[i]=[snapTo(p.x),snapTo(p.z)];});
 handle('m'+i,'✥','Drag wall',e=>{const g=seg(i),j=(i+1)%shape().length,a=[...shape()[i]],b=[...shape()[j]],from=ground(e);return v=>{const p=ground(v);if(!p||!from)return;const k=snapTo((p.x-from.x)*g.nx+(p.z-from.z)*g.nz);shape()[i]=[a[0]+g.nx*k,a[1]+g.nz*k];shape()[j]=[b[0]+g.nx*k,b[1]+g.nz*k];};});
 const plus=hands['p'+i]=Object.assign(document.createElement('button'),{textContent:'+',title:'Split wall',className:'grip'});view.append(plus);
 plus.onclick=()=>change(()=>{const g=seg(i),m=[g.x,g.z];for(const t of S.items)if(['wall','window'].includes(def(t.t).mount)){if(t.wall>i)t.wall+=2;else if(t.wall==i){if(t.u>0){t.wall=i+2;t.u-=g.len/4;}else t.u+=g.len/4;}}shape().splice(i+1,0,[...m],[...m]);});}
handle('H','⇕ Wall height','Drag up or down',e=>{const from=S.H,y=e.clientY;return v=>S.H=+clamp(from+(y-v.clientY)/100,2,4).toFixed(2);});
function hud(){const it=cur(),o=it&&objs.get(sel),m=it&&def(it.t).mount;for(const b of Object.values(hands))b.hidden=true;if(walking)return;
 const put=(k,p)=>{const q=screenPos(p),b=hands[k];b.hidden=!q.ok;b.style.left=clamp(q.x,50,view.clientWidth-50)+'px';b.style.top=clamp(q.y,15,view.clientHeight-15)+'px';};
 if(o&&!locked(it)){const c=screenPos(new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()));['w','h','d','r'].filter(k=>!(k=='d'&&/window|arm/.test(m))&&!(k=='r'&&/window|arm/.test(m))).forEach((k,i)=>{const b=hands[k];b.hidden=!c.ok;b.style.left=clamp(c.x-135+i*90,45,view.clientWidth-45)+'px';b.style.top=clamp(c.y+70,15,view.clientHeight-15)+'px';});}
 else if(!it){const p=shape();put('H',new THREE.Vector3(p[0][0],S.H,p[0][1]));
  if(shaping)p.forEach((c,i)=>{if(!hands['c'+i])shapeHandles(i);const g=seg(i);put('c'+i,new THREE.Vector3(c[0],0,c[1]));if(g.len>.2){put('m'+i,new THREE.Vector3(g.x,0,g.z));if(g.len>.8)put('p'+i,new THREE.Vector3(g.x+g.dx*.35,0,g.z+g.dz*.35));}});}}
// Lock all and walk mode
const tool=(t,f)=>{const b=Object.assign(document.createElement('button'),{textContent:t,onclick:f});$('header').append(b);return b;};
const lockBtn=tool('Lock all',()=>{change(()=>S.lock=!S.lock);});
const keysDown=new Set();let yaw=0,pitch=0,last=0,loop=0,acc=0,P,prev,wasCeil;
const free=(x,z)=>[[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2]].every(([a,b])=>inside(x+a,z+b))&&!S.items.some(i=>blocks(i,x,z));
const blocks=(i,x,z)=>{if(def(i.t).fn!=partition&&!def(i.t).x.barrier)return false;const[a,b]=local(i,x,z),u=clamp(i.door??0,-i.w/2+.5,i.w/2-.5);const through=S.items.some(t=>{if(t.wall!==i.id||!def(t.t).x.door||!t.ajar)return false;const k=t.side||1,c=k*t.u;if(t.t!='Sliding door')return Math.abs(a-c)<t.w/2-.2;const pw=(t.w-.08)/2;return Math.abs(a-c+k*pw/2)<pw/2-.18;});return !through&&Math.abs(b)<.24&&Math.abs(a)<i.w/2+.2&&!(def(i.t).fn==partition&&!i.solid&&i.ajar&&Math.abs(a-u)<.27);};
const start=()=>{let p=spot();for(let k=0;k<400&&!free(...p);k++){const t=k*.7,R=k*.012;p=[spot()[0]+Math.cos(t)*R,spot()[1]+Math.sin(t)*R];}return p;};
const aimDot=Object.assign(document.createElement('div'),{className:'dot',textContent:'+  E',hidden:true});view.append(aimDot);
const isDoor=i=>def(i.t).x.door&&def(i.t).mount=='window'||def(i.t).fn==partition&&!i.solid;
function use(){ray.setFromCamera(new THREE.Vector2(),cam);const hit=ray.intersectObjects(root.children,true).find(h=>h.object.isMesh&&h.object.material!=ghost),id=hit&&hit.distance<3&&owner(hit.object)?.userData.id;
 const acts=i=>i&&(isDoor(i)||def(i.t).x.light||hasScreen(i.t));let it=S.items.find(i=>i.id==id);
 if(!acts(it)){const dir=cam.getWorldDirection(new THREE.Vector3());it=S.items.filter(isDoor).find(i=>{const o=objs.get(i.id),p=o.localToWorld(new THREE.Vector3(def(i.t).fn==partition?i.door??0:0,1.2,0)).sub(cam.position);return p.length()<1.6&&p.normalize().dot(dir)>.5;});}
 if(!it)return;if(isDoor(it)){it.ajar=!it.ajar;if(!free(cam.position.x,cam.position.z))it.ajar=true;}else if(def(it.t).x.light){if(S.lightsOff){S.lightsOff=false;it.off=false;}else it.off=!it.off;}else it.scrOff=!it.scrOff;
 dirty=true;rebuild();scene.updateMatrixWorld();look();}
const look=()=>{const a=acc/TICK,m=k=>prev[k]+(P[k]-prev[k])*a;cam.position.set(m('x'),EYE+m('y'),m('z'));cam.rotation.set(pitch,yaw,0,'YXZ');R.render(scene,cam);};
function step(t){if(!walking){loop=0;return;}const dt=clamp((t-last)/1000,0,.1);last=t;acc+=dt;const k=c=>keysDown.has(c);
 yaw+=(k('ArrowLeft')-k('ArrowRight'))*1.8*dt;pitch=clamp(pitch+(k('ArrowUp')-k('ArrowDown'))*1.4*dt,-1.55,1.55);
 while(acc>=TICK){acc-=TICK;prev={...P};tick(P,{f:k('KeyW'),b:k('KeyS'),l:k('KeyA'),r:k('KeyD'),jump:k('Space'),sneak:k('ShiftLeft'),sprint:k('KeyR')},yaw,free,S.H);}
 look();loop=keysDown.size||!P.ground||Math.hypot(P.vx,P.vz)>.002?requestAnimationFrame(step):0;}
const walkBtn=tool('Walk mode',()=>{walking=!walking;walkBtn.textContent=walking?'Exit walk mode':'Walk mode';walkBtn.blur();keysDown.clear();aimDot.hidden=!walking;ctl.enabled=!walking;
 for(const e of document.querySelectorAll('aside,header>*'))if(e!=walkBtn)e.style.display=walking?'none':'';
 if(walking){sel=null;shaping=false;wasCeil=S.ceil;S.ceil=true;yaw=pitch=acc=0;P=player(...start());prev={...P};cam.fov=70;cam.updateProjectionMatrix();rebuild();hud();look();R.domElement.requestPointerLock?.();}
 else{document.exitPointerLock?.();S.ceil=wasCeil;cam.fov=45;cam.updateProjectionMatrix();refresh();home();}});
addEventListener('keydown',e=>{if(!walking)return;if(e.code=='Escape')return walkBtn.click();if(e.code=='KeyE'){if(!e.repeat)use();return;}if(/^(Key[WASDR]|Arrow|Space|ShiftLeft)/.test(e.code)){e.preventDefault();keysDown.add(e.code);if(!loop){last=performance.now();acc=0;prev={...P};loop=requestAnimationFrame(step);}}});
addEventListener('keyup',e=>keysDown.delete(e.code));addEventListener('blur',()=>keysDown.clear());
R.domElement.addEventListener('click',()=>{if(walking&&!document.pointerLockElement)R.domElement.requestPointerLock?.();});
addEventListener('mousemove',e=>{if(!walking||!(document.pointerLockElement||e.buttons&1))return;yaw-=e.movementX*.0022;pitch=clamp(pitch-e.movementY*.0022,-1.55,1.55);look();});
const old=refresh;refresh=()=>{old();lockBtn.textContent=S.lock?'Unlock all':'Lock all';};
const menu=$('#dash');menu.showModal=()=>document.body.classList.add('home');menu.close=()=>document.body.classList.remove('home');Object.defineProperty(menu,'open',{get:()=>document.body.classList.contains('home')});
$('#open').textContent='Home';$('#open').onclick=()=>{shaping=false;save();dash();};$('#close').remove();
$('#new').onclick=()=>{load(fresh());save();};
const at=(n,x,z,r=0,o={})=>make(n,{x,z,r,...o}),lite=(x,z)=>at('Ceiling light',x,z),part=(x,z,w,r=0,door=0)=>at('Interior wall with door',x,z,r,{w,door}),rect=(w,l)=>[[-w/2,-l/2],[w/2,-l/2],[w/2,l/2],[-w/2,l/2]];
const entry=(wall,u=0)=>make('Door',{wall,u}),win=(wall,u=0)=>make('Standard window',{wall,u,y:.95});
const wl=(x,z,w,r=0)=>at('Interior wall',x,z,r,{w}),gw=(x,z,w)=>at('Glass wall with door',x,z,0,{w}),bath=(x,z)=>[at('Toilet',x,z),at('Sink vanity',x+.9,z)];
const TEMPLATES={
'Compact studio and bath':()=>[rect(5,4),[part(-1.5,0,2),wl(-.5,-1,2,90),...bath(-2.05,-1.6),at('Double bed',1.5,-.9),at('Kitchen counter',-1.4,1.65,180),at('Fridge',0,1.6,180),entry(1,1.2),win(0,1.4),lite(1,0),lite(-1.5,-1)]],
'Balcony apartment':()=>[rect(9,7),[part(3.25,-1,2.5),wl(2,-2.25,2.5,90),part(-1,-1.75,3.5,90),wl(-2.75,0,3.5),gw(0,2.2,8.96),at('Balcony railing',0,3.42,0,{w:8.9}),...bath(2.6,-3.1),at('Shower',3.95,-2.4,-90),at('King bed',-2.8,-2.4),at('Kitchen island',1,.2),at('Kitchen counter',.4,-3.15),at('Sofa',-2.6,1.4,180),entry(1,.8),win(0,-2.7),lite(-2.7,-1.7),lite(3.2,-2.2),lite(0,1),lite(0,2.9)],[2]],
'L-shaped family home':()=>[[[-5,-4],[5,-4],[5,1],[1,1],[1,4],[-5,4]],[part(-3.25,-.5,3.5),wl(-1.5,-2.25,3.5,90),part(-.25,-1.5,2.5),wl(1,-2.5,3,90),part(3,-1,4),...bath(-1,-3.6),at('Bathtub',.5,-2.5,-90),at('Double bed',-3.5,-2.9),at('Single bed',4,-2.9),at('Dining table',-2.8,1.5),at('Fridge',-4.5,3.6,180),at('Stove and oven',-3.7,3.6,180),at('Kitchen counter',-2.4,3.6,180),at('Sofa',3,.4,180),entry(4,-2),win(0,-2.5),lite(-3,-2),lite(-.3,-2.8),lite(3,-2.5),lite(-2,1.5)]],
'T-shaped loft':()=>[[[-4.5,-3],[4.5,-3],[4.5,0],[1.5,0],[1.5,4],[-1.5,4],[-1.5,0],[-4.5,0]],[part(-1.5,-1.5,3,90),part(2,-1.5,3,90),...bath(2.7,-2.6),at('Shower',3.9,-.7,-90),at('King bed',-3.2,-1.9),at('Sofa',.2,-2.4),at('Kitchen island',0,1.3,90),at('Kitchen counter',-1.15,2.6,90),entry(4),win(0,0),lite(-3,-1.5),lite(3.2,-1.5),lite(.2,-1.5),lite(0,2.5)]],
'Corridor house':()=>[rect(10,6),[part(-3.25,-.6,3.5),part(-.25,-.6,2.5),part(3,-.6,4),wl(-1.5,-1.8,2.4,90),wl(1,-1.8,2.4,90),part(-2.5,.6,5),part(1,.6,2),part(3.5,.6,3),wl(0,1.8,2.4,90),wl(2,1.8,2.4,90),...bath(-.9,-2.6),at('Bathtub',0,-1.3),at('Toilet',1,2.6,180),at('Double bed',-3.3,-1.9),at('Single bed',4,-1.9),at('Kitchen counter',-3,2.65,180),at('Fridge',-4.5,2.6,180),at('Sofa',3.5,2.5,180),entry(3),win(0,-3),lite(-3.2,-1.8),lite(-.25,-1.8),lite(3,-1.8),lite(-2.5,1.8),lite(1,1.8),lite(3.5,1.8),lite(0,0)]]};
const oldDash=dash;dash=()=>{oldDash();for(const[n,f]of Object.entries(TEMPLATES)){const b=Object.assign(document.createElement('button'),{textContent:'House template: '+n,className:'plus'});b.onclick=()=>{const[pts,items,open]=f();load({...fresh(),name:n,pts,items,open});save();};$('#list').append(b);}};
refresh();home();dash();
