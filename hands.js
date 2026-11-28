const J=()=>window.JV,$=i=>document.getElementById(i);
let lm=null,stream=null,vid=null,run=false,last=0,hist=[],hold={g:null,n:0},cool=0,lost=0,fps=12,tms=[];
const MENU=[["Saat","saat"],["Pil","pil"],["Depolama","depolama"],["Hafıza","ne hatırlıyorsun"]];
let mi=0,open=false;
const show=s=>{$("gst").textContent=s},menuTxt=()=>(open?"▣ ":"▢ ")+"Menü: "+MENU[mi][0];
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function pose(p){const s=d(p[0],p[9]);
const e=[[8,6],[12,10],[16,14],[20,18]].map(([t,k])=>d(p[t],p[0])>d(p[k],p[0])*1.1),n=e.filter(Boolean).length;
if(d(p[4],p[8])/s<.28)return"pinch";if(n===4)return"palm";if(n===0)return"fist";if(e[0]&&n===1)return"point";return"other"}
function act(g){const t=Date.now();if(t<cool)return;cool=t+900;
if(g==="right")mi=(mi+1)%MENU.length;else if(g==="left")mi=(mi+MENU.length-1)%MENU.length;
else if(g==="palm")open=true;else if(g==="fist")open=false;
else if(g==="pinch"&&open)J().handle(MENU[mi][1]);
show(menuTxt()+" · "+g)}
async function init(){const m=await import("./mp/vision_bundle.mjs"),v=await m.FilesetResolver.forVisionTasks("./mp/wasm");
const o=del=>({baseOptions:{modelAssetPath:"./mp/hand_landmarker.task",delegate:del},runningMode:"VIDEO",numHands:1});
try{lm=await m.HandLandmarker.createFromOptions(v,o("GPU"))}catch(e){lm=await m.HandLandmarker.createFromOptions(v,o("CPU"))}}
async function start(){try{show("Kamera başlatılıyor…");if(!lm)await init();
stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"user",width:320,height:240,frameRate:15},audio:false});
vid=document.createElement("video");vid.playsInline=true;vid.muted=true;vid.srcObject=stream;await vid.play();
run=true;$("cam").classList.add("on");show(menuTxt());loop()}
catch(e){stop();show("El takibi başlatılamadı: "+(e.message||e.name))}}
function stop(){run=false;if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;
$("cam").classList.remove("on");$("cur").style.display="none";show("El takibi kapalı")}
function loop(){if(!run)return;const n=performance.now(),f=lost>10?4:fps;
if(n-last>=1000/f&&vid.readyState>=2){last=n;let r;try{r=lm.detectForVideo(vid,n)}catch(e){}
const dt=performance.now()-n;tms.push(dt);
if(tms.length>20){const av=tms.reduce((x,y)=>x+y)/20;tms=[];fps=av>50?6:av>30?10:15;J().low=av>50}
proc(r&&r.landmarks&&r.landmarks[0])}
requestAnimationFrame(loop)}
function proc(p){const t=Date.now();
if(!p){lost++;hist=[];hold={g:null,n:0};$("cur").style.display="none";if(lost===10)show("El algılanmıyor — kontrol duraklatıldı");return}
if(lost>=10)show(menuTxt());lost=0;
hist.push({x:1-p[0].x,y:p[0].y,t});hist=hist.filter(h=>t-h.t<500);
const a=hist[0],b=hist[hist.length-1],dx=b.x-a.x,dy=b.y-a.y;
if(hist.length>3&&Math.max(Math.abs(dx),Math.abs(dy))>.3){act(Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up"));hist=[];return}
const g=pose(p);hold=g===hold.g?{g,n:hold.n+1}:{g,n:1};
const c=$("cur");if(g==="point"){c.style.display="block";c.style.left=(1-p[8].x)*100+"%";c.style.top=p[8].y*100+"%"}else c.style.display="none";
if(hold.n===5&&g!=="other"&&g!=="point")act(g)}
$("cam").onclick=()=>run?stop():start();
document.addEventListener("visibilitychange",()=>{if(document.hidden&&run)stop()});
