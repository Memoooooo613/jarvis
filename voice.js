/* Ses tanima: APK'da Capacitor eklentisi (Android SpeechRecognizer), tarayicida Web Speech API */
(function(){
var C=window.Capacitor,native=!!(C&&C.isNativePlatform&&C.isNativePlatform()),SR=null,busy=false,web=null,stopped=false;
if(native){try{SR=C.registerPlugin("SpeechRecognition")}catch(e){SR=null}}
async function listen(){
stopped=false;
if(native&&SR){
var a=await SR.available();
if(!a||!a.available)throw new Error("Bu telefonda ses tanıma servisi bulunamadı (Google uygulaması veya ses servisi gerekli).");
var p=await SR.checkPermissions();
if(!p||p.speechRecognition!=="granted")p=await SR.requestPermissions();
if(!p||p.speechRecognition!=="granted")throw new Error("Mikrofon izni verilmedi.");
busy=true;
try{var r=await SR.start({language:"tr-TR",maxResults:1,partialResults:false,popup:false});var m=r&&r.matches&&r.matches[0];
if(!m){if(stopped)return"";throw new Error("Ses anlaşılamadı, tekrar deneyin.")}return m}
catch(e){if(stopped)return"";throw e}finally{busy=false}}
var W=window.SpeechRecognition||window.webkitSpeechRecognition;
if(!W)throw new Error("Bu ortamda ses tanıma desteklenmiyor. Yazılı komut kullanın.");
return new Promise(function(res,rej){web=new W();web.lang="tr-TR";web.interimResults=false;
web.onresult=function(e){res(e.results[0][0].transcript)};
web.onerror=function(e){rej(new Error("Mikrofon hatası: "+e.error))};
web.onend=function(){res("")};try{web.start()}catch(e){rej(e)}})}
function stop(){stopped=true;if(SR&&busy){try{SR.stop()}catch(e){}}if(web){try{web.stop()}catch(e){}}}
window.Voice={listen:listen,stop:stop,native:native};
})();
