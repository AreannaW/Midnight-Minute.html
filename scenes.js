/* 3D scenes for the show. Show3D.mount(element, key) draws one; Show3D.stop() ends it. */
{
let R=null,raf=0,cur=null,M={},env;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const init=()=>{
 if(R)return true;if(!window.THREE)return false;
 try{R=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch(e){return false}
 R.setPixelRatio(Math.min(devicePixelRatio||1,1.75));R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.15;
 R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
 const e=new THREE.Scene();const wall=(c,x,y,z,w,h,d)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:c}));m.position.set(x,y,z);e.add(m)};
 e.background=new THREE.Color(0x55585f);wall(0xffffff,0,9,0,9,.4,9);wall(0xffffff,-9,3,3,.4,6,5);wall(0xfff0cc,9,2,2,.4,7,3);wall(0x050506,0,-7,0,20,.4,20);wall(0xffffff,2,4,9,5,3,.4);wall(0x111114,0,1,-9,12,6,.4);
 const pm=new THREE.PMREMGenerator(R);env=pm.fromScene(e,.03).texture;
 const mat=(c,m,r)=>new THREE.MeshStandardMaterial({color:new THREE.Color(c).convertSRGBToLinear(),metalness:m,roughness:r,envMap:env,envMapIntensity:1});
 M={fOrange:mat(0xff7a14,.05,.45),fBlue:mat(0x1f62ff,.05,.45),fPurple:mat(0x8433f5,.05,.45),fWhite:mat(0xffffff,.02,.5),skin:mat(0x4fa0e0,.4,.36),silver:mat(0xdfe3ea,.62,.34),gold:mat(0xeebb4d,.92,.27),black:mat(0x26262b,.35,.4),grey:mat(0x7b808b,.6,.4),white:mat(0xf5f5f2,.05,.6),wafer:mat(0x3a2c2a,.1,.7),mouth:mat(0x050505,0,.9),hBlack:mat(0x1f1c20,.12,.46),hBrown:mat(0x6e3422,.05,.5),hSilver:mat(0xa4a8b2,.75,.35),floor:mat(0xf6f6f8,.1,.55),mirror:mat(0xffffff,1,.09),mirrorG:mat(0xf0b63c,1,.12)};
 return true};
const V3=(a,b,c)=>new THREE.Vector3(a,b,c),UP=()=>V3(0,1,0);
const mesh=(g,m,x=0,y=0,z=0,s)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);if(s)o.scale.set(...s);o.castShadow=o.receiveShadow=true;return o};
const ball=(r,m,x,y,z,s)=>mesh(new THREE.SphereGeometry(r,32,22),m,x,y,z,s);
const cyl=(a,b,h,m,x,y,z)=>mesh(new THREE.CylinderGeometry(a,b,h,28),m,x,y,z);
const lathe=(p,m,seg=48)=>{const o=mesh(new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(...q)),seg),m);return o};
const group=(...a)=>{const g=new THREE.Group();a.forEach(o=>g.add(o));return g};
const mix=(a,b,k)=>a+(b-a)*k,ease=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)};

