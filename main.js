(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s)};
var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var root=document.documentElement;

/* calçadão do rodapé: só desenho, sem reagir ao mouse */
function hex(h){h=h.trim().replace("#","");return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
function css(n){return getComputedStyle(root).getPropertyValue(n)}
(function(){
  var canvas=$("#c-foot"),ctx=canvas.getContext("2d"),S=12,A=60,L=170,B=72,W=0,H=0,J=[],cols=0,rows=0,cl,cd,cg,raf=0,vis=false;
  function colors(){cl=hex(css("--stone-l"));cd=hex(css("--stone-d"));cg=css("--grout").trim()}
  function draw(t){
    var ph=reduce?0:t*0.00035;
    ctx.fillStyle=cg;ctx.fillRect(0,0,W,H);
    for(var r=0;r<rows;r++){var cy=r*S+S/2;
      for(var c=0;c<cols;c++){var cx=c*S+S/2;
        var band=Math.floor((cy+A*Math.sin(cx/L+ph))/B),dark=((band%2)+2)%2===1,b=dark?cd:cl,j=J[r*cols+c]*9;
        ctx.fillStyle="rgb("+((b[0]+j)|0)+","+((b[1]+j)|0)+","+((b[2]+j)|0)+")";
        ctx.fillRect(c*S+1,r*S+1,S-2,S-2);
      }}
  }
  function loop(t){if(!vis){raf=0;return}draw(t);if(!reduce)raf=requestAnimationFrame(loop);else raf=0}
  function size(){
    var r=canvas.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,2);
    W=Math.max(1,Math.round(r.width));H=Math.max(1,Math.round(r.height));
    canvas.width=W*d;canvas.height=H*d;ctx.setTransform(d,0,0,d,0,0);
    cols=Math.ceil(W/S);rows=Math.ceil(H/S);J=[];for(var i=0;i<cols*rows;i++)J.push(Math.random()*2-1);
    colors();draw(performance.now());
  }
  if("IntersectionObserver" in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting;if(vis&&!raf)raf=requestAnimationFrame(loop)}).observe(canvas);
  window.addEventListener("resize",size);
    size();
})();


/* hero: vitrine dos seis burgers, avança sozinha */
(function(){
  var data=[["Chapa Clássico",28],["Fala, Chapa",34],["Crocante",30],["Frango Mostarda",30],["Chapa Verde",30],["Copacabana",32]];
  var pick=$("#pick"),imgs=[].slice.call(document.querySelectorAll("#stage .b")),btns=[],cur=0,timer=0,T=1900;
  data.forEach(function(d,i){
    var li=document.createElement("li");
    li.innerHTML='<button type="button"><i>0'+(i+1)+'</i><b>'+d[0]+'</b><em>R$ '+d[1]+'</em></button>';
    pick.appendChild(li);btns.push(li.firstChild);
    li.firstChild.addEventListener("click",function(){go(i,true)});
  });
  pick.style.setProperty("--t",T+"ms");
  function go(n,manual){
    var prev=cur;cur=n;
    imgs.forEach(function(im,i){
      im.classList.toggle("on",i===n);
      im.classList.toggle("out",i===prev&&i!==n);
    });
    btns.forEach(function(b,i){
      if(i===n){b.removeAttribute("aria-current");void b.offsetWidth;b.setAttribute("aria-current","true")}else b.removeAttribute("aria-current");
    });
    if(manual)restart();
  }
  function next(){go((cur+1)%data.length)}
  function restart(){clearInterval(timer);clearTimeout(timer);if(!reduce&&!held)timer=setInterval(next,T)}
  var held=false;
  var hero=$("#hero");
  hero.addEventListener("pointerenter",function(e){if(e.pointerType==="mouse"){held=true;clearInterval(timer);pick.classList.add("hold")}});
  hero.addEventListener("pointerleave",function(){held=false;pick.classList.remove("hold");restart();go(cur)});
  if(reduce)pick.classList.add("static");
  go(0);
  var started=false;
  function begin(){if(started)return;started=true;clearInterval(timer);if(!reduce&&!held)timer=setTimeout(function(){next();restart()},1700)}
  var pend=imgs.filter(function(im){return !im.complete}).length;
  if(!pend)begin();else imgs.forEach(function(im){im.addEventListener("load",function(){if(--pend<=0)begin()});im.addEventListener("error",function(){if(--pend<=0)begin()})});
  window.addEventListener("load",begin);
})();

