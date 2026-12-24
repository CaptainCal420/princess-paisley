/* Living pictures and real 3D. Everything here is decoration: if WebGL is missing or motion is reduced, the original pictures stay. */
const Living=(()=>{
 /* how each of the 50 characters moves: [kingdom][picture] */
 const moves=['hop sway hop rock wag sway stretch hop rock hop'.split(' '),'flap scoot buzz inch flap scoot inch scoot leap buzz'.split(' '),'drive drive fly drive launch hover drive sail drive drive'.split(' '),'hop rock hop rock hop hop roll roll rock rock'.split(' '),'wag rock hop rock hop rock roll hop hop rock'.split(' ')];
 const critter=(k,i)=>'<i class="critter-shadow go-'+moves[k][i]+'"></i><i class="critter go-'+moves[k][i]+'" style="background-position:'+(i/9*100)+'% '+k*25+'%"></i>';
 const calm=()=>MagicFX.reduced();

 /* ---------- 3D engine: one hidden WebGL canvas, copied into as many page canvases as needed ---------- */
 const T=window.THREE,colors=[[.05,.62,.27],[.5,.16,.86],[.85,.05,.13],[1,.68,.06],[.06,.2,.95]];
 let gl=null,dead=!T,metalEnv=null,views=[],running=false,quality=1.5,slow=0,last=0;
 function engine(){
  if(gl||dead)return gl;
  try{gl=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});gl.setPixelRatio(1);gl.outputEncoding=T.sRGBEncoding;gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.15;gl.setClearColor(0,0);
   gl.domElement.addEventListener('webglcontextlost',()=>{dead=true;views.forEach(v=>v.host.classList.remove('has-3d'));views=[]});
   const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);
   g.addColorStop(0,'#fffaf0');g.addColorStop(.35,'#c9b79c');g.addColorStop(.55,'#5a4436');g.addColorStop(1,'#2a1c22');x.fillStyle=g;x.fillRect(0,0,512,256);
   for(const[a,b,w,h,f]of[[40,30,60,70,'#fff'],[170,50,36,90,'#ffe7b0'],[280,24,80,50,'#fff'],[410,56,40,86,'#ffd9e8'],[110,170,90,16,'#ffb35c'],[330,176,110,14,'#ffc98a']]){x.fillStyle=f;x.fillRect(a,b,w,h)}
   const t=new T.CanvasTexture(c);t.mapping=T.EquirectangularReflectionMapping;t.encoding=T.sRGBEncoding;const p=new T.PMREMGenerator(gl);metalEnv=p.fromEquirectangular(t).texture;p.dispose();t.dispose();
  }catch(e){dead=true;gl=null}
  return gl}

 /* ---------- jewels: light is traced through the cut facets, like a real stone ---------- */
 const arc=(n,f)=>Array.from({length:n},(_,i)=>f(i/n));
 const cuts=[
  {pts:arc(64,t=>[Math.cos(t*6.2832),Math.sin(t*6.2832)])},
  {pts:arc(64,t=>[.76*Math.cos(t*6.2832),Math.sin(t*6.2832)])},
  {heart:true,pts:arc(80,t=>{const a=t*Math.PI,s=Math.sin(a);return[1.06*s*s*s,(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16+.12]})},
  {pts:[[.84,.84],[-.84,.84],[-.84,-.84],[.84,-.84]],table:.62},
  {pts:arc(64,t=>{const a=t*6.2832;return[.55*Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),1.35),1.08*Math.sin(a)]})}
 ];
 const MAXP=60;
 function planes(cut){
  if(cut.planes)return cut.planes;
  const out=[],add=(x,y,z,w)=>{const l=Math.hypot(x,y,z);out.push(new T.Vector4(x/l,y/l,z/l,w/l))},sup=a=>Math.max(...cut.pts.map(p=>p[0]*Math.cos(a)+p[1]*Math.sin(a)));
  const dirs=cut.heart?arc(11,t=>(-62+t*11/10*172)*Math.PI/180):arc(16,t=>t*6.28318),g=.035,H=.34,D=.84,tb=cut.table||.56;
  if(cut.heart)add(-1,0,0,0);                       // the mirror line down the middle; must stay first
  add(0,0,1,g+H);
  dirs.forEach((a,i)=>{const s=Math.max(.08,sup(a)),x=Math.cos(a),y=Math.sin(a),main=i%2===0;
   add(x,y,0,s);                                    // girdle
   const k=s*(1-tb)/H*(main?1:.66);add(x,y,k,s+k*g); // crown
   const q=s/(main?D:D*1.16);add(x,y,-q,s+q*g);     // pavilion
   if(!main)add(x,y,2.5*s,s*tb*1.05+2.5*s*(g+H)-.02)});
  return cut.planes=out.slice(0,MAXP)}
 const vert='varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
 const frag=`precision highp float;varying vec3 vP;uniform vec4 P[${MAXP}];uniform int N;uniform bool heart;uniform vec3 tint,eye;uniform mat3 rot;uniform float glow;
 vec3 env(vec3 d,float f){d.x*=f;d=normalize(rot*d);float u=d.y*.5+.5;vec3 c=mix(vec3(.02,.015,.05),vec3(.5,.47,.62),u*u);
  float a=atan(d.x,d.z);float w=smoothstep(.1,.35,sin(a*5.)*sin(d.y*7.+.6));c+=vec3(1.05,.98,.9)*w*(.25+.9*smoothstep(-.35,.7,d.y));
  c+=vec3(9.,8.6,8.)*pow(max(dot(d,normalize(vec3(-.45,.72,.52))),0.),70.);c+=vec3(8.,7.,5.)*pow(max(dot(d,normalize(vec3(.62,.35,.7))),0.),110.);
  c+=vec3(3.,2.,1.1)*pow(max(dot(d,normalize(vec3(.3,-.75,.55))),0.),24.);c+=vec3(2.2,2.3,3.4)*pow(max(dot(d,normalize(vec3(-.8,-.1,.5))),0.),40.);return c;}
 bool enter(vec3 o,vec3 d,out float t,out vec3 n){float a=-1e5,b=1e5;n=vec3(0.);for(int i=0;i<${MAXP};i++){if(i>=N)break;float q=dot(P[i].xyz,d),h=P[i].w-dot(P[i].xyz,o);if(abs(q)<1e-5){if(h<0.)return false;continue;}float s=h/q;if(q<0.){if(s>a){a=s;n=P[i].xyz;}}else b=min(b,s);}t=a;return a<b&&a>0.;}
 void main(){vec3 o=eye,d=normalize(vP-eye);float f=1.,t;vec3 n;bool hit=enter(o,d,t,n);
  if(heart){vec3 o2=o*vec3(-1.,1.,1.),d2=d*vec3(-1.,1.,1.),n2;float t2;if(enter(o2,d2,t2,n2)&&(!hit||t2<t)){hit=true;o=o2;d=d2;t=t2;n=n2;f=-1.;}}
  if(!hit)discard;
  vec3 p=o+d*t;float c0=max(dot(-d,n),0.),F=.09+.91*pow(1.-c0,5.);vec3 col=min(env(reflect(d,n),f),vec3(4.))*F*.42;
  d=refract(d,n,1./1.9);vec3 th=vec3(1.-F),body=mix(tint,vec3(1.),.06);
  for(int k=0;k<7;k++){float b=1e5;int id=-1;vec3 m=vec3(0.);for(int i=0;i<${MAXP};i++){if(i>=N)break;float q=dot(P[i].xyz,d);if(q>1e-5){float s=(P[i].w-dot(P[i].xyz,p))/q;if(s<b){b=s;m=P[i].xyz;id=i;}}}
   b=max(b,0.);p+=d*b;th*=pow(body,vec3(b*1.05));
   if(heart&&id==0){d.x=-d.x;f=-f;continue;}
   vec3 r=refract(d,-m,1.9);if(dot(r,r)>.01){float e=.09+.91*pow(1.-max(dot(d,m),0.),5.);vec3 q1=env(refract(d,-m,1.86)+vec3(1e-4),f),q2=env(r,f),q3=env(refract(d,-m,1.95)+vec3(1e-4),f);col+=th*(1.-e)*vec3(q1.r,q2.g,q3.b);th*=e;}
   d=reflect(d,m);}
  col+=th*env(d,f)*.8+tint*(.10+glow);col*=1.25;float lum=dot(col,vec3(.3,.55,.15));col=max(mix(vec3(lum),col,1.22),0.);col=col/(1.+col*.3);gl_FragColor=vec4(pow(clamp(col,0.,1.),vec3(1./1.9)),1.);}`;
 const box=T&&new T.BoxGeometry(2.3,2.4,1.5);
 function gem(cut,color,size=1){
  const c=cuts[cut],pl=planes(c),pad=pl.concat(Array(MAXP-pl.length).fill(new T.Vector4(0,0,1,9)));
  const m=new T.Mesh(box,new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,uniforms:{P:{value:pad},N:{value:pl.length},heart:{value:!!c.heart},tint:{value:new T.Vector3(...(Array.isArray(color)?color:colors[color]))},eye:{value:new T.Vector3()},rot:{value:new T.Matrix3()},glow:{value:0}}}));
  const inv=new T.Matrix4(),r=new T.Matrix4();m.scale.setScalar(size);m.renderOrder=2;
  m.onBeforeRender=(_,__,cam)=>{inv.copy(m.matrixWorld).invert();m.material.uniforms.eye.value.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv);r.extractRotation(m.matrixWorld);m.material.uniforms.rot.value.setFromMatrix4(r);m.material.uniformsNeedUpdate=true};
  return m}

 /* ---------- golden things ---------- */
 const metal=(c,rough=.2)=>new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),metalness:1,roughness:rough,envMap:metalEnv,envMapIntensity:1.9});
 const tube=(pts,r,mat,closed=false)=>new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts,closed),48,r,8,closed),mat);
 function tiara(){
  const g=new T.Group(),silver=metal('#eef1ff',.13),gold=metal('#dfe3f5',.18),blue=[.95,.06,.36],white=[.8,.9,1],R=1.25,A=1.65,on=(a,y,r=R)=>new T.Vector3(Math.sin(a)*r,y,Math.cos(a)*r-.4);
  const row=(y,r,mat)=>tube(arc(25,t=>on((-1+t*25/12)*A,y)),r,mat);g.add(row(0,.045,silver),row(.17,.03,gold));
  const bead=new T.SphereGeometry(.036,10,8);for(let i=-17;i<=17;i++){const b=new T.Mesh(bead,silver);b.position.copy(on(i/17*A*.98,.085,R+.02));g.add(b)}
  [[0,1.12,.27],[.46,.74,.19],[-.46,.74,.19],[.86,.54,.16],[-.86,.54,.16],[1.22,.36,.13],[-1.22,.36,.13]].forEach(([a,h,w],i)=>{
   const y=.17;g.add(tube([on(a-w,y),on(a-w*1.05,y+h*.36),on(a-w*.45,y+h*.72),on(a,y+h)],.027,silver),tube([on(a+w,y),on(a+w*1.05,y+h*.36),on(a+w*.45,y+h*.72),on(a,y+h)],.027,silver));
   g.add(tube([on(a-w*.9,y),on(a-w*.3,y+h*.1),on(a,y+h*.03),on(a+w*.3,y+h*.1),on(a+w*.9,y)],.017,gold));
   const s=gem(i?4:1,blue,h*(i?.29:.27));s.position.copy(on(a,y+h*.42,R+.03));s.rotation.y=a;g.add(s);
   const d=gem(0,white,.05+h*.045);d.position.copy(on(a,y+h+.06,R+.01));d.rotation.y=a;g.add(d)});
  g.position.y=-.5;const o=new T.Group();o.add(g);return o}
 function wand(){
  const o=new T.Group(),g=new T.Group(),gold=metal('#ffc648',.17),deep=metal('#e89a2c',.28),sh=new T.Shape();
  for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.27:.6;sh[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
  const star=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.06,bevelEnabled:true,bevelThickness:.13,bevelSize:.07,bevelSegments:3}),gold);star.geometry.center();star.position.y=.92;
  const h=new T.Mesh(new T.CylinderGeometry(.052,.066,1.75,20),gold);h.position.y=-.45;
  const rib=tube(arc(60,t=>new T.Vector3(Math.cos(t*38)*.07,-1.25+t*1.55,Math.sin(t*38)*.07)),.017,deep);
  g.add(star,h,rib);for(const y of[.36,-1.3]){const c=new T.Mesh(new T.TorusGeometry(.085,.035,10,24),gold);c.rotation.x=Math.PI/2;c.position.y=y;g.add(c)}
  for(const z of[.17,-.17]){const s=gem(0,[.95,.08,.42],.17);s.position.set(0,.92,z);if(z<0)s.rotation.y=Math.PI;g.add(s)}
  const ball=gem(0,[.7,.85,1],.12);ball.position.y=-1.42;ball.rotation.x=1.57;g.add(ball);g.position.y=.12;g.rotation.z=-.38;o.add(g);return o}
 function podium(){
  const g=new T.Group(),gold=metal('#ffb52e',.22),blue=new T.MeshStandardMaterial({color:new T.Color('#ff5f9e').convertSRGBToLinear(),metalness:.45,roughness:.3,envMap:metalEnv,envMapIntensity:.55});
  const cyl=(r1,r2,h,y,m)=>{const c=new T.Mesh(new T.CylinderGeometry(r1,r2,h,72),m);c.position.y=y;g.add(c)},ring=(r,y,t)=>{const c=new T.Mesh(new T.TorusGeometry(r,t,12,90),gold);c.rotation.x=Math.PI/2;c.position.y=y;g.add(c)};
  cyl(1,1.02,.13,-.065,blue);ring(1,0,.045);cyl(1.2,1.22,.14,-.2,blue);ring(1.2,-.13,.05);ring(1.22,-.28,.055);
  const b=new T.SphereGeometry(.036,10,8);for(let i=0;i<36;i++){const s=new T.Mesh(b,gold),a=i/36*6.2832;s.position.set(Math.cos(a)*1.23,-.2,Math.sin(a)*1.23);g.add(s)}
  g.scale.setScalar(.84);return g}

 /* ---------- views ---------- */
 function view(host,opt){
  if(!engine())return null;
  const v={host,canvases:[],scene:new T.Scene(),cam:new T.PerspectiveCamera(opt.fov||26,1,.1,60),t:0,...opt};
  v.scene.add(new T.HemisphereLight('#fff3dc','#a8436f',.6));const k=new T.DirectionalLight('#fff',1.6);k.position.set(-2,4,5);v.scene.add(k);
  for(const side of opt.sides||['only']){const c=document.createElement('canvas');c.className='view3d view-'+side;c.setAttribute('aria-hidden','true');host.append(c);v.canvases.push([c,side])}
  v.setup(v);host.classList.add('has-3d');views.push(v);if(!running){running=true;last=performance.now();draw(v);requestAnimationFrame(loop)}else draw(v);return v}
 const clipBack=T&&[new T.Plane(new T.Vector3(0,0,-1),0)],clipFront=T&&[new T.Plane(new T.Vector3(0,0,1),0)];
 function draw(v){
  const c0=v.canvases[0][0],k=quality*(v.fine||1),w=Math.round(c0.clientWidth*k),h=Math.round(c0.clientHeight*k);if(w<8||h<8)return;
  v.cam.aspect=w/h;v.frame?.(v,w/h);v.cam.updateProjectionMatrix();const s=gl.domElement;if(s.width<w||s.height<h)gl.setSize(Math.max(s.width,w),Math.max(s.height,h),false);
  gl.setViewport(0,0,w,h);gl.setScissor(0,0,w,h);gl.setScissorTest(true);
  for(const[c,side]of v.canvases){v.only?.(side);gl.clear();gl.render(v.scene,v.cam);if(c.width!==w||c.height!==h){c.width=w;c.height=h}const x=c.getContext('2d');x.clearRect(0,0,w,h);x.drawImage(s,0,s.height-h,w,h,0,0,w,h)}}
 function drop(v){v.scene.traverse(o=>{if(o.geometry&&o.geometry!==box)o.geometry.dispose();o.material?.dispose()})}
 function loop(now){
  const gone=views.filter(v=>!v.host.isConnected);if(gone.length){gone.forEach(drop);views=views.filter(v=>v.host.isConnected)}
  if(!views.length||dead){running=false;return}
  const dt=Math.min(.05,(now-last)/1000);if(now-last>30&&now-last<400)slow++;else slow=Math.max(0,slow-1);last=now;
  if(slow>24&&quality>.7){quality*=.75;slow=0}                                       // gentle on older tablets
  if(!document.hidden&&!document.querySelector('.royal-film'))for(const v of views){v.t+=dt;v.tick(v,v.t);draw(v)}
  requestAnimationFrame(loop)}

 /* ---------- where it appears ---------- */
 function jewel(el){
  const m=(el.querySelector('img')?.getAttribute('src')||'').match(/jewel-(\d)-(\d)/);if(!m)return;
  view(el,{fine:1.5,fov:24,setup(v){v.g=gem(m[1]-1,m[2]-1);v.scene.add(v.g);v.cam.position.set(0,.15,7.1);v.cam.lookAt(0,0,0);v.tick(v,0)},tick(v,t){const spin=Math.max(0,1-t/2.6);v.g.rotation.set(-.12+Math.sin(t*.9)*.13,Math.sin(t*.75)*.62+spin*spin*14,Math.sin(t*.6)*.05);v.g.material.uniforms.glow.value=.05+.04*Math.sin(t*2.4)}})}
 function treasure(el,make,dist){view(el,{fine:1.3,fov:26,setup(v){v.g=make();v.scene.add(v.g);v.cam.position.set(0,.45,dist);v.cam.lookAt(0,0,0);v.tick(v,0)},tick(v,t){const s=Math.max(0,1-t/1.5);v.g.rotation.y=Math.sin(t*1.15)*.6+s*s*7;v.g.position.y=Math.sin(t*1.7)*.04}})}
 function stagePodium(el){
  const shown=+el.dataset.show,n=shown||(levels.map(l=>l.n).filter(n=>data.celebratedLevels.includes(n)||rp.count(data,n)===5).pop()??data.level),row=levelIndex(n),mine=worlds.map((w,i)=>shown||rp.earned(data,n,w.key)?i:-1).filter(i=>i>=0);
  view(el,{fine:1.35,fov:20,sides:['back','front'],setup(v){v.p=podium();v.scene.add(v.p);v.gems=mine.map(i=>{const g=gem(row,i,.2);v.scene.add(g);return g});v.tick(v,0)},
   only(side){this.p.visible=side==='back';this.gems.forEach(g=>g.visible=(g.position.z>=0)===(side==='front'))},
   /* doll feet stand at 93% of the stage height: keep the podium there at every size */
   frame(v,asp){const tall=3.5,d=tall/2/Math.tan(v.cam.fov*Math.PI/360);v.cam.position.set(0,1.28+d*.2,d*.98);v.cam.lookAt(0,1.28,0);v.wide=Math.min(1.75,tall*asp/2-.3)},
   tick(v,t){v.p.rotation.y=t*.25;v.gems.forEach((g,i)=>{const a=t*.55+i/v.gems.length*6.2832,r=v.wide||1.5;g.position.set(Math.cos(a)*r,1.15+Math.sin(t*1.1+i*1.7)*.32,Math.sin(a)*r);g.rotation.set(.1,Math.sin(t+i)*.7,0)})}})}
 function dress(el){
  if(el.dataset.living||calm())return;
  if(el.matches('.real-gem')){el.dataset.living=1;jewel(el)}
  else if(el.matches('.gift-stage')){el.dataset.living=1;stagePodium(el);const pic=el.querySelector('.gift-reveal img')?.getAttribute('src')||'';const three=/item-5/.test(pic)?[tiara,6.6]:/item-4/.test(pic)?[wand,7.4]:null;if(three){const show=()=>el.classList.contains('giving')&&(treasure(el.querySelector('.gift-reveal'),...three),true);if(!show())new MutationObserver((_,o)=>{if(show())o.disconnect()}).observe(el,{attributes:true,attributeFilter:['class']})}}
 }
 const look=()=>{try{stage.querySelectorAll('.reward-ceremony .real-gem,.gift-stage').forEach(dress)}catch(e){dead=true;console.warn('3D is resting:',e.message)}};
 /* game.js loads after this file */
 addEventListener('DOMContentLoaded',()=>{new MutationObserver(look).observe(stage,{childList:true});sway(0)});

 /* ---------- kingdom doors and cards lean toward the finger, and doors sway on their own ---------- */
 let px=0,py=0,held=0;const lean=(el,x,y,a)=>{el.style.rotate=(-y).toFixed(3)+' '+x.toFixed(3)+' 0 '+(Math.hypot(x,y)*a).toFixed(2)+'deg'};
 addEventListener('pointermove',e=>{px=e.clientX;py=e.clientY;held=performance.now()},{passive:true});
 function sway(now){requestAnimationFrame(sway);if(document.hidden||screen!=='home'||!hasEntered||calm())return;
  stage.querySelectorAll('.kingdom').forEach((k,i)=>{const r=k.getBoundingClientRect(),near=now-held<2500;let x=Math.sin(now/1500+i*1.1)*.4,y=Math.cos(now/1900+i*.9)*.3;if(near){const dx=(px-r.left-r.width/2)/r.width,dy=(py-r.top-r.height/2)/r.height;if(Math.abs(dx)<.6&&Math.abs(dy)<.6){x=dx*2;y=dy*2}}
   const ox=+k.dataset.lx||0,oy=+k.dataset.ly||0,nx=ox+(x-ox)*.09,ny=oy+(y-oy)*.09;k.dataset.lx=nx;k.dataset.ly=ny;lean(k,nx,ny,13);k.style.setProperty('--px',(nx*7).toFixed(1)+'px');k.style.setProperty('--py',(ny*5).toFixed(1)+'px')})}
 return {critter,gem,tiara,wand,podium,view,get alive(){return !dead&&views.length},get quality(){return quality}}
})();