/* ---- hair: waves, cloud afro, bantu knots, locs ---- */
const clamp=k=>Math.max(0,Math.min(1,k));
const skull=(x,y,z,k=1)=>{const d=ease(-y+.1);return[x*(.93-.05*d)*k,y*(y>0?1:.93)*k,z*(z>0?.89-.03*d:.88-.2*d)*k]};
/* a scalp that follows the skull and tucks under the skin along a smooth hairline */
const scalp=(mat,lift=1.06)=>{const g=new THREE.SphereGeometry(1,120,90),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),face=clamp(Math.min((z-.16)/.1,(.68-.3*x*x-y)/.07)),low=clamp((-y-.35)/.2),k=mix(lift,.9,Math.max(face,low));p.setXYZ(i,...skull(x,y,z,k))}g.computeVertexNormals();return mesh(g,mat)};
const many=(geo,mat,list)=>{const im=new THREE.InstancedMesh(geo,mat,list.length);list.forEach((m,i)=>im.setMatrixAt(i,m));im.castShadow=im.receiveShadow=true;return im};
const hair=(style,mat)=>{
 const g=group(scalp(mat));let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,d=new THREE.Object3D(),out=[];
 const shell=(n,c,r,f)=>{for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,a=i*2.39996,q=Math.sqrt(1-y*y),u=V3(Math.cos(a)*q,y,Math.sin(a)*q);f(V3(c[0]+u.x*r[0],c[1]+u.y*r[1],c[2]+u.z*r[2]),V3(u.x/r[0],u.y/r[1],u.z/r[2]).normalize())}};
 if(style=='cloud'){
  g.add(ball(1,mat,0,.32,-.42,[1.12,1.02,.86]));
  shell(74,[0,.32,-.3],[1.2,1.03,.98],p=>{if(p.z>.12&&p.y<.86&&Math.abs(p.x)<1.02)return;if(p.y<-.62&&p.z>-.1)return;d.position.copy(p);d.rotation.set(0,0,0);d.scale.setScalar(.31+rnd()*.13);d.updateMatrix();out.push(d.matrix.clone())});
  g.add(many(new THREE.SphereGeometry(1,24,18),mat,out))}
 if(style=='waves'){
  g.add(ball(1,mat,0,.5,-.5,[1.46,1.34,.92]));const part=V3(.28,.78,.8);
  /* one lock: a fat curved leaf with a ridge */
  const lk=new THREE.SphereGeometry(1,22,16),p=lk.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),t=1-.38*x*x;p.setXYZ(i,x*.52,y*.2*t+Math.sin(x*2.6)*.11,z*.2*t+(1-Math.abs(y))*.09*t)}lk.computeVertexNormals();
  shell(150,[0,.5,-.34],[1.56,1.38,1.08],(q,n)=>{if(q.z>.1&&q.y<.95+.1*Math.abs(q.x)&&Math.abs(q.x)<1.12)return;if(q.y<-.72)return;const t=q.clone().sub(part);t.sub(n.clone().multiplyScalar(t.dot(n))).normalize();t.applyAxisAngle(n,(q.x<part.x?-.35:.35)+(rnd()-.5)*.3);const b=n.clone().cross(t);d.matrix.makeBasis(t,b,n);d.quaternion.setFromRotationMatrix(d.matrix);d.position.copy(q).add(n.multiplyScalar(-.03+rnd()*.1));d.scale.setScalar(1.15+rnd()*.45);d.updateMatrix();out.push(d.matrix.clone())});
  /* roots that sweep back from the hairline */
  for(let i=0;i<13;i++){const a=mix(-1.25,1.25,i/12),x=Math.sin(a)*.74,y=.3+Math.cos(a)*.46,z=.62-Math.abs(a)*.3,n=V3(x*.6,.55,.75).normalize(),t=V3(x-.2,.75,-.55);t.sub(n.clone().multiplyScalar(t.dot(n))).normalize();const b=n.clone().cross(t);d.matrix.makeBasis(t,b,n);d.quaternion.setFromRotationMatrix(d.matrix);d.position.set(x*1.14,y+.26,z);d.scale.setScalar(1.05);d.updateMatrix();out.push(d.matrix.clone())}
  g.add(many(lk,mat,out))}
 if(style=='knots'){
  const c=new THREE.Curve();c.getPoint=t=>{const r=.235*(1-t*.78),a=t*3.4*6.283;return V3(Math.cos(a)*r,t*.3,Math.sin(a)*r)};const kg=new THREE.TubeGeometry(c,110,.088,9),pt=[[-.56,.62,.4],[0,.8,.52],[.56,.62,.4],[-.82,.2,.02],[.82,.2,.02],[-.36,.95,-.08],[.36,.95,-.08],[-.72,.62,-.3],[.72,.62,-.3],[0,.85,-.55],[-.45,.45,-.78],[.45,.45,-.78],[-.6,-.05,-.62],[.6,-.05,-.62],[0,.1,-.9]];
  for(const q of pt){const u=V3(...q),n=V3(q[0]/.67,q[1]/1.04,q[2]/.77).normalize(),at=V3(n.x*.84,n.y*1.05,n.z*.9);d.position.copy(at);d.quaternion.setFromUnitVectors(UP(),n);d.scale.setScalar(1.08);d.updateMatrix();out.push(d.matrix.clone());const b=ball(.2,mat,0,0,0,[1,.9,1]);b.position.copy(at).add(n.clone().multiplyScalar(.1));const e=ball(.1,mat,0,0,0);e.position.copy(at).add(n.clone().multiplyScalar(.315));g.add(b,e)}
  g.add(many(kg,mat,out));
  /* laid edges */
  for(const x of[-1,1])for(const[a,b,r,z]of[[.2,.6,.09,.72],[.42,.52,.1,.62]]){const e=mesh(new THREE.TorusGeometry(r,.012,6,22,3.6),mat,x*a,b,z);e.rotation.set(-.55,x*.55,x>0?2.2:4.1);g.add(e)}}
 if(style=='locs'){
  const lock=(P,r,cuff)=>{const c=new THREE.CatmullRomCurve3(P.map(q=>V3(...q))),N=54,K=9,t=new THREE.TubeGeometry(c,N,r,K),p=t.attributes.position;for(let i=0;i<=N;i++){const o=c.getPointAt(i/N),f=1+.09*Math.sin(i*1.75)+.1*(i/N);for(let k=0;k<=K;k++){const v=i*(K+1)+k;p.setXYZ(v,o.x+(p.getX(v)-o.x)*f,o.y+(p.getY(v)-o.y)*f,o.z+(p.getZ(v)-o.z)*f)}}t.computeVertexNormals();g.add(mesh(t,mat));const e=c.getPointAt(1);g.add(ball(r*1.17,mat,e.x,e.y,e.z,[1,.7,1]));
   if(cuff){const u=c.getPointAt(cuff),k=cyl(r*1.28,r*1.28,.15,M.gold,u.x,u.y,u.z);k.quaternion.setFromUnitVectors(UP(),c.getTangentAt(cuff));g.add(k)}};
  for(const s of[-1,1]){const n=11;for(let i=0;i<n;i++){const k=i/(n-1),a=mix(.98,3.05,k),zs=mix(.5,-.72,k),ys=Math.sqrt(1-zs*zs/.8)*1.07,S=Math.sin(a),C=Math.cos(a),w=rnd()*.14;
    lock([[s*.05,ys,zs],[s*(S*.52+.06),ys*.86+.2,mix(zs,C*.8,.5)],[s*(S*1.03+.04),.42,C*.92],[s*(S*1.13+.05),-.12,C*1.0],[s*(S*1.16+w*.6),-.62-w-(i%2)*.16,C*1.04]],.115,i==0&&s<0?.62:i==1&&s>0?.74:i==3?.82:i==6?.7:0)}
   for(let i=0;i<8;i++){const a=mix(1.22,3,i/7),S=Math.sin(a),C=Math.cos(a),w=rnd()*.16;lock([[s*S*.8,.5,C*.8],[s*S*1.0,.1,C*.92],[s*S*1.0,-.4,C*.92],[s*S*(1.02+w*.3),-.86-w,C*.95]],.105,0)}}}
 const o=new THREE.Group();[...g.children].slice(1).forEach(c=>o.add(c));o.scale.x=1.12;g.add(o);
 return g};
/* head, about 1 unit radius, facing +z. No skin tone: glossy blue, like a game-show mannequin. */
const headOf=(style,hm,open)=>{const s=M.skin,g=new THREE.Group();
 const k=new THREE.SphereGeometry(1,64,48),p=k.attributes.position;for(let i=0;i<p.count;i++){p.setXYZ(i,...skull(p.getX(i),p.getY(i),p.getZ(i)))}k.computeVertexNormals();g.add(mesh(k,s));
 g.add(ball(1,s,0,-.08,.86,[.075,.24,.1]),ball(1,s,0,-.2,.91,[.12,.085,.1]));
 for(const x of[-1,1]){g.add(ball(.17,s,x*.33,.08,.735,[1.15,.9,.8]));
  const l=mesh(new THREE.TorusGeometry(.17,.022,8,24,Math.PI*.8),M.black,x*.335,.085,.868,[1.12,.62,1]);l.rotation.z=Math.PI*1.1;l.rotation.y=x*.36;g.add(l);
  const b=mesh(new THREE.TorusGeometry(.24,.02,8,20,Math.PI*.6),M.black,x*.34,.25,.835,[1,.6,1]);b.rotation.z=Math.PI*.2;b.rotation.y=x*.35;g.add(b);
  g.add(ball(.13,s,x*.93,-.05,-.02,[.5,1.2,.9]),ball(.085,M.gold,x*.97,-.34,.02))}
 if(open){g.add(ball(1,M.mouth,0,-.56,.68,[.19,.17,.13]));g.add(mesh(new THREE.TorusGeometry(.19,.036,12,36),M.gold,0,-.56,.775,[1.08,.92,1]))}
 else{const sm=(r,t,y,z,a,sy)=>{const o=mesh(new THREE.TorusGeometry(r,t,12,36,a),M.gold,0,y,z,[1,sy,1]);o.rotation.z=-Math.PI/2-a/2;o.rotation.x=.12;g.add(o);for(const e of[-1,1])g.add(ball(t*1.02,M.gold,Math.sin(a/2)*r*e,y-Math.cos(a/2)*r*sy,z))};sm(.26,.043,-.32,.83,1.7,.9)}
 g.add(hair(style,hm));return g};

