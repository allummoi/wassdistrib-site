(async()=>{
/* ==================== À REMPLIR : vraies mesures du briquet, en millimètres ==================== */
const MESURES={avecEmbout:29,sansEmbout:23.4,diametre:8.2}; // PROVISOIRE : proportions relevées sur la photo du vrai briquet, taille à confirmer à la règle
/* ============================================================================================== */
const $=i=>document.getElementById(i),root=document.documentElement;
const mix=(a,b,k)=>a+(b-a)*k,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=k=>k*k*(3-2*k),seg=(p,a,b)=>clamp((p-a)/(b-a));
const NOMS=['noir','or','argent','bleu','rouge'],boutons=[...$('picker').children];

/* ---------- Le son suit l'image : l'arrivée « cinéma » et le clic-cloc du branchement ---------- */
// aucun fichier audio ; rien ne joue tant que le téléphone ne l'autorise pas (il faut avoir touché l'écran)
const FX=(()=>{
  let c=null,on=true,salle=null,passage=null,direct=null;try{on=localStorage.getItem('allummoi-son')!=='off'}catch{}
  const cree=()=>{if(c)return;c=new(window.AudioContext||window.webkitAudioContext)();c.onstatechange=()=>paint()};
  const unlock=()=>{try{cree();if(c.state!=='running')c.resume()}catch{}};
  for(const e of['pointerdown','touchend','click','keydown'])addEventListener(e,unlock,{passive:true});
  const ok=()=>on&&c?.state==='running';
  // une grande pièce douce, pour que le « boum » respire
  const piece=()=>{if(salle)return salle;const mix=c.createGain(),lim=c.createDynamicsCompressor(),env=c.createGain(),conv=c.createConvolver(),n=c.sampleRate*1.6|0,b=c.createBuffer(2,n,c.sampleRate),bruit=c.createBuffer(1,c.sampleRate,c.sampleRate),d=bruit.getChannelData(0);
    for(let k=0;k<2;k++){const o=b.getChannelData(k);let y=0;for(let i=0;i<n;i++){y+=.25*(Math.random()*2-1-y);o[i]=y*(1-i/n)**3.2}}for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;conv.buffer=b;
    lim.threshold.value=-8;lim.ratio.value=8;lim.attack.value=.002;lim.release.value=.12;mix.gain.value=.326;env.gain.value=.3;mix.connect(lim).connect(c.destination);mix.connect(env).connect(conv).connect(lim);const sec=c.createGain();sec.gain.value=.326;sec.connect(lim);return salle={mix,sec,bruit}};
  const voie=(pan,vers)=>{const g=c.createGain(),p=c.createStereoPanner?.();g.gain.value=.0001;if(p){p.pan.value=pan;g.connect(p).connect(vers)}else g.connect(vers);return{g,p}};
  const osc=(type,f,t,d,vers)=>{const o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.start(t);o.stop(t+d);o.connect(vers);return o};
  const note=(vers,type,f0,f1,t,d,v,att,pan=0)=>{const{g}=voie(pan,vers);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+d);osc(type,f0,t,d+.02,g).frequency.exponentialRampToValueAtTime(f1,t+Math.max(att,d*.5))};
  const eteint=p=>{if(!p)return;p.gain.setTargetAtTime(0,c.currentTime,.03);setTimeout(()=>p.disconnect(),300)};
  const coupe=()=>{eteint(passage);passage=null},coupeDirect=()=>{eteint(direct);direct=null};
  // l'installation (son 2A) : un passage grave et doux qui traverse, un petit toc, un choc rond
  const passe=(m,t,d,v,f0,f1,de,a,pic)=>{const{g,p}=voie(de,m),s=c.createBufferSource(),f=c.createBiquadFilter();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+d*pic);g.gain.exponentialRampToValueAtTime(.0001,t+d);p?.pan.setValueAtTime(de,t);p?.pan.linearRampToValueAtTime(a,t+d);s.buffer=salle.bruit;s.loop=true;f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d*pic);f.frequency.exponentialRampToValueAtTime(f0,t+d);s.connect(f).connect(g);s.start(t);s.stop(t+d)};
  // le briquet tourne : un « whoosh » grave, rond et court : l'air monte vite, passe, et retombe ; tout se joue sous 600 Hz
  const whoosh=(m,t,v,D=.72)=>{const N=96,E=new Float32Array(N),F=new Float32Array(N),H=new Float32Array(N),pic=.41;for(let i=0;i<N;i++){const u=i/(N-1),dB=u<pic?-46*(1-u/pic)**1.25:-58*((u-pic)/(1-pic))**1.0;E[i]=i===0||i===N-1?0:v*10**(dB/20);F[i]=u<pic?430-90*(u/pic):340*(110/340)**((u-pic)/(1-pic));H[i]=u<pic?170-60*(u/pic):110*(35/110)**((u-pic)/(1-pic))}
    {const g=c.createGain(),o=c.createOscillator();g.gain.setValueAtTime(.0001,t+D*.3);g.gain.exponentialRampToValueAtTime(v*.055,t+D*.47);g.gain.exponentialRampToValueAtTime(.0001,t+D*.85);o.frequency.setValueAtTime(75,t);o.frequency.exponentialRampToValueAtTime(42,t+D*.8);o.connect(g).connect(m);o.start(t+D*.3);o.stop(t+D*.86)}
    for(const x of[-1,1]){const g=c.createGain(),h=c.createBiquadFilter(),l=c.createBiquadFilter(),l2=c.createBiquadFilter(),p=c.createStereoPanner?.()||c.createGain(),s=c.createBufferSource();s.buffer=salle.bruit;s.loop=true;h.type='highpass';h.Q.value=.6;l.type='lowpass';l2.type='highshelf';l.Q.value=.9;l2.gain.value=-5;l2.frequency.value=900;
      g.gain.value=0;g.gain.setValueCurveAtTime(E,t,D);l.frequency.setValueCurveAtTime(F,t,D);h.frequency.setValueCurveAtTime(H,t,D);p.pan?.setValueAtTime(x*.35-.4,t);p.pan?.linearRampToValueAtTime(x*.35+.4,t+D);
      s.connect(h).connect(l).connect(l2).connect(g).connect(p).connect(m);s.start(t,x>0?.15:.62);s.stop(t+D)}};
  // une pastille qui se pose : un petit « pouf » rond et mat
  const pouf=(m,t,v,pan=0)=>{const p=c.createStereoPanner?.()||c.createGain(),g=c.createGain(),o=c.createOscillator(),b=c.createGain(),l=c.createBiquadFilter(),n=c.createBufferSource();if(p.pan)p.pan.value=pan;p.connect(m);g.connect(p);b.connect(p);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.007);g.gain.exponentialRampToValueAtTime(.0001,t+.15);o.frequency.setValueAtTime(235,t);o.frequency.exponentialRampToValueAtTime(115,t+.09);o.connect(g);o.start(t);o.stop(t+.16);
    b.gain.setValueAtTime(.0001,t);b.gain.exponentialRampToValueAtTime(v*.9,t+.005);b.gain.exponentialRampToValueAtTime(.0001,t+.07);l.type='lowpass';l.frequency.value=650;n.buffer=salle.bruit;n.connect(l).connect(b);n.start(t,.3);n.stop(t+.08)};
  const ARRIVEE={
    // la spirale se dessine, puis les 8 pastilles se posent (mêmes instants que l'animation)
    spirale(m,t){whoosh(m,t+.1,3.4,1.25);for(let n=0;n<8;n++)pouf(m,t+1.84+n*.115,n===7?.62:.4,n%2?.35:-.35)},
    pastille:(m,t)=>pouf(m,t,.4),
    couleur:(m,t)=>whoosh(m,t+.68,4.5),
    glisse:(m,t)=>passe(m,t,1.5,1.51,200,560,.6,0,.5),
    languette(m,t){note(m,'sine',210,105,t,.13,.55,.004);note(m,'triangle',420,210,t,.05,.165,.002)},
    tel:(m,t)=>passe(m,t,1.7,1.8,140,480,.7,0,.6),
    choc(m,t){note(m,'sine',140,58,t,.5,.75,.006);note(m,'triangle',230,115,t,.22,.225,.005)},
    fin(m,t){note(m,'sine',110,55,t,1.3,.5,.02);note(m,'triangle',146.8,146.8,t,1.3,.1,.05,-.3);note(m,'triangle',220,220,t,1.3,.08,.05,.3)},
    monte(m,t){const{g}=voie(0,m),f=c.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(140,t);f.frequency.exponentialRampToValueAtTime(700,t+.93);f.connect(g);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.4,t+.9);g.gain.exponentialRampToValueAtTime(.0001,t+.98);for(const x of[-9,0,9])osc('sawtooth',73.4,t,1,f).detune.value=x;osc('sawtooth',110,t,1,f)},
    boum(m,t){note(m,'sine',130,49,t,1.1,.8,.008);note(m,'triangle',220,98,t,.7,.3,.006);for(const a of[.45,.82])note(m,'sine',165,82,t+a,.2,.28,.008)},
    file(m,t){const{g,p}=voie(-.6,m),s=c.createBufferSource(),f=c.createBiquadFilter();g.gain.setValueAtTime(.02,t);g.gain.exponentialRampToValueAtTime(.6,t+.42);g.gain.exponentialRampToValueAtTime(.0001,t+.62);p?.pan.linearRampToValueAtTime(.6,t+.62);s.buffer=salle.bruit;f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(180,t);f.frequency.exponentialRampToValueAtTime(800,t+.62);s.connect(f).connect(g);s.start(t);s.stop(t+.62)},
    pose(m,t){note(m,'sine',150,62,t,.7,.7,.006);note(m,'triangle',246,123,t,.4,.2,.006);[146.8,220,293.7].forEach((f,i)=>note(m,'triangle',f,f,t,1.7,.13,.03,(i-1)*.4))}};
  return{entendu:false,unlock,coupe,coupeDirect,
    direct(n){if(!ok())return;const{sec}=piece();if(!direct){direct=c.createGain();direct.connect(sec)}ARRIVEE[n](direct,c.currentTime)},
    arrivee(n){if(!ok())return;if(n==='boum')this.entendu=true;const{mix}=piece();if(!passage){passage=c.createGain();passage.connect(mix)}ARRIVEE[n](passage,c.currentTime)},
    clic(){if(!ok())return;const t=c.currentTime,coup=(a,f0,f1,d,v,type='sine')=>{const g=c.createGain();g.gain.setValueAtTime(.0001,t+a);g.gain.exponentialRampToValueAtTime(v,t+a+.002);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(c.destination);osc(type,f0,t+a,d+.01,g).frequency.exponentialRampToValueAtTime(f1,t+a+d*.45)};
      coup(0,1500,800,.022,.2,'triangle');coup(.07,520,210,.05,.2,'triangle');coup(.072,340,150,.13,.42)},
    // le compteur des bureaux de tabac : « tic tic tic », puis « ti-ting ! »
    tic(){if(!ok())return;piece();const t=c.currentTime,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=salle.bruit;f.type='bandpass';f.frequency.value=4200;f.Q.value=2;g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.0001,t+.03);s.connect(f).connect(g).connect(c.destination);s.start(t,Math.random()*.8,.04)},
    ting(){if(!ok())return;const t=c.currentTime;for(const[a,p,v]of[[0,.8,1],[.13,1.07,1.1]])for(const[f,n,d]of[[2400,.18,1.1],[6620,.07,.5],[12960,.03,.25]]){const g=c.createGain();g.gain.setValueAtTime(.0001,t+a);g.gain.linearRampToValueAtTime(n*v,t+a+.005);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(c.destination);osc('sine',f*p,t+a,d+.02,g)}},
    pret:()=>c?c.resume():Promise.reject(),
    get actif(){return ok()},get on(){return on},set on(v){on=v;if(!v){coupe();coupeDirect()}try{localStorage.setItem('allummoi-son',v?'on':'off')}catch{}}};
})();
window.SON=FX; // la spirale des icônes est dans index.html
const paint=()=>{const a=!!FX.actif;$('snd').setAttribute('aria-pressed',a);$('snd').setAttribute('aria-label',a?'Couper les bruitages':'Activer les bruitages')};
// premier appui en haut de page : le film d'ouverture repart, cette fois avec le son
let rejoue=null;$('snd').onclick=()=>{if(!FX.entendu&&rejoue&&scrollY<60){FX.on=true;FX.entendu=true;FX.pret().then(()=>{paint();rejoue()}).catch(()=>{});return}
  FX.on=!FX.on;paint()};paint();
