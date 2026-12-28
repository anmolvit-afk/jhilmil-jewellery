// 3D jewellery models. Coordinates match a 400 x 400 board, y down, z towards the viewer.
import * as T from './three.module.min.js';
const GEM={ruby:['#c4002f','#5a0010'],emerald:['#00894a','#003a1c'],sapphire:['#1440c8','#04104a'],turquoise:['#12a8a0','#04504e'],polki:['#f3ead9','#4a3f30'],blush:['#e8437f','#5e0a2a'],amethyst:['#7a2bd0','#26084a'],onyx:['#0b0a0d','#000000']};
const METAL={gold:['#dfa13a',.19],silver:['#8f959d',.32],rose:['#dc8e72',.22]};
let cur,M,mats,rnd;
const cache=new Map(),memo=(k,f)=>{if(!cache.has(k))cache.set(k,f());return cache.get(k)};
const metal=()=>mats[M];
const add=(g,m,x=0,y=0,z=0,s)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);if(s)o.scale.set(...s);o.castShadow=o.receiveShadow=true;cur.add(o);return o};
const at=(x,y,f,a=0,k=1,z=0)=>{const g=new T.Group(),p=cur;g.position.set(x,y,z);g.rotation.z=a*Math.PI/180;g.scale.setScalar(k);p.add(g);cur=g;f(g);cur=p;return g};
const ball=()=>memo('ball',()=>new T.SphereGeometry(1,28,20)),ballS=()=>memo('ballS',()=>new T.SphereGeometry(1,12,8));
const bead=(x,y,r,z=r)=>add(r<3?ballS():ball(),metal(),x,y,z,[r,r,r]);
const pearl=(x,y,r,z=r)=>{const o=add(ball(),mats.pearl,x,y,z,[r,r*(.95+rnd()*.07),r]);o.rotation.z=rnd()*3};
const circ=n=>Array.from({length:n},(_,i)=>[Math.cos(i/n*2*Math.PI),Math.sin(i/n*2*Math.PI)]);
const tearPts=n=>{const s=new T.Shape();s.moveTo(0,-1);s.bezierCurveTo(.2,-.5,.62,-.1,.62,.35);s.absarc(0,.35,.62,0,Math.PI,false);s.bezierCurveTo(-.62,-.1,-.2,-.5,0,-1);return s.getSpacedPoints(n).slice(0,-1).map(p=>[p.x,p.y])};
// Faceted cut. Each facet's normal is nudged so neighbours catch different lights, as cut glass does.
const cut=(pts,cy=0)=>{const n=pts.length,v=[],nn=[],R=(k,z,o)=>pts.map((p,i)=>{const q=pts[(i+1)%n],x=o?(p[0]+q[0])/2:p[0],y=o?(p[1]+q[1])/2:p[1];return[x*k,(y-cy)*k+cy,z]});
 let sd=11;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647-.5;
 const a=R(1,0,0),b=R(.86,.26,1),c=R(.66,.4,0),d=R(.4,.47,1),t=[0,cy,.5],A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3();
 const f=(p,q,r,w=.5)=>{A.set(...p);B.set(...q);C.set(...r);const N=B.clone().sub(A).cross(C.clone().sub(A));if(N.z<0){[q,r]=[r,q];N.negate()}N.normalize();v.push(...p,...q,...r);const X=rn()*w*.12,Y=rn()*w*.12;for(const e of[p,q,r]){A.set(e[0]*.9,(e[1]-cy)*.9,.62).normalize().lerp(N,.8);A.x+=X;A.y+=Y;A.normalize();nn.push(A.x,A.y,A.z)}};
 for(let i=0;i<n;i++){const j=(i+1)%n;f(a[i],a[j],b[i]);f(b[i],a[j],b[j]);f(b[i],b[j],c[j],.8);f(b[i],c[j],c[i],.8);f(c[i],c[j],d[i],.9);f(d[i],c[j],d[j],.9);f(d[i],d[j],t,1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('normal',new T.Float32BufferAttribute(nn,3));return g};
const bezel=pts=>{const s=new T.Shape(pts.map(p=>new T.Vector2(...p)));return new T.ExtrudeGeometry(s,{depth:.28,bevelEnabled:true,bevelThickness:.12,bevelSize:.1,bevelOffset:-.1,bevelSegments:4})};
const rim=pts=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(p[0],p[1],0)),true),pts.length*2,.055,8,true);
const C32=circ(40),T44=tearPts(48);
const stone=(x,y,rx,ry,c,a=0,z=0)=>at(x,y,()=>{const k=Math.min(rx,ry)*.26+1,m=Math.min(rx,ry);
 add(memo('bzc',()=>bezel(C32)),metal(),0,0,0,[rx+k,ry+k,m]);add(memo('rmc',()=>rim(C32)),metal(),0,0,m*.42,[rx+k*.45,ry+k*.45,m*1.6]);
 add(memo('gmc',()=>cut(circ(12))),mats[c],0,0,m*.4,[rx*.98,ry*.98,m*1.1])},a,1,z);
const drop=(x,y,h,c,a=0,z=0)=>at(x,y,()=>{add(memo('bzt',()=>bezel(T44)),metal(),0,0,0,[h,h,h*.55]);
 add(memo('rmt',()=>rim(T44)),metal(),0,h*.05,h*.23,[h*.83,h*.83,h*.8]);
 add(memo('gmt',()=>cut(tearPts(16),.2)),mats[c],0,h*.07,h*.22,[h*.76,h*.76,h*.55])},a,1,z);
const flower=(x,y,r,n,c,c2=c,z=0)=>at(x,y,()=>{add(memo('disc',()=>bezel(C32)),metal(),0,0,0,[r*.68,r*.68,r*.25]);
 for(let i=0;i<n;i++){const d=i*360/n,t=d*Math.PI/180,u=t+Math.PI/n;bead(-Math.sin(u)*r*.86,Math.cos(u)*r*.86,r*.075);const h=r*Math.min(.46,2.9/n);drop(-Math.sin(t)*r*.62,Math.cos(t)*r*.62,h,c,d,r*.08)}
 for(let i=0;i<20;i++){const u=i*Math.PI/10;bead(Math.cos(u)*r*.33,Math.sin(u)*r*.33,r*.03,r*.27)}
 stone(0,0,r*.23,r*.23,c2,0,r*.12)},0,1,z);
const along=(cx,cy,rx,ry,a0,a1,step,f)=>{const p=[];let L=0;for(let i=0;i<=600;i++){const t=(a0+(a1-a0)*i/600)*Math.PI/180,x=cx+Math.sin(t)*rx,y=cy+Math.cos(t)*ry;if(i)L+=Math.hypot(x-p[i-1].x,y-p[i-1].y);p.push({x,y,L,a:-Math.atan2(Math.sin(t)/rx,Math.cos(t)/ry)*180/Math.PI})}
 const n=Math.max(2,Math.round(L/step/2)*2);let j=0;for(let i=0;i<=n;i++){while(j<600&&p[j].L<L*i/n)j++;f(p[j].x,p[j].y,p[j].a,i-n/2)}};