/* ---- a jointed woman posed by where her hands and feet should be ---- */
const STAND={hip:[0,.92,0],lean:0,nod:0,hl:[-.27,.9,.07],hr:[.27,.9,.07],fl:[-.1,.07,0],fr:[.1,.07,0]};
const pose=o=>({...STAND,...o});
const PO={stand:STAND,
 head:pose({hl:[-.19,1.76,.05],hr:[.19,1.76,.05]}),shoulders:pose({hl:[-.18,1.47,.08],hr:[.18,1.47,.08]}),
 knees:pose({hip:[0,.76,-.16],lean:.75,nod:-.5,hl:[-.13,.52,.22],hr:[.13,.52,.22]}),
 toes:pose({hip:[0,.84,-.2],lean:2,nod:-.7,hl:[-.1,.16,.17],hr:[.1,.16,.17]}),
 cheer:pose({hl:[-.36,1.93,.03],hr:[.36,1.93,.03]}),yell:pose({lean:.12,hl:[-.13,1.6,.24],hr:[.13,1.6,.24]}),
 grab:pose({hip:[0,.52,-.12],lean:.95,nod:-.5,hl:[-.3,.6,.1],hr:[.06,.2,.56],fl:[-.13,.07,-.22],fr:[.13,.07,.12]}),
 up:pose({hl:[-.3,1.0,.1],hr:[.24,1.72,.3]}),
 squat:pose({hip:[0,.5,-.1],lean:.6,nod:-.2,hl:[-.2,.6,.25],hr:[.12,.52,.5],fl:[-.13,.07,-.24],fr:[.13,.07,.18]})};
const lerp=(a,b,k)=>{const o={};for(const n in a)o[n]=Array.isArray(a[n])?a[n].map((v,i)=>mix(v,b[n][i],k)):mix(a[n],b[n],k);return o};
const walk=(ph,run=1)=>{const s=Math.sin(ph),c=Math.cos(ph);return pose({hip:[0,.9-.03*run+Math.abs(c)*.03,0],lean:.1+.16*run,nod:-.1*run,fl:[-.08,.08+Math.max(0,c)*.2*run+.02,s*.36*(.6+.4*run)],fr:[.08,.08+Math.max(0,-c)*.2*run+.02,-s*.36*(.6+.4*run)],hl:[-.22,1.12,.1-s*.26],hr:[.22,1.12,.1+s*.26]})};
class Woman{
 constructor(S,top,pants,style,hm,open){
  this.g=new THREE.Group();S.add(this.g);const T=M[top],P=M[pants],s=M.skin;
  this.torso=lathe([[.001,-.1],[.1,-.09],[.152,-.02],[.15,.05],[.108,.2],[.118,.28],[.146,.37],[.142,.44],[.1,.5],[.05,.53],[.001,.54]],T);this.torso.scale.set(1.1,1,.76);
  this.pel=ball(.15,P,0,0,0,[1.08,.8,.8]);this.belt=mesh(new THREE.TorusGeometry(.128,.014,10,40),M[top=='gold'?'black':'gold'],0,.13,0,[1.1,.78,1]);this.belt.rotation.x=Math.PI/2;
  this.top=group(this.torso,this.belt);this.neck=cyl(.043,.05,.14,s);
  this.head=headOf(style,M[hm],open);this.head.scale.setScalar(.138);
  const limb=(a,b,m)=>mesh(new THREE.CylinderGeometry(b,a,1,22),m);
  this.arm=[-1,1].map(()=>({u:limb(.05,.038,s),f:limb(.038,.025,s),j:[ball(.058,T),ball(.04,s)],h:this.hand()}));
  this.leg=[-1,1].map(()=>({u:limb(.083,.055,P),f:limb(.055,.036,P),j:[ball(.086,P),ball(.057,P)],h:group(ball(.05,M[top=='gold'?'gold':'black'],0,-.02,.05,[.85,.7,2.1]),ball(.04,s,0,.01,0))}));
  this.g.add(this.top,this.pel,this.neck,this.head);[...this.arm,...this.leg].forEach(l=>this.g.add(l.u,l.f,...l.j,l.h));this.set(STAND)}
 hand(){const s=M.skin,g=group(ball(.036,s,0,.035,0,[.95,1.25,.5]));for(let i=0;i<4;i++){const f=cyl(.0085,.01,.075,s,(i-1.5)*.0175,.105-Math.abs(i-1.3)*.007,.006);f.rotation.x=.25;g.add(f)}const t=cyl(.009,.012,.06,s,.043,.05,.008);t.rotation.z=-.7;g.add(t);return g}
 at(x,z,ry){this.g.position.set(x,0,z);this.g.rotation.y=ry;return this}
 bone(m,a,b){m.position.copy(a).add(b).multiplyScalar(.5);const d=b.clone().sub(a);m.scale.y=d.length()||.001;m.quaternion.setFromUnitVectors(UP(),d.normalize())}
 ik(a,t,l1,l2,pole){const d=t.clone().sub(a);let L=Math.min(d.length(),(l1+l2)*.998);d.normalize();const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x)),p=pole.clone().sub(d.clone().multiplyScalar(pole.dot(d))).normalize();return[a.clone().add(d.clone().multiplyScalar(x)).add(p.multiplyScalar(h)),a.clone().add(d.multiplyScalar(L))]}
 set(p){const hip=V3(...p.hip),dir=V3(0,Math.cos(p.lean),Math.sin(p.lean)),on=(x,y)=>hip.clone().add(dir.clone().multiplyScalar(y)).add(V3(x,0,0));
  this.top.position.copy(hip);this.top.rotation.x=p.lean;this.pel.position.copy(hip).add(V3(0,-.03,0));
  this.bone(this.neck,on(0,.5),on(0,.62));const hd=on(0,.735);this.head.position.copy(hd);this.head.rotation.x=p.lean+p.nod;
  [-1,1].forEach((s,i)=>{const A=this.arm[i],sh=on(s*.168,.445),[el,ha]=this.ik(sh,V3(...(i?p.hr:p.hl)),.285,.26,V3(s*.9,-.5,-.55));
   this.bone(A.u,sh,el);this.bone(A.f,el,ha);A.j[0].position.copy(sh);A.j[1].position.copy(el);A.h.position.copy(ha);A.h.quaternion.setFromUnitVectors(UP(),ha.clone().sub(el).normalize());A.w=ha;
   const G=this.leg[i],h0=hip.clone().add(V3(s*.082,-.04,0)),[kn,an]=this.ik(h0,V3(...(i?p.fr:p.fl)),.44,.43,V3(s*.12,0,1));
   this.bone(G.u,h0,kn);this.bone(G.f,kn,an);G.j[0].position.copy(h0);G.j[1].position.copy(kn);G.h.position.copy(an)});return this}
 grip(o,dy=0){this.g.updateMatrixWorld(true);const v=this.arm[1].w.clone();this.g.localToWorld(v);o.position.set(v.x,v.y+dy,v.z)}
}