/* cardápio: cada burger com a sua foto limpa em img/burgers/<id>.jpg; enquanto ela não existe, mostra a imagem de apoio */
var ITEMS=[
 {id:"classico",n:"Chapa Clássico",d:"smash duplo, queijo e picles",p:28,alt:"Smash duplo com queijo e picles no pão brioche"},
 {id:"fala",n:"Fala, Chapa",d:"bacon, cebola e coalho",p:34,alt:"Hambúrguer de pão escuro com bacon, cebola e coalho"},
 {id:"crocante",n:"Crocante",d:"frango empanado e maionese",p:30,alt:"Burger de frango empanado com maionese"},
 {id:"frango",n:"Frango Mostarda",d:"frango grelhado e mostarda",p:30,alt:"Burger de frango grelhado com mostarda no pão amarelo"},
 {id:"verde",n:"Chapa Verde",d:"feijão preto e cogumelos",p:30,alt:"Burger vegetariano de feijão preto com rúcula"},
 {id:"copacabana",n:"Copacabana",d:"coalho e banana da terra",p:32,alt:"Burger com queijo coalho e banana da terra"}
];
var list=$("#list"),view=$("#view");
ITEMS.forEach(function(it){
  var li=document.createElement("li");
  li.innerHTML='<button class="row" type="button" aria-pressed="false"><span><h3>'+it.n+'</h3><span class="d">'+it.d+'</span></span><span class="p">R$ '+it.p+'</span></button>';
  list.appendChild(li);
  var slide=document.createElement("div");slide.className="slide";
  var im=new Image();im.src="img/burgers/"+it.id+".webp";im.alt=it.alt;im.decoding="async";slide.appendChild(im);
  var cap=document.createElement("div");cap.className="cap";cap.innerHTML="<b>"+it.n+"</b><span>R$ "+it.p+"</span>";slide.appendChild(cap);view.appendChild(slide);it.el=slide;it.btn=li.firstChild;
});
ITEMS.forEach(function(it){
  it.sel=function(){ITEMS.forEach(function(o){o.el.classList.toggle("on",o===it);o.btn.setAttribute("aria-pressed",String(o===it))})};
  it.btn.addEventListener("pointerenter",function(e){if(e.pointerType==="mouse")it.sel()});
  it.btn.addEventListener("focus",it.sel);
  it.btn.addEventListener("click",it.sel);
});
ITEMS[0].sel();

/* a rua: as fotos andam sozinhas, em loop */
var loop=$("#loop"),pause=$("#pause");
if(!reduce){
  Array.prototype.slice.call(loop.children).forEach(function(f){var c=f.cloneNode(true);c.setAttribute("aria-hidden","true");c.querySelector("img").alt="";loop.appendChild(c)});
  var kf=document.createElement("style");kf.textContent="@keyframes run{to{transform:translateX(-50%)}}";document.head.appendChild(kf);
}
pause.addEventListener("click",function(){var p=loop.classList.toggle("paused");pause.textContent=p?"Continuar":"Pausar";pause.setAttribute("aria-pressed",String(p))});
})();

/* acompanhamentos e bebidas: a foto some sozinha se o arquivo ainda não existe */
(function(){
  var S=[["batata","Batata frita",14,"batata frita sequinha"],["aneis","Anéis de cebola",16,"crocantes por fora"],["refri","Refri",8,"gelado, no copo"],["suco","Suco",12,"laranja natural"],["agua","Água",6,"sem gás"],["milkshake","Milkshake",18,"de morango"]];
  var ul=document.getElementById("sides");if(!ul)return;
  S.forEach(function(s){
    var li=document.createElement("li");
    li.innerHTML='<div class="ph2"><img src="img/sides/'+s[0]+'.webp" alt="" width="720" height="900" loading="lazy"></div><div class="t"><b>'+s[1]+'</b><span>'+s[3]+'</span></div><em>R$ '+s[2]+'</em>';
    var im=li.querySelector("img");im.addEventListener("error",function(){li.classList.add("noimg");im.remove()});
    ul.appendChild(li);
  });
})();
/* menu do celular */
(function(){
  var b=document.getElementById("burger"),d=document.getElementById("drawer");if(!b||!d)return;
  function set(o){b.setAttribute("aria-expanded",String(o));b.setAttribute("aria-label",o?"Fechar menu":"Abrir menu");d.hidden=!o;document.body.classList.toggle("menu-open",o)}
  b.addEventListener("click",function(){set(d.hidden)});
  d.addEventListener("click",function(e){if(e.target.tagName==="A")set(false)});
  addEventListener("keydown",function(e){if(e.key==="Escape")set(false)});
})();

;(function(){var d=document.querySelector('.drip.y');if(!d)return;if(!('IntersectionObserver' in window)){d.classList.add('on');return}var o=new IntersectionObserver(function(e){if(e[0].isIntersecting){d.classList.add('on');o.disconnect()}},{rootMargin:'0px 0px -10% 0px'});o.observe(d)})();
