// Rua & Raízes: cenas animadas do site. Cada <canvas data-cena> é desenhado em pixels do jogo e ampliado.
(()=>{
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const pequena=()=>innerWidth<=820,K=()=>pequena()?2:3;
const {floor,sin,cos,abs,min,max,random,PI,ceil,round}=Math;
const lim=(v,a=0,b=1)=>min(b,max(a,v)),suave=v=>(v=lim(v))*v*(3-2*v),sorte=n=>{n=sin(n*127.1+11.7)*43758.5;return n-floor(n)};
const mix=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));a=p(a);b=p(b);return'#'+a.map((v,i)=>round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')};

/* ---- arte ---- */
const I={},arte=`andar capivara s-galinha s-pato s-onca s-bufalo s-vaca s-cabra s-ovelha s-porco s-codorna s-peixes s-cultivos s-caramelo s-bike s-regador
v-bia v-cida v-zeca v-dona_rosa v-pescador v-jaci v-benedito v-lotacao v-moto v-barco v-canoa n-caramelo-sentado n-caramelo-deitado n-orelhao-azul n-orelhao-amarelo
n-trovao n-peixaria n-palafita-madeira n-palafita-teal n-palafita-ocre n-poste n-poste-trafo n-varal n-balanco n-gato x-casa-vila x-casa-varanda x-lanchonete x-manga x-banca
x-carrinho x-mesa x-mangue x-guara x-trapiche x-paneiro x-cesto x-samauma x-castanheira x-buriti x-acai x-bacuri x-pupunha x-cupuacu x-palafita-terra b-coruja c-manga viseu casa bilhete viagem k-tabua-verde k-caixa-dagua`.split(/\s+/);
const carga=Promise.all(arte.map(n=>new Promise(ok=>{const i=I[n]=new Image;i.onload=i.onerror=ok;i.src=`img/${n}.png`})));

const R=(c,cor,x,y,w,h)=>{c.fillStyle=cor;c.fillRect(floor(x),floor(y),ceil(w),ceil(h))};
const P=(c,n,x,b,vira)=>{const i=I[n];x=floor(x);b=floor(b);if(!i.width)return;if(vira){c.save();c.translate(x+i.width,b-i.height);c.scale(-1,1);c.drawImage(i,0,0);c.restore()}else c.drawImage(i,x,b-i.height)};
const F={andar:[20,32],capivara:[28,22],'s-galinha':[16,16],'s-pato':[20,20],'s-onca':[40,38],'s-bufalo':[40,36],'s-vaca':[32,28],'s-cabra':[24,28],'s-ovelha':[28,28],'s-porco':[24,24],'s-codorna':[16,16],'s-peixes':[24,24],'s-caramelo':[32,28],'s-bike':[48,40],'s-regador':[48,40],'v-pescador':[24,32]};
// linhas do atlas: 0 frente, 1 costas, 2 esquerda, 3 direita
const S=(c,n,lin,q,x,b)=>{const[w,h]=F[n]||[20,32],i=I[n];if(i.width)c.drawImage(i,(floor(q)%4+4)%4*w,lin*h,w,h,floor(x),floor(b)-h,w,h)};
const sombra=(c,x,b,w)=>{c.fillStyle='#0000003a';c.fillRect(floor(x)+1,floor(b)-2,w-2,2);c.fillRect(floor(x),floor(b)-1,w,1)};
const guara=(c,x,y,q,cor='#d8342c')=>{x=floor(x);y=floor(y);R(c,cor,x,y,6,2);R(c,'#8f1d22',x+6,y,3,1);R(c,'#2a1518',x+9,y+1,2,1);R(c,cor,x-2,y+1,2,1);if(q%2<1){R(c,cor,x+1,y-3,2,3);R(c,cor,x,y-4,2,1)}else{R(c,cor,x+1,y+2,2,2);R(c,'#2a1518',x+1,y+4,2,1)}};
const mancha=(c,cor,x,y,w)=>{R(c,cor,x+w*.2,y-6,w*.35,4);R(c,cor,x+w*.45,y-9,w*.3,5);R(c,cor,x+w*.08,y-3,w*.84,4);R(c,cor,x,y,w,4)};

/* ---- motor ---- */
const cenas=[],D={};let T=0,parado=calmo,ultimo=0;
function mede(e){const v=e.v,b=v.getBoundingClientRect();if(!b.width)return;const k=K();const[w,h]=D[e.n].fixo||[ceil(b.width/k),ceil(b.height/k)];if(v.width!=w||v.height!=h){v.width=w;v.height=h}e.c.imageSmoothingEnabled=false}
function pinta(e,dt){const d=D[e.n];if(!e.v.width)return;e.c.setTransform(1,0,0,1,0,0);e.c.globalAlpha=1;d.pinta(e.c,T,e.v.width,e.v.height,dt,e)}
const nativo=(e,ev)=>{const b=e.v.getBoundingClientRect();return[(ev.clientX-b.left)/b.width*e.v.width,(ev.clientY-b.top)/b.height*e.v.height]};
const avanco=el=>{const b=el.getBoundingClientRect(),t=52;return lim((t-b.top)/(b.height-(innerHeight-t)))};

/* ---- abertura ---- */
D.orla={fixo:[543,181],pinta(c,t,W,H){c.clearRect(0,0,W,H);
 for(let i=0;i<46;i++){const x=190+sorte(i)*230,y=74+sorte(i+90)*104,f=(t*.35+sorte(i+30))%1;if(f<.55&&!(x<250&&y>85&&y<150))R(c,i%3?'#6fa5a0':'#e0a45e',x+f*8,y,3+sorte(i+5)*8*sin(f/.55*PI),1)}
 for(let i=0;i<5;i++){const u=(t*13+i*13)%760-60;guara(c,u,38+(i%3)*6-abs(i-2)*3+sin(t*1.1+i)*3,t*5+i*.7)}
 const j=(t%6)/1.1;if(j<1){const x=300+j*26,y=120-sin(j*PI)*22;c.save();c.translate(floor(x),floor(y));c.rotate(-1+j*2);c.drawImage(I['s-peixes'],0,0,24,24,-12,-12,24,24);c.restore()}
 for(const[a,x]of[[0,302],[1.1,328]]){const f=((t%6)-a)/.6;if(f>0&&f<1){R(c,'#cfe6dc',x-f*9,121,3,1);R(c,'#cfe6dc',x+f*9,121,3,1);R(c,'#cfe6dc',x-f*4,119-sin(f*PI)*6,1,2);R(c,'#cfe6dc',x+f*5,119-sin(f*PI)*8,1,2)}}
 // chega andando pelo cais até a ponta do trapiche
 const a=lim((t-1.2)/7),x=a<.55?-22+a/.55*104:82+(a-.55)/.45*62,y=a<.4?122-a*24:a<.6?112+(a-.4)*52:122.5;
 sombra(c,x+3,y,14);S(c,'andar',3,a<1?t*7:0,x,y);
 const m=lim((t-2.4)/7),xc=m<.55?-34+m/.55*96:62+(m-.55)/.45*52,yc=m<.4?123-m*24:m<.6?113+(m-.4)*52:123;
 if(m<1)S(c,'s-caramelo',3,t*8,xc,yc+1);else P(c,'n-caramelo-sentado',xc+9,yc+(t%3<.2?-1:0));
 for(let i=0;i<9;i++){const f=(t*.07+sorte(i+70))%1;R(c,i%2?'#d9a441':'#7a9a3a',60+sorte(i)*420+sin(t+i)*9,f*150,2,1)}
}};

/* ---- história ---- */
const hist=[(c,t)=>{const i=I.viseu;c.drawImage(i,0,0);for(let y=92;y<180;y++){const w=y<118?100:y<135?155:170,o=round(sin(y*.55+t*2.4)*(y>120?1.4:.8));c.drawImage(i,4,y,w,1,4+o,y,w,1)}
  for(let k=0;k<16;k++){const f=(t*.35+sorte(k))%1;if(f<.5)R(c,'#ffd08a',70+sorte(k+9)*55,95+sorte(k+4)*60,2+f*8,1)}
  for(let k=0;k<16;k++){const f=(t*.09+sorte(k+40))%1;R(c,k%2?'#f3b6a0':'#e88f86',318-f*150-sorte(k)*60+sin(t*1.6+k)*7,20+f*150,2,k%3?1:2)}
  for(let k=0;k<4;k++)guara(c,(t*15+k*12)%420-50,28+k%2*7+sin(t+k)*2,t*5+k)},
 (c,t)=>{c.drawImage(I.casa,0,0);po(c,t,[118,66],[-70,70],34);const f=round(sin(t*1.5));c.drawImage(I.casa,240,36,80,42,240,36+f,80,42)},
 (c,t)=>{c.drawImage(I.bilhete,0,0);po(c,t,[20,0],[60,150],46)},
 (c,t)=>{const i=I.viagem;c.drawImage(i,0,0);
  for(let k=0;k<5;k++){const x=((k*90-t*(6+k))%450+450)%450-90;c.fillStyle='#e8c9a026';c.fillRect(floor(x),97+k*6,90,5);c.fillRect(floor(x)+14,94+k*6,50,3)}
  for(let k=0;k<8;k++){const f=(t*.9+k/8)%1;c.fillStyle=`rgba(230,180,130,${.5*(1-f)})`;c.fillRect(floor(168-f*46),floor(140-f*9+sorte(k)*4),3+f*4,2+f*3)}
  for(let k=0;k<14;k++){const f=(t*.16+sorte(k+40))%1;R(c,k%2?'#f3b6a0':'#e88f86',330-f*380,34+sorte(k)*60+f*45,2,1)}}];
function po(c,t,a,l,n){for(let k=0;k<n;k++){const f=(t*.05+sorte(k))%1,x=a[0]+sorte(k+7)*150+l[0]*f,y=a[1]+sorte(k+3)*90+(1-f)*24-12+sin(t*.7+k)*4,b=sin(f*PI)*(.5+.5*sin(t*1.7+k*2));c.fillStyle=`rgba(255,214,140,${lim(b)})`;c.fillRect(floor(x),floor(y),k%6?1:2,k%6?1:2)}}
const B=[0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21];
const aux=document.createElement('canvas');aux.width=320;aux.height=180;const ax=aux.getContext('2d');
D.historia={fixo:[320,180],pinta(c,t,W,H,dt,e){const p=avanco($('#historia'))*4.6-.6,i=lim(floor(p),0,3),f=p<0?0:suave((p-i-.62)/.38);hist[i](c,t);
 if(f>0&&i<3){hist[i+1](ax,t);for(let y=0;y<45;y++)for(let x=0;x<80;x++)if(B[(y%8)*8+x%8]/64+(.0)<f*1.02)c.drawImage(aux,x*4,y*4,4,4,x*4,y*4,4,4)}
 const q=p<-.12?-1:p-i>.78&&i<3?i+1:i;if(e.q!==q){e.q=q;$('.abre').classList.toggle('vez',q<0);$$('.quadros figcaption').forEach((g,k)=>g.classList.toggle('vez',k==q))}}};
D.gato={fixo:[320,180],pinta(c,t){hist[2](c,t)}};

/* ---- trilhas ---- */
const rua=[['x-casa-vila',0],['n-poste',112],['x-casa-varanda',150],['n-orelhao-azul',286],['x-lanchonete',316],['x-banca',444],['x-casa-vila',502],['n-poste-trafo',612]];rua.splice(6,1,['k-tabua-verde',502]);
D.cidade={pinta(c,t,W,H){R(c,'#8fb7b0',0,0,W,H);for(let i=0;i<4;i++)mancha(c,'#d9cda0',((i*90-t*5)%(W+90)+W+90)%(W+90)-70,16+i%2*13,58);
 const g=H-26,v=t*46;R(c,'#aca5a6',0,g-8,W,20);for(let x=-(v%24);x<W;x+=24)R(c,'#a59ea0',x,g+1,1,11);R(c,'#756d77',0,g+10,W,2);R(c,'#6d6c7d',0,g+12,W,30);for(let x=-(v%30);x<W;x+=30)R(c,'#c4c2be',x,H-5,14,2);
 for(let r=-1;r<3;r++)for(const[n,x]of rua){const X=floor(x+r*660-v%660);if(X>-150&&X<W)P(c,n,X,g)}
 const bx=floor(W*.42),j=t%2.2;if(j<.7){const f=j/.7;R(c,'#fff6dd',bx+18-f*34,H-34-sin(f*PI)*26-f*10,5,4);R(c,'#9a8f7a',bx+19-f*34,H-33-sin(f*PI)*26-f*10,3,1)}
 S(c,'s-caramelo',3,t*9,bx-48+sin(t*.9)*8,H-6);sombra(c,bx+6,H-3,36);S(c,'s-bike',3,t*8,bx,H-3)}};
D.campo={pinta(c,t,W,H){R(c,'#7fb8a8',0,0,W,H);for(let i=0;i<3;i++)mancha(c,'#f0dca8',((i*100-t*3)%(W+90)+W+90)%(W+90)-70,14+i%2*12,64);
 for(let x=0;x<W;x+=4)R(c,'#3f6b2a',x,38+sin(x*.05)*5+sin(x*.13)*3,4,40);R(c,'#4e7a1f',0,56,W,H);P(c,'x-pupunha',W-84,78);P(c,'x-cupuacu',-26,74);P(c,'n-varal',W*.42,72);
 const y0=78;R(c,'#5a2612',0,y0-2,W,H);for(let y=y0;y<H;y+=6){R(c,'#7a3a1e',0,y,W,3);for(let x=(y*7)%11;x<W;x+=17)R(c,'#93502c',x,y+1,5,1)}
 const n=max(4,floor((W-46)/30)),ciclo=n*1.5+4,u=t%ciclo,a=min(n-1,floor(u/1.5)),fim=u>n*1.5;
 for(let k=0;k<n;k++){const age=u-k*1.5-1,q=age<0?0:fim?(u>n*1.5+1.2?3:2):min(2,1+floor(age/1.6)),x=44+k*30,h=fim&&u<n*1.5+1.2?abs(sin((u*7+k)))*4:0;c.drawImage(I['s-cultivos'],q*16,(k%4)*32,16,32,x,floor(H-39-h),16,32);if(age>0&&age<1.4)for(let g=0;g<3;g++)R(c,'#c8ecf4',x+2+g*5,H-14-((t*20+g*4)%8),1,1)}
 const ox=4+a*30+(fim?0:min(1,max(0,(u%1.5-1.2)/.3))*30);S(c,fim?'andar':'s-regador',fim?0:3,fim?t*6:u%1.5*3.4,(fim?W-34:ox-6),H-6);
 if(!fim)for(let g=0;g<5;g++){const f=(t*2.4+g/5)%1;R(c,'#9fdcec',ox+34+f*7,H-24+f*12,1,2)}
 S(c,'s-galinha',2,t*7,W-(t*12)%(W+40),H-1)}};
D.passeio={pinta(c,t,W,H){R(c,'#aca5a6',0,0,W,5);R(c,'#756d77',0,5,W,1);R(c,'#6d6c7d',0,6,W,H);for(let x=-(t*0)%28;x<W;x+=34)R(c,'#c4c2be',x,18,16,2);
 const L=W+330,b=H-2,p=(v,o)=>((t*v+o)%L+L)%L-80;
 const vx=W+80-((t*62)%(W+420));P(c,'v-lotacao',vx,16+sin(t*20)*.6+14,true);
 let x=p(24,60);sombra(c,x+3,b,14);S(c,'andar',3,t*6,x,b);S(c,'capivara',3,t*6,x-36,b);S(c,'s-caramelo',3,t*7,x-72,b);S(c,'v-bia',3,t*6,x-128,b);S(c,'s-pato',3,t*7,x-152,b);S(c,'s-pato',3,t*7+1,x-168,b);S(c,'s-pato',3,t*7+2,x-184,b)}};

/* ---- chuva da tarde ---- */
const ch={t0:null,mangas:[],prox:5,egua:-9,luz:-9};
D.chuva={pinta(c,t,W,H,dt){ch.t0??=t;const ph=(t-ch.t0)%26,n=suave((ph-9)/2.5)*(1-suave((ph-21)/3)),ch0=ph>10.5&&ph<22?lim((ph-10.5)/1.5)*lim((22-ph)/2):0;ch.n=n;
 for(let i=0;i<8;i++)R(c,mix(mix('#2f626d','#d8c493',max(0,i-2)/5*.55),'#203a42',n*.9),0,H-250+(i?i*26:-H),W,i?H:H*2);
 for(let i=0;i<9;i++){const w=70+sorte(i)*70,x=(sorte(i+20)*W*1.6+t*(3+i%3*2))%(W+180)-160;mancha(c,mix('#47808a','#2b454d',n),x,H-232+i%4*17-sorte(i)*8-(1-n)*8,w*(1+n*.5))}
 const g=H-50,m=floor(W/2);R(c,'#aca5a6',0,g-9,W,60);for(let x=m%22-22;x<W;x+=22)R(c,'#a59ea0',x,g+2,1,12);R(c,'#756d77',0,g+14,W,3);R(c,'#6d6c7d',0,g+17,W,60);for(let x=0;x<W;x+=40)R(c,'#c4c2be',x,H-9,18,2);
 P(c,'k-tabua-verde',m-500,g);P(c,'k-caixa-dagua',m+246,g-2);P(c,'n-poste-trafo',m-392,g);P(c,'x-casa-vila',m-360,g);P(c,'x-casa-varanda',m-252,g);P(c,'x-lanchonete',m-121,g);P(c,'n-peixaria',m+132,g);P(c,'x-casa-vila',m+300,g);
 c.strokeStyle='#1c2226';c.beginPath();c.moveTo(m-380,g-82.5);c.quadraticCurveTo(m-255,g-62,m-132,g-82.5);c.stroke();P(c,'n-poste',m-143,g+2);P(c,'n-poste',m+270,g+2);
 const treme=ch.bal>t?round(sin(t*34)*2):round(sin(t*(1+n*4))*.6);{const i=I['x-manga'],w=i.width,h=i.height;for(let y=0;y<h;y+=4)c.drawImage(i,0,y,w,4,m+1+round(treme*(1-y/h)),g+2-h+y,w,4)}
 P(c,'x-banca',m-64,g+13);P(c,'x-mesa',m+142,g+16);P(c,'n-orelhao-azul',m-160,g+12);P(c,'x-carrinho',m-226,g+14);
 // a rua se vira: devagar no sol, correndo na chuva
 ch.x=(ch.x||0)+dt*(14+ch0*44);const L=W+120;[['v-cida',0,1],['v-zeca',150,0],['v-dona_rosa',270,1],['v-jaci',90,0]].forEach(([s,o,d],i)=>{const x=((ch.x*(1+i*.13)+o)%L+L)%L-40,X=d?x:W-x;sombra(c,X+3,g+16+i*2,14);S(c,s,d?3:2,t*(5+ch0*6)+i,X,g+16+i*2)});
 // o caramelo dorme no sol e some quando pinga
 const dx=m+96;if(ph<10.4)P(c,'n-caramelo-deitado',dx,g+15);else if(ph<16)S(c,'s-caramelo',2,t*11,dx-8-(ph-10.4)*62,g+17);else if(ph>23)S(c,'s-caramelo',3,t*7,dx-8-(26-ph)*70,g+17);
 if(ph<10.4&&t%2<1.2)R(c,'#fff1cf',dx+14+t%2*3,g-t%2*5,2,2);
 // mangas
 if(t>ch.prox){ch.prox=t+7;ch.mangas.push({x:m+38+random()*70,y:g-66,v:0,b:0,i:t})}
 ch.mangas=ch.mangas.filter(o=>t-o.i<6);for(const o of ch.mangas){o.v+=260*dt;o.y+=o.v*dt;const ch1=g+14;if(o.y>ch1){o.y=ch1;if(!o.b){ch.egua=t;ch.ex=o.x}o.b++;o.v=o.b<3?-o.v*.35:0}P(c,'c-manga',o.x-6,o.y)}
 if(t-ch.egua<1.5&&t>1){const x=floor(lim(ch.ex-24,4,W-56)),y=g-46-round(min(1,(t-ch.egua)*8)*5);R(c,'#33190d',x-1,y-1,52,19);R(c,'#f6e3b8',x,y,50,17);R(c,'#f6e3b8',x+20,y+17,5,3);c.fillStyle='#a33f12';c.font='16px Tiny5';c.fillText('Égua!',x+6,y+13)}
 if(n>0){c.fillStyle=`rgba(10,37,41,${.42*n})`;c.fillRect(0,0,W,H)}
 if(ch0>0){for(let i=0;i<W*.9*ch0;i++){const v=300+sorte(i)*120,y=(sorte(i+500)*H*2+t*v)%(H+20)-10,x=(sorte(i+900)*(W+80)-y*.18+W*2)%(W+20);R(c,i%4?'#bcdce4aa':'#eaf8fbcc',x,y,1,5+i%4)}
  for(let i=0;i<W*.22*ch0;i++){const f=(t*3+sorte(i))%1,k=floor(t*3+sorte(i)),x=sorte(i*3+k)*W,y=g-4+sorte(i*7+k)*52;R(c,'#cfe8ee',x-f*3,y-f*2,1,1);R(c,'#cfe8ee',x+f*3,y-f*2,1,1)}}
 for(const r of[12.4,16.8]){const f=ph-r;if(f>0&&f<.28&&!parado){c.fillStyle=`rgba(226,240,255,${.34-f})`;c.fillRect(0,0,W,H);let x=m+(r<14?-150:110),y=H-250;for(let i=0;i<9;i++){const nx=x+(sorte(i+r)-.5)*22;R(c,'#fbffff',min(x,nx),y,abs(nx-x)+2,2);R(c,'#fbffff',nx,y,2,11);x=nx;y+=11}}}
}};
$('#chama').addEventListener('click',()=>{ch.t0=T-9;ch.x=ch.x||0});
$('#balanca').addEventListener('click',()=>{if(parado)return;ch.bal=T+1.2;const m=$('[data-cena=chuva]').width/2,g=$('[data-cena=chuva]').height-50;for(let i=0;i<5;i++)ch.mangas.push({x:m+18+random()*92,y:g-60-random()*30,v:-random()*60,b:0,i:T})});

/* ---- beira do rio ---- */
const rb={voo:-20};
D.ribeira={pinta(c,t,W,H){R(c,'#0d4654',0,0,W,H);const m=floor(W/2),mare=sin(t*.35),a=H-40-round(mare*7),g=H-34;
 for(let i=0;i<5;i++)R(c,mix('#0d4654','#d9824a',(i+1)/9),0,g-105+i*18,W,H);
 for(let x=0;x<W;x+=3)R(c,'#0c3a3c',x,g-34-sorte(floor(x/9))*9-sin(x*.04)*6,3,60);
 {const x=W+70-(t*9)%(W+240);P(c,'v-barco',x,a-6+round(sin(t*2)));for(let i=0;i<6;i++)R(c,'#7fb3b0',x+92+i*7,a-8+i%2*2,5,1)}
 R(c,'#0f4c56',0,a-10,W,60);R(c,'#4a3222',0,g+2,W,60);for(let x=0;x<W;x+=9)R(c,'#5d4230',x+sorte(x)*6,g+4+sorte(x+1)*26,5,1);
 const po=[['x-mangue',-330],['n-palafita-madeira',-258],['x-mangue',-128],['n-palafita-teal',-62],['x-trapiche',88],['n-palafita-ocre',150],['x-mangue',290],['x-mangue',-420],['x-acai',356]];
 for(const[n,x]of po)P(c,n,m+x,g+6);
 // guarás: pousam, voam em bando, voltam
 if(t-rb.voo>17)rb.voo=t;const u=t-rb.voo;[[-112,-52],[-96,-60],[-84,2],[102,-40],[126,-40]].forEach(([x,y],i)=>{const f=(u-9-i*.25)/6.5;if(f<=0||f>=1){P(c,'x-guara',m+x,g+4+y+(sin(t*1.3+i*2)>.93?1:0),i%2)}else{const r=m+x+sin(f*PI*2)*W*.42+f*0,s2=suave(sin(f*PI)*2.2),yy=(g+y-14)*(1-s2)+(g-124-i%3*7)*s2-sin(t*3+i)*2;guara(c,r,yy,t*6+i)}});
 {const x=m-150+((t*6)%46),v=t*6%92>46;c.drawImage(I['s-peixes'],24,24,24,24,floor(x),floor(g+3+sin(t*14)*.6),24,24)}
 S(c,'v-pescador',2,0,m+94,g-32);R(c,'#e8d7a8',m+80,g-54,1,1);c.strokeStyle='#caa46a';c.beginPath();c.moveTo(m+97.5,g-44);c.lineTo(m+78.5,g-58);c.stroke();c.strokeStyle='#d6ecf055';c.beginPath();c.moveTo(m+78.5,g-58);c.lineTo(m+76.5,a+4);c.stroke();
 // água com reflexo
 const s=c.canvas;c.globalAlpha=.4;for(let y=0;y<H-a;y++){const o=round(sin(y*.8+t*2.2)*(1+y*.06));c.drawImage(s,0,a-1-y,W,1,o,a+y,W,1)}c.globalAlpha=1;c.fillStyle='#0a3f4cb8';c.fillRect(0,a,W,H-a);
 R(c,'#8cc4bf',0,a,W,1);for(let i=0;i<W/9;i++){const f=(t*.3+sorte(i))%1,y=a+4+sorte(i+60)*(H-a);if(f<.6)R(c,i%4?'#4f979a':'#e8a868',sorte(i+20)*W+f*10,y,3+sin(f/.6*PI)*12,1)}
 P(c,'v-canoa',m+54,a+13+round(sin(t*1.7)*1.5));
 const j=(t%4.6)/.95,k=floor(t/4.6),fx=m-60+sorte(k)*150;if(j<1){c.save();c.translate(floor(fx+j*24),floor(a+8-sin(j*PI)*30));c.rotate(-1+j*2);c.drawImage(I['s-peixes'],(k%4)*24,0,24,24,-12,-12,24,24);c.restore()}else if(j<1.5){const f=(j-1)*2;R(c,'#dff2ee',fx+24-f*10,a+8,4,1);R(c,'#dff2ee',fx+24+f*10,a+8,4,1);R(c,'#dff2ee',fx+26,a+4-f*6,1,2)}
}};

/* ---- festa ---- */
const cores=['#ffb14a','#2f8f8a','#f6e3b8','#c62f3a','#6b8f2f'];
const varal=(c,t,x0,x1,y,q,n)=>{for(let i=0;i<=n;i++){const u=i/n,x=x0+(x1-x0)*u,yy=y+sin(u*PI)*q+sin(t*2+i*.6)*1.2;if(i<n){const x2=x0+(x1-x0)*(i+1)/n;c.strokeStyle='#33190d';c.beginPath();c.moveTo(x,yy+.5);c.lineTo(x2,y+sin((i+1)/n*PI)*q+sin(t*2+(i+1)*.6)*1.2+.5);c.stroke()}
 const o=round(sin(t*3.2+i*.7)*1.6),k=cores[i%5];R(c,k,x-3,yy+1,7,3);R(c,k,x-3+o*.5,yy+4,7,3);R(c,k,x-3+o,yy+7,2,3);R(c,k,x+2+o,yy+7,2,3)}};
D.bandeiras={pinta(c,t,W,H){c.clearRect(0,0,W,H);const n=max(1,round(W/150)),l=W/n;for(let i=0;i<n;i++)varal(c,t+i,i*l,(i+1)*l,1,12,round(l/11))}};
D.festa={pinta(c,t,W,H){const m=floor(W/2),g=H-34,bt=t*2.1,pul=max(0,1-(bt%1)*2.2),nc=floor(bt/4);
 for(let i=0;i<8;i++)R(c,mix('#8f3f1c','#170b2c',suave((i+1)/6)),0,i*9,W,H);
 for(let i=0;i<40;i++)if(sin(t*2+i*3)>-.4)R(c,'#ffe9bd',sorte(i)*W,40+sorte(i+50)*(H-130),1,1);
 for(let i=0;i<6;i++){const a=-PI/2+(i-2.5)*.3+sin(t*1.3+i*1.4)*.42,x=m+(i-2.5)*22,y=g-88,cor=['#48b7ff','#ff4fa0','#ffd257'][(i+nc)%3];const gr=c.createRadialGradient(x,y,4,x,y,y+4);gr.addColorStop(0,cor+(pul>.3?'88':'55'));gr.addColorStop(1,cor+'00');c.fillStyle=gr;c.beginPath();c.moveTo(x,y);c.lineTo(x+cos(a-.07)*260,y+sin(a-.07)*260);c.lineTo(x+cos(a+.07)*260,y+sin(a+.07)*260);c.fill()}
 varal(c,t,-10,m-60,16,20,ceil(m/11));varal(c,t+2,m+60,W+10,16,20,ceil(m/11));
 P(c,'x-casa-vila',m-236,g+2);P(c,'x-casa-varanda',m+112,g+2);P(c,'x-casa-varanda',m-366,g+2);P(c,'n-poste',m-122,g+4);
 R(c,'#4a2a22',0,g,W,40);for(let i=0;i<W/6;i++)R(c,i%3?'#5a342a':'#3c211b',sorte(i)*W,g+2+sorte(i+8)*32,5,1);
 const tx=m-72,ty=g+3,tr=pul>.55?1:0;P(c,'n-trovao',tx,ty-tr);
 // alto-falantes e luzes
 for(const X of[9,24,113,128])for(const Y of[24,40,56,72]){const r=2+round(pul*3);c.fillStyle='#8fd3ff'+(pul>.2?'aa':'44');c.fillRect(tx+X-r+2,ty-Y-1-tr,r*2,2);c.fillRect(tx+X+1,ty-Y-r-tr,2,r*2)}
 for(let i=0;i<12;i++){const h=2+abs(sin(t*7+i*1.9))*7*(.5+pul);R(c,['#ffd257','#ff4fa0','#48b7ff'][i%3],m-29+i*5,ty-24-h,4,h)}
 for(let i=0;i<18;i++)if((i+floor(bt*2))%3==0)R(c,'#fff6c9',tx+38+i*4,ty-86-tr,2,2);
 // chão iluminado
 for(let i=0;i<5;i++){c.fillStyle=['#48b7ff','#ff4fa0','#ffd257'][(i+floor(bt))%3]+'2e';c.fillRect(floor(m-110+i*46+sin(t+i)*12),g+8+i%2*9,34,7)}
 const gente=['v-bia','v-zeca','v-cida','andar','v-jaci','v-dona_rosa','v-benedito','v-pescador','v-bia','v-cida','v-zeca','v-jaci'],q=min(12,floor(W/24));
 for(let i=0;i<q;i++){const s=gente[i],x=m+(i-(q-1)/2)*26-10+sin(t*1.7+i)*5,b=g+20+(i%3)*6-abs(sin(bt*PI+(i%2)*1.57))*5,gira=floor(bt/2+i)%4;sombra(c,x+3,g+21+(i%3)*6,14);S(c,s,[0,3,1,2][gira],bt*2+i,x,b)}
 P(c,'n-gato',m+4,H-1);
 for(let i=0;i<34;i++){const f=(t*.22+sorte(i))%1;R(c,cores[i%5],sorte(i+3)*W+sin(t*2+i)*7,f*(H+10)-5,2,sin(t*6+i)>0?2:1)}
}};

/* ---- mata à noite ---- */
const lt={x:0,y:0,usa:-99},esc=document.createElement('canvas'),ec=esc.getContext('2d');
D.lenda={pinta(c,t,W,H,dt){const g=H-10,m=W/2;if(t-lt.usa>4){lt.ax=m+sin(t*.33)*W*.36;lt.ay=H*.6+sin(t*.8)*14}lt.x+=((lt.ax??m)-lt.x)*min(1,dt*5);lt.y+=((lt.ay??H*.6)-lt.y)*min(1,dt*5);if(calmo){lt.x=m;lt.y=H*.6}
 R(c,'#16303a',0,0,W,H);
 for(let x=0;x<W;x+=4)R(c,'#1d3f35',x,H*.38+sorte(floor(x/12))*14,4,H);
 R(c,'#3d5a22',0,g-14,W,40);for(let x=0;x<W;x+=5)R(c,'#587a2c',x,g-15-sorte(x)*3,2,3);
 // a onça passa por trás das árvores
 const ox=W+50-(t*17)%(W*2+100);S(c,'s-onca',2,t*6,ox,g-4);
 const n=ceil(W/78)+1,q=['x-samauma','x-castanheira','x-buriti','x-samauma','x-acai','x-castanheira'];for(let i=0;i<n;i++)P(c,q[i%6],i*78-34+sorte(i)*14,g-2+i%2*4);
 P(c,'b-coruja',W*.5+4,g-64+(t%5<.2?1:0));
 // pegadas para o lado errado
 const pf=(t*.9)%16;for(let i=0;i<14;i++)if(i<pf){const x=W*.18+i*W*.045,y=g+2+i%2*4;c.fillStyle='#ffdf9a';c.globalAlpha=lim(1-(pf-i-9)/4)*.9;c.fillRect(floor(x),y,4,2);c.fillRect(floor(x)-2,y-1,1,1);c.fillRect(floor(x)-2,y+1,1,1);c.globalAlpha=1}
 if(esc.width!=W||esc.height!=H){esc.width=W;esc.height=H}ec.globalCompositeOperation='source-over';ec.clearRect(0,0,W,H);ec.fillStyle='#0b1024';ec.globalAlpha=.9;ec.fillRect(0,0,W,H);ec.globalAlpha=1;ec.globalCompositeOperation='destination-out';
 const tr=sin(t*9)*1.2+sin(t*23)*.6;for(const[r,a]of[[62,.3],[50,.4],[38,.55],[24,.9]]){ec.fillStyle=`rgba(0,0,0,${a})`;const rr=r+tr;for(let y=-rr;y<=rr;y+=2){const w=floor(Math.sqrt(rr*rr-y*y)/2)*2;ec.fillRect(floor(lt.x-w),floor(lt.y+y),w*2,2)}}
 c.drawImage(esc,0,0);R(c,'#0b1024',0,0,W,5);
 {const x=floor(lt.x),y=floor(lt.y);R(c,'#3a2416',x-3,y-6,7,2);R(c,'#ffd257',x-2,y-4,5,6);R(c,'#fff6c9',x-1,y-2+(t*8%2<1?1:0),3,3);R(c,'#3a2416',x-3,y+2,7,2);R(c,'#3a2416',x,y-9,1,3)}
 [[.12,.55],[.3,.7],[.63,.62],[.78,.74],[.92,.5],[.46,.48]].forEach(([x,y],i)=>{const X=x*W,Y=y*H,perto=Math.hypot(X-lt.x,Y-lt.y)<58;if(!perto&&(t+i*1.7)%5>.25&&sin(t*.5+i*2)>-.55){R(c,'#ffd257',X,Y,2,2);R(c,'#ffd257',X+7,Y,2,2)}});
 for(let i=0;i<26;i++){const x=sorte(i)*W+sin(t*.5+i*2)*20,y=H*.3+sorte(i+9)*H*.62+cos(t*.7+i)*10,b=sin(t*1.8+i*1.9);if(b>0)R(c,b>.6?'#e8ff9a':'#9fc25a',x,y,b>.85?2:1,b>.85?2:1)}
}};
{const v=$('.mata');v.addEventListener('pointermove',e=>{[lt.ax,lt.ay]=nativo({v},e);lt.usa=T})}

/* ---- pasto ---- */
const bichos=[['s-bufalo',7],['s-vaca',9],['s-ovelha',8],['s-porco',11],['s-cabra',14],['capivara',7],['s-pato',12],['s-galinha',15],['s-codorna',18]].map(([s,v],i)=>({s,v,u:sorte(i+3),d:i%2?1:-1,m:0,p:-9,i}));
D.bichos={pinta(c,t,W,H,dt,e){const g=H-48;c.clearRect(0,0,W,H);for(let x=0;x<W;x+=4)R(c,'#345a17',x,g-10-sorte(floor(x/16))*7,4,H);R(c,'#4e7a1f',0,g,W,H);for(let i=0;i<W/5;i++)R(c,i%3?'#5f8f28':'#3f6718',sorte(i)*W,g+sorte(i+7)*46,3,1);P(c,'x-buriti',W*.1,g+8);P(c,'x-cupuacu',W*.7,g+6);
 const n=W<260?6:9;e.pos=[];for(const b of bichos.slice(0,n)){b.x??=b.u*W;if(t>b.m){b.m=t+2+random()*4;b.anda=random()<.72;if(random()<.4)b.d*=-1}if(b.anda)b.x+=b.d*b.v*dt;if(b.x<4)b.d=1;if(b.x>W-44)b.d=-1;
  const y=g+14+b.i*3.6,h=t-b.p<.6?sin((t-b.p)/.6*PI)*14:0,[w]=F[b.s];sombra(c,b.x+3,y,w-6);S(c,b.s,b.d>0?3:2,b.anda?t*6+b.i:0,b.x,y-h);if(t-b.p<1.3){const Y=y-F[b.s][1]-4-(t-b.p)*12,X=b.x+w/2;R(c,'#ff6a6a',X-3,Y,3,2);R(c,'#ff6a6a',X+1,Y,3,2);R(c,'#ff6a6a',X-2,Y+2,5,1);R(c,'#ff6a6a',X-1,Y+3,3,1);R(c,'#ff6a6a',X,Y+4,1,1)}e.pos.push([b,b.x,y-F[b.s][1],w,F[b.s][1]])}
}};
{const v=$('.pasto');v.addEventListener('click',ev=>{const e=cenas.find(o=>o.v==v),[x,y]=nativo(e,ev);const a=(e.pos||[]).reverse().find(([,X,Y,w,h])=>x>X-3&&x<X+w+3&&y>Y-3&&y<Y+h+3);if(a)a[0].p=T;else(e.pos||[]).forEach(o=>o[0].d=o[1]<x?1:-1)})}

/* ---- passeio pelo mundo ---- */
const Z=[0,720,1330,1890,2470,3100],ceus=[['#6fa9ad','#e9d5a2'],['#79b7bd','#f2e0a6'],['#1f4a48','#7d9a62'],['#b9694f','#f5c27c'],['#4a2c5c','#f2824a']],chaos=['#6d6c7d','#a8683a','#4a5a26','#7a5233','#6b4630'],longe=['#6d8f90','#5f8f63','#173a34','#4d4a44','#3a2647'],beira=['#aca5a6','#5f8a2a','#2f4a1c','#4e6a2a','#8a6a4c'];
const mundo=[['x-casa-varanda',-128],['x-casa-varanda',14],['n-poste',146],['x-lanchonete',186],['n-orelhao-azul',310],['n-peixaria',338],['n-poste-trafo',486],['x-casa-vila',524],['x-banca',636],['n-orelhao-amarelo',690],
['x-manga',728],['n-varal',858],['x-palafita-terra',918],['n-balanco',1036],['x-cupuacu',1096],['x-bacuri',1206],['x-pupunha',1262],
['x-castanheira',1340],['x-samauma',1408],['x-buriti',1500],['x-samauma',1536],['x-castanheira',1620],['x-acai',1690],['x-samauma',1786],
['x-mangue',1880],['n-palafita-teal',1960],['x-paneiro',2122],['x-mangue',2132],['n-palafita-madeira',2220],['x-acai',2370],['x-mangue',2450],
['n-palafita-ocre',2540],['x-cesto',2706],['x-trapiche',2726],['x-trapiche',2804],['x-trapiche',2882],['x-trapiche',2960],['x-trapiche',3038],['x-trapiche',3116],['x-trapiche',3194],['x-trapiche',3272],['x-trapiche',3350]];
const vivos=[['v-cida',170,0],['v-zeca',300,9],['v-dona_rosa',560,7],['s-vaca',1010,6],['s-galinha',1080,10],['s-bufalo',1170,5],['s-ovelha',1230,7],['v-benedito',900,0],['s-onca',1590,13],['v-bia',2140,8],['s-pato',2190,9],['v-jaci',2360,0],['v-pescador',2760,0],['v-zeca',3180,0]];
const vg={x:0,d:1,dog:-40,q:-1};
D.mundo={pinta(c,t,W,H,dt,e){const L=2960,p=calmo?.02:avanco($('.viagem')),px=floor(W*(W<260?.3:.36));const alvo=p*L,ant=vg.x;vg.x+=(alvo-vg.x)*(dt?min(1,dt*9):1);const vx=vg.x-ant;if(abs(vx)>.05)vg.d=vx>0?1:-1;vg.dog+=(vg.x-40*vg.d-vg.dog)*min(1,(dt||.02)*3.2);
 const cam=floor(vg.x),pos=cam+px+20;let z=0;while(z<4&&pos>=Z[z+1])z++;const f=z<4?suave((pos-Z[z+1]+170)/170):0,z2=min(4,z+1),cor=a=>mix(a[z],a[z2],f);
 const g=H-(W<260?112:56),ca=mix(ceus[z][0],ceus[z2][0],f),cb=mix(ceus[z][1],ceus[z2][1],f),nb=10;for(let i=0;i<nb;i++){const y=(g-20)*i/nb,o=mix(ca,cb,i/(nb-1));R(c,o,0,y,W,H-y);if(i)for(let x=i%2*2;x<W;x+=4)R(c,o,x,y-2,2,2)}
 // sol
 {const s=(vg.x/L),X=W*.78-s*W*.16,Y=(W<260?110:30)+s*(g-(W<260?146:66));R(c,mix('#fff3c4','#ffcf6a',s),X-9,Y-13,18,26);R(c,mix('#fff3c4','#ffcf6a',s),X-13,Y-9,26,18)}
 for(let i=0;i<6;i++)mancha(c,mix(cb,'#fff1cf',.35),((i*140-vg.x*.12-t*3)%(W+180)+W+180)%(W+180)-120,24+i*(W<260?31:17)%(W<260?130:62),60+i%3*24);
 // horizonte
 const lg=cor(longe),agua=suave((pos-Z[3]+60)/160);for(let x=0;x<W;x+=3){const X=floor((x+vg.x*.3)/3),cid=1-suave((pos-520)/260),h1=26+sorte(floor(X/7))*46*(sorte(floor(X/7)+3)>.25?1:.4),h2=20+sin(X*.09)*7+sorte(floor(X/3))*5+(z==2||z2==2&&f>.5?16:0);R(c,lg,x,g-10-(h1*cid+h2*(1-cid)),3,120)}
 if(pos<900)for(let i=0;i<60;i++){const X=i*21-vg.x*.3%21;if(sorte(i+floor(vg.x*.3/21))>.5)R(c,'#e9c98a',X,g-24-sorte(i+floor(vg.x*.3/21)+70)*18,2,2)}
 if(agua>0){const y=g-26*agua;R(c,mix('#1f6a70','#5a3a5e',suave((pos-2500)/300)),0,y,W,80);for(let i=0;i<26;i++){const k=(t*.3+sorte(i))%1;R(c,'#ffd9a0',((sorte(i+3)*W*2-vg.x*.5)%W+W)%W,y+2+sorte(i+8)*20,3+sin(k*PI)*9,1)}
  P(c,'v-barco',2500-vg.x*.75,g-8+round(sin(t*1.8)));P(c,'v-canoa',2010-vg.x*.72,g-9+round(sin(t*2)))}
 // chão, trecho a trecho
 for(let i=0;i<5;i++){const a=(i?Z[i]:-600)-cam,b=(i<4?Z[i+1]:4200)-cam;if(b<0||a>W)continue;R(c,beira[i],a,g-(i==0?8:i<4?11:4),b-a,20);if(i&&i<4)for(let x=max(0,a);x<min(W,b);x+=4)R(c,beira[i],x,g-12-sorte(floor(x+cam))*4,2,4);
  R(c,'#0000002e',a,g+8,b-a,2);R(c,chaos[i],a,g+10,b-a,H);
  if(i==0)for(let x=a-a%44;x<b;x+=44)R(c,'#c4c2be',x+(-cam%44+44)%44*0,g+30,20,2);
  else if(i>2)for(let x=Z[i];x<(i<4?Z[i+1]:4200);x+=10){if(x>cam-10&&x<cam+W)R(c,'#2a160c66',x-cam,g+10,1,H)}
  else for(let k=0;k<70;k++){const x=Z[i]+sorte(k+i*70)*(Z[i+1]-Z[i])-cam;if(x>-6&&x<W)R(c,i==1?'#bd8048':'#5f7230',x,g+12+sorte(k+9)*50,5,1)}
  if(i)for(let y=0;y<H-g;y+=3)R(c,chaos[i],a-3-sorte(y+i)*13,g+10+y,14,3)}
 const X0=n=>n-cam;for(const[n,x]of mundo){const X=X0(x);if(X>-165&&X<W)P(c,n,X,g+(n=='x-trapiche'?14:2))}
 for(const[n,x,v]of vivos){const o=v?sin(t*v/26)*26:0,X=X0(x+o);if(X>-50&&X<W)S(c,n,v?(cos(t*v/26)>0?3:2):0,v?t*6:0,X,g+7)}
 for(let i=0;i<3;i++){const X=X0(2080+i*120);P(c,'x-guara',X,g+4-(sin(t+i)>.9?1:0),i%2)}
 if(z==2||(z2==2&&f>.5)||(z==3&&pos<1980)){for(let i=0;i<18;i++){const b=sin(t*2+i*2);if(b>0)R(c,'#e8ff9a',sorte(i)*W+sin(t*.6+i)*14,g-90+sorte(i+4)*90,1,1)}}
 if(pos>1900)for(let i=0;i<5;i++)guara(c,W-((t*17+i*13)%(W+150))+0,34+abs(i-2)*6+sin(t+i)*3,t*5+i,'#d8342c');
 // protagonista, gato e caramelo
 const y=H-(W<260?52:12);S(c,'s-caramelo',vg.d>0?3:2,abs(vg.x-vg.dog-40*vg.d)>3?t*11:0,vg.dog-vg.x+px+4,y-1);
 sombra(c,px+4,y,40);S(c,'s-bike',vg.d>0?3:2,vg.x/8,px,y-(abs(vx)>.6&&floor(vg.x/16)%5==0?1:0));
 if(abs(vx)>.4&&(z==1||z==2))for(let i=0;i<5;i++){const q=(t*3+i/5)%1;c.fillStyle=`rgba(230,190,140,${.6*(1-q)})`;c.fillRect(floor(px+(vg.d>0?6-q*22:40+q*22)),floor(y-3-q*6-sorte(i)*3),3,2)}
 if(vg.q!=z){vg.q=z;$$('.placas li').forEach((l,k)=>l.classList.toggle('vez',k==z))}
}};
D.fim={pinta(c,t,W,H){c.clearRect(0,0,W,H);const g=H-3;R(c,'#24400f',0,g-1,W,5);for(let x=0;x<W;x+=5)R(c,'#3f6718',x,g-2-sorte(x)*2,2,3);P(c,'n-caramelo-deitado',W*.7,g);const u=t%2.4;R(c,'#f6e3b8',W*.7+16+u*3,g-13-u*6,3,1);R(c,'#f6e3b8',W*.7+17+u*3,g-12-u*6,1,1);R(c,'#f6e3b8',W*.7+16+u*3,g-11-u*6,3,1);
 const x=W+30-(t*9)%(W*2+90);S(c,'capivara',2,t*5,x,g);S(c,'s-codorna',2,t*8,x+32,g+1);S(c,'s-codorna',2,t*8+1,x+46,g+1)}};

/* ---- toques fora das cenas ---- */
$$('.escolha button[data-r]').forEach(b=>b.addEventListener('click',ev=>{$$('.escolha button[data-r]').forEach(o=>o.setAttribute('aria-pressed',o===b));$('#resp').textContent=b.dataset.r;
 const bom=b.dataset.r.includes('Agora'),j=$('.juri');j.className='juri';void j.offsetWidth;j.classList.add(bom?'pula':'costas');if(calmo||parado)return;
 const r=b.getBoundingClientRect();for(let i=0;i<22;i++){const g=new Image;g.className='grao';g.src=bom?(i%3?'img/c-acai.png':'img/x-paneiro.png'):(i%2?'img/c-banana.png':'img/c-batata-doce.png');g.alt='';g.style.cssText=`left:${r.left+r.width/2-16}px;top:${r.top}px;width:${26+i%3*8}px`;document.body.append(g);const a=-PI/2+(i/21-.5)*2.2,v=140+random()*190,X=cos(a)*v,Y=sin(a)*v;g.animate([{transform:'none'},{transform:`translate(${X*.7}px,${Y}px) rotate(${X}deg)`,easing:'cubic-bezier(.5,0,1,1)',offset:.42},{transform:`translate(${X*1.3}px,${innerHeight*.7}px) rotate(${X*3}deg)`}],{duration:1500+random()*500,easing:'cubic-bezier(0,.6,.5,1)'}).onfinish=()=>g.remove()}}));
const r=$('#rolo'),vai=d=>{const f=r.children[0].offsetWidth+20;r.scrollTo({left:(round(r.scrollLeft/f)+d)*f,behavior:calmo?'auto':'smooth'})};
$('#ant').addEventListener('click',()=>vai(-1));$('#prox').addEventListener('click',()=>vai(1));
r.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();vai(d)}});
for(const s of['.arvores figure','.elenco>div','.fala dl>div'])$$(s).forEach((e,i)=>e.style.setProperty('--i',i));
const ve=new IntersectionObserver(l=>l.forEach(o=>o.isIntersecting&&(o.target.classList.add('v'),ve.unobserve(o.target))),{threshold:.12});$$('.arvores,.elenco,.fala dl').forEach(e=>ve.observe(e));
const vt=new IntersectionObserver(l=>l.forEach(o=>o.target.classList.toggle('v',o.intersectionRatio>.6)),{root:r,threshold:[0,.6,1]});$$('#rolo figure').forEach(e=>vt.observe(e));
// carapanã: foge do ponteiro
const cp={v:$('.carapana'),s:$('#fala'),x:300,y:90,vx:0,vy:0,mx:-999,my:-999};cp.s.addEventListener('pointermove',e=>{const b=cp.s.getBoundingClientRect();cp.mx=e.clientX-b.left;cp.my=e.clientY-b.top});
function carapana(t,dt){const b=cp.s.getBoundingClientRect();if(b.top>innerHeight||b.bottom<0)return;const ax=b.width*(.5+.42*sin(t*.31)),ay=b.height*(.45+.36*sin(t*.53+1));cp.vx+=(ax-cp.x)*dt*1.2+sin(t*11)*14;cp.vy+=(ay-cp.y)*dt*1.2+cos(t*13)*14;const dx=cp.x-cp.mx,dy=cp.y-cp.my,d=Math.hypot(dx,dy)||1;if(d<130){cp.vx+=dx/d*90;cp.vy+=dy/d*90}cp.vx*=.93;cp.vy*=.93;cp.x=lim(cp.x+cp.vx*dt,8,b.width-36);cp.y=lim(cp.y+cp.vy*dt,8,b.height-32);
 const c=cp.v.getContext('2d');c.clearRect(0,0,9,8);R(c,'#33190d',3,3,4,2);R(c,'#33190d',7,4,2,1);R(c,'#33190d',3,5,1,3);R(c,'#33190d',6,5,1,3);R(c,'#8a6a4c',floor(t*20)%2?2:4,floor(t*20)%2?1:0,3,2);cp.v.style.transform=`translate(${floor(cp.x)}px,${floor(cp.y)}px)`}

