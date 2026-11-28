/* Gercek yapay zeka: Google Gemini API (REST). Anahtar kodda YOK; kullanici ayarlardan girer, yalnizca cihazda saklanir. */
(function(){
var LS=function(k){try{return localStorage.getItem(k)}catch(e){return null}},SV=function(k,v){try{localStorage.setItem(k,v)}catch(e){}};
var D={key:"",model:"gemini-2.5-flash",search:true},B="https://generativelanguage.googleapis.com/v1beta/",hist=[],warned=false;
try{hist=JSON.parse(LS("jarvis_chat")||"[]")}catch(e){hist=[]}
function get(){var c={};try{c=JSON.parse(LS("jarvis_ai")||"{}")}catch(e){}return Object.assign({},D,c)}
function set(c){SV("jarvis_ai",JSON.stringify(c))}
function persist(){hist=hist.slice(-24);SV("jarvis_chat",JSON.stringify(hist))}
function sys(){var n=window.JV&&window.JV.notes?window.JV.notes():[];
return "Sen J.A.R.V.I.S.’sin; MEHMETT1065’in kişisel yapay zekâ asistanısın. Türkçe konuş, ona “efendim” diye hitap et. Sakin, zeki, nazik ol; gerektiğinde hafif espri yap. Cevapların sesli okunacak: en fazla 3-4 kısa cümle, düz metin; madde işareti, markdown ve emoji kullanma. Güncel bilgi gerektiğinde web aramasını kullan. Bilmediğin şeyi uydurma."+(n.length?" Kullanıcının kayıtlı notları: "+n.join("; ")+".":"")}
function msg(s,j){var m=j&&j.error&&j.error.message?String(j.error.message).slice(0,160):"";
var h={400:"İstek veya API anahtarı geçersiz (400)",401:"Yetkisiz (401)",403:"Anahtar bu işlem için yetkili değil (403)",404:"Model bulunamadı (404)",429:"Kota veya hız sınırı aşıldı (429)"}[s]||(s>=500?"Sunucu hatası ("+s+")":"HTTP "+s);
return h+(m?": "+m:"")}
function call(c,body){var ctl=new AbortController(),to=setTimeout(function(){ctl.abort()},25000);
return fetch(B+"models/"+c.model+":generateContent",{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":c.key},body:JSON.stringify(body),signal:ctl.signal})
.then(function(r){return r.json().catch(function(){return{}}).then(function(j){clearTimeout(to);return{r:r,j:j}})},function(e){clearTimeout(to);throw e})}
async function models(c){var r=await fetch(B+"models?pageSize=100",{headers:{"x-goog-api-key":c.key}});var j=await r.json().catch(function(){return{}});if(!r.ok)throw new Error(msg(r.status,j));return j.models||[]}
function best(ms){var a=ms.filter(function(m){return /^models\/gemini-[\d.]+-flash$/.test(m.name)&&(m.supportedGenerationMethods||[]).indexOf("generateContent")>-1}).map(function(m){return m.name.replace("models/","")});
a.sort(function(x,y){return parseFloat(y.split("-")[1])-parseFloat(x.split("-")[1])});return a[0]||null}
async function test(){var c=get();if(!c.key)throw new Error("Önce API anahtarını girin.");var ms=await models(c),b=best(ms);
return "Bağlantı başarılı. "+ms.length+" model görünüyor"+(b?"; önerilen: "+b:"")+". Seçili model: "+c.model+"."}
async function ask(text){
var c=get();
if(!c.key)throw new Error("API anahtarı girilmemiş. Ayarlar (⚙) bölümünden Gemini anahtarınızı ekleyin.");
if(typeof navigator!=="undefined"&&navigator.onLine===false)throw new Error("İnternet bağlantısı yok.");
hist.push({role:"user",parts:[{text:text}]});var done=false;
function mk(s){var b={systemInstruction:{parts:[{text:sys()}]},contents:hist.slice(-16),generationConfig:{maxOutputTokens:700,temperature:.7}};if(s)b.tools=[{google_search:{}}];return b}
try{
var use=!!c.search,note="",x=await call(c,mk(use));
if(x.r.status===404){var m=best(await models(c));if(m&&m!==c.model){c.model=m;set(c);x=await call(c,mk(use))}}
if(!x.r.ok&&use&&(x.r.status===429||x.r.status===400||x.r.status===403)){use=false;if(!warned){warned=true;note=" Web araştırması bu anahtarda kullanılamadı; kendi bilgimle yanıtlıyorum."}x=await call(c,mk(false))}
if(!x.r.ok)throw new Error(msg(x.r.status,x.j));
var pa=(x.j.candidates&&x.j.candidates[0]&&x.j.candidates[0].content&&x.j.candidates[0].content.parts)||[];
var out=pa.map(function(p){return p.text||""}).join("").trim();
if(!out)throw new Error("Model boş yanıt döndürdü"+(x.j.promptFeedback?" (içerik engellenmiş olabilir).":"."));
hist.push({role:"model",parts:[{text:out}]});done=true;persist();return out+note
}catch(e){
if(e&&e.name==="AbortError")throw new Error("Zaman aşımı: sunucu 25 saniyede yanıt vermedi.");
if(e instanceof TypeError)throw new Error("Bağlantı kurulamadı (ağ hatası).");
throw e
}finally{if(!done){hist.pop();persist()}}
}
window.AI={get:get,set:set,ask:ask,test:test,best:best,clear:function(){hist=[];persist()},_hist:function(){return hist}};
})();