const off=(x,y,a,d)=>{const t=a*Math.PI/180;return[x-Math.sin(t)*d,y+Math.cos(t)*d]};
const tube=(pts,r,m=metal(),closed=false)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(pts,closed),Math.max(60,pts.length*5),r,10,closed),m);
const rope=(pts,r)=>{const c=new T.CatmullRomCurve3(pts),n=260,L=c.getLength();for(const o of[0,Math.PI]){const q=[];for(let i=0;i<=n;i++){const p=c.getPointAt(i/n),t=c.getTangentAt(i/n),a=o+i/n*L/r*.55,nx=-t.y,ny=t.x;q.push(new T.Vector3(p.x+nx*Math.cos(a)*r*.55,p.y+ny*Math.cos(a)*r*.55,p.z+r+Math.sin(a)*r*.55))}add(new T.TubeGeometry(new T.CatmullRomCurve3(q),n*2,r*.62,7),metal()).userData.skip=1}};
const V=(x,y,z=0)=>new T.Vector3(x,y,z);
let cordUp=170;
const cord=(x,y)=>{for(const s of[-1,1])rope(Array.from({length:16},(_,i)=>{const t=i/15;return V(200+s*(x*(1-t*t*.45)),y-(y+cordUp)*t)}),2.6)};
const bell=(x,y,r,a=0,z=0)=>at(x,y,()=>{bead(0,0,r);const t=add(memo('tor',()=>new T.TorusGeometry(1,.1,8,40)),metal(),0,r*.25,r,[r*1.02,r*1.02,r]);t.rotation.x=Math.PI/2;bead(0,-r*1.05,r*.3,r)},a,1,z);
const ringPts=(cx,cy,rx,ry,z)=>Array.from({length:60},(_,i)=>V(cx+Math.cos(i*Math.PI/30)*rx,cy+Math.sin(i*Math.PI/30)*ry,z));
const jhumka=(x,y,k,c,z=0)=>at(x,y,()=>{bead(0,36,5.5,10);
 // dome of revolution, flattened a little front to back
 const P=[[4,40],[14,42],[26,49],[36,61],[42,76],[45,92],[46,98]],D=.62;
 add(memo('dome',()=>new T.LatheGeometry(new T.CatmullRomCurve3(P.map(p=>V(...p))).getPoints(40).map(p=>new T.Vector2(p.x,p.y)),72)),mats[M+'2'],0,0,18,[1,1,D]);
 const cu=new T.CatmullRomCurve3(P.map(p=>V(...p)));
 for(let q=0;q<9;q++){const t=(q-4)*20*Math.PI/180;for(let i=1;i<20;i++){const p=cu.getPoint(i/20);bead(Math.sin(t)*p.x*1.01,p.y,1.15,18+Math.cos(t)*p.x*D*1.01)}}
 for(let i=0;i<5;i++){const t=(i-2)*.42;const o=at(Math.sin(t)*40,79,()=>drop(0,0,10.5,c),(i-2)*-7,1,18+Math.cos(t)*40*D-1);o.rotation.y=-t*-.8}
 const b=add(memo('band',()=>new T.CylinderGeometry(48,48,14,72,1,true)),metal(),0,100,18,[1,1,D]);b.material=mats[M+'D'];
 for(const yy of[93,107]){const t=add(memo('bt',()=>new T.TorusGeometry(48.5,1.7,10,90)),metal(),0,yy,18,[1,1,D]);t.rotation.x=Math.PI/2;t.scale.set(1,D,1)}
 for(let i=-5;i<=5;i++){const t=i*.27,o=at(Math.sin(t)*48,100,()=>stone(0,0,3.6,3.9,i%2?'polki':c),0,1,18+Math.cos(t)*48*D-.5);o.rotation.y=t*.9}
 for(let i=-6;i<=6;i++){const t=i*.225,X=Math.sin(t)*47,Z=18+Math.cos(t)*47*D-3;bead(X,111,2,Z);pearl(X,118.5,5.2,Z)}
 flower(0,0,31,8,c,'polki',4)},0,k,z);
const jhDome=(k,c)=>at(0,0,()=>{const g=at(0,0,()=>jhumka(0,-52,1,c));const z=g.children[0];z.children.filter(o=>o.isGroup&&Math.abs(o.position.y)<1&&Math.abs(o.position.x)<1).forEach(o=>z.remove(o))},0,k);
const extr=(s,d,b)=>new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:5,curveSegments:64});
const cres=(R,cy,r,hy)=>{const s=new T.Shape();s.absarc(0,cy,R,0,Math.PI*2);const h=new T.Path();h.absarc(0,hy,r,0,Math.PI*2);s.holes.push(h);return s};
const loop=(cy,r,z,b,n)=>{for(let i=0;i<n;i++){const t=i*2*Math.PI/n;bead(Math.cos(t)*r,cy+Math.sin(t)*r,b,z)}};
const chand=(x,y,k,c,z=0)=>at(x,y,()=>{bead(0,36,5.5,8);along(0,92,63,63,-106,106,12.4,(x,y,a)=>{const q=off(x,y,a,8.5);bead(x,y,2.4,4);pearl(...q,5.4,5)});
 add(memo('cres',()=>extr(cres(58,92,34,76),6,2)),mats[M+'D']);loop(92,56,9,1.5,96);loop(76,36,9,1.3,70);
 along(0,86,46,49,-118,118,14.5,(x,y,a,i)=>i%2?stone(x,y,3.6,3.6,'polki',0,7):drop(x,y,10.5,c,a,7));
 drop(0,72,19,c,0,3);pearl(0,97,6,6);flower(0,4,32,8,'polki',c,3)},0,k,z);
const choker=(c,cy=50,rx=140,ry=190)=>{cord(rx*.985,cy+30);
 along(200,cy,rx+29,ry+33,-73,73,11.4,(x,y)=>pearl(x,y,5.2));
 along(200,cy,rx+12,ry+14,-77,77,22,(x,y,a,i)=>drop(x,y,17,i%2?c:'polki',a,3));
 along(200,cy,rx-9,ry-9,-79,79,17.6,(x,y,a,i)=>stone(x,y,6.6,7.2,i%2?'polki':c,a,3));
 along(200,cy,rx-21,ry-22,-80,80,5,(x,y)=>bead(x,y,2.2,4));along(200,cy,rx-28,ry-29,-80,80,8.8,(x,y)=>pearl(x,y,4.2))};
const band=(R,h,t)=>{const p=[[R-t,-h/2],[R,-h/2],[R+t*.5,-h*.36],[R+t*.35,0],[R+t*.5,h*.36],[R,h/2],[R-t,h/2],[R-t,-h/2]].map(p=>new T.Vector2(...p));return new T.LatheGeometry(p,140)};
const kada=(x,y,R,c,z)=>at(x,y,()=>{tube(ringPts(0,0,R,R,9),13).scale.z=.75;for(const d of[-11,11])along(0,0,R+d,R+d,-180,178,4.6,(x,y)=>bead(x,y,2,12.5));along(0,0,R,R,-180,168,20.5,(x,y,a,i)=>stone(x,y,7.6,8,i%2?c:'polki',a,12))},0,1,z);
const gemBead=(x,y,r,c,z=r,l=1)=>add(ball(),mats[c+'B'],x,y,z,[r,r*l,r]);
const strand=(a,b,f,n=2)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.round(L/n);for(let i=0;i<=k;i++)f(a[0]+(b[0]-a[0])*i/k,a[1]+(b[1]-a[1])*i/k,i)};
// Paisley, the mango shape of South Indian temple jewellery
const mango=(x,y,h,c,a=0,s=1,z=0)=>at(x,y,()=>{const g=at(0,0,()=>{const P=memo('mgo',()=>{const q=new T.Shape();q.moveTo(.35,-1);q.bezierCurveTo(-.15,-1.05,-.35,-.7,-.2,-.42);q.bezierCurveTo(-.75,-.2,-.8,.85,0,.88);q.bezierCurveTo(.85,.88,.8,-.05,.3,-.4);q.bezierCurveTo(.05,-.6,.02,-.85,.35,-1);return q});
 add(memo('mgb',()=>new T.ExtrudeGeometry(P,{depth:.18,bevelEnabled:true,bevelThickness:.14,bevelSize:.1,bevelOffset:-.06,bevelSegments:4,curveSegments:20})),metal(),0,0,0,[h,h,h*.6]);
 add(memo('mgr',()=>new T.TubeGeometry(new T.CatmullRomCurve3(P.getSpacedPoints(60).slice(0,-1).map(p=>new T.Vector3(p.x,p.y,0)),true),120,.05,8,true)),metal(),0,0,h*.2,[h,h,h])});g.scale.x=s;drop(0,h*.24,h*.44,c,0,h*.12);bead(s*h*.3,-h*.92,h*.13,h*.16);if(h>30)for(let i=-4;i<=4;i++){const t=i*.42;stone(Math.sin(t)*h*.55,h*.3+Math.cos(t)*h*.47,h*.062,h*.062,'polki',0,h*.12)}},a,1,z);
