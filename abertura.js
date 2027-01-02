/* Abertura da primeira visita: um caixote pintado como barco. A pessoa quebra o caixote com a picareta e o site aparece.
   Aparece só na primeira vez (localStorage). Para ver de novo: ?abertura no endereço ou o botão no rodapé. */
(function(){
  var CHAVE="rr-abertura-vista", PRECISA=4;
  var forcar=/[?&]abertura\b/.test(location.search);
  var jaViu=false; try{jaViu=localStorage.getItem(CHAVE)==="1"}catch(e){}
  var calmo=matchMedia("(prefers-reduced-motion:reduce)").matches;

  function marcar(){try{localStorage.setItem(CHAVE,"1")}catch(e){}}

  function abrir(){
    var caixa=document.createElement("div");
    caixa.id="abertura"; caixa.setAttribute("role","dialog"); caixa.setAttribute("aria-modal","true"); caixa.setAttribute("aria-label","Abertura do site: quebre o caixote para entrar");
    caixa.innerHTML='<button type="button" class="ab-pular">Pular</button>'+
      '<div class="ab-miolo"><img class="ab-marca" src="img/marca.webp" alt="Rua & Raízes">'+
      '<canvas class="ab-tela" width="576" height="432" aria-hidden="true"></canvas>'+
      '<p class="ab-dica">Toque no caixote para quebrar com a picareta</p>'+
      '<p class="ab-golpes" aria-live="polite"><span></span><span></span><span></span><span></span></p>'+
      '<button type="button" class="ab-bater">Bater com a picareta</button></div>';
    document.body.appendChild(caixa);
    document.documentElement.classList.add("ab-aberta");
    var tela=caixa.querySelector(".ab-tela"), ctx=tela.getContext("2d"), pips=caixa.querySelectorAll(".ab-golpes span");
    var bater=caixa.querySelector(".ab-bater"), pular=caixa.querySelector(".ab-pular"), dica=caixa.querySelector(".ab-dica");
    bater.focus({preventScroll:true});

    // cores do casco pintado, as mesmas da interface nova do jogo
    var C={escuro:"#3a1a0a",sombra:"#24100a",casco:"#efe4c6",casco2:"#d9c89c",verm:"#b8412f",verm2:"#7e2a1d",azul:"#2f6ea8",amar:"#e0b03a",verde:"#4f8a4a",ferro:"#8f9296",ferro2:"#5d6064",cabo:"#a8692a",cabo2:"#6e3f17",broto:"#6fb33e",broto2:"#3f7a25",terra:"#6b4226"};
    function r(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}

    // o caixote: moldura vermelha, quatro tábuas de casco com friso e uma trava em X
    var X0=44,Y0=34,W=104,H=92;
    var tabuas=[],i;
    for(i=0;i<4;i++)tabuas.push({x:X0+8,y:Y0+6+i*21,w:W-16,h:18,tipo:"tabua",i:i,vx:0,vy:0,a:0,va:0,solta:false});
    var moldura=[{x:X0,y:Y0,w:8,h:H,tipo:"poste",vx:0,vy:0,a:0,va:0,solta:false},{x:X0+W-8,y:Y0,w:8,h:H,tipo:"poste",vx:0,vy:0,a:0,va:0,solta:false},
      {x:X0,y:Y0,w:W,h:7,tipo:"trave",vx:0,vy:0,a:0,va:0,solta:false},{x:X0,y:Y0+H-7,w:W,h:7,tipo:"trave",vx:0,vy:0,a:0,va:0,solta:false}];
    var pecas=tabuas.concat(moldura);
    var rachas=[], lascas=[], golpes=0, tremor=0, fim=false, tFim=0, broto=0;
    var REPOUSO=.18,BATIDA=-1.0,pic={a:REPOUSO,alvo:REPOUSO,px:170,py:48};

    function desenhaTabua(p){
      r(0,0,p.w,p.h,C.escuro); r(1,1,p.w-2,p.h-2,C.casco); r(1,p.h-4,p.w-2,3,C.casco2);
      if(p.i===0||p.i===3){r(1,p.i===0?2:p.h-6,p.w-2,2,C.azul);r(1,p.i===0?4:p.h-4,p.w-2,1,C.amar);r(1,p.i===0?5:p.h-3,p.w-2,1,C.verde)}
      for(var k=18;k<p.w-4;k+=22)r(k,2,1,p.h-5,C.casco2);
      r(3,p.h/2-1,2,2,C.ferro2); r(p.w-5,p.h/2-1,2,2,C.ferro2);
      if(p.i===1||p.i===2){ // letreiro pintado em duas cores no meio do caixote
        var txt=p.i===1?"RUA &":"RAÍZES"; ctx.save(); ctx.font="bold 11px 'Alfa Slab One',Georgia,serif"; ctx.textAlign="center"; ctx.textBaseline="middle";
        ctx.fillStyle=C.escuro; ctx.fillText(txt,p.w/2+1,p.h/2+1); ctx.fillStyle=p.i===1?C.verm:C.azul; ctx.fillText(txt,p.w/2,p.h/2); ctx.restore();
      }
    }
    function desenhaMoldura(p){ r(0,0,p.w,p.h,C.escuro); r(1,1,p.w-2,p.h-2,C.verm); if(p.tipo==="poste"){r(2,1,1,p.h-2,"#d0604a");}else{r(1,1,p.w-2,1,"#d0604a")} r(1,p.h-2,p.w-2,1,C.verm2);
      if(p.tipo==="poste"){r(3,4,2,2,C.ferro);r(3,p.h-6,2,2,C.ferro)} }
    function desenhaPicareta(){
      ctx.save(); ctx.translate(pic.px,pic.py+62); ctx.rotate(pic.a);
      r(-2,-60,4,60,C.cabo2); r(-1,-60,2,60,C.cabo);           // cabo
      r(-16,-66,32,6,C.escuro); r(-15,-65,30,4,C.ferro); r(-15,-65,30,1,"#c3c6ca"); // cabeça
      r(-20,-64,5,3,C.ferro2); r(15,-64,5,3,C.ferro2); r(-22,-63,3,2,C.escuro); r(19,-63,3,2,C.escuro); // pontas
      ctx.restore();
    }
    function desenhaBroto(){
      if(broto<=0)return; var b=Math.min(1,broto), cx=96, base=Y0+H-6, h=Math.round(22*b);
      r(cx-12,base,24,4,C.terra); r(cx-10,base-2,20,2,C.terra);
      r(cx-1,base-h,2,h,C.broto2);
      if(b>.5){r(cx-9,base-h+2,8,4,C.broto);r(cx-9,base-h+5,8,1,C.broto2);r(cx+1,base-h-1,8,4,C.broto);r(cx+1,base-h+2,8,1,C.broto2)}
    }
    function quadro(t){
      ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,tela.width,tela.height); ctx.setTransform(3,0,0,3,0,0);
      var dx=tremor>0?(Math.random()*4-2):0, dy=tremor>0?(Math.random()*2-1):0;
      // sombra no chão
      r(X0-6,Y0+H+2,W+12,5,"#00000055");
      desenhaBroto();
      pecas.forEach(function(p){
        ctx.save(); ctx.translate(p.x+p.w/2+(p.solta?0:dx),p.y+p.h/2+(p.solta?0:dy)); ctx.rotate(p.a); ctx.translate(-p.w/2,-p.h/2);
        if(p.tipo==="tabua")desenhaTabua(p); else desenhaMoldura(p);
        if(!p.solta)rachas.forEach(function(q){ if(q.p===p)q.pts.forEach(function(s){r(s[0],s[1],1,1,C.sombra)}) });
        ctx.restore();
      });
      if(!fim)desenhaPicareta();
      lascas.forEach(function(l){r(l.x,l.y,l.s,l.s,l.c)});
    }
    var ult=performance.now();
    function passo(agora){
      var dt=Math.min(.05,(agora-ult)/1000); ult=agora;
      if(tremor>0)tremor-=dt;
      pic.a+=(pic.alvo-pic.a)*Math.min(1,dt*28);
      if(pic.alvo===BATIDA&&Math.abs(pic.a-pic.alvo)<.06)pic.alvo=REPOUSO;
      lascas.forEach(function(l){l.vy+=260*dt;l.x+=l.vx*dt;l.y+=l.vy*dt});
      lascas=lascas.filter(function(l){return l.y<150});
      if(fim){
        pecas.forEach(function(p){p.vy+=320*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.va*dt});
        broto+=dt*1.4;
        if(agora-tFim>1300&&!caixa.classList.contains("ab-some")){caixa.classList.add("ab-some");setTimeout(fechar,650)}
      }
      quadro(agora);
      if(document.body.contains(caixa))requestAnimationFrame(passo);
    }
    function racha(){
      var p=tabuas[Math.floor(Math.random()*tabuas.length)], x=6+Math.random()*(p.w-14), y=1, pts=[];
      while(y<p.h-2){pts.push([Math.round(x),y]);x+=Math.random()<.5?-1:1;y++}
      rachas.push({p:p,pts:pts});
    }
    function lasca(n,forte){
      for(var k=0;k<n;k++)lascas.push({x:X0+20+Math.random()*(W-40),y:Y0+10+Math.random()*(H-20),vx:(Math.random()-.5)*(forte?260:140),vy:-60-Math.random()*(forte?200:110),s:Math.random()<.3?2:1,c:[C.casco,C.casco2,C.verm,C.azul,C.amar][Math.floor(Math.random()*5)]});
    }
    function golpe(){
      if(fim)return;
      golpes++; pic.alvo=BATIDA; tremor=.16; racha(); racha(); lasca(8,false);
      pips.forEach(function(s,k){s.classList.toggle("feito",k<golpes)});
      if(navigator.vibrate)try{navigator.vibrate(18)}catch(e){}
      if(golpes>=PRECISA||calmo)quebra(); else dica.textContent=["Mais forte!","Tá rachando...","Só mais uma!"][golpes-1]||dica.textContent;
    }
    function quebra(){
      fim=true; tFim=performance.now(); marcar(); dica.textContent="Pai d’égua! Pode entrar.";
      pecas.forEach(function(p){ var lado=(p.x+p.w/2)<96?-1:1; p.solta=true; p.vx=lado*(60+Math.random()*120); p.vy=-120-Math.random()*140; p.va=lado*(2+Math.random()*4) });
      lasca(40,true); bater.disabled=true;
    }
    function fechar(){
      marcar(); document.documentElement.classList.remove("ab-aberta");
      if(caixa.parentNode)caixa.parentNode.removeChild(caixa);
      var alvo=document.querySelector("#capa a, nav a"); if(alvo)alvo.focus({preventScroll:true});
    }
    tela.addEventListener("pointerdown",function(e){e.preventDefault();golpe()});
    bater.addEventListener("click",golpe);
    pular.addEventListener("click",fechar);
    caixa.addEventListener("keydown",function(e){if(e.key==="Escape")fechar()});
    requestAnimationFrame(passo);
  }

  function iniciar(){
    var rever=document.getElementById("rever-abertura");
    if(rever)rever.addEventListener("click",function(){if(!document.getElementById("abertura"))abrir()});
    if(!jaViu||forcar)abrir();
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",iniciar); else iniciar();
})();