/* ---- liga tudo ---- */
$$('canvas[data-cena]').forEach(v=>cenas.push({v,c:v.getContext('2d'),n:v.dataset.cena,ve:false}));
const io=new IntersectionObserver(l=>l.forEach(o=>{const e=cenas.find(x=>x.v==o.target);e.ve=o.isIntersecting;if(e.ve){mede(e);if(pronto)pinta(e,0)}}),{rootMargin:'80px'});let pronto=false;
const ro=new ResizeObserver(l=>l.forEach(o=>{const e=cenas.find(x=>x.v==o.target);mede(e);if(pronto&&(e.ve||calmo))pinta(e,0)}));
const capa=$('#capa');
function quadro(a){const dt=min(.05,(a-ultimo)/1000)||0;ultimo=a;if(!parado)T+=dt;if(!calmo){const s=lim(scrollY/(capa.offsetHeight||1));if(s<1)capa.style.setProperty('--s',s.toFixed(3))}
 for(const e of cenas)if(e.ve&&(!parado||e.n=='mundo'||e.n=='historia'))pinta(e,parado&&e.n!='mundo'?0:dt);if(!parado&&!calmo)carapana(T,dt);requestAnimationFrame(quadro)}
const bp=$('#pausa');if(calmo)bp.remove();else bp.addEventListener('click',()=>{parado=!parado;document.documentElement.classList.toggle('parado',parado);bp.setAttribute('aria-pressed',parado);bp.firstChild.data=parado?'Ligar':'Pausar'});
window.__cena={vai(t){T=t},cenas,D};
carga.then(()=>{pronto=true;if(calmo)T=12;cenas.forEach(e=>{mede(e);io.observe(e.v);ro.observe(e.v)});if(calmo){for(const e of cenas)pinta(e,0)}else requestAnimationFrame(a=>{ultimo=a;quadro(a)})});
})();
