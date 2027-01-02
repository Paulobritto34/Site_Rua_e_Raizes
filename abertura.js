/* Abertura da primeira visita: no trapiche, o protagonista quebra um caixote com o machado e de dentro sai a placa do jogo.
   Aparece só na primeira vez (localStorage). Para ver de novo: ?abertura no endereço ou o botão no rodapé.
   Sons feitos no próprio navegador (WebAudio), com botão para desligar. */
(function(){
  var CHAVE="rr-abertura-vista", CHAVE_SOM="rr-som", PRECISA=4;
  var forcar=/[?&]abertura\b/.test(location.search);
  var jaViu=false; try{jaViu=localStorage.getItem(CHAVE)==="1"}catch(e){}
  var calmo=matchMedia("(prefers-reduced-motion:reduce)").matches;
  var som=true; try{som=localStorage.getItem(CHAVE_SOM)!=="0"}catch(e){}
  function marcar(){try{localStorage.setItem(CHAVE,"1")}catch(e){}}

  /* ---------- sons ---------- */
  var AC=null;
  function audio(){
    if(!som)return null;
    if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return null}}
    if(AC.state==="suspended")AC.resume();
    return AC;
  }
  function ruido(a,t0,dur,freq,q,vol){
    var n=Math.max(1,Math.floor(a.sampleRate*dur)),b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);
    for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);
    var s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();
    s.buffer=b;f.type="bandpass";f.frequency.value=freq;f.Q.value=q;g.gain.value=vol;
    s.connect(f);f.connect(g);g.connect(a.destination);s.start(t0);
  }
  function tom(a,t0,tipo,f0,f1,dur,vol){
    var o=a.createOscillator(),g=a.createGain();
    o.type=tipo;o.frequency.setValueAtTime(f0,t0);o.frequency.exponentialRampToValueAtTime(f1,t0+dur);
    g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.001,t0+dur);
    o.connect(g);g.connect(a.destination);o.start(t0);o.stop(t0+dur+.02);
  }
  function somBatida(n){var a=audio();if(!a)return;var t=a.currentTime;
    ruido(a,t,.11,850+n*160,2.2,1.1);tom(a,t,"triangle",190-n*12,70,.16,.45);ruido(a,t+.02,.05,3000,4,.25)}
  function somQuebra(){var a=audio();if(!a)return;var t=a.currentTime;
    ruido(a,t,.55,500,.7,1.3);tom(a,t,"sine",130,38,.45,.6);
    for(var k=0;k<6;k++)ruido(a,t+.04+k*.055,.09,1100+Math.random()*1800,3,.45);
    [784,988,1175,1568].forEach(function(f,k){tom(a,t+.35+k*.09,"triangle",f,f*.99,.6,.14)})}
  function somMiau(){var a=audio();if(!a)return;var t=a.currentTime+.5;tom(a,t,"triangle",700,1050,.12,.07);tom(a,t+.12,"triangle",1050,620,.22,.07)}

  function abrir(){
    var caixa=document.createElement("div");
    caixa.id="abertura";caixa.setAttribute("role","dialog");caixa.setAttribute("aria-modal","true");caixa.setAttribute("aria-label","Abertura do site: quebre o caixote para entrar");
    caixa.innerHTML='<button type="button" class="ab-som" aria-pressed="'+som+'">'+(som?"Som ligado":"Som desligado")+'</button>'+
      '<button type="button" class="ab-pular">Pular</button><i class="ab-clarao"></i>'+
      '<div class="ab-miolo"><div class="ab-palco"><canvas class="ab-tela" width="512" height="384" aria-hidden="true"></canvas>'+
      '<img class="ab-marca" src="img/marca.webp" alt="Rua & Raízes"></div>'+
      '<p class="ab-dica">Toque no caixote para quebrar com o machado</p>'+
      '<p class="ab-golpes" aria-live="polite"><span></span><span></span><span></span><span></span></p>'+
      '<button type="button" class="ab-bater">Bater com o machado</button></div>';
    document.body.appendChild(caixa);
    document.documentElement.classList.add("ab-aberta");
    var tela=caixa.querySelector(".ab-tela"),ctx=tela.getContext("2d"),pips=caixa.querySelectorAll(".ab-golpes span");
    var bater=caixa.querySelector(".ab-bater"),pular=caixa.querySelector(".ab-pular"),dica=caixa.querySelector(".ab-dica"),botaoSom=caixa.querySelector(".ab-som");
    var miolo=caixa.querySelector(".ab-miolo");
    bater.focus({preventScroll:true});

    var heroi=new Image();heroi.src="img/ab-machado.png";
    var gato=new Image();gato.src="img/n-gato.png";

    var C={esc:"#2a1408",mad:"#8a5428",mad2:"#6b3d1c",mad3:"#a9703a",claro:"#c48a4c",prego:"#c9c2b0",luz:"#ffe08a",luz2:"#ffb84a",
      t1:"#7a4a26",t2:"#6a3f20",t3:"#5a341a",vao:"#2b170b",poste:"#4a2a14",agua:"#1e3b3a",agua2:"#2d5a55",
      po:"#e8d2a8",casco:"#f4ecd6",verm:"#b8412f",azul:"#2f6ea8",amar:"#e0b03a",verde:"#4f8a4a"};
    function r(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}

    // cena em 128 x 96, desenhada 4 vezes maior
    var CHAO=76, HX=20, HY=CHAO-55, CX=56, CY=CHAO-30, CW=32, CH=30, GX=104;
    var golpes=0,fim=false,tFim=0,tremor=0,revelou=false,fechando=false;
    var anim={f:0,t:0,fila:0,ativo:false}, DUR=[0,.07,.09,.13];
    var rachas=[],lascas=[],poeira=[],brilhos=[],pecas=[],gatoPulo=0,gatoSusto=0;

    function racha(){
      var x=CX+5+Math.random()*(CW-10),y=CY+4,pts=[];
      while(y<CY+CH-4){pts.push([Math.round(x),y]);x+=Math.random()<.5?-1:1;y++;if(Math.random()<.12)break}
      rachas.push(pts);
    }
    function desenhaCaixote(){
      var x=CX,y=CY;
      r(x-1,y-1,CW+2,CH+2,C.esc);
      for(var i=0;i<3;i++){ // três tábuas deitadas, a de cima entorta com as batidas
        var ty=y+1+i*10, solta=(i===0&&golpes>=2)?1:0;
        r(x+1,ty+solta,CW-2,9,C.mad);r(x+1,ty+solta,CW-2,1,C.mad3);r(x+1,ty+7+solta,CW-2,2,C.mad2);
        for(var k=6;k<CW-4;k+=9)r(x+k,ty+2+solta,1,4,C.mad2);
      }
      r(x,y,4,CH,C.mad2);r(x+CW-4,y,4,CH,C.mad2);r(x+1,y,2,CH,C.claro);r(x+CW-3,y,2,CH,C.claro);
      r(x+1,y+2,1,1,C.prego);r(x+1,y+CH-3,1,1,C.prego);r(x+CW-2,y+2,1,1,C.prego);r(x+CW-2,y+CH-3,1,1,C.prego);
      // carimbo pintado com as cores do casco
      r(x+9,y+12,14,5,C.casco);r(x+9,y+12,14,1,C.azul);r(x+9,y+16,14,1,C.verde);r(x+11,y+14,4,1,C.verm);r(x+17,y+14,4,1,C.azul);
      if(golpes>=3){ // um pedaço arrancado mostra a luz que tem dentro
        var p=.6+.4*Math.sin(performance.now()/120);
        r(x+6,y+21,10,6,C.vao);r(x+7,y+22,8,4,C.luz2);ctx.globalAlpha=p;r(x+8,y+22,6,3,C.luz);ctx.globalAlpha=1;
      }
      rachas.forEach(function(pts){pts.forEach(function(s){r(s[0],s[1],1,1,C.esc)})});
    }
    function desenhaChao(){
      r(0,CHAO-2,128,96-CHAO+2,C.t3);
      for(var y=CHAO;y<92;y+=5){var cor=(y/5|0)%2?C.t1:C.t2;r(0,y,128,4,cor);for(var x=((y*7)%13);x<128;x+=19)r(x,y+1,4,1,C.t3)}
      r(0,CHAO-1,128,1,C.claro);r(0,92,128,4,C.agua);
      for(var k=0;k<5;k++)r(8+k*26,92,6,4,C.poste);
      var t=performance.now()/600;for(var k2=0;k2<8;k2++)r((k2*17+t*6)%136-8,94,5,1,C.agua2);
    }
    function desenhaHeroi(){
      if(!heroi.complete||!heroi.naturalWidth)return;
      ctx.fillStyle="#0004";ctx.fillRect(HX+8,CHAO-1,22,2);
      ctx.drawImage(heroi,anim.f*72,0,72,56,HX,HY,72,56);
    }
    function desenhaGato(){
      if(!gato.complete||!gato.naturalWidth)return;
      var y=CHAO-15-Math.round(Math.max(0,Math.sin(gatoPulo*Math.PI))*8);
      ctx.fillStyle="#0004";ctx.fillRect(GX+1,CHAO-1,10,2);
      ctx.drawImage(gato,GX,y);
      if(gatoSusto>0){r(GX+5,y-8,2,4,C.casco);r(GX+5,y-3,2,2,C.casco)}
    }
    function quadro(){
      ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,tela.width,tela.height);ctx.setTransform(4,0,0,4,0,0);ctx.imageSmoothingEnabled=false;
      var dx=tremor>0&&!calmo?Math.round(Math.random()*2-1):0,dy=tremor>0&&!calmo?Math.round(Math.random()*2-1):0;
      ctx.save();ctx.translate(dx,dy);
      desenhaChao();
      if(fim){ // clarão de dentro do caixote
        var b=Math.min(1,(performance.now()-tFim)/500);ctx.globalAlpha=(1-b)*.8;r(CX-6,CY-4,CW+12,CH+8,C.luz);ctx.globalAlpha=1;
      }else{r(CX-2,CHAO-1,CW+4,2,"#0005");desenhaCaixote()}
      pecas.forEach(function(p){ctx.save();ctx.globalAlpha=Math.max(0,Math.min(1,p.vida));ctx.translate(Math.round(p.x),Math.round(p.y));ctx.rotate(p.a);
        r(-p.w/2,-p.h/2,p.w,p.h,C.esc);r(-p.w/2+1,-p.h/2+1,p.w-2,p.h-2,p.c);r(-p.w/2+1,-p.h/2+1,p.w-2,1,C.mad3);ctx.restore()});
      desenhaGato();desenhaHeroi();
      poeira.forEach(function(q){ctx.globalAlpha=Math.max(0,Math.min(1,q.vida))*.7;r(q.x-q.s/2,q.y-q.s/2,q.s,q.s,C.po)});ctx.globalAlpha=1;
      lascas.forEach(function(l){r(l.x,l.y,l.s,l.s,l.c)});
      brilhos.forEach(function(s){ctx.globalAlpha=Math.max(0,Math.min(1,s.vida));r(s.x,s.y,1,1,C.luz);if(s.vida>.5){r(s.x-1,s.y,3,1,C.luz);r(s.x,s.y-1,1,3,C.luz)}});ctx.globalAlpha=1;
      ctx.restore();
    }
    function batidaNoCaixote(){
      golpes++;tremor=.14;racha();racha();somBatida(golpes);
      for(var k=0;k<7;k++)lascas.push({x:CX+2+Math.random()*8,y:CY+CH-12+Math.random()*8,vx:20+Math.random()*60,vy:-30-Math.random()*70,s:Math.random()<.3?2:1,c:[C.mad,C.mad3,C.claro][k%3]});
      for(var j=0;j<5;j++)poeira.push({x:CX+3,y:CHAO-3,vx:(Math.random()-.3)*24,vy:-Math.random()*10,s:2+Math.random()*3,vida:1});
      pips.forEach(function(s,k){s.classList.toggle("feito",k<golpes)});
      gatoSusto=.35;
      if(navigator.vibrate)try{navigator.vibrate(18)}catch(e){}
      if(golpes>=PRECISA||calmo)quebra();else dica.textContent=["Mais forte!","Tá rachando...","Só mais uma!"][golpes-1]||dica.textContent;
    }
    function quebra(){
      fim=true;tFim=performance.now();marcar();somQuebra();somMiau();tremor=.35;gatoPulo=.001;
      dica.textContent="Égua, que placa bonita! Pode entrar.";bater.disabled=true;
      if(!calmo){
        caixa.classList.add("ab-estalo");
        var partes=[[0,0,16,9],[16,0,16,9],[0,10,16,9],[16,10,16,9],[0,20,16,9],[16,20,16,9],[0,0,4,30],[28,0,4,30]];
        partes.forEach(function(p){var cx=CX+p[0]+p[2]/2,lado=cx<CX+CW/2?-1:1;
          pecas.push({x:cx,y:CY+p[1]+p[3]/2,w:p[2],h:p[3],c:p[2]<6?C.mad2:C.mad,vx:lado*(25+Math.random()*60),vy:-45-Math.random()*55,a:0,va:lado*(3+Math.random()*5),vida:1.6})});
        for(var k=0;k<40;k++)lascas.push({x:CX+4+Math.random()*(CW-8),y:CY+4+Math.random()*(CH-8),vx:(Math.random()-.5)*160,vy:-30-Math.random()*110,s:Math.random()<.3?2:1,c:[C.mad,C.mad3,C.claro,C.luz][k%4]});
        for(var j=0;j<14;j++)poeira.push({x:CX+Math.random()*CW,y:CHAO-4,vx:(Math.random()-.5)*50,vy:-Math.random()*16,s:3+Math.random()*4,vida:1.2});
      }
      for(var s=0;s<18;s++)brilhos.push({x:CX+CW/2,y:CY+CH/2,vx:(Math.random()-.5)*70,vy:-20-Math.random()*60,vida:1.2+Math.random()*.6});
      setTimeout(function(){caixa.classList.add("ab-revela");revelou=true},calmo?0:220);
    }
    function bate(){
      if(fim)return;
      audio(); // o som só pode começar depois de um toque
      if(calmo){anim.f=2;batidaNoCaixote();return}
      if(anim.ativo){if(anim.fila<2)anim.fila++;return}
      anim.ativo=true;anim.f=1;anim.t=0;
    }
    var ult=performance.now();
    function passo(agora){
      var dt=Math.min(.05,(agora-ult)/1000);ult=agora;
      if(tremor>0)tremor-=dt;if(gatoSusto>0)gatoSusto-=dt;
      if(gatoPulo>0){gatoPulo+=dt*2.6;if(gatoPulo>=1)gatoPulo=0}
      if(anim.ativo){anim.t+=dt;
        if(anim.t>=DUR[anim.f]){anim.t=0;
          if(anim.f===1){anim.f=2;batidaNoCaixote()}
          else if(anim.f===2)anim.f=3;
          else if(anim.fila>0&&!fim){anim.fila--;anim.f=1}
          else{anim.f=0;anim.ativo=false}}}
      lascas.forEach(function(l){l.vy+=240*dt;l.x+=l.vx*dt;l.y+=l.vy*dt;if(l.y>CHAO+4&&l.vy>0){l.y=CHAO+4;l.vy*=-.3;l.vx*=.6}});
      if(lascas.length>140)lascas.splice(0,lascas.length-140);
      poeira.forEach(function(q){q.x+=q.vx*dt;q.y+=q.vy*dt;q.s+=dt*5;q.vida-=dt*1.6});poeira=poeira.filter(function(q){return q.vida>0});
      brilhos.forEach(function(s){s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=30*dt;s.vida-=dt});brilhos=brilhos.filter(function(s){return s.vida>0});
      pecas.forEach(function(p){p.vy+=260*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.va*dt;if(p.y>CHAO-2&&p.vy>0){p.y=CHAO-2;p.vy*=-.35;p.vx*=.6;p.va*=.5}p.vida-=dt*.7});
      if(fim&&revelou&&!fechando&&agora-tFim>(calmo?1400:2300))fechar(true);
      quadro();
      if(document.body.contains(caixa))requestAnimationFrame(passo);
    }
    function iris(pronto){ // um círculo abre a partir do caixote até mostrar o site inteiro
      var q=tela.getBoundingClientRect(),cx=q.left+q.width*(CX+CW/2)/128,cy=q.top+q.height*(CY+CH/2)/96;
      var max=Math.hypot(Math.max(cx,innerWidth-cx),Math.max(cy,innerHeight-cy))+20,t0=performance.now();
      function vai(agora){var f=Math.min(1,(agora-t0)/850),e=f*f*(3-2*f),rr=e*max;
        var m="radial-gradient(circle at "+cx+"px "+cy+"px,transparent "+rr+"px,#000 "+(rr+2)+"px)";
        caixa.style.webkitMaskImage=m;caixa.style.maskImage=m;
        if(f<1)requestAnimationFrame(vai);else pronto()}
      requestAnimationFrame(vai);
    }
    function fechar(comIris){
      if(fechando)return;fechando=true;marcar();
      function tira(){document.documentElement.classList.remove("ab-aberta");if(caixa.parentNode)caixa.parentNode.removeChild(caixa);
        var alvo=document.querySelector("#capa a, nav a");if(alvo)alvo.focus({preventScroll:true})}
      if(comIris&&!calmo){miolo.classList.add("ab-sai");iris(tira)}
      else{caixa.classList.add("ab-some");setTimeout(tira,calmo?0:500)}
    }
    tela.addEventListener("pointerdown",function(e){e.preventDefault();bate()});
    bater.addEventListener("click",bate);
    pular.addEventListener("click",function(){fechar(false)});
    botaoSom.addEventListener("click",function(){som=!som;try{localStorage.setItem(CHAVE_SOM,som?"1":"0")}catch(e){}
      botaoSom.setAttribute("aria-pressed",String(som));botaoSom.textContent=som?"Som ligado":"Som desligado"});
    caixa.addEventListener("keydown",function(e){if(e.key==="Escape")fechar(false)});
    requestAnimationFrame(passo);
  }

  function iniciar(){
    var rever=document.getElementById("rever-abertura");
    if(rever)rever.addEventListener("click",function(){if(!document.getElementById("abertura"))abrir()});
    if(!jaViu||forcar)abrir();
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",iniciar);else iniciar();
})();

/* Placa pendurada na primeira tela: mostra sozinha a entrada mais nova das Novidades */
(function(){
  function poe(){
    var placa=document.getElementById("placa-nova"),art=document.querySelector(".diario article");
    if(!placa||!art)return;
    var t=art.querySelector("time"),h=art.querySelector("h3");
    if(!t||!h)return;
    placa.querySelector("time").textContent=t.textContent;
    if(t.getAttribute("datetime"))placa.querySelector("time").setAttribute("datetime",t.getAttribute("datetime"));
    placa.querySelector("b").textContent=h.textContent;
    placa.hidden=false;
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",poe);else poe();
})();
