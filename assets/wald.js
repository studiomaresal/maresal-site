/* MARESAL · Plakat als Seite: Foto aus schrägen Teilen (Einheit 199×126), Bitirme C (Unterlage + Korn), unten abgedunkelt für die Wortmarke.
   Die Maus ist Licht im Nebel. Ein einziges Orchideenteil im Raster. */
(function(){
  const cv=document.getElementById('ras'), ctx=cv.getContext('2d');
  const K=[11,12,9], P='rgba(236,237,230,.82)', OR='#D795BA';
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W,H,dpr,COLS,ROWS,cw,ch,lum=null,img=new Image(),under=null;
  let lx=0,ly=0,tx=0,ty=0,on=false,t0=performance.now(),acc=null;
  img.src=innerWidth<640?'assets/img/wald-m.jpg':'assets/img/wald.jpg';
  function cover(c,w,h){const r=Math.max(w/img.width,h/img.height),iw=img.width*r,ih=img.height*r;c.drawImage(img,(w-iw)/2,(h-ih)/2,iw,ih);}
  function fade(yn){const a=Math.min(1,Math.max(0,(yn-0.40)/(0.72-0.40))),b=Math.min(1,Math.max(0,(yn-0.07)/(0.40-0.07)));return (1-a*a*(3-2*a))*(b*b*(3-2*b));} // unten dunkel (Platz für die Wortmarke)
  function build(){
    dpr=Math.min(2,window.devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    COLS=Math.round(W<640?34:Math.max(48,Math.min(110,W/14)));cw=W/COLS;ch=cw*126/199*1.25;ROWS=Math.ceil(H/ch)+1;
    const o=document.createElement('canvas');o.width=COLS;o.height=ROWS;const c=o.getContext('2d');cover(c,COLS,ROWS);
    const d=c.getImageData(0,0,COLS,ROWS).data;lum=new Float32Array(COLS*ROWS);let lo=1,hi=0;
    for(let i=0;i<COLS*ROWS;i++){const v=d[i*4]/255;lum[i]=v;if(v<lo)lo=v;if(v>hi)hi=v;}
    for(let r=0;r<ROWS;r++)for(let q=0;q<COLS;q++){const i=r*COLS+q;lum[i]=Math.pow((lum[i]-lo)/(hi-lo+1e-6),1.6)*fade((r+.5)*ch/H);}
    // Unterlage: das Foto selbst, schwach, ebenfalls unten abgedunkelt
    under=document.createElement('canvas');under.width=W;under.height=H;const u=under.getContext('2d');u.filter='grayscale(1)';cover(u,W,H);
    const g=u.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(11,12,9,1)');g.addColorStop(0.14,'rgba(11,12,9,1)');g.addColorStop(0.42,'rgba(11,12,9,0)');g.addColorStop(0.40,'rgba(11,12,9,0)');g.addColorStop(0.72,'rgba(11,12,9,1)');g.addColorStop(1,'rgba(11,12,9,1)');u.filter='none';u.fillStyle=g;u.fillRect(0,0,W,H);
    // ein Orchideenteil an einer hellen Stelle im oberen Drittel
    let best=-1,bi=0;for(let r=Math.floor(ROWS*0.15);r<Math.floor(ROWS*0.4);r++)for(let q=Math.floor(COLS*0.55);q<Math.floor(COLS*0.8);q++){const v=lum[r*COLS+q];if(v>best){best=v;bi=r*COLS+q;}}
    acc=bi; tx=lx=W*0.5; ty=ly=H*0.35;
  }
  function unit(cx,cy,s){const w=cw*0.96*s,h=ch*0.8*s,o=w*58/199;ctx.moveTo(cx-w/2+o,cy-h/2);ctx.lineTo(cx+w/2,cy-h/2);ctx.lineTo(cx+w/2-o,cy+h/2);ctx.lineTo(cx-w/2,cy+h/2);ctx.closePath();}
  function draw(t){
    ctx.fillStyle='rgb(11,12,9)';ctx.fillRect(0,0,W,H);
    ctx.globalAlpha=0.28;ctx.drawImage(under,0,0,W,H);ctx.globalAlpha=1;
    if(!on&&!reduce){tx=W*(0.5+0.3*Math.sin(t/5200));ty=H*(0.34+0.12*Math.sin(t/3900));}
    lx+=(tx-lx)*0.06;ly+=(ty-ly)*0.06;const R=Math.max(W,H)*0.32;
    ctx.fillStyle=P;ctx.beginPath();
    for(let r=0;r<ROWS;r++){const cy=(r+.5)*ch;for(let q=0;q<COLS;q++){const i=r*COLS+q;if(i===acc)continue;
      const cx=(q+.5)*cw,dx=cx-lx,dy=cy-ly,L=Math.max(0,1-Math.sqrt(dx*dx+dy*dy)/R);
      const b=Math.min(1,lum[i]*(0.62+0.7*L*L));if(b<0.02)continue;unit(cx,cy,Math.sqrt(b));}}
    ctx.fill();
    const ar=Math.floor(acc/COLS),aq=acc%COLS;ctx.fillStyle=OR;ctx.beginPath();unit((aq+.5)*cw,(ar+.5)*ch,Math.sqrt(Math.max(.35,lum[acc])));ctx.fill();
  }
  function loop(){draw(performance.now()-t0);requestAnimationFrame(loop);}
  function move(e){const p=e.touches?e.touches[0]:e;tx=p.clientX;ty=p.clientY;on=true;if(reduce)draw(0);}
  addEventListener('pointermove',move);addEventListener('touchmove',move,{passive:true});
  document.addEventListener('pointerleave',()=>{on=false;});
  addEventListener('resize',()=>{if(img.complete){build();draw(0);}});
  img.onload=()=>{build();if(reduce)draw(0);else requestAnimationFrame(loop);};
})();