const hook=(x,y,k)=>tube([V(x,y,4),V(x,y-14*k,7),V(x+8*k,y-24*k,8),V(x+17*k,y-16*k,6),V(x+18*k,y+4*k,3)],1.7*k);
const chain=(pts,r=2.1)=>{const c=new T.CatmullRomCurve3(pts),n=Math.round(c.getLength()/(r*2.5));for(let i=0;i<=n;i++){const p=c.getPointAt(i/n),t=c.getTangentAt(i/n),o=add(memo('lnk',()=>new T.TorusGeometry(1,.3,7,18)),metal(),p.x,p.y,p.z+r,[r*1.55,r,r]);o.rotation.set(i%2?1.1:0,0,Math.atan2(t.y,t.x));if(p.y<130)o.userData.skip=1}};
const ART={
 collar:c=>{cord(150,66);along(200,40,128,170,-82,82,9,(x,y)=>pearl(x,y,4.3));along(200,40,141,186,-81,81,5,(x,y)=>bead(x,y,2.2,4));
  along(200,40,155,202,-80,80,20,(x,y,a)=>stone(x,y,8.4,9.2,'polki',a,3));along(200,40,176,226,-78,78,23,(x,y,a,i)=>drop(x,y,16,i%3?'polki':c,a,3));
  along(200,40,194,247,-76,76,14.5,(x,y,a,i)=>{bead(...off(x,y,a,-3),2,4);const p=off(x,y,a,6);gemBead(p[0],p[1],5.6,c,6,1.25);pearl(...off(x,y,a,15),3.6)})},
 mango:c=>{cord(132,52);along(200,40,146,232,-84,84,25.5,(x,y,a,i)=>mango(x,y,15,i%2?'polki':c,a,x<200?-1:1));along(200,40,124,206,-86,86,8,(x,y)=>bead(x,y,3.9));along(200,40,167,256,-80,80,12.7,(x,y)=>pearl(x,y,4.2));
  mango(161,306,40,c,38,-1,4);mango(239,306,40,c,-38,1,4);flower(200,268,30,8,'polki',c,12);[-34,-17,0,17,34].forEach((d,i)=>{const y=344-Math.abs(d)*.35;bead(200+d,y,3);gemBead(200+d,y+11,5.6,c,6,1.3);pearl(200+d,y+22,4.2)})},
 pendant:c=>{chain(Array.from({length:14},(_,i)=>{const t=i/13;return V(200-(1-t)*150*(1-t*.12),-200+t*440-Math.sin(t*3.14)*14,1)}),2.5);chain(Array.from({length:14},(_,i)=>{const t=i/13;return V(200+(1-t)*150*(1-t*.12),-200+t*440-Math.sin(t*3.14)*14,1)}),2.5);bead(200,244,6);
  at(200,300,()=>{add(memo('pdo',()=>bezel(C32)),metal(),0,0,0,[44,52,12]);along(0,0,38,46,-180,170,11.5,(x,y,a)=>stone(x,y,4.3,4.3,'polki',a,5));stone(0,0,25,32,c,0,5)});bead(200,358,3.6);pearl(200,370,8.5)},
 mangalsutra:c=>{for(const s of[-1,1])for(const d of[0,13]){const q=new T.CatmullRomCurve3([V(200+s*(158-d),-180),V(200+s*(134-d),50),V(200+s*(84-d*.7),190),V(200+s*(26-d*.3),272-d*.6)]),n=Math.round(q.getLength()/8.2);for(let i=0;i<=n;i++){const p=q.getPointAt(i/n);const o=i%7===3?bead(p.x,p.y,4.6):gemBead(p.x,p.y,4,'onyx');if(p.y<40)o.userData.skip=1}}
  flower(200,292,40,8,c,'polki',3);for(const s of[-1,1]){stone(200+s*52,274,10,10,c,0,2);gemBead(200+s*52,293,3.6,'onyx')}[-20,0,20].forEach(d=>{const y=338-Math.abs(d)*.4;bead(200+d,y,3);d?pearl(200+d,y+10,5):drop(200,y+18,13,c)})},
 hoop:c=>{for(const x of[104,296])at(x,212,()=>{tube(ringPts(0,0,74,80,7),5.4,metal(),true);hook(-4,-84,1);along(0,0,74,80,-120,120,13.4,(x,y,a,i)=>stone(x,y,5.4,5.8,i%2?c:'polki',a,9));along(0,0,88,94,-104,104,12.6,(x,y,a)=>{bead(x,y,2.2,5);const p=off(x,y,a,7);pearl(p[0],p[1],5)});
   bead(0,-70,4);bead(0,-60,3,8);at(0,-52,()=>jhumka(0,-4,.52,c))})},
 tier:c=>{for(const x of[112,288])at(x,64,()=>{flower(0,0,32,8,c,'polki',4);bead(0,38,5,9);[[52,.62],[116,.84],[196,1.06]].forEach(([y,k])=>at(0,y-52*k*.3,()=>jhDome(k,c)))})},
 halo:c=>{at(200,262,()=>{tube(ringPts(0,0,82,86,0),7.5,metal(),true);for(const s of[-1,1])for(let i=0;i<5;i++){const t=(44+i*8.4)*Math.PI/180;stone(s*Math.sin(t)*83,-Math.cos(t)*87,4.6,4.6,'polki',s*(44+i*8.4),5.5)}},0,1,26).rotation.y=.3;
  at(200,142,()=>{add(memo('hlo',()=>bezel(C32)),metal(),0,0,0,[64,78,16]);along(0,0,56,69,-180,171,13,(x,y,a)=>stone(x,y,5.2,5.2,'polki',a,8));stone(0,0,38,50,c,0,8)},0,1,22)},
 pearls:c=>{const g=at(200,205,()=>{for(let k=0;k<4;k++)at(0,(k-1.5)*46,()=>{const R=134+(k*5%4),pl=k%3;add(band(R,pl?22:10,5),metal());if(pl){for(let i=0;i<30;i++){const t=(i-15)*Math.PI/15,o=at(Math.sin(t)*(R+1),0,()=>i%2?stone(0,0,8,8,c):flower(0,0,13,6,'polki',c),0,1,Math.cos(t)*(R+1));o.rotation.y=t}
   for(const s of[-1,1])for(let i=0;i<74;i++){const t=i*Math.PI/37;pearl(Math.sin(t)*(R+1),s*15,5.2,Math.cos(t)*(R+1))}}else for(let i=0;i<62;i++){const t=i*Math.PI/31;pearl(Math.sin(t)*(R+3),0,6.4,Math.cos(t)*(R+3))}})},0,1,150);g.rotation.x=.36},
 choora:c=>{const g=at(200,205,()=>{const n=13;for(let k=0;k<n;k++)at(0,(k-(n-1)/2)*15.4,()=>{const R=130+k%3,m=k===0||k===n-1?0:k%4===2?'ivory':'red';if(m){const o=add(memo('cho'+(k%3),()=>new T.TorusGeometry(130+k%3,6.4,14,120)),mats[m]);o.rotation.x=Math.PI/2;if(m==='ivory')for(let i=0;i<60;i++){const t=i*Math.PI/30;bead(Math.sin(t)*(R+6),0,1.9,Math.cos(t)*(R+6))}}
   else{add(band(R+2,20,5),metal());for(let i=0;i<48;i++){const t=(i-24)*Math.PI/24,o=at(Math.sin(t)*(R+3),0,()=>stone(0,0,5.6,6.6,i%2?'polki':c),0,1,Math.cos(t)*(R+3));o.rotation.y=t}}})},0,1,150);g.rotation.x=.36},
 haath:c=>{at(200,44,()=>{tube(ringPts(0,0,30,24,6),4,metal(),true)});flower(200,66,25,8,c,'polki',8);for(const s of[-1,1])strand([200+s*6,90],[200+s*20,150],(x,y,i)=>i%3?pearl(x,y,3.7):bead(x,y,3.2),7.4);
  flower(200,190,48,10,c,'polki',5);for(const[dx,x2]of[[-34,96],[-14,160],[14,240],[34,304]])strand([200+dx,226],[x2,312-Math.abs(x2-200)*.06],(x,y,i)=>i%4===2?gemBead(x,y,4.2,c):pearl(x,y,3.7),7.6);
  along(200,40,172,286,-46,46,20,(x,y,a,i)=>stone(x,y,7.6,8.4,i%2?c:'polki',a,3));for(const d of[-14,14])along(200,40,172+d,286+d,-47,47,8,(x,y)=>pearl(x,y,3.9))},
 matha:c=>{for(const s of[-1,1])for(const[y0,y1,m]of[[-10,150,0],[10,176,1]]){const q=new T.CatmullRomCurve3([V(200+s*8,y0+20),V(200+s*70,y0+52),V(200+s*128,(y0+y1)/2+34),V(200+s*172,y1+70)]),n=Math.round(q.getLength()/9.6);for(let i=0;i<=n;i++){const p=q.getPointAt(i/n);m&&i%4===2?stone(p.x,p.y,6.4,6.4,i%8===2?c:'polki',0,2):pearl(p.x,p.y,4.4)}}
  for(const s of[-1,1])flower(200+s*172,238,22,8,c,'polki',3);for(let y=-30,i=0;y<172;y+=10.4)i++%3?bead(200,y,4.2):pearl(200,y,5.4);at(200,238,()=>{add(memo('mth',()=>extr(cres(50,6,27,-12),5,2)),mats[M+'D']);along(0,2,39,44,-114,114,14.5,(x,y,a,i)=>i%2?stone(x,y,5,5,'polki',0,6):drop(x,y,9.5,c,a,6));along(0,6,57,57,-88,88,11.6,(x,y,a)=>pearl(x,y,5));flower(0,-14,24,8,'polki',c,5)});drop(200,316,17,c,0,2);pearl(200,340,6)},
 passa:c=>{flower(116,112,40,8,c,'polki',7);const O=[116,112];for(let i=0;i<9;i++){const t=(4+i*10.4)*Math.PI/180,u=[Math.cos(t),Math.sin(t)],f=(d)=>[O[0]+u[0]*d,O[1]+u[1]*d],a=t*180/Math.PI-90;strand(f(48),f(118),(x,y,k)=>k%3===2?bead(x,y,3.3):pearl(x,y,3.8),7.8);stone(...f(134),8.6,9.4,i%2?'polki':c,a,2);strand(f(150),f(188),(x,y)=>pearl(x,y,3.8),7.8);drop(...f(208),13.5,i%2?c:'polki',a);pearl(...f(227),4.6)}
  along(116,112,134,134,2,90,6.2,(x,y)=>bead(x,y,1.6,2))},
 choker:c=>{choker(c);drop(200,302,27,c,0,4);pearl(200,336,7)},
 haar:c=>{cord(118,60);[0,17,34].forEach((d,k)=>along(200,60,118-d,235-d*1.5,-88,88,10.6,(x,y,a,i)=>i%6?pearl(x,y,5.1):bead(x,y,5.6)));flower(200,302,58,10,c,'polki',6);pearl(180,368,5);pearl(220,368,5);drop(200,374,18,c)},
 kasu:c=>{cord(146,66);along(200,60,166,239,-84,84,22,(x,y,a)=>drop(x,y,12,c,a));along(200,60,142,212,-86,86,19,(x,y,a,i)=>at(x,y,()=>{const o=add(memo('coin',()=>new T.CylinderGeometry(16.5,16.5,3,48)),mats[M+'D'],0,0,5);o.rotation.x=Math.PI/2-.12;loop(0,15,7.2,1,34);tube(ringPts(0,0,11.5,11.5,7),.6,metal(),true);const l=[[0,-7],[4,-1],[0,7],[-4,-1]];for(const s of[-1,0,1])at(0,2,()=>add(ball(),metal(),0,-3,7,[2.2,5.5,1.6]),s*48)},a,1,(i&1)*1.6));along(200,60,122,190,-87,87,9,(x,y)=>bead(x,y,4.4));flower(200,276,38,8,c,c,9)},
 boho:c=>{cord(132,56);along(200,50,134,196,-86,86,12.6,(x,y,a,i)=>i%3?bead(x,y,5.6):stone(x,y,6.4,6.4,c,0,2));along(200,50,150,214,-62,62,22,(x,y,a)=>bell(...off(x,y,a,3),6.4,a));at(200,276,()=>{add(extr(cres(62,10,37,-10),6,2),mats[M+'D']);loop(10,60,9,1.6,96);loop(-10,39,9,1.4,70);along(0,3,49,54,-112,112,16,(x,y,a,i)=>i%2?bead(x,y,3.6,10):stone(x,y,6.2,6.2,c,0,7));along(0,10,71,71,-74,74,17.5,(x,y,a)=>bell(x,y,6.4,a));flower(0,-12,27,8,c,c,2)},0,1,4)},
 set:c=>{choker(c,64,140,196);drop(200,322,27,c,0,4);pearl(200,356,7);jhumka(152,72,.84,c);jhumka(248,72,.84,c)},
 jhumka:c=>{jhumka(112,112,1.6,c);jhumka(288,112,1.6,c)},
 chandbali:c=>{chand(106,96,1.3,c);chand(294,96,1.3,c)},
 studs:c=>{flower(128,152,88,8,c,'polki');flower(280,256,88,8,c,'polki')},
 stack:c=>{const g=at(200,205,()=>{for(let k=0;k<6;k++)at(0,(k-2.5)*31,()=>{const wide=k%3!=1,h=wide?25:15,R=132+(k*7%5);add(band(R,h,5),wide?metal():mats[M+'2']);if(wide)for(const s of[-1,1])for(let i=0;i<150;i++){const t=i*Math.PI/75;bead(Math.sin(t)*(R+3),s*h*.42,1.7,Math.cos(t)*(R+3))}
  if(wide)for(let i=0;i<44;i++){const t=(i-22)*Math.PI/22;const o=at(Math.sin(t)*(R+1),0,()=>stone(0,0,5.8,6.8,i%2?'polki':c),0,1,Math.cos(t)*(R+1));o.rotation.y=t}else for(let i=0;i<90;i++){const t=i*Math.PI/45;bead(Math.sin(t)*(R+3),0,2.4,Math.cos(t)*(R+2))}});},0,1,150);g.rotation.x=.36},
 kada:c=>{kada(150,152,98,c,0);kada(250,250,98,c,20)},
 kada1:c=>kada(200,200,150,c,0),
 ring:c=>{const g=at(200,268,()=>{const t=tube(ringPts(0,0,84,88,0),10,metal(),true);},0,1,30);g.rotation.y=.3;at(200,138,()=>{along(0,0,82,82,-180,172,14.5,(x,y)=>pearl(x,y,6.2));flower(0,0,88,8,c,'polki',2)},0,1,26)},
 tikka:c=>{let i=0;for(let y=-30;y<150;y+=11)i++%3?bead(200,y,4.6):pearl(200,y,6);along(200,226,84,84,-104,104,15,(x,y)=>pearl(x,y,6.8));flower(200,224,84,10,c,'polki',2);bead(200,320,6);drop(200,350,28,c,0,2)},
 nath:c=>{for(let i=0;i<=20;i++){const t=i/16;pearl(262*(1-t)**2+2*(1-t)*t*330+t*t*408,96*(1-t)**2+2*(1-t)*t*60+t*t*96,5.4)}tube(ringPts(190,210,122,122,5),4,metal(),true);along(190,210,136,136,-90,54,13,(x,y)=>pearl(x,y,5.8));along(190,210,121,121,-92,56,20,(x,y,a,i)=>i%2?stone(x,y,6.6,6.6,'polki',0,5):drop(x,y,15,c,a,5));flower(100,292,37,8,c,'polki',7)},
 anklet:c=>{for(const y of[104,232]){along(200,y-60,172,118,-86,86,10,(x,y)=>bead(x,y,4.7));along(200,y-60,172,134,-76,76,19.5,(x,y,a,i)=>i%2?bell(...off(x,y,a,8),7,a):drop(...off(x,y,a,3),14,c,a,2));stone(200,y+58,13,13,c,0,5)}},
 // Extra arrangements for the social posts
 none:()=>{},
 flower:c=>flower(200,200,120,8,c,'polki'),
 rings:()=>[['ruby',20,100],['emerald',200,100],['sapphire',110,262]].forEach(([c,x,y])=>at(x-10,y,()=>ART.ring(c),0,.5)),
 cover:c=>{for(const x of[-215,-75,475,615])jhumka(x,82,1.3,c)},
 // Hero: a necklace that fills a w x h board, leaving the middle free for words
 hero:(c,o)=>{const{w,h,k}=o,cx=w/2,cy=-90*k,rx=w/2+2*k,ry=h-205*k-cy-20*k,row=(d,s,f)=>along(cx,cy,rx+d*k,ry+d*k,-96,96,s*k,f);
  row(104,14.6,(x,y)=>pearl(x,y,7*k));row(72,41,(x,y,a,i)=>drop(x,y,32*k,i%2?'polki':c,a,3*k));row(29,31,(x,y,a,i)=>stone(x,y,11.6*k,13.4*k,i%2?c:'polki',a,3*k));row(6,8.4,(x,y)=>bead(x,y,3.8*k,5*k));row(-8,14.4,(x,y)=>pearl(x,y,7*k));
  flower(cx,cy+ry+62*k,90*k,10,c,'polki',14*k);pearl(cx-24*k,cy+ry+158*k,8*k);pearl(cx+24*k,cy+ry+158*k,8*k);drop(cx,cy+ry+180*k,32*k,c,0,4*k)}
};

