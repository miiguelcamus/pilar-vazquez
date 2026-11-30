(function(){
"use strict";
var H=window.PV_HOURS||[],TEL=window.PV_TEL||"";
var $=function(s,c){return(c||document).querySelector(s)},$$=function(s,c){return[].slice.call((c||document).querySelectorAll(s))};
var red=matchMedia("(prefers-reduced-motion: reduce)").matches;

var bur=$(".burger"),mm=$("#mm");
if(bur)bur.addEventListener("click",function(){var on=bur.getAttribute("aria-expanded")!=="true";bur.setAttribute("aria-expanded",on);mm.classList.toggle("on",on);mm.setAttribute("aria-hidden",!on);document.body.style.overflow=on?"hidden":"";});
var cab=$(".top");var sol=function(){cab.classList.toggle("sol",scrollY>30);};addEventListener("scroll",sol,{passive:true});sol();

function dia(d){return(d.getDay()+6)%7}
function min(t){var p=t.split(":");return +p[0]*60+ +p[1]}
var NOM=["lunes","martes","miércoles","jueves","viernes","sábado","domingo"],MES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
function estado(){var n=new Date(),d=dia(n),m=n.getHours()*60+n.getMinutes(),tr=H[d]||[],i,k,j;
  for(i=0;i<tr.length;i++)if(m>=min(tr[i][0])&&m<min(tr[i][1]))return{ab:true,txt:"Abierto ahora · hasta las "+tr[i][1]};
  for(k=0;k<8;k++){var dd=(d+k)%7,t=H[dd]||[];for(j=0;j<t.length;j++)if(k>0||min(t[j][0])>m){
    return{ab:false,txt:"Cerrado · abre "+(k===0?"hoy":k===1?"mañana":"el "+NOM[dd])+" a las "+t[j][0]};}}
  return{ab:false,txt:"Cerrado"};}
$$("[data-estado]").forEach(function(el){var e=estado();el.classList.toggle("ab",e.ab);el.querySelector("span").textContent=e.txt;});
$$(".hor li").forEach(function(li){if(+li.dataset.d===dia(new Date()))li.classList.add("hoy");});

/* muestrario: cada mechón enseña un trabajo real a pantalla completa */
var bg=$("[data-bg]"),bg2=$("[data-bg2]"),tono=$("[data-tono]");
if(bg){var cur=bg,otro=bg2;
  $$(".mx").forEach(function(b){var pre=new Image();pre.src=b.dataset.f;
    b.addEventListener("click",function(){if(b.getAttribute("aria-pressed")==="true")return;
      $$(".mx").forEach(function(x){x.setAttribute("aria-pressed","false");});b.setAttribute("aria-pressed","true");
      otro.src=b.dataset.f;otro.style.objectPosition=b.dataset.p||"50% 50%";otro.alt="Trabajo real del salón: "+b.dataset.d;otro.removeAttribute("aria-hidden");cur.setAttribute("aria-hidden","true");
      otro.style.opacity=1;otro.classList.add("ent");cur.style.opacity=0;cur.classList.remove("ent");
      var t=cur;cur=otro;otro=t;tono.textContent=b.dataset.d;});});}
/* carta de servicios: la foto cambia con cada servicio */
var csi=$("[data-cs]");
if(csi)$$(".cs-i").forEach(function(a){var pre=new Image();pre.src=a.dataset.img;
  var ver=function(){if(a.classList.contains("on"))return;$$(".cs-i").forEach(function(x){x.classList.remove("on");});a.classList.add("on");
    csi.classList.add("fuera");setTimeout(function(){csi.src=a.dataset.img;csi.classList.remove("fuera");},red?0:220);};
  a.addEventListener("mouseenter",ver);a.addEventListener("focus",ver);});
/* profundidad al bajar (solo pantallas grandes) */
var par=$$("[data-par]");
if(par.length&&!red&&innerWidth>900){var base=par.map(function(e){var t=getComputedStyle(e).transform;return t==="none"?"":t;}),tk=false;
  var mueve=function(){var vh=innerHeight;par.forEach(function(e,i){var r=e.getBoundingClientRect(),c=r.top+r.height/2-vh/2;e.style.transform=base[i]+" translate3d(0,"+(-c*+e.dataset.par).toFixed(1)+"px,0)";});tk=false;};
  addEventListener("scroll",function(){if(!tk){tk=true;requestAnimationFrame(mueve);}},{passive:true});mueve();}

/* aparición suave */
var rv=$$(".cs-t,.lk-h,.op,.bq-t,.be,.sa-t,.sal-t");
if(!red&&"IntersectionObserver" in window){rv.forEach(function(e){e.classList.add("rv");});
  var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add("in");io.unobserve(x.target);}});},{rootMargin:"0px 0px -6% 0px"});
  rv.forEach(function(e){io.observe(e);});}

