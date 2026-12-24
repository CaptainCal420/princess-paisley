/* Single locally hosted cinematic: forest flight, passage into the palace, lip-synced greeting. */
const PaisleyJourney=(()=>{
 const overlay=document.querySelector('#journey'), movie=document.querySelector('#journeyVideo'), skip=document.querySelector('#skipJourney'), entrance=document.querySelector('#entrance'), shell=document.querySelector('.game-shell'), progress=document.querySelector('#journeyProgress'), label=document.querySelector('#journeyStatus'), caption=document.querySelector('#journeyCaption');
 const forestEnd=8, princessStart=11, secondLine=14.8;
 let active=false,finished=false,watchdog=0,arrive=null,part='';
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 function scene(time){
  const next=time>=princessStart?'princess':time>=forestEnd?'castle':'forest';
  if(part!==next){part=next;overlay.dataset.scene=next;label.textContent=next==='castle'?'Entering the castle…':next==='forest'?'Traveling to the kingdom…':'';caption.hidden=next!=='princess';}
  if(next==='princess')caption.textContent=time<secondLine?"Hello, little Paisley! I’m Princess Paisley.":"Choose a magical kingdom to explore with me!";
 }
 function finish(instant=false){
  if(!active||finished)return;
  finished=true;active=false;clearTimeout(watchdog);movie.pause();
  document.removeEventListener('keydown',keys);
  progress.style.width='100%';caption.hidden=true;label.textContent='';
  overlay.classList.add('arriving');overlay.setAttribute('aria-hidden','true');shell.inert=false;
  const callback=arrive;arrive=null;
  callback?.();
  setTimeout(()=>{overlay.hidden=true;overlay.classList.remove('arriving');},instant||reduced()?0:850);
 }
 function keys(event){if(event.key==='Escape'){event.preventDefault();finish(true)}else if(event.key==='Tab'){event.preventDefault();skip.focus()}}
 function start({quiet=false,motion=false,onArrive}={}){
  if(active||finished)return;
  shell.inert=true;arrive=onArrive;active=true;finished=false;entrance.hidden=true;
  if(motion||reduced()){finish(true);return}
  overlay.hidden=false;overlay.removeAttribute('aria-hidden');overlay.classList.remove('arriving');
  part='';scene(0);progress.style.width='0%';
  movie.muted=quiet;movie.volume=.85;try{movie.currentTime=0}catch(e){}
  skip.focus({preventScroll:true});document.addEventListener('keydown',keys);
  watchdog=setTimeout(()=>finish(true),18000);
  try{const attempt=movie.play();if(attempt&&typeof attempt.catch==='function')attempt.catch(()=>finish(true))}catch(e){finish(true)}
 }
 movie.addEventListener('playing',()=>{
  if(!active)return;clearTimeout(watchdog);
  watchdog=setTimeout(()=>finish(true),Math.max(25000,((movie.duration||18)+9)*1000));
  overlay.classList.add('playing');
 });
 movie.addEventListener('timeupdate',()=>{if(active){scene(movie.currentTime);if(Number.isFinite(movie.duration)&&movie.duration>0)progress.style.width=Math.max(0,Math.min(100,movie.currentTime/movie.duration*100))+'%'}});
 movie.addEventListener('ended',()=>finish());
 movie.addEventListener('error',()=>finish(true));
 skip.addEventListener('click',()=>finish(true));
 shell.inert=true;
 return {start};
})();