function studio(r){const s=new T.Scene(),box=(x,y,z,w,h,i,c='#fff')=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
 s.add(new T.Mesh(new T.SphereGeometry(20,32,16),new T.MeshBasicMaterial({color:'#46362b',side:T.BackSide})));
 box(-7,8,7,7,5,10,'#fff4e2');box(9,2,5,2.2,9,6,'#ffeeda');box(0,-10,5,9,2,2.8,'#ffd9c0');box(1,3,12,6,5,2.4,'#fff0dc');box(-10,-3,3,2,6,2.5,'#e8eeff');
 box(-3,9,-2,10,2,3,'#ffe9cf');box(5,7,9,1.2,4,9);box(-11,0,1,8,8,1,'#ffe2c0');box(11,-4,1,8,7,.8,'#ffd9b0');
 const g=new T.PMREMGenerator(r),t=g.fromScene(s,.012).texture;g.dispose();return t}
// --- Light on real surfaces -------------------------------------------------
// U is shared by every material and filled in just before each draw.
const U={uH:{value:null},uHB:{value:new T.Vector4()},uCloth:{value:new T.Color()},uJit:{value:0}};
const SH=T.ShaderChunk,PARS=`uniform float uJit;uniform sampler2D uH;uniform vec4 uHB;uniform vec3 uCloth;varying vec3 vWP;
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
// Contact shading: how far the neighbours, read from a height map, stand above this point
const AO=`{float a0=fract(52.9829189*fract(dot(gl_FragCoord.xy+uJit*5.588,vec2(.06711056,.00583715))))*6.2832,oc=0.;vec2 u0=(vWP.xy-uHB.xy)/uHB.z+.5,nx=inverseTransformDirection(normal,viewMatrix).xy;
for(int l=0;l<3;l++){float r=uHB.w*(l==0?2.5:l==1?7.:20.),lod=log2(max(1.,r*.9/uHB.z*1024.));float s=0.;for(int k=0;k<4;k++){float a=a0+float(k)*1.5708+float(l);s+=clamp((textureLod(uH,u0+(vec2(cos(a),sin(a))*.7+nx*1.1)*r/uHB.z,lod).r-vWP.z)/r-.06,0.,1.);}oc+=s*.25*(l==1?.75:.6);}
float ao=1./(1.+oc*AOK);vec3 aoc=pow(vec3(ao),vec3(1.)-.55*clamp(diffuseColor.rgb,0.,1.));
reflectedLight.indirectDiffuse*=aoc;reflectedLight.indirectSpecular*=aoc;reflectedLight.directDiffuse*=mix(1.,ao,.35);
#ifdef USE_CLEARCOAT
clearcoatSpecularIndirect*=ao;
#endif
totalEmissiveRadiance*=mix(1.,ao,.6);}`;
// Soft shadows that spread with distance, like a window rather than a bulb
{const src=SH.shadowmap_pars_fragment,a=src.indexOf('float getShadow('),e=src.indexOf('vec2 cubeToUV');
 let b=a>=0?a:0,d=0,k=src.indexOf('{',a);for(let i=k;i<src.length;i++){if(src[i]==='{')d++;if(src[i]==='}'&&!--d){k=i+1;break}}
 SH.shadowmap_pars_fragment=src.slice(0,b)+`
