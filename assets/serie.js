/* MARESAL · gerahmtes Raster als Serie: drei Bilder aus schrägen Teilen (199×126), Bitirme C (Unterlage + Korn).
   Alle 9 s formen sich die Teile langsam zum nächsten Bild um. Licht folgt der Maus. Ein Orchideenteil. */
(function(){
  const cv=document.getElementById('ras'), ctx=cv.getContext('2d'); const W=cv.width,H=cv.height;
  const COLS=48, cw=W/COLS, ch=cw*126/199*1.25, ROWS=Math.ceil(H/ch)+1, N=COLS*ROWS;
  const SER=[{src:'assets/img/feld.jpg',t:'They say there was one.'},{src:'assets/img/reiter.jpg',t:'They say there were two.',g:2.6},{src:'assets/img/ruecken.jpg',t:'Wir arbeiten leise.'}];
  const HOLD=9000, MORPH=2200;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nr=document.getElementById('nr'), tx_=document.getElementById('tx'), cap=document.getElementById('cap');
  let cur=0,nxt=1,phase=0,lastSwitch=0,acc=0,lx=W*.5,ly=H*.45,tx=lx,ty=ly,on=false,t0=performance.now(),loaded=0;
  function prep(s){return new Promise(res=>{const img=new Image();img.onload=()=>{
    const cover=(c,w,h)=>{const r=Math.max(w/img.width,h/img.height),iw=img.width*r,ih=img.height*r;c.drawImage(img,(w-iw)/2,(h-ih)/2,iw,ih);};
    const o=document.createElement('canvas');o.width=COLS;o.height=ROWS;const c=o.getContext('2d');cover(c,COLS,ROWS);
    const d=c.getImageData(0,0,COLS,ROWS).data;const l=new Float32Array(N);let lo=1,hi=0;
    for(let i=0;i<N;i++){const v=d[i*4]/255;l[i]=v;if(v<lo)lo=v;if(v>hi)hi=v;}
    const s_=[...l].sort((a,b)=>a-b);lo=s_[Math.floor(N*.02)];hi=s_[Math.floor(N*.98)];
    for(let i=0;i<N;i++)l[i]=Math.pow(Math.min(1,Math.max(0,(l[i]-lo)/(hi-lo+1e-6))),s.g||1.5);
    const u=document.createElement('canvas');u.width=W;u.height=H;cover(u.getContext('2d'),W,H);
    s.lum=l;s.under=u;res();};img.src=s.src;});}
  Promise.all(SER.map(prep)).then(()=>{
    let best=-1;const l=SER[0].lum;for(let r=Math.floor(ROWS*.12);r<Math.floor(ROWS*.32);r++)for(let q=Math.floor(COLS*.6);q<Math.floor(COLS*.85);q++){const v=l[r*COLS+q];if(v>best){best=v;acc=r*COLS+q;}}
    lastSwitch=performance.now(); if(reduce)draw(0,0); else requestAnimationFrame(loop);
  });
  function unit(cx,cy,s){const w=cw*.96*s,h=ch*.8*s,o=w*58/199;ctx.moveTo(cx-w/2+o,cy-h/2);ctx.lineTo(cx+w/2,cy-h/2);ctx.lineTo(cx+w/2-o,cy+h/2);ctx.lineTo(cx-w/2,cy+h/2);ctx.closePath();}
  function ease(x){return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;}
  function draw(t,m){
    const A=SER[cur],B=SER[nxt];
    ctx.fillStyle='#0B0C09';ctx.fillRect(0,0,W,H);
    ctx.globalAlpha=.28*(1-m);ctx.drawImage(A.under,0,0);ctx.globalAlpha=.28*m;ctx.drawImage(B.under,0,0);ctx.globalAlpha=1;
    if(!on&&!reduce){tx=W*(.5+.25*Math.sin(t/4600));ty=H*(.45+.18*Math.sin(t/3500));}
    lx+=(tx-lx)*.07;ly+=(ty-ly)*.07;const R=W*.55;
    ctx.fillStyle='rgba(236,237,230,.84)';ctx.beginPath();
    for(let r=0;r<ROWS;r++){const cy=(r+.5)*ch;for(let q=0;q<COLS;q++){const i=r*COLS+q;if(i===acc)continue;
      // jede Zeile beginnt etwas später: die Umformung läuft wie eine Welle von oben nach unten
      const k=Math.max(0,Math.min(1,m*1.6-(r/ROWS)*.6)), v=A.lum[i]+(B.lum[i]-A.lum[i])*ease(k);
      const cx=(q+.5)*cw,dx=cx-lx,dy=cy-ly,L=Math.max(0,1-Math.sqrt(dx*dx+dy*dy)/R);
      const b=Math.min(1,v*(.6+.75*L*L));if(b<.02)continue;unit(cx,cy,Math.sqrt(b));}}
    ctx.fill();const av=Math.max(.4,A.lum[acc]+(B.lum[acc]-A.lum[acc])*m);ctx.fillStyle='#D795BA';ctx.beginPath();unit((acc%COLS+.5)*cw,(Math.floor(acc/COLS)+.5)*ch,Math.sqrt(av));ctx.fill();
  }
  function setCap(i){cap.classList.add('fade');setTimeout(()=>{nr.textContent='Nr. 0'+(i+1);tx_.textContent=SER[i].t;cap.classList.remove('fade');},600);}
  function loop(now){
    const t=now-t0, e=now-lastSwitch; let m=0;
    if(e>HOLD){m=Math.min(1,(e-HOLD)/MORPH); if(phase===0){phase=1;setCap(nxt);} if(m>=1){cur=nxt;nxt=(nxt+1)%SER.length;lastSwitch=now;phase=0;m=0;}}
    draw(t,m); requestAnimationFrame(loop);
  }
  function move(e){const b=cv.getBoundingClientRect();const p=e.touches?e.touches[0]:e;tx=(p.clientX-b.left)*W/b.width;ty=(p.clientY-b.top)*H/b.height;on=true;if(reduce)draw(0,0);}
  addEventListener('pointermove',move);addEventListener('touchmove',move,{passive:true});
  document.addEventListener('pointerleave',()=>{on=false;});
})();
