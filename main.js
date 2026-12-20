(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s)};
var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var root=document.documentElement;

/* ---------- tema dia / noite ---------- */
var modeBtn=$("#mode");
function setTheme(t){root.setAttribute("data-theme",t);modeBtn.setAttribute("aria-pressed",String(t==="noite"));try{localStorage.setItem("chapa-tema",t)}catch(e){}document.dispatchEvent(new Event("themechange"))}
try{var saved=localStorage.getItem("chapa-tema");if(saved)setTheme(saved)}catch(e){}
modeBtn.addEventListener("click",function(){setTheme(root.getAttribute("data-theme")==="noite"?"dia":"noite")});

/* ---------- calçadão em canvas ---------- */
function hex(h){h=h.trim().replace("#","");return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
function mix(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
function css(n){return getComputedStyle(root).getPropertyValue(n)}
var KET=[215,38,30],MOST=[242,183,5];

function Calcadao(canvas,opt){
  opt=opt||{};
  var S=opt.size||16, A=opt.amp||46, L=opt.len||110, B=opt.band||64;
  var ctx=canvas.getContext("2d"),W=0,H=0,cols=0,rows=0,J=[],dpr=1;
  var px=-9999,py=-9999,ripples=[],visible=false,raf=0,cl,cd,cg,drift=0;
  function colors(){cl=hex(css("--stone-l"));cd=hex(css("--stone-d"));cg=css("--grout").trim()}
  function size(){
    var r=canvas.getBoundingClientRect();dpr=Math.min(window.devicePixelRatio||1,2);
    W=Math.max(1,Math.round(r.width));H=Math.max(1,Math.round(r.height));
    canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    cols=Math.ceil(W/S);rows=Math.ceil(H/S);J=new Array(cols*rows);
    for(var i=0;i<J.length;i++)J[i]=(Math.random()*2-1);
    colors();draw(performance.now());
  }
  function draw(now){
    ctx.fillStyle=cg;ctx.fillRect(0,0,W,H);
    var phase=(opt.phase?opt.phase():0)+drift;
    var R=opt.radius||120,R2=R*R;
    for(var i=ripples.length-1;i>=0;i--){if(now-ripples[i].t>1700)ripples.splice(i,1)}
    for(var r=0;r<rows;r++){
      var cy=r*S+S/2;
      for(var c=0;c<cols;c++){
        var cx=c*S+S/2;
        var band=Math.floor((cy+A*Math.sin(cx/L+phase))/B);
        var dark=((band%2)+2)%2===1;
        var base=dark?cd:cl,k=0,ox=0,oy=0;
        var dx=cx-px,dy=cy-py,d2=dx*dx+dy*dy;
        if(d2<R2){var d=Math.sqrt(d2);k=1-d/R;k=k*k*(3-2*k);if(d>0.1){ox=dx/d*k*5;oy=dy/d*k*5}}
        for(var q=0;q<ripples.length;q++){
          var rp=ripples[q],age=now-rp.t,rr=age*0.5,ddx=cx-rp.x,ddy=cy-rp.y,dd=Math.sqrt(ddx*ddx+ddy*ddy),w=Math.abs(dd-rr);
          if(w<44){var k2=(1-w/44)*(1-age/1700);if(k2>k){k=k2;if(dd>0.1){ox=ddx/dd*k2*6;oy=ddy/dd*k2*6}}}
        }
        var j=J[r*cols+c]*9,col=[base[0]+j,base[1]+j,base[2]+j];
        if(k>0)col=mix(col,dark?KET:MOST,Math.min(1,k*.95));
        var s=S-2+k*5;
        ctx.fillStyle="rgb("+(col[0]|0)+","+(col[1]|0)+","+(col[2]|0)+")";
        ctx.fillRect(cx-s/2+ox,cy-s/2+oy,s,s);
      }
    }
  }
  function loop(now){
    if(!visible){raf=0;return}
    if(!reduce)drift=now*0.00035*(opt.drift===0?0:1);
    draw(now);raf=requestAnimationFrame(loop);
  }
  function start(){if(!raf&&visible)raf=requestAnimationFrame(loop)}
  if("IntersectionObserver" in window){new IntersectionObserver(function(es){visible=es[0].isIntersecting;if(visible)start()}).observe(canvas)}else{visible=true;start()}
  var host=opt.host||canvas.parentElement;
  function pos(e){var r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
  host.addEventListener("pointermove",function(e){var p=pos(e);px=p[0];py=p[1];if(reduce)draw(performance.now())});
  host.addEventListener("pointerleave",function(){px=py=-9999;if(reduce)draw(performance.now())});
  host.addEventListener("pointerdown",function(e){
    if(e.target.closest&&e.target.closest("a,button"))return;
    var p=pos(e);px=p[0];py=p[1];ripples.push({x:p[0],y:p[1],t:performance.now()});
    if(ripples.length>6)ripples.shift();
    if(reduce)draw(performance.now());
  });
  window.addEventListener("resize",size);
  document.addEventListener("themechange",function(){colors();draw(performance.now())});
  if(document.fonts&&document.fonts.ready){}
  size();
  return {draw:draw,size:size};
}

var hero=Calcadao($("#c-hero"),{size:13,amp:78,len:190,band:84,radius:130,host:$("#hero")});
var walk=$("#walk"),strip=$("#strip"),roll=$("#roll");
var stripCal=Calcadao($("#c-strip"),{size:11,amp:30,len:110,band:46,radius:80,drift:0,host:strip,phase:function(){return walk.scrollLeft*0.012}});
Calcadao($("#c-foot"),{size:12,amp:60,len:170,band:72,radius:100,host:$(".foot")});

/* aviso do calçadão some depois de usar, e muda para toque */
var hint=$("#hint");
if(window.matchMedia("(pointer: coarse)").matches)hint.textContent="Toca no calçadão para fazer onda.";
function hideHint(){hint.style.transition="opacity .4s";hint.style.opacity="0";hint.style.animation="none"}
$("#hero").addEventListener("pointerdown",function(e){if(!(e.target.closest&&e.target.closest("a,button")))setTimeout(hideHint,1200)});

/* ---------- amassa ---------- */
var patty=$("#patty"),press=$("#press"),stage=$("#stage"),go=$("#go"),nEl=$("#n"),msg=$("#msg");
var P=0,target=0,F=0,count=0,smashed=false,resetT=0,fall=1;
var msgs={0:"bolinhas amassadas. Bora?",1:"Primeiro amassão. Fala, Chapa.",3:"Já tá pegando o jeito.",5:"Tá no ponto, fala.",8:"Pode abrir a sua chapa.",12:"Isso aqui já é vício."};
function pattyPath(f){
  var cx=200,rx=44+62*f,ry=44-31*f,cy=218-ry-fall*70,n=64,d="";
  var wob=f*5.5;
  for(var i=0;i<=n;i++){
    var a=i/n*Math.PI*2,w=1+(wob/60)*Math.sin(a*9+1.3);
    var x=cx+Math.cos(a)*rx*w,y=cy+Math.sin(a)*ry*w;
    d+=(i?"L":"M")+x.toFixed(1)+" "+y.toFixed(1);
  }
  patty.setAttribute("d",d+"Z");
  var burn=Math.min(1,F*1.1);
  patty.setAttribute("fill","rgb("+Math.round(150-60*burn)+","+Math.round(78-38*burn)+","+Math.round(45-25*burn)+")");
  var top=cy-ry-10;
  press.setAttribute("transform","translate(0 "+(top-(1-P)*120)+")");
}
var tick=0;
function stageLoop(){
  var prev=P;P+=(target-P)*(reduce?1:0.28);if(Math.abs(target-P)<.002)P=target;
  if(P>F)F=P;
  if(fall>0){fall=Math.max(0,fall-0.09);}
  pattyPath(F);
  if(F>.97&&!smashed){smashed=true;count++;nEl.textContent=count;
    var k=Object.keys(msgs).map(Number).filter(function(x){return x<=count}).pop();msg.textContent=msgs[k];
    stage.classList.add("hot");
  }
  if(smashed&&target===0&&P<.05&&!resetT){resetT=setTimeout(function(){F=0;P=0;smashed=false;resetT=0;fall=1;stage.classList.remove("hot")},1400)}
  requestAnimationFrame(stageLoop);
}
fall=1;pattyPath(0);requestAnimationFrame(stageLoop);
function down(){if(smashed&&F>.97&&resetT){}target=1;go.classList.add("on")}
function up(){target=0;go.classList.remove("on")}
go.addEventListener("pointerdown",function(e){e.preventDefault();down()});
["pointerup","pointerleave","pointercancel"].forEach(function(t){go.addEventListener(t,up)});
$("#scene").addEventListener("pointerdown",function(e){e.preventDefault();down()});
["pointerup","pointerleave","pointercancel"].forEach(function(t){$("#scene").addEventListener(t,up)});
go.addEventListener("keydown",function(e){if((e.key===" "||e.key==="Enter")&&!e.repeat){e.preventDefault();down()}});
go.addEventListener("keyup",function(e){if(e.key===" "||e.key==="Enter"){e.preventDefault();up()}});

/* ---------- cardápio ---------- */
var ITEMS=[
 {n:"Copacabana",d:"coalho e banana da terra",p:32,big:"copacabana.jpg",alt:"Anúncio do burger Copacabana com banana da terra e queijo coalho",t:"t-copacabana.jpg"},
 {n:"Chapa Clássico",d:"smash duplo, queijo e picles",p:28,big:"classico.jpg",alt:"Smash duplo com queijo e picles embrulhado em papel, com batata frita",t:"t-classico.jpg"},
 {n:"Fala, Chapa",d:"bacon, cebola e coalho",p:34,big:"fala.jpg",alt:"Hambúrguer de pão escuro carimbado com o selo CHAPA",t:"t-fala.jpg"},
 {n:"Crocante",d:"frango empanado e maionese",p:30,t:"t-crocante.jpg",alt:"Burger de frango empanado com maionese"},
 {n:"Frango Mostarda",d:"frango grelhado e mostarda",p:30,t:"t-frango.jpg",alt:"Burger de frango grelhado com mostarda"},
 {n:"Chapa Verde",d:"feijão preto e cogumelos",p:30,t:"t-verde.jpg",alt:"Burger vegetariano de feijão preto e cogumelos"}
];
var list=$("#list"),view=$("#view");
function R(v){return "R$ "+v}
ITEMS.forEach(function(it,i){
  var li=document.createElement("li");
  li.innerHTML='<button class="row" type="button" aria-pressed="false"><span><h3>'+it.n+'</h3><span class="d">'+it.d+'</span></span><span class="p">'+R(it.p)+'</span></button>';
  list.appendChild(li);
  var holder;
  if(it.big){holder=document.createElement("img");holder.src="img/"+it.big;holder.alt=it.alt;holder.loading="lazy"}
  else{holder=document.createElement("div");holder.className="mini";holder.innerHTML='<img src="img/'+it.t+'" alt="'+it.alt+'" loading="lazy">'}
  view.appendChild(holder);it.el=holder;it.btn=li.firstChild;
  it.sel=function(){ITEMS.forEach(function(o){o.el.classList.toggle("on",o===it);o.btn.setAttribute("aria-pressed",String(o===it))})};
  it.btn.addEventListener("pointerenter",function(e){if(e.pointerType==="mouse")it.sel()});
  it.btn.addEventListener("focus",it.sel);
  it.btn.addEventListener("click",it.sel);
});
ITEMS[0].sel();

/* ---------- a rua: arrastar e rolar o selo ---------- */
var down0=false,sx=0,sl=0,moved=false;
walk.addEventListener("pointerdown",function(e){if(e.pointerType!=="mouse")return;down0=true;moved=false;sx=e.clientX;sl=walk.scrollLeft;walk.classList.add("drag");walk.setPointerCapture(e.pointerId)});
walk.addEventListener("pointermove",function(e){if(!down0)return;walk.scrollLeft=sl-(e.clientX-sx)});
function endDrag(){down0=false;walk.classList.remove("drag")}
walk.addEventListener("pointerup",endDrag);walk.addEventListener("pointercancel",endDrag);
function rollSelo(){
  var max=Math.max(1,walk.scrollWidth-walk.clientWidth),p=walk.scrollLeft/max;
  var x=p*(strip.clientWidth-84);
  roll.style.transform="translateX("+x.toFixed(1)+"px) rotate("+(walk.scrollLeft*0.45).toFixed(1)+"deg)";
  if(reduce)stripCal.draw(performance.now());
}
walk.addEventListener("scroll",rollSelo,{passive:true});
window.addEventListener("resize",rollSelo);
rollSelo();
})();