float getShadow(sampler2D m,vec2 sz,float inten,float bias,float rad,vec4 c){c.xyz/=c.w;c.z+=bias;if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.)return 1.;
float a0=fract(52.9829189*fract(dot(gl_FragCoord.xy+uJit*5.588,vec2(.06711056,.00583715))))*6.2832,s=0.,n=0.;
for(int i=0;i<9;i++){float r=sqrt((float(i)+.5)/9.)*.016,a=a0+float(i)*2.39996;float z=unpackRGBAToDepth(texture2D(m,c.xy+r*vec2(cos(a),sin(a))));if(z<c.z){s+=z;n+=1.;}}
if(n<.5)return 1.;float w=clamp((c.z-s/n)*.62,.0007,.02),l=0.;
for(int i=0;i<14;i++){float r=sqrt((float(i)+.5)/14.)*w,a=a0+float(i)*2.39996;l+=step(c.z-w*.06,unpackRGBAToDepth(texture2D(m,c.xy+r*vec2(cos(a),sin(a)))));}
return mix(1.,l/14.,inten);}`+src.slice(k)}
// Metal and pearl pick up the colour of the silk they lie on
const ENV=SH.envmap_physical_pars_fragment.replace('return envMapColor.rgb * envMapIntensity;','return mix(envMapColor.rgb,uCloth,smoothstep(.1,-.6,reflectVec.z)*.7)*envMapIntensity;');
// A cut stone set over foil: the ray bends in, bounces between the facets behind, and bends out again
const GEMF=`{vec3 I=normalize(vGI),n=normalize(vGN),d=refract(I,n,.64),p=vec3(vGP.xy,min(vGP.z,.5));float L=0.,rot=vGS*6.2832,dk=0.;
for(int b=0;b<3;b++){float t=9.;vec3 N=vec3(0,0,-1);for(int k=0;k<9;k++){float a=rot+float(k)*.69813;vec3 q=vec3(cos(a)*.56,sin(a)*.56,-.828);if(k%2==1)q=vec3(cos(a)*.36,sin(a)*.36,-.933);float g=dot(q,d);if(g>.001){float u=((k%2==1?.6:.56)-dot(q,p))/g;if(u<t){t=max(u,0.);N=q;}}}
 if(d.z>.001){float u=(.5-p.z)/d.z;if(u<t){L+=u;break;}}p+=d*t;L+=t;d=reflect(d,N);dk+=1.;}
d.z=abs(d.z);vec3 o=refract(d,vec3(0,0,-1),1.5);if(dot(o,o)<.01)o=normalize(vec3(d.xy,.25));vec3 w=normalize(vGR*o);
vec3 e=textureCubeUV(envMap,w,.04).rgb;e=mix(e,uCloth*.6,smoothstep(.1,-.4,w.z));
vec3 fire=vec3(0);for(int i=0;i<7;i++){float a=float(i)*2.4;vec3 l=normalize(vec3(cos(a)*(.25+float(i)*.11),sin(a)*(.25+float(i)*.11)+.15,1.));float c=dot(w,l);fire+=pow(max(vec3(c-.0016,c,c+.0016),0.),vec3(700.))*FIRE;}
vec3 ab=exp(-L*uSig);float cloud=vn(vec3(vGP.xy*5.,vGS*40.))*.5+vn(vec3(vGP.xy*13.,vGS*70.))*.3;
vec3 body=ab*(e*GLOW+fire)+exp(-uSig*.7)*(BODY+cloud*CLOUD);float F=pow(1.-max(dot(-I,n),0.),4.);totalEmissiveRadiance+=body*(1.-F)*.96;}`;
const MICRO=`{float f1=length(fwidth(vWP));vec3 wp=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6)*vWP;vec3 g=wp*GR;float k=1.-smoothstep(.25,.9,f1*GR);vec3 e=vec3(.35,0,0);float c=vn(g);vec3 dn=vec3(vn(g+e.xyy)-c,vn(g+e.yxy)-c,vn(g+e.yyx)-c);vec3 g2=wp*.13;float c2=vn(g2);dn=dn*k*GA+vec3(vn(g2+e.xyy)-c2,vn(g2+e.yxy)-c2,vn(g2+e.yyx)-c2)*GB;
normal=normalize(normal-(viewMatrix*vec4(dn,0.)).xyz);roughnessFactor=clamp(roughnessFactor+(vn(wp*.11)*.6+vn(wp.zxy*.27)*.4-.45)*.09+(1.-k)*.03,.05,1.);}`;
const dress=(m,kind,o={})=>{m.defines={...m.defines,AOK:(o.ao??1.5).toFixed(2),...o.def};m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,o.u);
  s.vertexShader='varying vec3 vWP;\n'+(kind==='gem'?'varying vec3 vGI,vGN,vGP;flat varying float vGS;flat varying mat3 vGR;\n':'')+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
mat4 gm=modelMatrix*instanceMatrix;
#else
mat4 gm=modelMatrix;
#endif
vWP=(gm*vec4(position,1.)).xyz;`+(kind==='gem'?'vGR=mat3(normalize(gm[0].xyz),normalize(gm[1].xyz),normalize(gm[2].xyz));vGI=transpose(vGR)*(vWP-cameraPosition);vGN=normal;vGP=position;vGS=fract(sin(dot(gm[3].xy,vec2(12.98,78.23)))*43758.5);':''));
  let f=s.fragmentShader.replace('#include <aomap_fragment>',AO);
  if(kind!=='cloth')f=f.replace('#include <envmap_physical_pars_fragment>',ENV);
  if(kind==='metal')f=f.replace('#include <clearcoat_normal_fragment_begin>',MICRO+'\n#include <clearcoat_normal_fragment_begin>');
  if(kind==='gem')f=f.replace('#include <emissivemap_fragment>',GEMF);
  s.fragmentShader=PARS+(kind==='gem'?'uniform vec3 uSig;varying vec3 vGI,vGN,vGP;flat varying float vGS;flat varying mat3 vGR;\n':'')+f};
 m.customProgramCacheKey=()=>kind;return m};
