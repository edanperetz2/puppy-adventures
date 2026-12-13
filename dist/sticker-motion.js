import { treasureIcon } from './sticker-world.js';

// Separate the path across the field from the illustration's own motion
// (tail, wing, bell, rotor). Each tap can interrupt the previous path.
const moves = {
  hop: ['scale(1.12,.8)','translate(-12%,-32%) rotate(-10deg)','translate(-6%,2%) scale(1.12,.86)','translate(14%,-23%) rotate(9deg)'],
  bounce: ['scale(1.24,.74)','translateY(-40%) scale(.9,1.1)','translateY(4%) scale(1.2,.8)','translateY(-21%)'],
  launch: ['translate(-3%,13%) rotate(-7deg)','translate(11%,-40%) rotate(15deg)','translate(-15%,-16%) rotate(-14deg)'],
  fly: ['translate(-24%,-15%) rotate(-15deg)','translate(0,-29%) rotate(3deg)','translate(25%,-12%) rotate(14deg)'],
  swim: ['translate(-33%,9%) rotate(-14deg)','translate(2%,-13%) rotate(16deg)','translate(35%,8%) rotate(5deg)'],
  glide: ['translate(-30%,5%) rotate(-6deg)','translate(-10%,0) rotate(5deg)','translate(33%,4%) rotate(-5deg)'],
  roll: ['translateX(-24%) rotate(-60deg)','translate(5%,-22%) rotate(25deg)','translateX(29%) rotate(65deg)'],
  dance: ['translate(-16%,-12%) rotate(-22deg)','translateY(4%)','translate(16%,-14%) rotate(22deg)','translateY(-20%) scale(1.18)'],
  bloom: ['scale(.6) rotate(-12deg)','scale(1.22) rotate(9deg)','scale(.95) rotate(-6deg)','scale(1.1)'],
  twirl: ['rotate(-30deg) scale(.8)','rotate(125deg) scale(1.16)','rotate(275deg) scale(1.15)','rotate(370deg)'],
};

const transform=([x,y])=>`translate(${x*100}%,${y*100}%)`;
const center=[.5,.51];
const clamp=n=>Math.max(.22,Math.min(.78,n));
const colors=['#ffd052','#fb7292','#58e4df','#fdf9c2','#b995ff'];

