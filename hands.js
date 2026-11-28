/* Gercek el takibi: MediaPipe HandLandmarker (21 eklem). Kamera yalnizca el butonuyla acilir. */
const $=i=>document.getElementById(i),J=()=>window.JV;
const hc=$("hc"),hx=hc.getContext("2d");
let lm=null,stream=null,vid=null,run=false,last=0,lastVT=-1,fps=12,tms=[],lost=0,pinch=false,grab=null,hold={g:null,n:0},cool=0,cur={x:0,y:0,on:false},hov=null;
const E=[[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
const LB={pinch:"🤏 Çimdik: tıkla / paneli tut-sürükle",palm:"✋ Açık el: panelleri göster",fist:"✊ Yumruk: panelleri gizle",peace:"✌ İki parmak: dinlemeyi başlat",point:"☝ İşaret: imleç",other:"El algılandı"};let lastL=null;
const lbl=g=>{if(g!==lastL){lastL=g;show(LB[g]||LB.other)}};
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),show=s=>{$("gst").textContent=s};
function rsz(){hc.width=innerWidth;hc.height=innerHeight}addEventListener("resize",rsz);
function map(p){const W=innerWidth,H=innerHeight,vw=vid.videoWidth||1,vh=vid.videoHeight||1,s=Math.max(W/vw,H/vh);return{x:(W-vw*s)/2+(1-p.x)*vw*s,y:(H-vh*s)/2+p.y*vh*s}}
function pose(p){const e=[[8,6],[12,10],[16,14],[20,18]].map(([t,k])=>d(p[t],p[0])>d(p[k],p[0])*1.1),n=e.filter(Boolean).length;
if(n===4)return"palm";if(n===0)return"fist";if(e[0]&&e[1]&&!e[2]&&!e[3])return"peace";if(e[0]&&n===1)return"point";return"other"}
function fix(el){const r=el.getBoundingClientRect();el.style.left=r.left+"px";el.style.top=r.top+"px";el.style.width=r.width+"px";el.style.right=el.style.bottom="auto"}
function clearHov(){if(hov)hov.classList.remove("hov");hov=null}
function down(){const el=document.elementFromPoint(cur.x,cur.y);if(!el)return;
const b=el.closest("button,.btn");if(b){b.click();return}
const p=el.closest(".panel");if(p){fix(p);grab={el:p,dx:cur.x-p.offsetLeft,dy:cur.y-p.offsetTop};p.classList.add("grab")}}
function up(){if(grab){grab.el.classList.remove("grab");grab=null}}
function draw(pts,pm){hx.clearRect(0,0,hc.width,hc.height);hx.lineWidth=2;hx.strokeStyle="rgba(56,214,255,.65)";hx.beginPath();
for(const[a,b]of E){hx.moveTo(pts[a].x,pts[a].y);hx.lineTo(pts[b].x,pts[b].y)}hx.stroke();
pts.forEach((q,i)=>{const tip=[4,8,12,16,20].includes(i);hx.fillStyle=tip?"#7ef3ff":"rgba(190,240,255,.85)";hx.shadowColor="#38d6ff";hx.shadowBlur=tip?14:0;hx.beginPath();hx.arc(q.x,q.y,tip?6:3,0,6.283);hx.fill()});
hx.shadowBlur=0;hx.lineWidth=3;hx.strokeStyle=pinch?"#7dff9a":"#fff";hx.beginPath();hx.arc(pm.x,pm.y,pinch?10:18,0,6.283);hx.stroke()}
function proc(p){
if(!p){lost++;hx.clearRect(0,0,hc.width,hc.height);cur.on=false;pinch=false;up();clearHov();hold={g:null,n:0};if(lost===10)show("El algılanmıyor — kontrol duraklatıldı");return}
if(lost>=10){show("El takibi açık");lastL=null}lost=0;
const pts=p.map(map),r=d(p[4],p[8])/d(p[0],p[9]),want=pinch?r<.38:r<.27;
const pm=want?{x:(pts[4].x+pts[8].x)/2,y:(pts[4].y+pts[8].y)/2}:pts[8];
if(!cur.on){cur.x=pm.x;cur.y=pm.y;cur.on=true}else{cur.x+=(pm.x-cur.x)*.6;cur.y+=(pm.y-cur.y)*.6}
if(want!==pinch){pinch=want;pinch?down():up()}
if(grab){grab.el.style.left=cur.x-grab.dx+"px";grab.el.style.top=cur.y-grab.dy+"px"}
const el=document.elementFromPoint(cur.x,cur.y),h=el&&el.closest(".panel,button,.btn");if(h!==hov){clearHov();if(h&&!grab){h.classList.add("hov");hov=h}}
draw(pts,cur);
if(pinch){hold={g:null,n:0};lbl("pinch");return}
const g=pose(p);lbl(g);hold=g===hold.g?{g,n:hold.n+1}:{g,n:1};
if(hold.n===6&&Date.now()>cool&&(g==="palm"||g==="fist"||g==="peace")){cool=Date.now()+1200;
if(g==="palm"){document.body.classList.remove("hide");show("✋ Paneller açık")}
else if(g==="fist"){document.body.classList.add("hide");show("✊ Paneller gizli")}
else{show("✌ Dinleniyor");J().mic()}}}
async function init(){const m=await import("./mp/vision_bundle.mjs"),v=await m.FilesetResolver.forVisionTasks("./mp/wasm");
const o=dl=>({baseOptions:{modelAssetPath:"./mp/hand_landmarker.task",delegate:dl},runningMode:"VIDEO",numHands:1});
try{lm=await m.HandLandmarker.createFromOptions(v,o("GPU"))}catch(e){lm=await m.HandLandmarker.createFromOptions(v,o("CPU"))}}
async function start(){try{show("Kamera başlatılıyor…");if(!lm)await init();
stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"user",width:{ideal:360},height:{ideal:640},frameRate:{ideal:15,max:20}},audio:false});
vid=$("cv");vid.srcObject=stream;vid.style.display="block";await vid.play();rsz();run=true;lost=0;lastL=null;$("cam").classList.add("on");show("El takibi açık");loop()}
catch(e){stop();show("El takibi başlatılamadı: "+(e.message||e.name))}}
function stop(){run=false;up();clearHov();pinch=false;if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;
if($("cv")){$("cv").srcObject=null;$("cv").style.display="none"}hx.clearRect(0,0,hc.width,hc.height);$("cam").classList.remove("on");show("El takibi kapalı")}
function loop(){if(!run)return;const n=performance.now(),f=lost>10?4:fps;
if(n-last>=1000/f&&vid.readyState>=2&&vid.currentTime!==lastVT){last=n;lastVT=vid.currentTime;let r;try{r=lm.detectForVideo(vid,n)}catch(e){}
tms.push(performance.now()-n);
if(tms.length>20){const av=tms.reduce((x,y)=>x+y)/20;tms=[];fps=av>50?6:av>30?10:15;J().low=av>50;if(window.Core)Core.setLow(av>50)}
proc(r&&r.landmarks&&r.landmarks[0])}
requestAnimationFrame(loop)}
$("cam").onclick=()=>run?stop():start();
document.addEventListener("visibilitychange",()=>{if(document.hidden&&run)stop()});
rsz();