// Film curve with the colour it washes out put back
{const s=SH.tonemapping_pars_fragment,n='vec3 CustomToneMapping( vec3 color ) { return color; }';if(s.includes(n))SH.tonemapping_pars_fragment=s.replace(n,'vec3 CustomToneMapping(vec3 color){vec3 c=ACESFilmicToneMapping(color);float l=dot(c,vec3(.2126,.7152,.0722));return clamp(l+(c-l)*(1.+.42*smoothstep(.75,.05,l)),0.,1.);}')}
// How strongly each stone swallows red, green and blue
const SIG={ruby:[.03,4.6,1.5],emerald:[3.9,.3,.95],sapphire:[4.6,1.3,.05],turquoise:[2.2,.35,.42],polki:[.01,.07,.24],blush:[.12,1.7,.85],amethyst:[.75,2.3,.3],onyx:[5,5,5]};
function materials(){if(mats)return;
 mats={pearl:dress(new T.MeshPhysicalMaterial({color:'#f0dfd2',metalness:.3,roughness:.27,clearcoat:.9,clearcoatRoughness:.07,sheen:.5,sheenRoughness:.35,sheenColor:new T.Color('#ffc4cf'),iridescence:.55,iridescenceIOR:1.5,envMapIntensity:.95}),'pearl',{ao:1.7})};
 for(const[k,v]of Object.entries(METAL)){const f=(c,r,e,side,a,b)=>dress(new T.MeshStandardMaterial({color:c,metalness:1,roughness:r,envMapIntensity:e,side}),'metal',{ao:1.25,def:{GR:'1.1',GA:a,GB:b}});mats[k]=f(v[0],v[1],1.4,T.FrontSide,'.035','.015');mats[k+'2']=f(v[0],v[1]+.07,1.3,T.DoubleSide,'.07','.11');mats[k+'D']=f(new T.Color(v[0]).multiplyScalar(.82),v[1]+.13,1.25,T.DoubleSide,'.08','.09')}
 for(const[k,v]of Object.entries(GEM)){const p=k==='polki',t=k==='turquoise';
  mats[k+'B']=dress(new T.MeshPhysicalMaterial({color:v[0],emissive:v[1],emissiveIntensity:.35,metalness:.25,roughness:.1,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:1.3}),'pearl');
  mats[k]=t||k==='onyx'?dress(new T.MeshPhysicalMaterial({color:v[0],roughness:.24,clearcoat:.8,clearcoatRoughness:.08,envMapIntensity:1}),'pearl')
   :dress(new T.MeshPhysicalMaterial({color:'#000',metalness:0,roughness:.04,ior:1.55,envMapIntensity:.8}),'gem',{u:{uSig:{value:new T.Vector3(...SIG[k])}},def:{FIRE:p?'5.':'9.',GLOW:p?'1.9':'1.3',BODY:p?'.15':'.045',CLOUD:p?'.18':'.05'}})}
 for(const[k,v]of[['red','#a8071c'],['ivory','#f3e6d0']])mats[k]=dress(new T.MeshPhysicalMaterial({color:v,roughness:.22,clearcoat:1,clearcoatRoughness:.04}),'pearl');
 for(const[k,v]of Object.entries(mats))v.name=k.replace(/B$/,'')}