/* ---- props ---- */
const cookie3=()=>{const g=group(cyl(1,1,.17,M.wafer,0,.2,0),cyl(.93,.93,.24,M.white),cyl(1,1,.17,M.wafer,0,-.2,0));
 for(const y of[.29,-.29]){for(const r of[.84,.36]){const t=mesh(new THREE.TorusGeometry(r,.028,8,56),M.wafer,0,y,0);t.rotation.x=Math.PI/2;g.add(t)}for(let i=0;i<12;i++){const a=i/12*6.283;g.add(ball(.07,M.wafer,Math.cos(a)*.6,y,Math.sin(a)*.6,[1,.5,1]))}}
 for(let i=0;i<44;i++){const a=i/44*6.283;for(const y of[.2,-.2])g.add(mesh(new THREE.BoxGeometry(.05,.15,.05),M.wafer,Math.cos(a),y,Math.sin(a)))}return g};
const cup3=(m='gold')=>{const g=group(lathe([[.001,0],[.68,0],[.7,.04],[1,1.9],[1.05,1.93],[1.05,2],[.97,2],[.95,1.9],[.66,.1],[.001,.1]],M[m]));for(const y of[.7,1.25]){const t=mesh(new THREE.TorusGeometry(.7+.3*y/1.9+.005,.025,8,48),M.white,0,y,0);t.rotation.x=Math.PI/2;g.add(t)}g.scale.setScalar(.085);return g};
const bag3=(m='white',band='gold')=>{const g=new THREE.Group(),b=(w,h,d,x,y,z,k=m)=>g.add(mesh(new THREE.BoxGeometry(w,h,d),M[k],x,y,z));b(.44,.02,.28,0,.01,0);b(.44,.5,.012,0,.25,.14);b(.44,.5,.012,0,.25,-.14);b(.012,.5,.28,.22,.25,0);b(.012,.5,.28,-.22,.25,0);b(.445,.07,.016,0,.3,.142,band);
 for(const z of[-.14,.14]){const t=mesh(new THREE.TorusGeometry(.09,.009,8,24,Math.PI),M.black,0,.5,z);g.add(t)}return g};
const fish3=(m=M.gold)=>{const s=new THREE.Shape();s.moveTo(.5,0);s.bezierCurveTo(.3,.27,-.05,.27,-.3,.05);s.lineTo(-.55,.23);s.lineTo(-.47,0);s.lineTo(-.55,-.23);s.lineTo(-.3,-.05);s.bezierCurveTo(-.05,-.27,.3,-.27,.5,0);
 const g=group(mesh(new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelSize:.015,bevelThickness:.015,bevelSegments:3,curveSegments:24}),m,0,0,-.025));
 for(const z of[-.045,.045]){g.add(ball(.032,M.black,.3,.05,z,[1,1,.5]));for(const x of[.12,0,-.12]){const t=mesh(new THREE.TorusGeometry(.1,.008,6,18,Math.PI),M.black,x-.03,0,z);t.rotation.z=-Math.PI/2;g.add(t)}}return g};
const plate3=()=>{const g=group(lathe([[.001,0],[.11,0],[.16,.022],[.17,.024],[.17,.03],[.11,.008],[.001,.008]],M.hSilver)),t=mesh(new THREE.TorusGeometry(.168,.009,8,48),M.gold,0,.027,0);t.rotation.x=Math.PI/2;g.add(t);g.scale.setScalar(1.3);return g};
const pot3=()=>{const g=group(lathe([[.001,0],[.26,0],[.29,.03],[.29,.36],[.31,.37],[.31,.39],[.27,.39],[.27,.04],[.001,.04]],M.black));const r=mesh(new THREE.TorusGeometry(.295,.014,10,48),M.gold,0,.385,0);r.rotation.x=Math.PI/2;g.add(r);for(const x of[-1,1]){const t=mesh(new THREE.TorusGeometry(.075,.016,10,24),M.gold,x*.33,.27,0);t.rotation.x=Math.PI/2;g.add(t)}return g};
const cake3=()=>{const g=group(cyl(.3,.3,.02,M.gold,0,.01,0),cyl(.24,.24,.16,M.white,0,.1,0),cyl(.15,.15,.13,M.white,0,.245,0),cyl(.012,.012,.12,M.black,0,.37,0),ball(.02,M.gold,0,.45,0,[1,1.7,1]));for(let i=0;i<18;i++){const a=i/18*6.283;g.add(ball(.027,M.gold,Math.cos(a)*.24,.18,Math.sin(a)*.24));if(i%2)g.add(ball(.022,M.gold,Math.cos(a)*.15,.31,Math.sin(a)*.15))}return g};
const table3=()=>{const g=group(mesh(new THREE.BoxGeometry(.95,.05,.6),M.black,0,.8,0));for(const x of[-.42,.42])for(const z of[-.24,.24])g.add(cyl(.02,.016,.78,M.gold,x,.39,z));return g};
const ring3=(r,x,z)=>{const t=mesh(new THREE.TorusGeometry(r,.014,8,64),M.gold,x,.012,z);t.rotation.x=Math.PI/2;return t};
const confetti=(S,x0,w=2.4,h=2.6)=>{const n=130,im=new THREE.InstancedMesh(new THREE.PlaneGeometry(.045,.07),new THREE.MeshStandardMaterial({color:0xffffff,metalness:.8,roughness:.25,envMap:env,side:2}),n),d=new THREE.Object3D(),c=[0xe2ab35,0xd5d9e0,0x18181b].map(k=>new THREE.Color(k).convertSRGBToLinear()),q=[];for(let i=0;i<n;i++){q.push([Math.random()*w-w/2+x0,Math.random()*h,Math.random()*1.6-.8,.4+Math.random()*.6,Math.random()*6]);im.setColorAt(i,c[i%3])}S.add(im);
 return t=>{q.forEach((p,i)=>{d.position.set(p[0]+Math.sin(t+p[4])*.1,h-((p[1]+t*p[3])%h),p[2]);d.rotation.set(t*3+p[4],t*2+p[4],p[4]);d.updateMatrix();im.setMatrixAt(i,d.matrix)});im.instanceMatrix.needsUpdate=true}};