// écran « Monte le son ! » : le même appui met (ou coupe) le son et fait partir le film du début
const bienv=$('bienv');if(bienv){let parti=false;const entre=son=>{if(parti)return;parti=true;try{localStorage.setItem('allummoi-accueil','1')}catch{}
    // le son est débloqué tout de suite, pendant l'appui ; le film part quand le bleu s'ouvre
    FX.on=son;if(son){FX.unlock();FX.pret().catch(()=>{})}
    const iris=document.createElement('div');iris.className='iris';iris.innerHTML='<b></b>';iris.style.setProperty('--d',Math.ceil(Math.hypot(innerWidth,innerHeight)/9));document.body.append(iris);
    setTimeout(()=>{root.classList.add('sec');root.classList.remove('bienvenue');paint();rejoue?.();setTimeout(()=>root.classList.remove('sec'),120);iris.classList.add('ouvre');setTimeout(()=>iris.remove(),650)},400)};
  for(const b of bienv.querySelectorAll('button'))b.onclick=()=>entre(b.dataset.son==='1');
  if(root.classList.contains('bienvenue')){bienv.focus({preventScroll:true});addEventListener('keydown',e=>{if(e.key==='Escape'&&!parti)entre(false)})}}
const presse=i=>boutons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));

/* ---------- Version simple : mêmes textes, images actuelles ---------- */
const simple=()=>{root.classList.remove('film','intro','claque');
  boutons.forEach((b,i)=>b.onclick=()=>{presse(i);$('pick').src=`images/allummoi-mini-briquet-electrique-${NOMS[i]}.webp`;$('pick').alt=`Mini briquet USB-C ALLUM’MOI coloris ${NOMS[i]}, avec sa mini dragonne`})};

if(!root.classList.contains('film'))simple();
else try{film(window.T3||await import('https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js'))}catch(e){console.error(e);simple()}