const HM=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:`varying float z;void main(){
#ifdef USE_INSTANCING
vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);
#else
vec4 w=modelMatrix*vec4(position,1.);
#endif
z=w.z;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:'varying float z;void main(){gl_FragColor=vec4(z,0.,0.,1.);}'});
// Velvet woven with a half-drop trellis and lotus, in gold thread
const TILE=.3,W3=new Map();
function weave(bg,k){const id=bg+k;if(W3.has(id))return W3.get(id);const N=768,H=N,mk=()=>{const c=document.createElement('canvas');c.width=N;c.height=H;return[c,c.getContext('2d')]};
 const lotus=(x,cx,cy,u)=>{x.save();x.translate(cx,cy);x.scale(u,u);x.lineWidth=2.6/u*1.0;
  const petal=(a,l,w)=>{x.save();x.rotate(a);x.beginPath();x.moveTo(0,0);x.bezierCurveTo(w,-l*.3,w*.9,-l*.7,0,-l);x.bezierCurveTo(-w*.9,-l*.7,-w,-l*.3,0,0);x.stroke();x.beginPath();x.moveTo(0,-l*.22);x.lineTo(0,-l*.62);x.stroke();x.restore()};
  for(const[a,l,w]of[[0,62,17],[.5,56,15],[-.5,56,15],[1,48,13],[-1,48,13],[1.5,38,10],[-1.5,38,10]])petal(a,l,w);
  for(const d of[-1,1]){x.beginPath();x.moveTo(0,6);x.bezierCurveTo(d*20,34,d*46,30,d*44,10);x.bezierCurveTo(d*42,-2,d*28,2,d*31,13);x.stroke()}
  x.beginPath();x.moveTo(0,4);x.lineTo(0,46);x.stroke();for(const[a,b,c]of[[0,56,4.5],[0,-76,4],[0,0,6]]){x.beginPath();x.arc(a,b,c,0,7);x.fill()}x.restore()};
 const draw=(x,st)=>{x.strokeStyle=x.fillStyle=st;x.lineCap=x.lineJoin='round';
  for(const[w,o]of[[3.4,0],[1.5,11]])for(const d of[-1,1])for(const sh of[-N,0,N]){x.lineWidth=w;x.beginPath();for(let y=-8;y<=H+8;y+=4){const X=N/2+sh+d*(N/4*(1-Math.cos(y/H*2*Math.PI))-o);y<0?x.moveTo(X,y):x.lineTo(X,y)}x.stroke()}
  for(const d of[-1,1])for(let y=0;y<H;y+=24){x.beginPath();x.arc(N/2+d*(N/4*(1-Math.cos(y/H*2*Math.PI))-24),y,2.4,0,7);x.fill()}
  lotus(x,N/2,H/2,2.1);for(const X of[0,N])for(const Y of[0,H])lotus(x,X,Y,2.1)};
 const[mc,m]=mk(),[rc,r]=mk(),[bc,b]=mk();
 m.fillStyle=bg;m.fillRect(0,0,N,H);m.globalAlpha=k;draw(m,'#d9a548');
 r.fillStyle='rgb(0,158,0)';r.fillRect(0,0,N,H);r.globalAlpha=Math.min(1,k*1.25);draw(r,'rgb(0,92,235)');
 b.fillStyle='#777';b.fillRect(0,0,N,H);const im=b.getImageData(0,0,N,H);let sd=5;for(let i=0;i<im.data.length;i+=4){sd=(sd*16807)%2147483647;const v=119+(sd%17)-8;im.data[i]=im.data[i+1]=im.data[i+2]=v}b.putImageData(im,0,0);if(k)draw(b,'#d2d2d2');
 const tx=(c,col)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(col)t.colorSpace=T.SRGBColorSpace;return t},out={map:tx(mc,1),mr:tx(rc),bump:tx(bc)};W3.set(id,out);return out}
// Slow gold dust in the light
function motes(cx,cy,vw,vh,n){const g=new T.BufferGeometry(),a=[];for(let i=0;i<n;i++)a.push(cx+(Math.random()-.5)*vw*1.1,-cy+(Math.random()-.5)*vh*1.1,40+Math.random()*vh*.25);g.setAttribute('position',new T.Float32BufferAttribute(a,3));
 const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),q=x.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,240,190,1)');q.addColorStop(.18,'rgba(255,214,120,.75)');q.addColorStop(1,'rgba(255,190,80,0)');x.fillStyle=q;x.fillRect(0,0,64,64);
 const t=new T.CanvasTexture(c),m=new T.PointsMaterial({size:Math.min(vw,vh)*.02,map:t,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.75}),o=new T.Points(g,m),lo=-cy-vh*.55,p=g.attributes.position;
 return{o,step(k){for(let i=0;i<n;i++){let y=p.getY(i)+vh*.00035*(1+i%4)*k;if(y>lo+vh*1.1)y=lo;p.setY(i,y);p.setX(i,p.getX(i)+Math.sin(y/vh*9+i)*vw*.00012*k)}p.needsUpdate=true},free(){g.dispose();m.dispose();t.dispose()}}}
export function renderer(canvas){const R=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:!canvas});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.toneMapping=T.CustomToneMapping;R.toneMappingExposure=1.08;R.env=studio(R);return R}
// Build one piece lying on satin. Repeated parts are drawn as instances, so a necklace is a few dozen draw calls.
export function build(R,{art,c='ruby',m='gold',bg='#5a0d2c',w,h,view,o={},plain=false,wide=1.5,shadow=4096,dust=0,tilt=0}){
 materials();let seed=7;rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const S=new T.Scene(),root=new T.Group(),tmp=new T.Group(),mine=[];S.environment=R.env;root.scale.y=-1;S.add(root);cur=tmp;M=m;cordUp=o.cord??170;ART[art](c,o);tmp.updateMatrixWorld(true);
 const sets=new Map(),box=new T.Box3(),keep=new Set(cache.values());
 tmp.traverse(q=>{if(!q.isMesh)return;if(!q.userData.skip)box.expandByObject(q);const k=q.geometry.id+'_'+q.material.id+(q.matrixWorld.determinant()<0?'m':'');(sets.get(k)||sets.set(k,[]).get(k)).push(q)});
 for(const l of sets.values()){const I=new T.InstancedMesh(l[0].geometry,l[0].material,l.length),mir=l[0].matrixWorld.determinant()<0;if(mir)I.scale.x=-1;l.forEach((q,i)=>I.setMatrixAt(i,mir?q.matrixWorld.clone().premultiply(new T.Matrix4().makeScale(-1,1,1)):q.matrixWorld));I.userData.mir=mir;I.castShadow=I.receiveShadow=true;I.frustumCulled=false;root.add(I);mine.push(I);if(!keep.has(l[0].geometry))mine.push(l[0].geometry)}
 if(!view){const b=box.max.x-box.min.x,t=box.max.y-box.min.y;view=[(box.min.x+box.max.x)/2,(box.min.y+box.max.y)/2,Math.max(b*1.17,t*1.2*w/h)]}
 const[cx,cy,vw]=view,vh=vw*h/w,q=Math.max(vw,vh),cam=new T.PerspectiveCamera(16,w/h,q*.2,q*30),d=vh/2/Math.tan(8*Math.PI/180),cz=/stack|pearls|choora/.test(art)?130:0;
 const aim=(yaw=0,pitch=0,zoom=1,px=0,py=0,sx=0,sy=0)=>{pitch+=tilt;const X=cx+px-sx*vw/zoom,Y=-cy-py+sy*vh/zoom;cam.position.set(X+Math.sin(yaw)*Math.cos(pitch)*d/zoom,Y+Math.sin(pitch)*d/zoom,cz+Math.cos(yaw)*Math.cos(pitch)*d/zoom);cam.lookAt(X,Y,cz)};aim();
 const L=new T.DirectionalLight('#fff1dd',2.5);L.position.set(cx-q*.5,-cy+q*.75,q*1.25);L.target.position.set(cx,-cy,0);L.castShadow=true;Object.assign(L.shadow.camera,{left:-q*.75,right:q*.75,top:q*.75,bottom:-q*.75,near:1,far:q*4});L.shadow.mapSize.set(shadow,shadow);L.shadow.radius=5;L.shadow.normalBias=.4*q/460;L.shadow.bias=-.0004;S.add(L,L.target);
 if(!plain){const n=wide>2?200:300,g=new T.PlaneGeometry(vw*wide,vh*wide,n,n),p=g.attributes.position,F=o.fold??1;for(let i=0;i<p.count;i++){const x=p.getX(i)/q,y=p.getY(i)/q,u=x*.8+y*.55+.12*Math.sin(y*5+1),e=Math.sin(u*9+Math.sin(x*4)*1.1)*.5+Math.sin(u*17+y*3+2)*.22;p.setZ(i,(e-.75)*q*.036*F)}g.computeVertexNormals();
  const uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/q/TILE+.5,p.getY(i)/q/TILE*.72+.5);
  const w3=weave(bg,o.thread??0),b=new T.MeshPhysicalMaterial({map:w3.map,metalness:1,metalnessMap:w3.mr,roughness:1,roughnessMap:w3.mr,bumpMap:w3.bump,bumpScale:q*.0032,sheen:.5,sheenRoughness:.4,sheenColor:new T.Color(bg).multiplyScalar(2),envMapIntensity:.66}),f=new T.Mesh(g,dress(b,'cloth',{ao:1.1}));f.position.set(cx,-cy,0);f.receiveShadow=true;S.add(f);mine.push(g,b)}
 const D=dust?motes(cx,cy,vw,vh,dust):null;if(D)S.add(D.o);
 R.shadowMap.needsUpdate=true;
 // Height map of the piece, looking straight down on it
 const hs=q*1.7,hc=new T.OrthographicCamera(-hs/2,hs/2,hs/2,-hs/2,1,q*8),ht=new T.WebGLRenderTarget(1024,1024,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});hc.position.set(cx,-cy,q*4);hc.lookAt(cx,-cy,0);
 {const vis=S.children.filter(x=>x!==root&&x.visible);vis.forEach(x=>x.visible=false);const e=S.environment,cc=R.getClearColor(new T.Color()),ca=R.getClearAlpha(),au=R.shadowMap.needsUpdate;S.environment=null;S.overrideMaterial=HM;R.shadowMap.enabled=false;R.setClearColor(0,1);R.setRenderTarget(ht);R.render(S,hc);R.setRenderTarget(null);R.setClearColor(cc,ca);R.shadowMap.enabled=true;R.shadowMap.needsUpdate=au;S.overrideMaterial=null;S.environment=e;vis.forEach(x=>x.visible=true)}
 mine.push(ht);const cl3=new T.Color(bg).multiplyScalar(2.4);
 return{use(j=0){U.uH.value=ht.texture;U.uHB.value.set(cx,-cy,hs,q/440);U.uCloth.value.copy(cl3);U.uJit.value=j},S,cam,aim,cx,cy,q,cz,d,step(k){D?.step(k)},free(){D?.free();mine.forEach(x=>x.dispose());L.shadow.dispose?.();L.dispose()}}}

// Photo finish: once a piece is at rest, average many slightly shifted frames for clean edges, smooth shadows and a soft far focus
function finish(R){const gl=R.getContext();if(!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))return null;
 let a,b,n=0;const cam=new T.OrthographicCamera(-1,1,1,-1,0,1),vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 add=new T.ShaderMaterial({vertexShader:vs,fragmentShader:'uniform sampler2D t;uniform float k;varying vec2 v;void main(){gl_FragColor=vec4(min(texture2D(t,v).rgb,vec3(12.)),k);}',uniforms:{t:{value:null},k:{value:1}},transparent:true,depthTest:false,depthWrite:false,toneMapped:false}),
 out=new T.ShaderMaterial({vertexShader:vs,fragmentShader:'uniform sampler2D t;varying vec2 v;void main(){gl_FragColor=vec4(texture2D(t,v).rgb,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',uniforms:{t:{value:null}},depthTest:false,depthWrite:false}),
 quad=new T.Mesh(new T.PlaneGeometry(2,2),add),s=new T.Scene();quad.frustumCulled=false;s.add(quad);
 const size=(w,h)=>{if(a&&a.width===w&&a.height===h)return;a?.dispose();b?.dispose();a=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType});b=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:false});n=0};
 const H=(i,k)=>{let f=1,r=0;while(i){f/=k;r+=f*(i%k);i=i/k|0}return r};
 return{reset(){n=0},get n(){return n},step(B,aim){const c=R.domElement,w=c.width,h=c.height;size(w,h);n++;const jx=H(n,2)-.5,jy=H(n,3)-.5,an=n*2.4,r=Math.sqrt(H(n,5))*.0045;aim(Math.cos(an)*r,Math.sin(an)*r);B.cam.setViewOffset(w,h,jx,jy,w,h);B.use(n);
   const ac=R.autoClear;R.setRenderTarget(a);R.render(B.S,B.cam);B.cam.clearViewOffset();quad.material=add;add.uniforms.t.value=a.texture;add.uniforms.k.value=1/n;R.setRenderTarget(b);R.autoClear=false;R.render(s,cam);R.setRenderTarget(null);if(n>3){quad.material=out;out.uniforms.t.value=b.texture;R.render(s,cam)}R.autoClear=ac},free(){a?.dispose();b?.dispose()}}}

// A still picture, used by render/stills.js. Same light as the live piece, averaged over many frames
let still,sf;
export function shot(j){const{w=900,h=1125,plain,yaw=0,pitch=0,zoom,frames=32,type='image/webp'}=j;still||=renderer();const b=build(still,{...j,w,h}),n=document.createElement('canvas');n.width=w;n.height=h;const x=n.getContext('2d');
 if(plain){b.aim(yaw,pitch,zoom);still.setSize(w*2,h*2,false);b.use();still.render(b.S,b.cam)}
 else{still.setSize(w,h,false);sf||=finish(still);sf.reset();for(let i=0;i<frames;i++)sf.step(b,(dx,dy)=>b.aim(yaw+dx,pitch+dy,zoom))}
 x.imageSmoothingQuality='high';x.drawImage(still.domElement,0,0,w,h);
 if(!plain){const v=x.createRadialGradient(w*.45,h*.4,Math.min(w,h)*.3,w/2,h/2,Math.hypot(w,h)*.6);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(8,0,4,.4)');x.fillStyle=v;x.fillRect(0,0,w,h)}
 b.free();return n.toDataURL(type,.88)}

// A live piece on a canvas. Drag or arrow keys turn it; it only draws while something moves and it is on screen.
export function live(canvas,first,{sway=0,dust=0,max=[.75,.6],follow=false,ready,fine=24}={}){
 const R=renderer(canvas),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let job=first,b,seen=true,raf=0,x=0,y=0,tx=0,ty=0,z=1,tz=1,t0=0,slow=0,last=0,drag=null,touched=false,gone=false,W=0,H=0,P=[0,0,0,0],G=[0,0,0,0],ph=finish(R),cap=1.75;
 const fit=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h||(w===W&&h===H&&b))return;W=w;H=h;R.setPixelRatio(Math.min(devicePixelRatio||1,w>1500?1.25:1.75,cap));R.setSize(w,h,false);make()};
 const make=()=>{b?.free();b=build(R,{...(typeof job==='function'?job(W,H):job),w:W,h:H,wide:3.4,shadow:2048,dust:calm?0:dust});ph?.reset();wake()};
 const idle=()=>sway&&!calm&&!touched&&slow<8;
 const tick=t=>{raf=0;if(gone||!b||!seen)return;if(last){if(t-last>60)slow++;if(slow===5&&cap>1){cap=1;W=0;fit()}b.step(Math.min(3,(t-last)/16))}last=t;t0||=t;const s=idle()?Math.sin((t-t0)/2600)*sway:0;x+=(tx+s-x)*.09;y+=(ty+s*.35-y)*.09;z+=(tz-z)*.1;let mv=0;for(let i=0;i<4;i++){const e=G[i]-P[i];P[i]+=e*.1;mv+=Math.abs(e)*(i<2?.01:1)}
  const moving=idle()||(dust&&!calm&&slow<8)||Math.abs(tx+s-x)+Math.abs(ty+s*.35-y)+Math.abs(tz-z)+mv>.0008;
  if(!moving&&ph&&(slow<8||fine>24)){if(ph.n<fine){ph.step(b,(dx,dy)=>b.aim(x+dx,y+dy,z,...P));if(ph.n>3&&ready){ready();ready=null}wake()}else last=0;return}
  ph?.reset();b.use();b.aim(x,y,z,...P);R.render(b.S,b.cam);if(ready){ready();ready=null}
  if(moving||(ph&&(slow<8||fine>24)))wake();else last=0};
 const wake=()=>{if(!raf&&!gone)raf=requestAnimationFrame(tick)};
 const cl=(v,m)=>Math.max(-m,Math.min(m,v)),turn=(dx,dy)=>{touched=true;tx=cl(tx+dx,max[0]);ty=cl(ty+dy,max[1]);wake()};
 const on=(e,f,o)=>canvas.addEventListener(e,f,o);
 if(follow){if(matchMedia('(hover:hover)').matches&&!calm)canvas.parentElement.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();tx=((e.clientX-r.left)/r.width-.5)*-2*max[0];ty=((e.clientY-r.top)/r.height-.5)*max[1];wake()})}
 else{on('pointerdown',e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)});on('pointermove',e=>{if(!drag)return;turn(-(e.clientX-drag[0])*.0055,(e.clientY-drag[1])*.0045);drag=[e.clientX,e.clientY]});for(const e of['pointerup','pointercancel'])on(e,()=>drag=null);
  on('keydown',e=>{const k={ArrowLeft:[.12,0],ArrowRight:[-.12,0],ArrowUp:[0,-.1],ArrowDown:[0,.1]}[e.key];if(k){e.preventDefault();turn(...k)}})}
 const io=new IntersectionObserver(e=>{seen=e[0].isIntersecting;last=0;if(seen)wake()});io.observe(canvas);
 const ro=new ResizeObserver(fit);ro.observe(canvas);fit();
 return{show(j,r){job=j;ready=r;x=tx=.5;y=ty=0;tx=0;z=tz=1;touched=false;slow=0;W=0;P=[0,0,0,0];G=[0,0,0,0];fit()},
  // Point the camera: yaw and pitch in radians, zoom, a board position to look at, and a shift as a share of the frame
  pose({yaw,pitch,zoom,x:bx,y:by,sx,sy,still}){if(yaw!==undefined)tx=yaw;if(pitch!==undefined)ty=pitch;if(zoom)tz=zoom;if(still)touched=true;if(b)G=[bx===undefined?0:bx-b.cx,by===undefined?0:by-b.cy,sx||0,sy||0];wake()},recolour(c){job={...job,c};make()},zoom(v){tz=v;wake()},get zoomed(){return tz>1},stop(){gone=true;io.disconnect();ro.disconnect();b?.free();ph?.free();R.dispose()}}}
