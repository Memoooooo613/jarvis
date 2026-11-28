/* 3D enerji cekirdegi: kendi perspektif projeksiyonu, 2D canvas, WebGL gerekmez */
(function(){
var cv=document.getElementById("c"),g=cv.getContext("2d"),W=0,H=0,t=0,low=false,st="idle",amp=0,ema=16,fc=0,lastT=0;
var K={idle:{spd:.35,rad:1,glow:.55,ps:.25,hue:196,l:62},listen:{spd:.7,rad:1.1,glow:.8,ps:.6,hue:188,l:68},think:{spd:2.6,rad:.9,glow:.95,ps:2.4,hue:214,l:78},speak:{spd:.9,rad:1,glow:1,ps:.9,hue:192,l:72}};
var cur={spd:.35,rad:1,glow:.55,ps:.25,hue:196,l:62};
var P=[];for(var i=0;i<160;i++)P.push({a:Math.random()*6.283,b:Math.acos(2*Math.random()-1),r:1.35+Math.random()*1.1,v:(Math.random()*.6+.2)*(Math.random()<.5?-1:1),s:Math.random()*1.6+.6});
var RG=[{r:1,rx:1.2,ry:0,sp:1,n:3},{r:1.25,rx:.4,ry:1,sp:-.7,n:4},{r:1.5,rx:-.8,ry:.5,sp:.5,n:2},{r:.78,rx:.2,ry:-1.1,sp:-1.4,n:5},{r:1.78,rx:1.0,ry:-.4,sp:.3,n:6}];
function rs(){var d=Math.min(devicePixelRatio||1,2);W=cv.width=Math.round(cv.clientWidth*d);H=cv.height=Math.round(cv.clientHeight*d)}
addEventListener("resize",rs);
function rot(x,y,z,rx,ry,rz){var c=Math.cos(rz),s=Math.sin(rz),a=x*c-y*s;y=x*s+y*c;x=a;c=Math.cos(rx);s=Math.sin(rx);a=y*c-z*s;z=y*s+z*c;y=a;c=Math.cos(ry);s=Math.sin(ry);a=x*c+z*s;z=-x*s+z*c;x=a;return[x,y,z]}
function col(a,l){return"hsla("+cur.hue+",100%,"+(l==null?cur.l:l)+"%,"+a+")"}
function frame(now){
requestAnimationFrame(frame);
if(!W)rs();
var dt=lastT?Math.min((now-lastT)/1000,.1):.016;lastT=now;t+=dt;
ema=ema*.95+dt*1000*.05;if(++fc>90&&ema>36&&!low)low=true;
var T=K[st]||K.idle;for(var k in cur)cur[k]+=(T[k]-cur[k])*Math.min(1,dt*4);
var ta=st==="speak"?.35+.45*Math.abs(Math.sin(t*8.3)*Math.sin(t*3.1+1)):st==="listen"?.25+.1*Math.sin(t*5):st==="think"?.3:.05+.03*Math.sin(t*1.5);
amp+=(ta-amp)*.15;
var cx=W/2,cy=H*.4,R=Math.min(W,H)*.2*cur.rad*(1+amp*.08),F=3.2;
function pr(p){var s=F/(F+p[2]);return[cx+p[0]*R*s,cy+p[1]*R*s,s]}
g.globalCompositeOperation="source-over";g.clearRect(0,0,W,H);g.globalCompositeOperation="lighter";g.lineCap="round";
var lw=Math.max(1,W/380);
/* cekirdek parlamasi */
var gr=g.createRadialGradient(cx,cy,0,cx,cy,R*(.9+amp*.5));
gr.addColorStop(0,"rgba(255,255,255,"+(.5+.45*cur.glow)+")");gr.addColorStop(.25,col(.55*cur.glow));gr.addColorStop(1,col(0));
g.fillStyle=gr;g.beginPath();g.arc(cx,cy,R*(.9+amp*.5),0,6.283);g.fill();
/* tel kafes kure */
g.strokeStyle=col(.7,80);g.lineWidth=lw;
var sr=.34+amp*.06;
for(var m=0;m<6;m++){g.beginPath();for(var u=0;u<=28;u++){var a=u/28*6.283,x,y,z;
 if(m<3){x=Math.cos(a);y=Math.sin(a);z=0;var q=rot(x,y,z,m*1.047,t*.8*cur.spd+m,0)}
 else{var lat=(m-4)*.55;x=Math.cos(a)*Math.cos(lat);z=Math.sin(a)*Math.cos(lat);y=Math.sin(lat);var q=rot(x,y,z,0,t*.8*cur.spd,0)}
 var p=pr([q[0]*sr,q[1]*sr,q[2]*sr]);u?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}g.stroke()}
/* mekanik halkalar */
var SEG=low?40:90;
for(var i2=0;i2<RG.length;i2++){var r=RG[i2],th=t*cur.spd*r.sp,jit=st==="speak"?amp*.05*Math.sin(t*12+i2):0,rx=r.rx+Math.sin(t*.3+i2)*.25,ry=r.ry+t*.15*cur.spd*r.sp;
 function pt(u,rad){var q=rot(Math.cos(u+th)*rad,Math.sin(u+th)*rad,0,rx,ry,0);return pr(q)}
 var rr=r.r*(1+jit);
 g.strokeStyle=col(.28);g.lineWidth=lw;g.beginPath();
 for(var k2=0;k2<=SEG;k2++){var p2=pt(k2/SEG*6.283,rr);k2?g.lineTo(p2[0],p2[1]):g.moveTo(p2[0],p2[1])}g.stroke();
 g.strokeStyle=col(.85,75);g.lineWidth=lw*2.4;
 for(var j=0;j<r.n;j++){var s0=j*6.283/r.n;g.beginPath();for(var k3=0;k3<=10;k3++){var p3=pt(s0+k3/10*(6.283/r.n)*.55,rr);k3?g.lineTo(p3[0],p3[1]):g.moveTo(p3[0],p3[1])}g.stroke()}
 if(!low&&(i2===1||i2===3||i2===4)){g.strokeStyle=col(.6);g.lineWidth=lw;var NT=i2===4?48:30;for(var k4=0;k4<NT;k4++){var uu=k4/NT*6.283,a1=pt(uu,rr),a2=pt(uu,rr*1.05);g.beginPath();g.moveTo(a1[0],a1[1]);g.lineTo(a2[0],a2[1]);g.stroke()}}}
/* parcaciklar */
var n=low?60:P.length;g.fillStyle=col(.9,85);
for(var i3=0;i3<n;i3++){var p4=P[i3];p4.a+=p4.v*dt*cur.ps;
 var rr2=p4.r*(st==="think"?.62+.1*Math.sin(t*3+p4.s*4):1)*(st==="listen"?1+.1*Math.sin(t*4+p4.s*5):1)*(st==="speak"?1+amp*.3*Math.sin(t*9+p4.s*3):1);
 var sb=Math.sin(p4.b),q2=rot(sb*Math.cos(p4.a)*rr2,Math.cos(p4.b)*rr2,sb*Math.sin(p4.a)*rr2,.3,t*.2,0),pp=pr(q2),sz=Math.max(1,lw*p4.s*pp[2]*.9);
 g.globalAlpha=Math.max(.2,Math.min(1,pp[2]-.3));g.fillRect(pp[0]-sz/2,pp[1]-sz/2,sz,sz)}
g.globalAlpha=1}
window.Core={state:function(s){st=s},setLow:function(b){low=!!b},isLow:function(){return low},frame:frame,get cur(){return st}};
requestAnimationFrame(frame);
})();