function film(T){
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),art=$('art'),go=$('go'),canvas=$('scene');
  const R=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
  R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.15;
  // 1 unité = 1 pixel de l'écran ; chaque objet est ensuite mis à l'échelle en pixels par mm
  const S=new T.Scene(),D=1700,cam=new T.PerspectiveCamera(30,1,200,5000);cam.position.z=D;
  { // studio : grands panneaux lumineux reflétés par le métal
    const e=new T.Scene();e.background=new T.Color('#120e2a');
    const p=(col,i,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(col).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
    p('#fff',9,0,10,3,16,3);p('#fff',5,-3,4,10,18,1.6);p('#fff',2.5,-10,2,3,3,8);p('#b9a6f0',3,2,-3,-10,16,6);p('#ffd9b0',2.2,2,-8,6,16,3);
    S.environment=new T.PMREMGenerator(R).fromScene(e,.03).texture;
  }
  const key=new T.DirectionalLight('#fff',1.6);S.add(key);
  // orientation « studio » du premier essai, gardée telle quelle
  const AZ=.62,EL=.42,qCam=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(V(-Math.sin(AZ)*Math.cos(EL),Math.sin(EL),Math.cos(AZ)*Math.cos(EL)),V(),V(0,1,0))).invert();
  const qHero=qCam.clone().multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),.13));

  const X=V(1),Y=V(0,1),Z=V(0,0,1),nX=V(-1),nZ=V(0,0,-1);
  const basis=(o,x,y,z)=>{o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));return o};
  const std=o=>new T.MeshStandardMaterial(o);
  // Textures calculées pixel par pixel : jamais de canvas 2D, car Safari y ajoute du bruit (petits points colorés)
  const tex=(w,h,f,srgb=true)=>{const d=new Uint8Array(w*h*4);for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k+=4){const c=f(i+.5,h-j-.5);d[k]=c[0];d[k+1]=c[1];d[k+2]=c[2];d[k+3]=c[3]}
    const t=new T.DataTexture(d,w,h);if(srgb)t.colorSpace=T.SRGBColorSpace;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t};
  const pill=(w,h,r=h/2)=>{const s=new T.Shape(),a=w/2-r,b=h/2-r;s.absarc(-a,-b,r,Math.PI,1.5*Math.PI);s.absarc(a,-b,r,1.5*Math.PI,2*Math.PI);s.absarc(a,b,r,0,.5*Math.PI);s.absarc(-a,b,r,.5*Math.PI,Math.PI);return s};

  /* ---------- Téléphone (port USB-C à l'origine) ---------- */
  const P=new T.Group();S.add(P);
  {
    const W=72,H=150,box=basis(new T.Mesh(new T.ExtrudeGeometry(pill(W-3,H-3,10),{depth:5,bevelSize:1.5,bevelThickness:1.5,bevelSegments:5,curveSegments:16}),std({color:'#4a4760',metalness:.7,roughness:.6,envMapIntensity:.55})),Z,X,Y);
    box.position.set(H/2,-2.5,0);
    const s=basis(new T.Mesh(new T.ShapeGeometry(pill(68.6,146.6,11),20),new T.MeshBasicMaterial({color:'#0d0b16',toneMapped:false})),Z,X,Y);s.position.set(H/2,4.05,0); // écran noir uni : ni bandes, ni reflet
    const dark=new T.MeshBasicMaterial({color:'#050409'}),rim=std({color:'#8d86b8',metalness:1,roughness:.25});
    const face=(sh,m,x,z)=>{const o=basis(new T.Mesh(new T.ShapeGeometry(sh,16),m),Z,Y,nX);o.position.set(x,0,z);P.add(o)};
    face(pill(10.4,4.3),rim,-.04,0);face(pill(9.5,3.5),dark,-.09,0);
    const dot=new T.Shape().absarc(0,0,.75,0,7);for(const k of[-1,1])for(let i=0;i<4;i++)face(dot,dark,-.05,k*(12+i*3));
    // reflet de vitre : deux traits blancs en diagonale, doux sur les bords ; « d » les fait glisser
    const vitre=basis(new T.Mesh(new T.ShapeGeometry(pill(68.6,146.6,11),20),new T.ShaderMaterial({uniforms:{d:{value:-34},f:{value:1}},transparent:true,depthWrite:false,toneMapped:false,
      vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 v;uniform float d,f;float trait(float q,float l){return smoothstep(-l,-l+2.2,q)*(1.-smoothstep(l-2.2,l,q));}void main(){float q=v.y*.8+v.x*.6-d;float a=trait(q,8.5)*.2+trait(q-15.,2.6)*.13;a*=.55+.45*smoothstep(-34.,34.,v.x);gl_FragColor=vec4(vec3(1.),a*f);}'})),Z,X,Y);vitre.position.set(H/2,4.75,0);vitre.name='vitre';vitre.renderOrder=3;
    P.add(box,s,vitre);
  }

  /* ---------- Briquet, construit à partir de MESURES ---------- */
  const B=MESURES.sansEmbout,PL=MESURES.avecEmbout-B,r=MESURES.diametre/2,COL=2.6,MID=(B-PL)/2;
  const L=new T.Group(),I=new T.Group();I.position.x=MID;L.add(I);S.add(L); // L : centre du briquet ; I : collerette à x=0
  const metal={A:{value:new T.Color()},B:{value:new T.Color()},E:{value:0}};
  let cercle,hole;const ledM=new T.MeshBasicMaterial({color:'#0a0806',toneMapped:false}),ledPos=V(),ledNoir=new T.Color('#0a0806'),ledBlanc=new T.Color('#ffffff');
  const coil=new T.MeshBasicMaterial({color:'#4b4544',toneMapped:false}),plate=new T.MeshBasicMaterial({transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false});
  {
    const lathe=(pts,m)=>{const o=new T.Mesh(new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),80),m);o.rotation.z=-Math.PI/2;I.add(o)};
    const grain=new Float32Array(256*128).fill(168);for(let n=0;n<750;n++){const x=Math.random()*256|0,y0=Math.random()*128|0,l=20+Math.random()*90,c=Math.random()<.5?255:60,a=Math.random()*.16;for(let q=0;q<l;q++){const k=((y0+q)%128|0)*256+x;grain[k]+=(c-grain[k])*a}}
    const brush=tex(256,128,(x,y)=>{const g=grain[(y|0)*256+(x|0)];return[g,g,g,255]},false);brush.wrapS=brush.wrapT=T.RepeatWrapping;
    const m=std({color:'#fff',metalness:1,roughness:.5,roughnessMap:brush});
    // la nouvelle couleur balaie le métal de la résistance vers l'embout
    m.onBeforeCompile=s=>{s.uniforms.cA=metal.A;s.uniforms.cB=metal.B;s.uniforms.cE=metal.E;
      s.vertexShader='varying float vL;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=position.y;');
      s.fragmentShader='varying float vL;uniform vec3 cA,cB;uniform float cE;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>\ndiffuseColor.rgb*=mix(cB,cA,smoothstep(cE-1.5,cE+1.5,vL+${B.toFixed(2)}));`)};
    lathe([[r-1.1,-B+1.8],[r-1.1,-B+.7],[r-1,-B+.3],[r-.8,-B+.05],[r-.4,-B],[r-.1,-B+.2],[r,-B+.6],[r,-B+1],[r,-COL-.3],[r,-COL-.2],[r-.3,-COL+.1]],m);
    lathe([[r-.3,-COL],[r+.05,-COL+.05],[r+.15,-COL+.3],[r+.15,-.35],[r,-.1],[r-.3,0],[r-.4,0],[0,0]],std({color:'#17161b',roughness:.5}));
    const plug=basis(new T.Mesh(new T.ExtrudeGeometry(pill(6.6,2.2),{depth:PL-.2,bevelSize:.1,bevelThickness:.15,curveSegments:12}),std({color:'#d4d6dc',metalness:1,roughness:.26})),nZ,Y,X);I.add(plug);
    const mouth=basis(new T.Mesh(new T.ShapeGeometry(pill(5.7,1.4)),new T.MeshBasicMaterial({color:'#0a0a0c'})),nZ,Y,X);mouth.position.x=PL+.02;I.add(mouth);
    // LED : petit trou noir au repos (place relevée sur la photo), grand point blanc une fois branché
    const led1=(m,d)=>{const o=new T.Mesh(new T.CircleGeometry(1,32),m);o.position.set(-COL-(B-COL)*.36,(r+d)*Math.sin(.75),(r+d)*Math.cos(.75));o.rotation.x=-.75;I.add(o);return o};
    cercle=led1(new T.MeshBasicMaterial({color:'#08070a'}),.2);hole=led1(ledM,.27);ledPos.copy(hole.position);ledPos.y*=1.12;ledPos.z*=1.12;
    const disc=(q,m,x)=>{const o=basis(new T.Mesh(new T.CircleGeometry(q,48),m),Z,Y,nX);o.position.x=x;I.add(o)};
    disc(r-1.05,std({color:'#1b1718',roughness:.8,envMapIntensity:.5}),-B+1.7);
    plate.map=tex(64,64,(x,y)=>{const q=clamp(Math.hypot(x-32,y-32)/32),k=q**2.5;return[mix(224,58,k),mix(42,4,k),mix(8,0,k),255]});disc(r-1.1,plate,-B+1.62);
    for(const a of[0,Math.PI]){const pts=[];for(let i=0;i<=90;i++){const k=i/90,q=.25+(r-1.75)*k,t=a+k*Math.PI*4.2;pts.push(V(-B+1.4,q*Math.sin(t),q*Math.cos(t)))}
      I.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),170,.19,8),coil))}
  }
  const light=tex(128,128,(x,y)=>{const q=clamp(1-Math.hypot(x-64,y-64)/63);return[255,255,255,190*q*q*(3-2*q)*q]});
  const sprite=()=>new T.Sprite(new T.SpriteMaterial({map:light,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:0,toneMapped:false}));
  const halo=sprite();halo.material.color.set('#ff3208');halo.position.x=-B-1;halo.material.depthTest=false;halo.renderOrder=2;I.add(halo);
  const eclat=sprite();eclat.material.color.set('#eaf2ff');eclat.position.copy(ledPos);eclat.scale.setScalar(7.5);I.add(eclat);
  const aura=sprite();aura.renderOrder=-1;S.add(aura);
  const ember=new T.PointLight('#ff3a10',0,0,1);ember.position.x=-B-3;I.add(ember);
  const arrows=[0,1,2].map(()=>{const s=new T.Shape([[0,2],[1.2,2],[2.8,0],[1.2,-2],[0,-2],[1.6,0]].map(p=>new T.Vector2(...p)));const m=new T.Mesh(new T.ShapeGeometry(s),new T.MeshBasicMaterial({color:'#fadc4a',transparent:true,toneMapped:false}));S.add(m);return m});

  /* ---------- Mini dragonne : vraie petite corde simulée, avec gravité et inertie ---------- */
  const steel=std({color:'#c9c4bd',metalness:1,roughness:.22}),N=8,CLIP=6.5,CORDE=20,lugL=V(-COL/2,-r-.4,r*.35);
  const ring=new T.Mesh(new T.TorusGeometry(1.7,.32,10,28),steel),clip=new T.Mesh(new T.CylinderGeometry(.95,.95,4,20),steel);S.add(ring,clip);
  const rope=Array.from({length:N},()=>({x:0,y:0,ox:0,oy:0})),lug=V(),SEG=44,RAD=6;
  const cordG=new T.BufferGeometry(),cordP=new Float32Array((SEG+1)*RAD*3),cordN=new Float32Array(cordP.length);
  {const ix=[];for(let i=0;i<SEG;i++)for(let j=0;j<RAD;j++){const a=i*RAD+j,b=i*RAD+(j+1)%RAD;ix.push(a,b,a+RAD,b,b+RAD,a+RAD)}cordG.setIndex(ix);cordG.setAttribute('position',new T.BufferAttribute(cordP,3));cordG.setAttribute('normal',new T.BufferAttribute(cordN,3))}
  const cord=new T.Mesh(cordG,std({color:'#15141a',roughness:.7,side:T.DoubleSide}));cord.frustumCulled=false;S.add(cord);
  const lens=i=>i===0?CLIP:CORDE/(N-2);
  let ready=false,rest=0,sCorde=0;
  const stepRope=(dt,s)=>{
    const jump=Math.hypot(lug.x-rope[0].x,lug.y-rope[0].y);if(jump>vh*.3||Math.abs(lug.y)>H/2+60)ready=false; // hors de l'écran, la dragonne reste droite
    if(!ready||jump>700){let y=lug.y;rope.forEach((p,i)=>{p.x=p.ox=lug.x;p.y=p.oy=y;y-=lens(i)*s});ready=true;sCorde=s}
    const z=s/(sCorde||s),ax=rope[0].x,ay=rope[0].y;sCorde=s;for(const p of rope){p.x=ax+(p.x-ax)*z;p.y=ay+(p.y-ay)*z;p.ox=ax+(p.ox-ax)*z;p.oy=ay+(p.oy-ay)*z} // la corde change de taille avec le briquet
    const n=Math.max(1,Math.min(6,Math.round(dt*120))),h=dt/n,x0=rope[0].x,y0=rope[0].y,drag=Math.exp(-3*h);
    for(let k=1;k<=n;k++){
      for(let i=1;i<N;i++){const p=rope[i],vx=(p.x-p.ox)*drag,vy=(p.y-p.oy)*drag;p.ox=p.x;p.oy=p.y;p.x+=vx;p.y+=vy-3000*h*h}
      rope[0].x=mix(x0,lug.x,k/n);rope[0].y=mix(y0,lug.y,k/n);
      for(let q=0;q<10;q++)for(let i=0;i<N-1;i++){const a=rope[i],b=rope[i+1],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,e=(d-lens(i)*s)/d;if(i===0){b.x-=dx*e;b.y-=dy*e}else{a.x+=dx*e*.5;a.y+=dy*e*.5;b.x-=dx*e*.5;b.y-=dy*e*.5}}
    }
  };
  const drawRope=s=>{
    const a=rope[0],b=rope[1],an=Math.atan2(b.x-a.x,a.y-b.y),z=lug.z+1.2*s;
    ring.position.set(mix(a.x,b.x,.16),mix(a.y,b.y,.16),lug.z);ring.rotation.set(0,.5,an);ring.scale.setScalar(s);
    clip.position.set(mix(a.x,b.x,.64),mix(a.y,b.y,.64),z);clip.rotation.set(0,0,an);clip.scale.setScalar(s);
    // les deux brins de la boucle suivent la corde simulée
    const at=u=>{const k=Math.sin(Math.PI*clamp(u)),f=1+k*(N-2),i=Math.min(N-2,Math.floor(f)),t=f-i,p=rope[i],q=rope[i+1],o=rope[Math.max(1,i-1)],e=rope[Math.min(N-1,i+2)];
      const cr=c=>.5*(2*p[c]+(q[c]-o[c])*t+(2*o[c]-5*p[c]+4*q[c]-e[c])*t*t+(3*p[c]-o[c]-3*q[c]+e[c])*t*t*t),dv=c=>.5*((q[c]-o[c])+2*(2*o[c]-5*p[c]+4*q[c]-e[c])*t+3*(3*p[c]-o[c]-3*q[c]+e[c])*t*t),dx=dv('x'),dy=dv('y'),d=Math.hypot(dx,dy)||1;
      const w=(u<.5?1:-1)*s*(.45+2.9*Math.sin(Math.PI*Math.min(1,k*.62+.02))**1.4)*Math.sqrt(Math.max(0,1-k**6));return[cr('x')+dy/d*w,cr('y')-dx/d*w]};
    for(let i=0;i<=SEG;i++){const u=i/SEG,p=at(u),q=at(Math.min(1,u+.004)),o=at(Math.max(0,u-.004)),dx=q[0]-o[0],dy=q[1]-o[1],d=Math.hypot(dx,dy)||1;
      for(let j=0;j<RAD;j++){const t=j/RAD*Math.PI*2,c=Math.cos(t),k=(i*RAD+j)*3,nx=-dy/d*c,ny=dx/d*c,nz=Math.sin(t);cordN[k]=nx;cordN[k+1]=ny;cordN[k+2]=nz;cordP[k]=p[0]+nx*.48*s;cordP[k+1]=p[1]+ny*.48*s;cordP[k+2]=z+nz*.48*s}}
    cordG.attributes.position.needsUpdate=cordG.attributes.normal.needsUpdate=true;
  };

  /* ---------- Mesures de la page ---------- */
  const el={hero:$('hero'),prob:$('prob'),val:$('pourquoi'),prod:$('produit'),inst:$('installation')},pin=el.prod.querySelector('.pin');
  const M={};let copie=null,dpr=Math.min(devicePixelRatio||1,2),W=0,H=0,vh=0;
  const measure=()=>{
    W=root.clientWidth;H=canvas.clientHeight;vh=pin.clientHeight;
    const taille=W+'x'+H+'x'+dpr,neuve=taille!==M.taille;M.taille=taille; // ouvrir une question de la FAQ ne redessine pas la 3D
    if(neuve){R.setPixelRatio(dpr);R.setSize(W,H,false)}if(neuve&&copie){copie.dispose();copie=flouU.t.value=new T.FramebufferTexture(canvas.width,canvas.height)}cam.aspect=W/H;cam.fov=2*Math.atan(H/2/D)*180/Math.PI;cam.updateProjectionMatrix();
    for(const k in el){const b=el[k].getBoundingClientRect();M[k]={top:b.top+scrollY,h:b.height}}
    M.art={w:art.clientWidth,h:art.clientHeight};
    const doc=e=>{const b=e.getBoundingClientRect();return{x:b.left+b.width/2,y:b.top+scrollY+b.height/2,top:b.top+scrollY,left:b.left,w:b.width,h:b.height}};
    M.artD=doc(art);{const p=el.prod.querySelector('.pin').getBoundingClientRect().top,b=$('stage').getBoundingClientRect();M.stage={x:b.left+b.width/2,y:b.top-p+b.height/2}}
    {const p=el.inst.querySelector('.pin').getBoundingClientRect().top,b=$('instage').getBoundingClientRect();M.instage={x:b.left+b.width/2,y:b.top-p,w:b.width,h:b.height}}
    M.s=Math.min(W,vh*.72)/50;              // taille du briquet dans le film (px par mm)
    M.sh=Math.min(M.art.w,M.art.h*1.15)/60; // dans l'accueil, à la même échelle que le téléphone
    M.sc=Math.min($('stage').clientWidth*.62,$('stage').clientHeight*.95)/MESURES.avecEmbout;
    $('regle').style.width=MESURES.avecEmbout*M.sc*.86+'px';
    M.mi=M.prod.top-vh*1.05; // le briquet passe de l'accueil aux coloris, hors de l'écran
    M.K=cles();
  };
  addEventListener('resize',measure);document.fonts?.ready.then(measure);

  /* ---------- Trajet du briquet : une suite de poses le long du défilement ---------- */
  const E=new T.Euler(),pose=(x,y,s,rz,ry=.55,rx=0)=>({x:x-W/2,y:H/2-y,s,q:new T.Quaternion().setFromEuler(E.set(rx,ry,rz,'ZYX'))});
  const blend=(a,b,k)=>({x:mix(a.x,b.x,k),y:mix(a.y,b.y,k),z:mix(a.z||0,b.z||0,k),s:a.s*(b.s/a.s)**k,q:a.q.clone().slerp(b.q,k)});
  // position à l'écran, déduite du défilement (sy) sans interroger la page
  let sy=scrollY;const colle=k=>Math.max(M[k].top-sy,Math.min(0,M[k].top+M[k].h-vh-sy));
  const pr=(k,p)=>M[k].top+p*(M[k].h-vh);
  // le briquet part avec l'accueil, laisse la place aux textes, et revient aux coloris
  const cles=()=>[[0,heroPose],[M.mi-1,heroPose],[M.mi,couleurPose],[pr('prod',1),couleurPose]];
  const place=y=>{const K=M.K;if(y<=K[0][0])return K[0][1]();for(let i=1;i<K.length;i++)if(y<K[i][0])return blend(K[i-1][1](),K[i][1](),ease((y-K[i-1][0])/(K[i][0]-K[i-1][0])));return K.at(-1)[1]()};

  /* ---------- Scène 3 : un tour complet par coloris ---------- */
  const TEINTE=['#26262c','#e6a21c','#d3d7de','#1d5fe0','#d0121f'].map(c=>new T.Color(c)),LUEUR=['#8f8ab8','#e0a818','#c4cede','#1f5cf0','#e01c2c'].map(c=>new T.Color(c));
  // Le défilement (ou un bouton) choisit la couleur ; le tour, lui, dure toujours 2 secondes, même si on défile très vite.
  const ORDRE=[2,3,4,0,1],DUREE=2;let prodP=0,coul=2,tourne=null,force=null;
  const tour=()=>tourne?{i:tourne.i,de:tourne.de,k:clamp((clock-tourne.t)/DUREE)}:{i:coul,de:coul,k:1};
  const couleurPose=()=>{const x=M.stage.x,y=M.stage.y+colle('prod'),t=tour(),p=pose(x,y-(W<820?48:40),M.sc*(1+.12*Math.sin(Math.PI*t.k)),.42,.5);
    p.q.premultiply(new T.Quaternion().setFromAxisAngle(Y,ease(t.k)*Math.PI*2));return p};
  const couleurs=()=>{
    if(force&&(Math.abs(ys-force.top)<3||clock-force.t>2.5))force=null;
    if(tourne&&clock-tourne.t>=DUREE)tourne=null;
    if(ys<M.prod.top-vh){coul=2;tourne=null;return}
    const but=force?force.i:ORDRE[Math.min(4,Math.floor(prodP*5))];
    if(!tourne&&but!==coul&&ys>M.prod.top-vh*.4&&ys<M.prod.top+M.prod.h-vh*.4){tourne={de:coul,i:but,t:clock};coul=but;FX.direct('couleur')}};
  boutons.forEach((b,i)=>b.onclick=()=>{const top=pr('prod',(ORDRE.indexOf(i)+.5)/5),cale=scrollY>=M.prod.top-2&&scrollY<=pr('prod',1)+2;
    force={i,t:clock,top};scrollTo({top,behavior:cale?'instant':'smooth'})});
  $('saut').onclick=e=>{e.preventDefault();force={i:coul,t:clock,top:-1e9};scrollTo({top:M.inst.top+2,behavior:'smooth'})};

  /* ---------- Scène 4 : l'installation, en vrai volume ---------- */
  // mêmes axes que le téléphone : x vers le haut, y vers nous, z vers la droite ; le port est à l'origine. Unités : mm
  const vitreP=P.getObjectByName('vitre').material;
  const G=new T.Group(),lang=new T.Group(),tel=P.clone(),drag4=new T.Group();let oeil;S.add(G,drag4);G.add(lang,tel);const vitre4=tel.getObjectByName('vitre').material=tel.getObjectByName('vitre').material.clone();
  // le logo Wass Distrib : au fond de la coque, puis sur l'écran ; envoyé d'avance à la carte graphique
  {const l=new T.TextureLoader().load('images/logo-coque.webp',t=>R.initTexture(t));l.colorSpace=T.SRGBColorSpace;l.anisotropy=8;const pose=(larg,ou,x,y)=>{const o=basis(new T.Mesh(new T.PlaneGeometry(larg,larg*440/512),new T.MeshBasicMaterial({map:l,transparent:true,depthWrite:false,toneMapped:false})),Z,X,Y);o.position.set(x,y,0);ou.add(o)};pose(54,G,88,-4.7);pose(46,tel,78,4.4);}
 G.visible=false;
  {
    const Wc=78,Hc=156,contour=(w,h,q,trou)=>{const p=[],a=w/2,b=h/2;p.push([trou,-b]);for(const[cx,cy,d]of[[a-q,-b+q,-90],[a-q,b-q,0],[-a+q,b-q,90],[-a+q,-b+q,180]])for(let i=0;i<=30;i++){const t=(d+i*3)*Math.PI/180;p.push([cx+q*Math.cos(t),cy+q*Math.sin(t)])}p.push([-trou,-b]);return p};
    const forme=p=>new T.Shape(p.map(q=>new T.Vector2(...q)));
    const souple=std({color:'#3fa9e0',roughness:.6,envMapIntensity:.6}),dedans=std({color:'#2b7fb3',roughness:.85,envMapIntensity:.5});
    const met=(g,m,x,y,ou=G)=>{const o=basis(new T.Mesh(g,m),Z,X,Y);o.position.set(x,y,0);ou.add(o);return o};
    met(new T.ExtrudeGeometry(forme(contour(Wc-1.8,Hc-1.8,13.1,.01)),{depth:1,bevelEnabled:false}),souple,75,-6.6); // fond, en retrait du bord : deux surfaces confondues scintillent
    met(new T.ShapeGeometry(forme(contour(Wc-4,Hc-4,12,.01))),dedans,75,-4.95);
    // le bord de la coque, ouvert en bas pour le port
    met(new T.ExtrudeGeometry(forme([...contour(Wc,Hc,14,9),...contour(Wc-3.6,Hc-3.6,12.2,9).reverse()]),{depth:9.6,bevelSize:.4,bevelThickness:.4,bevelSegments:3}),souple,75,-6.4);
    // la languette, d'après la vraie photo : une bande de tissu large, une patte, un anneau en métal
    const tissu=std({color:'#131217',roughness:1,envMapIntensity:.22}),fonce=std({color:'#77757c',metalness:1,roughness:.3});
    met(new T.ExtrudeGeometry(pill(62,16),{depth:.4,bevelSize:.15,bevelThickness:.1}),tissu,11,-4.55,lang);
    met(new T.ExtrudeGeometry(pill(11,17,.8),{depth:.6,bevelSize:.15,bevelThickness:.1}),tissu,-4.5,-4.5,lang);
    const tour4=(w,h,q)=>new T.CatmullRomCurve3(pill(w,h,q).getSpacedPoints(48).slice(0,-1).map(p=>V(p.x,p.y,0)),true);
    met(new T.TubeGeometry(tour4(13.5,9,2.6),72,.62,8,true),fonce,-15.5,-4.2,lang);
    // la dragonne pend à l'anneau : deux brins, le tube en métal, puis l'attache
    const fil=std({color:'#15141a',roughness:.75}),pose4=(g,m,y,ry=0)=>{const o=new T.Mesh(g,m);o.position.y=y;o.rotation.y=ry;drag4.add(o);return o};
    pose4(new T.TorusGeometry(1.5,.45,8,24),fil,.2,1.2);
    for(const k of[-1,1])pose4(new T.TubeGeometry(new T.CatmullRomCurve3([V(0,-.8,.3),V(k*1.1,-9,.2),V(k*1,-20,0),V(k*.35,-28,0)]),30,.42,7),fil,0);
    pose4(new T.CylinderGeometry(1.25,1.25,5.4,20),steel,-29.6);
    pose4(new T.TorusGeometry(2,.36,8,28),steel,-33.8,.5);
    const m=pose4(new T.TorusGeometry(1.7,.42,8,28),steel,-37.6,-.7);m.scale.y=1.45;
    oeil=new T.Mesh(new T.TorusGeometry(1.35,.5,10,24),std({color:'#17161b',roughness:.5}));oeil.position.copy(lugL);oeil.position.y-=.5;I.add(oeil);
  }
  const ANNEAU=V(-19.6,-4.2,0),LONG=40.5,GROS=1.45,qI=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(Y,Z,X)),qT=new T.Quaternion(),pas4=[...document.querySelectorAll('.install .step')],parti=document.querySelector('.go');
  const GESTES=[[.02,'glisse'],[.275,'languette'],[.32,'tel'],[.6,'choc'],[.86,'clic'],[.93,'fin']];let geste=0; // chaque geste a son bruit, une fois
  const ALLURE=.115;let joue=false;el.inst.querySelector('.pin').addEventListener('click',()=>{if(film4>.95){film4=0;vit4=0}}); // toucher la scène finie la rejoue
  let vit4=0,avant4=0,penche=0,film4=0,etape=-1,croche=-1,son4=0;const vA=V(),vL=V();
  const doux=k=>k*k*k*(k*(6*k-15)+10); // départ et arrivée très souples ; les gestes se chevauchent, rien ne s'arrête net
  const installe=dt=>{
    const pres=ys>M.inst.top-vh&&ys<M.inst.top+M.inst.h;G.visible=drag4.visible=pres;
    // les 3 étapes se jouent toutes seules, une fois, dès que la scène est à l'écran ; elles repartent si on revient
    if(!pres){if(geste){geste=0;FX.coupe()}film4=0;vit4=0;joue=false}else{if(ys>=M.inst.top-vh*.25)joue=true;vit4+=((joue?clamp((1-film4)/.22,0,ALLURE):0)-vit4)*(1-Math.exp(-dt/.25));film4=clamp(film4+vit4*dt);if(film4>.995)film4=1;
      if(film4<.02)geste=0;while(geste<6&&film4>=GESTES[geste][0]){const[q,n]=GESTES[geste++];if(film4-q<.04){if(n==='clic')FX.clic();else FX.arrivee(n)}}}
    const u=film4,e=u<.33?0:u<.64?1:2;if(e!==etape){etape=e;pas4.forEach((x,i)=>x.classList.toggle('on',i===e))}parti.classList.toggle('on',u>.9);
    if(!pres){son4=u>.86?3:u>.6?2:u>.28?1:0;croche=u>.86?clock-9:-1;return null}
    const n=u>.86?3:u>.6?2:u>.28?1:0;son4=n;
    // cadrage : on descend doucement vers l'anneau pour la dernière étape
    const c=doux(seg(u,.57,.76)),I4=M.instage,th=mix(.98,1.3,c),yaw=mix(-.36,-.24,c),bas=mix(44,78,c),haut=156*Math.cos(th)+mix(24,18,c);
    const s=Math.min(I4.h/(haut+bas),I4.w*mix(.74,.8,c)/82),yB=I4.y+colle('inst')+I4.h/2+(haut+bas)*s/2-bas*s;
    G.quaternion.setFromAxisAngle(Y,yaw).multiply(qT.setFromAxisAngle(X,-th)).multiply(qI);G.scale.setScalar(s);
    vA.copy(ANNEAU).applyQuaternion(G.quaternion).multiplyScalar(s);
    const xB=I4.x-W/2-75*Math.sin(th)*Math.sin(-yaw)*s*.8;G.position.set(xB-vA.x,H/2-yB-vA.y,-vA.z);
    // 1. la languette arrive avec sa dragonne, puis glisse au fond de la coque
    const a=doux(seg(u,.0,.19)),b=doux(seg(u,.12,.3));lang.position.set(mix(52,0,b),mix(mix(40,9,a),0,b),mix(230,0,a));lang.rotation.set(0,0,mix(-.25,0,b));
    // 2. le téléphone arrive au-dessus, puis se pose dans la coque
    const t1=doux(seg(u,.3,.5)),t2=doux(seg(u,.44,.62)),dr=doux(seg(u,.36,.53));tel.visible=u>.3;tel.position.set(mix(4,0,dr),mix(mix(44,22,t1),0,t2),mix(240,0,t1));tel.rotation.set(0,0,mix(-.16,0,dr));
    // le reflet traverse l'écran et passe sur le logo quand le téléphone est posé, puis reste en haut
    vitre4.uniforms.d.value=mix(-95,34,doux(seg(u,.5,.84)));
    // 3. le briquet se clipse au bout de la dragonne et se balance
    if(u>.86){if(croche<0)croche=clock}else croche=-1;const h=croche<0?0:clock-croche,k=doux(seg(u,.64,.86));
    const vif=(film4-avant4)/Math.max(dt,.004);avant4=film4;penche+=((u<.28?-vif*2.2:0)-penche)*(1-Math.exp(-dt/.18));
    const an=penche+.02*Math.sin(clock*1.5)+(croche<0?0:.24*Math.exp(-1.3*h)*Math.sin(4.6*h));
    lang.updateMatrix();G.updateMatrix();vA.copy(ANNEAU).applyMatrix4(lang.matrix).applyMatrix4(G.matrix);drag4.position.set(vA.x,vA.y,vA.z+(1.5+70*(1-b))*s);drag4.rotation.z=an;drag4.scale.setScalar(s);
    const p=pose(0,0,s*GROS,mix(.15,.5,k)+an*1.4,mix(.7,.42,k),-.6);p.miroir=true;p.cache=k<=0;
    vL.copy(lugL);vL.x+=MID;vL.y=-vL.y+1.6;vL.applyQuaternion(p.q).multiplyScalar(p.s);
    p.x=vA.x+Math.sin(an)*LONG*s-vL.x+(1-k)*Math.max(W*.8,340);p.y=vA.y-Math.cos(an)*LONG*s-vL.y-(1-k)*24*s;p.z=drag4.position.z-vL.z;return p};

  /* ---------- Accueil : brancher le briquet ---------- */
  const REPOS=17,CHAUFFE=2;let pas=0,gap=REPOS,vel=0,aim=REPOS,etat='libre',t0=0,heat=0,drag=null,redo=false,touched=false;
  const label=t=>{if(go.textContent!==t)go.textContent=t};
  const port=V(),dir=V();
  const heroBase=()=>{const b=M.artD,wide=W>=820,bt=b.top-sy;port.set(b.left+b.w*(wide?.58:.66)-W/2,H/2-(bt+b.h*(wide?.44:.4)),0)};
  const heroPose=()=>{dir.set(-gap-MID,Math.sin(clock*1.6)*.7*clamp(gap/REPOS),0).applyQuaternion(qHero).multiplyScalar(M.sh);const k=clamp(gap/REPOS);
    return{x:port.x+dir.x,y:port.y+dir.y,z:dir.z,s:M.sh,q:qHero.clone().multiply(new T.Quaternion().setFromEuler(E.set(Math.sin(clock*1.1)*.06*k,0,-k*k*.08+Math.sin(clock*1.3)*.03*k,'XYZ')))}};
  const branche=()=>{etat='chaud';t0=clock;pas=0;gap=aim=vel=0;FX.clic();try{navigator.vibrate?.(25)}catch{}label('Branché = allumé.');go.classList.add('hot')};
  const libre=()=>{etat='libre';go.classList.remove('hot');label('Branche-le.')};
  go.onclick=()=>{touched=true;if(etat==='libre')aim=0;else if(etat==='fini'){libre();redo=true;aim=REPOS*.8}};
  art.addEventListener('pointerdown',e=>{if(e.target===go||e.button)return;touched=true;redo=false;drag={id:e.pointerId,x:e.clientX,g:gap,k:M.sh*V(1).applyQuaternion(qHero).x};art.setPointerCapture(e.pointerId);art.classList.add('drag')});
  art.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;const g=clamp(drag.g-(e.clientX-drag.x)/drag.k,0,REPOS+6);if(etat!=='libre'){if(g<4)return;libre()}aim=g<3.5?0:g});
  const drop=e=>{if(drag?.id!==e.pointerId)return;drag=null;art.classList.remove('drag');if(etat==='libre')aim=aim<REPOS*.5?0:REPOS};
  art.addEventListener('pointerup',drop);art.addEventListener('pointercancel',drop);

  /* ---------- Reflets : suivent la souris ou le doigt ---------- */
  const ptr={x:0,y:0,tx:0,ty:0},bouge=(x,y)=>{ptr.tx=clamp(x/W*2-1,-1,1);ptr.ty=clamp(y/vh*2-1,-1,1)};
  addEventListener('pointermove',e=>bouge(e.clientX,e.clientY),{passive:true});
  addEventListener('touchmove',e=>bouge(e.touches[0].clientX,e.touches[0].clientY),{passive:true});
  const qEnv=new T.Quaternion(),qP=new T.Quaternion();

  measure();new ResizeObserver(measure).observe(document.body);

  /* ---------- Phrases découpées en lettres (le texte lui-même ne change pas) ---------- */
  const lettres=e=>{let n=0;const coupe=x=>{for(const t of[...x.childNodes]){
      if(t.nodeType===1&&!t.classList.contains('sr'))coupe(t);
      else if(t.nodeType===3&&t.data.trim()){const f=document.createDocumentFragment();for(const m of t.data.split(/(\s+)/)){if(!m.trim()){f.append(m);continue}const w=document.createElement('span');w.className='mot';for(const c of m){const l=document.createElement('span');l.className='l';l.style.setProperty('--i',n++);l.textContent=c;w.append(l)}f.append(w)}t.replaceWith(f)}}};
    coupe(e);return[...e.querySelectorAll('.l')]};
  const h1=document.querySelector('h1'),titre=lettres(h1);
  // les mêmes arrivées que sur le site actuel, une seule fois, avec le même réglage
  {const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.18});document.querySelectorAll('[data-o]').forEach(e=>io.observe(e))}
  const titre3=document.querySelector('.colors h2');lettres(titre3);titre3.classList.add('arrive');const coloris=titre3.closest('.colors');

  /* ---------- Écriture des styles, seulement quand ils changent ---------- */
  const vus2=new WeakMap(),css=(e,k,v)=>{let m=vus2.get(e);if(!m)vus2.set(e,m={});if(m[k]!==v){m[k]=v;e.style[k]=v}};
  const decor=$('decor');

  /* ---------- Effets plein écran : flou de vitesse et tunnel de la spirale ---------- */
  const plein=(u,fragmentShader,o)=>{const s=new T.Scene(),m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,...o}));m.frustumCulled=false;s.add(m);return s};
  copie=new T.FramebufferTexture(Math.floor(W*dpr),Math.floor(H*dpr));
  const flouU={t:{value:copie},dep:{value:new T.Vector2()},zoom:{value:0},c:{value:new T.Vector2()}};
  const sFlou=plein(flouU,'varying vec2 v;uniform sampler2D t;uniform vec2 dep,c;uniform float zoom;void main(){vec4 s=vec4(0.);for(int i=0;i<12;i++){float k=float(i)/11.-.5;s+=texture2D(t,v-(dep+(v-c)*zoom)*k);}gl_FragColor=s/12.;}',{blending:T.NoBlending});
  const rayU={a:{value:0},t:{value:0}},rayons=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({uniforms:rayU,transparent:true,depthWrite:false,toneMapped:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
    vertexShader:'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 v;uniform float a,t;void main(){float r=length(v),n=(atan(v.y,v.x)+t)/6.2831853*14.,f=abs(fract(n)-.5),w=max(fwidth(n),.0001);if(w>.5)w=.02;float k=smoothstep(.155+w,.155-w,f)*.17*a*smoothstep(.5,.1,r);gl_FragColor=vec4(vec3(.84,.667,.235)*k,k);}'}));rayons.renderOrder=-2;S.add(rayons);
  // tout est préparé d'avance, pour éviter les à-coups pendant le défilement
  G.visible=drag4.visible=true;S.traverse(o=>{o._f=o.frustumCulled;o.frustumCulled=false});R.compile(S,cam);R.render(S,cam);S.traverse(o=>{o.frustumCulled=o._f});G.visible=drag4.visible=false; // tout est prêt d'avance : pas d'à-coup à l'installation
  R.compile(sFlou,cam);

  /* ---------- Boucle ---------- */
  const froid=new T.Color('#4b4544'),rouge=new T.Color('#ff1e00'),vif=new T.Color('#ff8a2a'),braise=new T.Color('#ff2a08'),cAura=new T.Color(),vedette=TEINTE[2]; // couleur du briquet dans le film : 0 noir, 1 or, 2 argent, 3 bleu, 4 rouge
  const rythme=[];let dprVoulu=0;const cache=()=>{if(dprVoulu&&dprVoulu<dpr){dpr=dprVoulu;measure()}dprVoulu=0}; // réglage fait quand la 3D n'est pas à l'écran
  let clock=0,last=performance.now(),ys=scrollY,intro=root.classList.contains('intro')?0:9,vu=-1,leger=false,lents=0,images=0,plongAvant=0,led=0;const av={x:0,y:0,s:1};
  const etapes=[[.12,'monte'],[1.05,'boum'],[1.95,'file'],[2.57,'pose']];let suiv=0;
  const passe=()=>{if(intro<1.95){intro=1.95;FX.coupe()}};addEventListener('pointerdown',passe,{passive:true});addEventListener('wheel',passe,{passive:true});addEventListener('touchmove',passe,{passive:true});
  let garde=setTimeout(()=>root.classList.remove('intro'),4500);
  rejoue=()=>{FX.coupe();clearTimeout(garde);garde=setTimeout(()=>root.classList.remove('intro'),4500);scrollTo({top:0,behavior:'instant'});ys=sy=0;libre();redo=false;aim=gap=REPOS;vel=0;intro=0;suiv=0;root.classList.remove('claque');root.classList.add('intro')};
  // sécurité : le titre s'affiche quoi qu'il arrive
  const v=V();
  const frame=ms=>{
    requestAnimationFrame(frame);
    const brut=(ms-last)/1000,dt=Math.min(.05,brut);last=ms;clock+=dt;
    // téléphone lent : on baisse la finesse d'un cran, puis on retire le flou. Une cadence régulière de 30 images/s
    // (mode économie d'énergie, aperçu dans une app) n'est pas un ralentissement : on n'y touche pas.
    if(brut<.25&&clock>5){rythme.push(brut);if(rythme.length>=50){const m=rythme.reduce((a,b)=>a+b)/50,e=Math.sqrt(rythme.reduce((a,b)=>a+(b-m)**2,0)/50);rythme.length=0;
      // cadence irrégulière (ni 60 ni 30 images/s bien stables) : on allège un peu la finesse, l'œil ne le voit pas
      if(m>.0195&&e>.0045&&dpr>1.35){dprVoulu=Math.max(1.35,dpr-.3)}}}
    if(brut<.25&&clock>5&&!leger){images++;if(brut>.042)lents++;if(images>=90){if(lents>40){if(dpr>1.5)dprVoulu=1.5;else leger=true}images=lents=0}}
    const y=sy=scrollY;ys+=(y-ys)*(1-Math.exp(-dt/.08));if(Math.abs(y-ys)>vh*3)ys=y;
    // plus bas que la dernière scène 3D : on ne dessine plus rien, le téléphone se repose
    if(intro<9&&sy>60){intro=9;FX.coupe();root.classList.remove('intro','claque');css(decor,'opacity',1)} // on quitte l'accueil pendant l'ouverture : tout s'affiche
    const hors=sy>M.inst.top+M.inst.h&&ys>M.inst.top+M.inst.h-1;if(hors)css(canvas,'visibility','hidden');if(hors){cache();ready=false;return}
    // pendant les textes, le briquet n'est pas à l'écran : pas de 3D non plus
    const texte=ys>M.hero.h+60&&ys<M.prod.top-vh*1.05&&sy<M.prod.top-vh&&sy>M.hero.h+60;css(canvas,'visibility',texte?'hidden':'visible');
    if(texte){cache();ready=false;prodP=0;return}
    prodP=clamp((ys-M.prod.top)/(M.prod.h-vh));
    couleurs();
    const accueil=ys<M.hero.h*.9;

    const plong=ys>M.mi?1:0,arrive3=ease(seg(ys,M.prod.top-vh*.8,M.prod.top-vh*.1));
    // branchement
    if(etat!=='libre'&&ys>M.hero.h*.3){libre();aim=REPOS}
    const appel=!touched&&etat==='libre'&&intro>3?Math.max(0,Math.sin(clock*2.2))**4*3.5:0;
    vel+=((aim-appel-gap)*190-vel*24)*dt;gap+=vel*dt;
    if(etat==='libre'&&aim===0&&gap<.5)branche();
    if(redo&&etat==='libre'&&gap>REPOS*.65){redo=false;aim=0}
    if(etat==='chaud'&&clock-t0>CHAUFFE+.45){etat='fini';go.classList.remove('hot');label('Encore du feu ? Rebranche-le.');const t=$('t3');t.classList.remove('bam');void t.offsetWidth;t.classList.add('bam')}

    // ouverture : noir, spirale, briquet, titre
    let lum=1,iK=1;
    if(intro<9&&y>60){intro=9;FX.coupe();root.classList.remove('intro','claque')}
    if(intro<9){intro+=Math.min(brut,.2);while(suiv<4&&intro>=etapes[suiv][0]){if(intro-etapes[suiv][0]<.3)FX.arrivee(etapes[suiv][1]);suiv++}lum=mix(.3*ease(seg(intro,1,1.6)),1,ease(seg(intro,1.95,2.35)));iK=ease(seg(intro,1.95,2.8));
      if(intro>1.95&&root.classList.contains('intro')){root.classList.remove('intro');root.classList.add('claque')}}
    const depuis=clock-t0,ledOn=etat==='chaud'&&depuis>.2||(intro>.12&&intro<2.1);led+=((ledOn?1:0)-led)*(1-Math.exp(-dt/.05));
    ledM.color.copy(ledNoir).lerp(ledBlanc,led);eclat.material.opacity=led*.8;hole.scale.setScalar(.7+.45*led);cercle.scale.setScalar(.72+.68*led);
    const allume=etat==='chaud'&&depuis>.45||(intro>.12&&intro<2.1);
    heat+=((allume?1:0)-heat)*(1-Math.exp(-dt/(allume?.22:.32)));
    const g=heat*(1+.04*Math.sin(clock*17)+.03*Math.sin(clock*29));
    coil.color.copy(froid).multiplyScalar(Math.max(.05,lum)).lerp(rouge,clamp(g*2)).lerp(vif,clamp(g*1.7-.9));plate.opacity=clamp(g);

    // pose du briquet
    heroBase();const p4=installe(dt),scene4=p4&&ys>=M.inst.top-vh*.25;let p=scene4?p4:place(ys);const saut2=plong!==plongAvant;plongAvant=plong;if(saut2)ready=false;
    if(iK<1){// la caméra fonce sur le briquet, puis s'arrête net (petite secousse)
      const f=seg(intro,.55,1.05),choc=intro>1.05?Math.exp(-(intro-1.05)*11)*Math.sin((intro-1.05)*55):0;
      const a=pose(W/2,vh*.52,Math.min(W,vh)/27*.07**(1-f**2.6)*(1+choc*.035),.12+(1-f)*.5,1.0);v.set(MID-B,0,0).applyQuaternion(a.q).multiplyScalar(a.s);a.x-=v.x*.72;a.y-=v.y*.72;p={...blend(a,p,iK),z:(p.z||0)*iK}}
        L.position.set(p.x,p.y,p.z||0);L.quaternion.copy(p.q);if(p.cache)L.position.x=1e5; /* hors champ plutôt que caché : cacher sa lumière obligeait à recalculer tous les matériaux */ L.scale.set(p.s,p.miroir?-p.s:p.s,p.s);ring.visible=clip.visible=cord.visible=!p.miroir;oeil.visible=!!p.miroir; // à l'installation, la dragonne est déjà sur la languette
    // léger mouvement avec la souris ou le doigt, hors branchement
    ptr.x+=(ptr.tx-ptr.x)*(1-Math.exp(-dt/.18));ptr.y+=(ptr.ty-ptr.y)*(1-Math.exp(-dt/.18));
    if(!accueil)L.quaternion.premultiply(qP.setFromEuler(E.set(ptr.y*.12,ptr.x*.18,0,'XYZ')));
    {const f=scene4?0:1;qEnv.setFromEuler(E.set(ptr.y*.5*f,ptr.x*.8*f,0,'XYZ'))}qEnv.multiply(qCam);S.environmentRotation.setFromQuaternion(qEnv);
    key.position.set(-40,90,70).applyQuaternion(qEnv).multiplyScalar(10);
    const nuit=lum*(1-.5*clamp(heat)*(iK===1?1:0));S.environmentIntensity=nuit;key.intensity=1.6*nuit;ember.intensity=g*20*p.s;
    halo.material.opacity=clamp(g*.6);halo.scale.setScalar(12+26*g);

    // téléphone
    P.position.copy(port);P.position.x+=(1-iK)*W*.8+Math.max(0,y/M.hero.h-.15)*W*.5;P.quaternion.copy(qHero);P.scale.setScalar(M.sh);P.visible=accueil&&iK>0;vitreP.uniforms.d.value=-52+ptr.x*7+Math.sin(clock*.7)*2.5; // le reflet bouge à peine, comme une vraie vitre
   
    arrows.forEach((m,i)=>{const o=-gap+PL+2+i*3.3;m.visible=accueil&&iK===1&&etat==='libre'&&ys<60&&gap>PL+4.5+i*3.3;if(m.visible){v.set(o,0,0).applyQuaternion(qHero).multiplyScalar(M.sh).add(port);m.position.copy(v);m.rotation.z=.36;m.scale.setScalar(M.sh);m.material.opacity=.25+.75*Math.max(0,Math.sin(clock*4-i*.9))}});

    // coloris : argent dans tout le film, puis un coloris par tour
    const t=tour(),avant=t.de,bal=ease(seg(t.k,.25,.75));
    metal.A.value.copy(TEINTE[avant]);metal.B.value.copy(TEINTE[t.i]);metal.E.value=mix(-2,B+2,bal);
    const actif=t.k>.5?t.i:avant;if(actif!==vu){vu=actif;presse(actif)}
    const enScene=arrive3;
    cAura.copy(LUEUR[avant]).lerp(LUEUR[t.i],bal);aura.material.color.copy(cAura).lerp(braise,clamp(g*1.5)*(1-enScene));
    aura.material.opacity=Math.max(enScene*.75,clamp(g)*.6);{const o=iK<1?1-iK:0;halo.getWorldPosition(v);aura.position.set(mix(p.x,v.x,o)*1.59,mix(p.y,v.y,o)*1.59,-1000)}aura.scale.setScalar(1.59*Math.max(W,vh)*(enScene>0?1.5:1.25)*(iK<1?mix(.5,1,iK):1));aura.visible=aura.material.opacity>.01;

    // installation : pas de halo derrière la coque, et toujours le briquet argent
    if(p4){aura.material.opacity*=1-seg(ys,M.inst.top-vh*.75,M.inst.top-vh*.3);aura.visible=aura.material.opacity>.01}
    if(scene4){metal.A.value.copy(TEINTE[2]);metal.B.value.copy(TEINTE[2])}

    // dragonne
    L.updateMatrixWorld(true);lug.copy(lugL);I.localToWorld(lug);rest=(CLIP+CORDE)*p.s+(H/2-lug.y-(H/2-p.y));
    if(p.miroir)ready=false;else{stepRope(dt,p.s);drawRope(p.s)}
    // les textes qui s'en vont s'effacent avant le passage des rayures
    css(el.hero.firstElementChild,'opacity',1-seg(y,M.hero.h-vh*.8,M.hero.h-vh*.5));const vu3=seg(ys,M.prod.top-vh*.35,M.prod.top-vh*.05);css(coloris,'opacity',vu3);titre3.classList.toggle('la',vu3>.1);css(decor,'opacity',intro<9?ease(seg(intro,1.95,2.25)):1);
    const rv=clamp(1-y/(M.hero.h*.7))*(intro<9?ease(seg(intro,1.95,2.25)):1);rayons.visible=rv>0;if(rv>0){rayU.a.value=rv;rayU.t.value=clock*.105;rayons.position.set(port.x*2,port.y*2,-D);rayons.scale.setScalar(2*Math.max(1500,W*1.4))}
    R.render(S,cam);
    // flou de vitesse : seulement quand le briquet ou la caméra vont vraiment vite
    const f=1/60/Math.max(dt,.004),bx=(p.x-av.x)*f,by=(p.y-av.y)*f,bz=Math.log(p.s/av.s)*f;av.x=p.x;av.y=p.y;av.s=p.s;
    const vite=!leger&&iK<1&&!saut2&&(Math.hypot(bx,by)>16||Math.abs(bz)>.035);
    R.autoClear=false;
    if(vite){R.copyFramebufferToTexture(copie);flouU.dep.value.set(clamp(bx*1.3,-120,120)/W,clamp(by*1.3,-120,120)/H);flouU.zoom.value=clamp(bz*1.6,-.35,.35);flouU.c.value.set((p.x+W/2)/W,(p.y+H/2)/H);R.render(sFlou,cam)}
    R.autoClear=true;
  };
  requestAnimationFrame(frame);
}
})();