/* ---- the scenes: each returns {cam, look, upd(t, say)} ---- */
const bust=(S,open)=>{const h=headOf('knots',M.hBlack,open),n=cyl(.34,.42,1,M.skin,0,-1.15,-.12),b=lathe([[.001,-1.5],[1.25,-1.5],[1.45,-.75],[1.38,-.35],[.95,-.05],[.42,.08],[.001,.1]],M.gold);b.scale.z=.55;b.position.y=-1.45;const p=group(h);S.add(p,n,b);return h};
const facePath=[[0,.42,.8],[.24,.34,.86],[.5,.0,.76],[.4,-.36,.72],[.06,-.53,.86]];
const onFace=(c,u)=>{const k=Math.min(3.999,Math.max(0,u*4)),i=Math.floor(k),f=ease(k-i),a=facePath[i],b=facePath[i+1],v=V3(mix(a[0],b[0],f),mix(a[1],b[1],f),mix(a[2],b[2],f)).multiplyScalar(1.06),n=v.clone().normalize();c.position.copy(v).add(n.clone().multiplyScalar(.13));c.quaternion.setFromUnitVectors(UP(),n)};
const crew=S=>[['black','grey','cloud','hBlack',-2.05,-.35],['gold','black','knots','hBlack',-1.5,-.7],['grey','black','locs','hBrown',-1.05,-.35]].map(([a,b,c,d,x,z])=>new Woman(S,a,b,c,d).at(x,z,.75));
const wide={w:1.75,cam:[.3,1.75,5.3],look:[0,.92,0]};
const SC={
 'how-0-0':S=>{const h=bust(S,false),c=cookie3();c.scale.setScalar(.2);h.add(c);return{cam:[1.1,.35,5.5],look:[0,-.02,0],upd(t){h.rotation.x=-.42*ease(t/1);onFace(c,0);const k=1-ease((t%5-.6)/1.1);c.position.add(V3(0,k*.9,k*1.1))}}},
 'how-0-1':S=>{const h=bust(S,true),c=cookie3();c.scale.setScalar(.2);h.add(c);return{cam:[.9,.2,5.5],look:[0,-.02,0],upd(t){const u=(t%5)/4.2;onFace(c,u);h.rotation.set(mix(-.42,-.1,ease(u)),Math.sin(t*2.3)*.12,-Math.sin(Math.min(1,u)*3.14)*.3+Math.sin(t*7)*.03)}}},
 'how-0-2':S=>{const h=bust(S,true),c=cookie3(),f=confetti(S,0,5,5);c.scale.setScalar(.2);h.add(c);return{cam:[.6,.1,5.5],look:[0,-.02,0],upd(t){c.position.set(0,-.56,.86);c.rotation.set(.1,0,0);h.rotation.set(Math.sin(t*5)*.08,Math.sin(t*1.7)*.25,0);f(t)}}},
 duo:S=>{const a=new Woman(S,'gold','black','cloud','hBlack').at(-.78,0,Math.PI/2-.45),b=new Woman(S,'black','grey','locs','hBrown').at(.78,0,-Math.PI/2+.45),c=cup3();S.add(c,ring3(.24,0,.12));c.position.set(0,0,.12);return{a,b,c}},
 'how-1-0':S=>{const{a,b}=SC.duo(S);return{cam:[.5,1.5,3.9],look:[0,.88,0],upd(t){const q=pose({hip:[0,.9+Math.sin(t*2.4)*.012,0],hl:[-.24,.93,.05],hr:[.24,.93,.05],nod:.12});a.set(q);b.set(q)}}},
 'how-1-1':S=>{const{a,b}=SC.duo(S),o=['head','shoulders','knees','toes'];return{cam:[-.4,1.5,4],look:[0,.95,0],upd(t,say){const k=t/1.15,i=Math.floor(k),q=lerp(PO[o[(i+3)%4]],PO[o[i%4]],ease((k-i)*3.4));a.set(q);b.set(lerp(PO[o[(i+3)%4]],PO[o[i%4]],ease((k-i)*3.4-.35)));say(o[i%4][0].toUpperCase()+o[i%4].slice(1)+'!')}}},
 'how-1-2':S=>{const{a,b,c}=SC.duo(S);a.at(-.62,.02,Math.PI/2-.1);return{cam:[.5,1.5,4.2],look:[0,.95,0],upd(t,say){const k=t%4;say(k>.5?'Cup!':'');const g=ease((k-.6)/.35),u=ease((k-1.4)/.6),dn=ease((k-3.6)/.4);a.set(lerp(lerp(lerp(STAND,PO.grab,g),PO.up,u),STAND,dn));b.set(lerp(lerp(STAND,PO.squat,ease((k-.8)/.5)),STAND,ease((k-1.7)/.6)));if(k>.98&&k<3.6)a.grip(c,-.06);else c.position.set(0,0,.12)}}},
 'how-2-0':S=>{const w=crew(S),g=new Woman(S,'gold','grey','waves','hBlack'),ck=cake3(),r=mesh(new THREE.TorusGeometry(.42,.02,12,64),M.gold,-.55,2.02,-.1),d=mesh(new THREE.CircleGeometry(.42,48),M.black,-.55,2.02,-.14);d.castShadow=false;ck.scale.setScalar(1.05);S.add(ck,r,d,ball(.05,M.gold,-1.02,1.86,-.1),ball(.03,M.gold,-1.13,1.79,-.1));
  const f=(a,b,c,x,y,z,m='black')=>mesh(new THREE.BoxGeometry(a,b,c),M[m],x,y,z);S.add(f(.09,2.1,.1,1.2,1.05,-.8),f(.09,2.1,.1,2.15,1.05,-.8),f(1.04,.09,.1,1.675,2.12,-.8));const door=group(f(.86,2.02,.05,.43,1.02,0,'grey'),ball(.035,M.gold,.76,1,.05));door.position.set(1.24,0,-.76);S.add(door);
  return{...wide,upd(t){const k=t%6;w.forEach((p,i)=>p.set(lerp(STAND,pose({lean:.15,nod:.12,hr:[.08,1.56,.24]}),.5+.5*Math.sin(t*1.5+i*2))));g.at(1.68,mix(.35,-2.3,ease(k/3.4)),Math.PI);g.g.visible=k<3.6;g.set(walk(t*7,.4));door.rotation.y=-1.9*(1-ease((k-3.6)/.8));ck.position.set(-.55,1.82,.04);ck.rotation.y=t*.7}}},
 'how-2-1':S=>{const w=crew(S),g=new Woman(S,'gold','grey','waves','hBlack'),tb=table3(),ck=cake3();tb.position.set(1.55,0,-.2);ck.position.set(1.55,.83,-.2);S.add(tb,ck);return{...wide,upd(t,say){const s=Math.sin(t*.8-1.2),x=mix(-.35,.88,.5+.5*s),near=.5+.5*s,fw=Math.cos(t*.8-1.2)>0;g.at(x,.25,fw?Math.PI/2-.2:-Math.PI/2+.2);g.set(walk(t*6,.35));w.forEach((p,i)=>{const q=lerp(PO.yell,PO.cheer,ease(near*1.5-.5));q.hip=[0,.92+Math.abs(Math.sin(t*7+i))*.05*near,0];p.set(q)});say(near>.66?'AHHHH!':near>.33?'Ahhh':'ahh…',.55+near*.7)}}},
 'how-2-2':S=>{const w=crew(S),g=new Woman(S,'gold','grey','waves','hBlack').at(1.62,-.62,-.35),tb=table3(),ck=cake3(),kn=group(mesh(new THREE.BoxGeometry(.012,.04,.26),M.silver,0,0,.17),mesh(new THREE.BoxGeometry(.022,.035,.1),M.black)),f=confetti(S,0,4.6);tb.position.set(1.4,0,.05);ck.position.set(1.4,.83,.05);S.add(tb,ck,kn);return{...wide,upd(t,say){g.set(pose({lean:.22,nod:.15,hr:[-.02,1.2+Math.sin(t*4)*.07,.38],hl:[-.24,1.0,.3]}));g.grip(kn,.01);kn.rotation.y=-.35;w.forEach((p,i)=>{const q={...PO.cheer};q.hip=[0,.9+Math.abs(Math.sin(t*6+i))*.09,0];p.set(q)});say('AHHHHH!',1.1+Math.sin(t*9)*.05);f(t)}}},
 lanes:(S,n)=>{const o=[];[['gold','black','knots','hBlack',.75,'gold'],['black','grey','locs','hBrown',-.75,'grey']].forEach(([a,b,h,m,z,c],i)=>{const bg=bag3(i?'black':'white');bg.position.set(-2.15,0,z);bg.rotation.y=.35;S.add(bg);const cs=[];for(let k=0;k<5;k++){const q=cup3(c=='gold'?'gold':'silver');q.position.set(.75+k*.34,0,z);S.add(q);cs.push(q)}o.push({r:new Woman(S,a,b,h,m).at(-1.35,z,Math.PI/2-.15),m:n?new Woman(S,a,b,i?'cloud':'waves',i?'hBlack':'hBrown').at(-1.72,z-.32,Math.PI/2-.3):null,bg,cs,z})});return o},
 'how-3-0':S=>{const o=SC.lanes(S,1);return{w:2.05,cam:[.2,2.1,5],look:[-.3,.72,0],upd(t){o.forEach((l,i)=>{const q=pose({hip:[0,.88+Math.sin(t*3+i)*.015,0],lean:.18,nod:-.1,fl:[-.1,.07,-.2],fr:[.1,.07,.18],hl:[-.2,1.1,.2],hr:[.2,1.1,-.05]});l.r.set(q);l.m.set(STAND)})}}},
 'how-3-1':S=>{const o=SC.lanes(S,1);return{w:2.05,cam:[-.2,2.1,5],look:[-.3,.72,0],upd(t){o.forEach((l,i)=>{const T=i?3.1:2.6,n=Math.floor(t/T)%5,k=(t%T)/T,x1=.75+n*.34-.4,out=k<.45,x=k<.4?mix(-1.6,x1,k/.4):k<.52?x1:k<.92?mix(x1,-1.75,(k-.52)/.4):-1.75;
   l.cs.forEach((c,j)=>{c.visible=j>=n;if(j>n||k<.46)c.position.set(.75+j*.34,0,l.z)});l.r.at(x,l.z,k<.52?Math.PI/2:-Math.PI/2);
   const st=k>.4&&k<.52?1-Math.abs(k-.46)/.06:0;let q=lerp(walk(t*11,1),PO.grab,ease(st*1.6));if(k>=.52)q=pose({...q,hr:[.2,1.25,.3]});if(k>.92)q=pose({lean:.35,hr:[.02,.85,.42]});l.r.set(q);
   if(k>=.46&&k<.96){l.r.grip(l.cs[n],-.07)}else if(k>=.96)l.cs[n].visible=false;l.m.set(lerp(STAND,PO.cheer,.5+.5*Math.sin(t*6+i)))})}}},
 'how-3-2':S=>{const a=new Woman(S,'gold','black','knots','hBlack').at(-.72,0,.35),b=new Woman(S,'gold','black','waves','hBrown').at(.72,0,-.35),bg=bag3(),f=confetti(S,0,4);bg.scale.setScalar(1.6);bg.position.z=.35;S.add(bg);for(let i=0;i<5;i++){const c=cup3();c.position.set((i-2)*.14,.62+(i%2)*.09,.35+(i%2?-.08:.06));c.rotation.set(.2,0,(2-i)*.14);c.scale.setScalar(.1);S.add(c)}return{cam:[.4,1.7,4.4],look:[0,1,0],upd(t){[a,b].forEach((p,i)=>{const q={...PO.cheer};const j=Math.abs(Math.sin(t*4.5+i*.6))*.14;p.g.position.y=j;p.set(q)});f(t)}}},
 /* four women around one pot; everything faces the middle */
 fishy:S=>{const p=pot3();p.scale.setScalar(1.25);S.add(p,ring3(.62,0,0));return[['gold','black','cloud','hBlack',158],['black','grey','locs','hBlack',22],['grey','black','waves','hBrown',228],['white','black','knots','hBlack',312]].map(([a,b,h,m,deg],k)=>{const A=deg*Math.PI/180,cx=Math.cos(A),cz=Math.sin(A),yaw=Math.atan2(cz,-cx),w=new Woman(S,a,b,h,m),pl=plate3(),f=fish3([M.fOrange,M.fBlue,M.fPurple,M.fWhite][k]),fg=group(f),pg=group(pl);f.scale.setScalar(.4);fg.rotation.y=pg.rotation.y=yaw;S.add(fg,pg);
  return{k,w,f,pl,fish(r,y,z){fg.position.set(cx*r,y,cz*r);f.rotation.z=z},stand(r,q,turn=0){w.at(cx*r,cz*r,Math.atan2(-cx,-cz)+turn).set(q);w.grip(pg)},flap(t,r){const fl=Math.sin(t*15+k*1.3);this.stand(r+.8,pose({...PO.squat,hr:[.06,.52+fl*.13,.52],fl:[-.13,.07+Math.max(0,Math.sin(t*5+k))*.05,-.22+Math.sin(t*5+k)*.07]}));pl.rotation.set(.6,0,-.9+fl*.5)}}})},
 'how-4-0':S=>{const o=SC.fishy(S);return{w:1.85,cam:[.3,2.9,4.6],look:[0,.5,0],upd(t){o.forEach((l,i)=>{l.stand(1.9,PO.squat);l.pl.rotation.set(.6,0,-1);const k=ease((t%5-.4-i*.25)/.6);l.fish(1.1,.13+(1-k)*1.8,(1-k)*2)})}}},
 'how-4-1':S=>{const o=SC.fishy(S);return{w:1.85,cam:[-.3,2.9,4.6],look:[0,.5,0],upd(t){o.forEach((l,i)=>{const T=5.2+i*.7,u=(t%T)/T,r=mix(1.15,.6,u);l.fish(r,.13+Math.abs(Math.sin(u*Math.PI*8))*.2,Math.cos(u*Math.PI*16)*.4);l.flap(t,r)})}}},
 'how-4-2':S=>{const o=SC.fishy(S),f=confetti(S,0,4.4);return{w:1.85,cam:[.3,2.9,4.6],look:[0,.6,0],upd(t){const k=t%4,u=ease(k);o.forEach((l,i)=>{if(i){const r=.72+i*.09;l.fish(r,.13+Math.abs(Math.sin(t*4+i))*.12,Math.sin(t*8+i)*.3);l.flap(t,r);return}
   l.fish(mix(.62,0,u),.13+Math.sin(u*3.14)*.95+u*.25,u*1.4);const c=ease((k-.9)/.4),q=lerp(PO.squat,PO.cheer,c);l.stand(1.42,q,c*.9);l.w.g.position.y=k>1.3?Math.abs(Math.sin(t*5))*.1:0;l.w.grip(l.pl.parent);l.pl.rotation.set(mix(.6,1.3,c),0,mix(-.9,0,c))});f(t)}}},
 /* supplies: items spin in one at a time; window.itemAt holds the moments, view the visible width and height */
 spread:(S,list,fit)=>{const g=list.map((o,k)=>{const b=group(o);S.add(b);return b});return{bare:1,floaty:1,cam:[0,.55,7],look:[0,0,0],upd(t,say,view){const n=g.length,cell=view.w/n,at=window.itemAt||[];g.forEach((b,k)=>{const e=ease((t-(at[k]??0))/.55),s=Math.min(cell*.28,view.h*.27)*(fit[k]||1);b.position.set((k-(n-1)/2)*cell,view.h*.09+(1-e)*view.h*.7+Math.sin(t*1.6+k)*.05,0);b.rotation.y=(1-e)*5+t*.7*(b.userData.sway?0:1)+(b.userData.sway?Math.sin(t*1.1+k)*.4:0);b.scale.setScalar(Math.max(.001,s*e))})}}},
 'items-0':S=>{const c=cookie3();c.rotation.x=1.2;return SC.spread(S,[c],[1])},
 'items-1':S=>{const c=cup3();c.scale.setScalar(.8);c.position.y=-.8;const p=SC.heads([['locs','hBlack',-.95,0,.5],['cloud','hBrown',.95,0,.5]]);const o=SC.spread(S,[c,p],[1,1]);p.parent.userData.sway=1;return o},
 heads:l=>group(...l.map(([st,h,x,y,s,z=0])=>{const q=headOf(st,M[h],false);q.scale.setScalar(s);q.position.set(x,y,z);return q})),
 'items-2':S=>{const a=SC.heads([['waves','hBrown',0,-.15,.62]]),b=SC.heads([['knots','hBlack',-.95,-.1,.46],['cloud','hBlack',0,.1,.46,-.3],['locs','hBlack',.95,-.1,.46]]),o=SC.spread(S,[a,b],[1,1]);a.parent.userData.sway=b.parent.userData.sway=1;return o},
 'items-3':S=>{const a=group(...[0,1,2,3,4].map(k=>{const c=cup3(k%2?'silver':'gold');c.scale.setScalar(.21);c.position.set((k-2)*.5,-.25,0);return c})),b=bag3();b.scale.setScalar(2.6);b.position.y=-.8;const o=SC.spread(S,[a,b],[1,1]);a.parent.userData.sway=b.parent.userData.sway=1;return o},
 'items-4':S=>{const p=pot3();p.scale.setScalar(2.5);p.position.y=-.5;const q=group(...[0,1,2,3].map(k=>{const c=plate3();c.scale.setScalar(3.1);c.rotation.x=1.15;c.position.set(k%2?.5:-.5,k<2?.5:-.5,0);return c})),f=group(...['fOrange','fBlue','fPurple','fWhite'].map((m,k)=>{const c=fish3(M[m]);c.scale.setScalar(.92);c.position.set(k%2?.52:-.52,k<2?.4:-.4,0);return c}));const o=SC.spread(S,[p,q,f],[1,1,1.05]);q.parent.userData.sway=f.parent.userData.sway=1;return o},
 /* title props */
 'title-0':S=>{const c=cookie3();S.add(c);return{bare:1,cam:[0,.2,4.4],look:[0,0,0],upd(t){c.rotation.set(1.15+Math.sin(t)*.2,0,t*.8)}}},
 'title-1':S=>{const c=cup3();c.scale.setScalar(.95);c.position.y=-.95;const g=group(c);S.add(g);return{bare:1,cam:[0,.9,4.6],look:[0,0,0],upd(t){g.rotation.set(Math.sin(t*1.1)*.15,t*.5,Math.sin(t*1.6)*.22)}}},
 'title-2':S=>{const h=headOf('waves',M.hBrown,false);h.position.y=-.38;const g=group(h);S.add(g);return{bare:1,fit:1,cam:[0,.1,8.4],look:[0,.05,0],upd(t){g.rotation.set(Math.sin(t*1.7)*.05,Math.sin(t*.9)*.35,Math.sin(t*1.3)*.05)}}},
 'title-3':S=>{const b=bag3(),g=group(b);b.scale.setScalar(3);b.position.y=-1.15;for(let i=0;i<5;i++){const c=cup3(i%2?'silver':'gold');c.scale.setScalar(.2);c.position.set((i-2)*.24,.12+(i%2)*.2,i%2?-.15:.12);c.rotation.z=(2-i)*.14;g.add(c)}S.add(g);return{bare:1,cam:[0,.9,4.8],look:[0,-.05,0],upd(t){g.rotation.y=Math.sin(t*.9)*.6;g.position.y=Math.abs(Math.sin(t*2))*.1}}},
 'title-4':S=>{const f=fish3(M.fOrange);f.scale.setScalar(2.4);S.add(f);return{bare:1,cam:[0,.2,4.2],look:[0,0,0],upd(t){f.rotation.set(0,Math.sin(t*1.4)*.7,Math.sin(t*6)*.12);f.position.y=Math.abs(Math.sin(t*3))*.3-.1}}},
 /* the midnight ball: rides at the top of the pole, drops through the last minute */
 ball:S=>{const n=1500,g=new THREE.Group(),q=new THREE.PlaneGeometry(.082,.082),im=new THREE.InstancedMesh(q,M.mirror,n),ig=new THREE.InstancedMesh(q,M.mirrorG,n),d=new THREE.Object3D();let a=0,b=0;const rows=34;for(let r=0;r<rows;r++){const la=(r+.5)/rows*Math.PI,m=Math.max(4,Math.round(Math.sin(la)*66));for(let k=0;k<m;k++){const lo=k/m*6.283,v=V3(Math.sin(la)*Math.cos(lo),Math.cos(la),Math.sin(la)*Math.sin(lo));d.position.copy(v);d.lookAt(v.multiplyScalar(2));d.rotateX((Math.random()-.5)*.16);d.rotateY((Math.random()-.5)*.16);d.updateMatrix();if((r+Math.round(lo*3))%4==0)ig.setMatrixAt(b++,d.matrix);else im.setMatrixAt(a++,d.matrix)}}im.count=a;ig.count=b;
  g.add(ball(.975,M.black),im,ig);const cap=cyl(.16,.2,.2,M.gold,0,1.04,0);g.add(cap);const pole=cyl(.035,.035,14,M.silver,0,0,-.0),star=[];S.add(pole,g);
  for(let i=0;i<14;i++){const s=group(mesh(new THREE.PlaneGeometry(.5,.012),new THREE.MeshBasicMaterial({color:0xfff3cf,transparent:true,side:2})),mesh(new THREE.PlaneGeometry(.012,.5),new THREE.MeshBasicMaterial({color:0xfff3cf,transparent:true,side:2})));s.children.forEach(m=>m.castShadow=false);S.add(s);star.push([s,Math.random()*6.28,Math.random()*2-1,Math.random()*9])}
  let y=1.15;return{bare:1,night:1,cam:[0,0,10.2],look:[0,0,0],upd(t){const left=window.midnightLeft??99999,want=left>=60?1.15:mix(-.8,1.15,Math.max(0,left)/60);y+=(want-y)*.08;g.position.y=y;g.rotation.y=t*.45;star.forEach(([s,a,b,p])=>{const k=Math.max(0,Math.sin(t*1.8+p));s.position.set(Math.cos(a)*.95,y+b*.85,1.05);s.scale.setScalar(k*k*1.3+.001)})}}}
};
const free=()=>{cancelAnimationFrame(raf);if(cur){cur.S.traverse(o=>o.geometry&&o.geometry.dispose());cur.ro.disconnect();cur=null}};
window.Show3D={stop:free,mount(el,key,label,opt={}){
 free();if(!SC[key]||!init())return false;
 const S=new THREE.Scene(),o=SC[key](S),C=new THREE.PerspectiveCamera(34,1,.1,60),sun=new THREE.DirectionalLight(0xffffff,o.bare?1.3:1.15);
 sun.position.set(-2.5,6,4.5);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4,far:18});sun.shadow.bias=-.0012;sun.shadow.normalBias=.02;S.add(sun,new THREE.AmbientLight(0xffffff,.25));
 if(!o.bare&&!key.startsWith('how-0')){const f=mesh(new THREE.PlaneGeometry(40,40),M.floor);f.rotation.x=-Math.PI/2;f.castShadow=false;S.add(f);const gr=new THREE.GridHelper(40,56,0xb08a35,0xbfc2c9);gr.position.y=.003;S.add(gr);S.fog=new THREE.Fog(0xf6f6f7,6.5,13)}
 el.prepend(R.domElement);
 const size=()=>{const w=el.clientWidth||2,h=el.clientHeight||2;R.setSize(w,h,false);C.aspect=w/h;C.fov=2*Math.atan(Math.tan((o.night?26:34)*Math.PI/360)*(o.bare?Math.max(1,.95/C.aspect):Math.max(1,(o.w||1.42)/C.aspect)))*180/Math.PI;if(opt.film&&o.bare&&!o.floaty){C.fov*=1.42;C.setViewOffset(w,h,0,h*.13,w,h)}C.updateProjectionMatrix()};
 const ro=new ResizeObserver(size);ro.observe(el);size();cur={S,ro};let last='';
 const say=(t,k=1)=>{if(!label)return;if(t!==last){label.textContent=last=t}label.style.transform=`translateX(-50%) scale(${k})`};
 let n=0,mark=performance.now(),wired=null;const t0=mark,look=V3(...o.look);
 const frame=()=>{const t=calm?(o.floaty?9:1.7):(performance.now()-t0)/1000;
  const sw=o.bare||calm?0:(1-ease(t/1.5))*1.1+Math.sin(t*.35)*.16,p=V3(...o.cam).sub(look).applyAxisAngle(UP(),sw);C.position.copy(look).add(p);C.lookAt(look);
  const vh=2*Math.tan(C.fov*Math.PI/360)*C.position.distanceTo(look);const wire=!calm&&t<(opt.wire||0);if(wire!==wired){wired=wire;S.traverse(m=>{if(m.material&&'wireframe'in m.material)m.material.wireframe=wire})}o.upd(t,say,{w:vh*C.aspect,h:vh});R.render(S,C);const now=performance.now();if(++n%40==0){if((now-mark)/40>42&&R.getPixelRatio()>.7){R.setPixelRatio(Math.max(.7,R.getPixelRatio()*.75));size()}mark=now}if(!calm||o.night)raf=requestAnimationFrame(frame)};
 frame();return true}};
}