export function stickerMotion(field, game, enabled) {
  const mover=field.querySelector('.sticker-mover');
  const subject=field.querySelector('.sticker-prop');
  const particles=field.querySelector('.sticker-sparks');
  let position=center, path, dance;
  let lastTrail=0, turn=0;
  const trailIcon = game.motif==='dog' || game.motif==='cat' ? 'heart'
    : game.travel==='swim' ? 'bubble' : game.travel==='dance' ? 'note'
    : game.travel==='bloom' ? 'flower' : 'star';
  const animate=(node,frames,options)=> enabled() && node.animate ? node.animate(frames,options) : null;

  function move(point, sliding=false) {
    const [x,y]=point;
    const next=[clamp(x),clamp(y)];
    path?.cancel();
    dance?.cancel();
    mover.style.transform=transform(next);
    if (!sliding) {
      const lift=['twirl','hop','bounce','fly','launch'].includes(game.travel) ? .15 : .035;
      const via=[(position[0]+next[0])/2,clamp((position[1]+next[1])/2-lift)];
      path=animate(mover,[position,via,next].map(p=>({transform:transform(p)})),
        {duration:390,easing:'cubic-bezier(.22,.68,.3,1)'});
    }
    position=next;
  }

  function particle(point, icon, size, frames, duration) {
    if (!enabled() || !particles.animate) return;
    // Bound work even when several fingers tap the scene in quick succession.
    if (particles.childElementCount>=52) particles.firstElementChild.remove();
    const node=document.createElement('i');
    node.style.left=(point[0]*100)+'%';
    node.style.top=(point[1]*100)+'%';
    node.style.width=size+'%';
    if (icon) node.innerHTML=treasureIcon(icon);
    else {
      node.className='paper-bit';
      node.style.background=colors[Math.floor(Math.random()*colors.length)];
    }
    particles.append(node);
    const animation=node.animate(frames,{duration,easing:'linear',fill:'both'});
    animation.onfinish=animation.oncancel=()=>node.remove();
  }

  function trail(point) {
    if (performance.now()-lastTrail<50) return;
    lastTrail=performance.now();
    particle(point,trailIcon,7,[
      {transform:'translate(-50%,-50%) scale(1)',opacity:1},
      {transform:'translate(-50%,-160%) rotate(55deg) scale(.1)',opacity:0},
    ],480);
  }

  function burst(point, token=game.token, count=10) {
    if (!enabled()) return;
    const radius=field.clientWidth*(count > 10 ? .43 : .29);
    for(let i=0;i<count;i++) {
      const angle=(2*Math.PI*i)/count;
      const dx=Math.cos(angle)*radius, dy=Math.sin(angle)*radius;
      const spin=i%2?62:-57;
      const pose=(x,y,a,s)=>`translate(-50%,-50%) translate(${x}px,${y}px) rotate(${a}deg) scale(${s})`;
      particle(point,i%3===2?'star':token, i%2 ? 7:9,[
        {transform:pose(0,0,0,.3),opacity:0},
        {transform:pose(dx*.68,dy*.68-14,spin*.3,1),opacity:1,offset:.31},
        {transform:pose(dx,dy-9,spin*.6,.93),opacity:1,offset:.65},
        {transform:pose(dx*1.2,dy+23,spin,.48),opacity:0},
      ],700+(i%4)*95);
    }
  }

  function react(enter=false) {
    move(center);
    const alternate=turn++%2===1;
    const first=enter?'scale(.18) rotate(-14deg)':'none';
    const last=game.travel==='twirl'?'rotate(360deg)':'none';
    const trick=alternate && game.travel!=='twirl' ? [...moves[game.travel]].reverse() : moves[game.travel];
    dance=animate(subject,[first,...trick,last].map(transform=>({transform})),
      {duration:1150,easing:'ease-in-out'});
    burst(center,alternate ? trailIcon : game.token,14);
    if (game.travel==='launch' && enabled()) {
      for(let i=0;i<9;i++) {
        const x=.5+(i%3-1)*.048;
        particle([x,.67],'star',4+i%3,[
          {opacity:0,transform:'translate(-50%,0) scale(1.2)'},
          {opacity:1,transform:'translate(-50%,110%)',offset:.35},
          {opacity:0,transform:'translate(-50%,400%) scale(.45)'},
        ],420+i*67);
      }
    }
  }

  function celebrate() {
    move(center);
    dance=animate(subject,['scale(.78)','translateY(-22%) scale(1.15) rotate(10deg)',
      'scale(.96) rotate(-9deg)','translateY(-10%) scale(1.08) rotate(6deg)','none'].map(transform=>({transform})),
      {duration:1200,easing:'ease-in-out'});
    burst(center,game.token,16);
    if (!enabled()) return;
    // Streamers launch from both sides, slowing at the apex before falling.
    const w=field.clientWidth;
    for (let i=0;i<28;i++) {
      const sign=i%2?1:-1, vx=sign*w*(.16+Math.random()*.7);
      const apex=w*(.5+Math.random()*.44);
      const frames=Array.from({length:12},(_,n)=>{
        const t=n/11;
        return {transform:`translate(${vx*t}px,${-4*apex*t*(1-t)+.3*w*t}px) rotate(${sign*610*t}deg) scaleY(${Math.cos(t*11)})`,
          opacity:t<.85?1:0};
      });
      particle([sign>0?.02:.98,.89],null,2.4,frames,1150+i%5*120);
    }
  }

  function stop() {
    path?.cancel(); dance?.cancel();
    for(const animation of particles.getAnimations?.({subtree:true}) || []) animation.cancel();
    particles.replaceChildren();
  }
  return {move,trail,burst,react,celebrate,stop};
}