/* ---------- pedir cita */
var f=$("[data-cita]");if(!f)return;
var dWrap=$("[data-dias]"),frW=$("[data-franjas]"),tj=$("[data-tj]"),sel={dia:null,franja:null};
var q=new URLSearchParams(location.search);
if(q.get("s")){var c=f.querySelector('input[name=sv][value="'+q.get("s")+'"]');if(c)c.checked=true;}
var hoy=new Date();hoy.setHours(0,0,0,0);var html="",k;
for(k=0;k<21;k++){var d=new Date(hoy);d.setDate(d.getDate()+k);var ab=(H[dia(d)]||[]).length>0;
  html+='<button type="button" class="dia" data-k="'+k+'"'+(ab?"":" disabled")+' aria-pressed="false"><small>'+(k===0?"hoy":k===1?"mañana":NOM[dia(d)].slice(0,3))+'</small><b>'+d.getDate()+'</b><small>'+MES[d.getMonth()].slice(0,3)+'</small></button>';}
dWrap.innerHTML=html;
var franjas=function(d){var tr=H[dia(d)]||[],out=[],now=new Date(),esHoy=d.toDateString()===now.toDateString(),mN=now.getHours()*60+now.getMinutes();
  tr.forEach(function(t){var a=min(t[0]),b=min(t[1]);
    var partes=b-a>360?[[a,14*60,"Por la mañana"],[16*60,b,"Por la tarde"],[14*60,16*60,"A mediodía"]]:[[a,b,a<14*60?"Por la mañana":"Por la tarde"]];
    partes.forEach(function(p){if(esHoy&&p[1]-60<=mN)return;var h=function(m){return Math.floor(m/60)+":"+String(m%60).padStart(2,"0");};out.push({t:p[2],r:h(p[0])+" – "+h(p[1]),o:p[0]});});});
  return out.sort(function(x,y){return x.o-y.o;});};
var pintaFr=function(){if(!sel.dia){frW.innerHTML='<p class="vacio">Elige primero el día.</p>';return;}
  var fs=franjas(sel.dia);sel.franja=null;
  frW.innerHTML=fs.length?fs.map(function(x,i){return'<label class="ch"><input type="radio" name="fr" value="'+i+'" data-t="'+x.t.toLowerCase()+' ('+x.r+')"><span>'+x.t+' · '+x.r+'</span></label>';}).join(""):'<p class="vacio">Para hoy ya no quedan horas. Elige otro día.</p>';};
var fTxt=function(d){return NOM[dia(d)]+" "+d.getDate()+" de "+MES[d.getMonth()];};
var nombres=function(){return $$("input[name=sv]:checked",f).map(function(i){return i.dataset.n;});};
var resumen=function(){var s=nombres();
  tj.innerHTML="<dt>Servicio</dt><dd>"+(s.length?s.join(", "):"Sin elegir")+"</dd><dt>Día</dt><dd>"+(sel.dia?fTxt(sel.dia):"Sin elegir")+"</dd><dt>Hora</dt><dd>"+(sel.franja||"Sin elegir")+"</dd>";};
dWrap.addEventListener("click",function(e){var b=e.target.closest(".dia");if(!b||b.disabled)return;
  $$(".dia",dWrap).forEach(function(x){x.setAttribute("aria-pressed","false");});b.setAttribute("aria-pressed","true");
  var d=new Date(hoy);d.setDate(d.getDate()+ +b.dataset.k);sel.dia=d;pintaFr();resumen();});
f.addEventListener("change",function(e){if(e.target.name==="fr")sel.franja=e.target.dataset.t;resumen();});
pintaFr();resumen();
var dlg=$("[data-ok]");$("[data-ok-x]").addEventListener("click",function(){dlg.close();});
$("[data-enviar]").addEventListener("click",function(){
  var err=$("[data-err]");err.textContent="";var s=nombres();
  if(!s.length){err.textContent="Elige al menos un servicio.";return;}
  if(!sel.dia||!sel.franja){err.textContent="Elige el día y la hora que te viene mejor.";dWrap.scrollIntoView({behavior:"smooth",block:"center"});return;}
  var nom=f.querySelector("[name=nombre]").value.trim(),tel=f.querySelector("[name=tel]").value.trim(),nota=f.querySelector("[name=nota]").value.trim();
  if(!nom){err.textContent="Escribe tu nombre.";f.querySelector("[name=nombre]").focus();return;}
  if(tel.replace(/\D/g,"").length<9){err.textContent="Escribe tu teléfono para que Pilar pueda confirmarte la cita.";f.querySelector("[name=tel]").focus();return;}
  var msg="Hola Pilar, quiero pedir cita desde la web:\n• Servicio: "+s.join(", ")+"\n• Día: "+fTxt(sel.dia)+"\n• Hora: "+sel.franja+(nota?"\n• Nota: "+nota:"")+"\n• Nombre: "+nom+" · Tel. "+tel+"\n\n¿Me confirmas la hora? Gracias.";
  var url="https://wa.me/34"+TEL+"?text="+encodeURIComponent(msg);
  window.open(url,"_blank","noopener");$("[data-ok-l]").href=url;if(dlg.showModal)dlg.showModal();
});
})();
