/* Royal gifts: Paisley's princess outfit (one piece per level, tiara last), words of wisdom, and players sharing one screen. */
const Gifts=(()=>{
 const outfit=[
  {n:4,name:'Royal Slippers',say:'These are your royal slippers. A princess takes one brave step at a time.',words:'A princess takes one brave step at a time.'},
  {n:6,name:'Royal Gown',say:'This is your royal gown. What makes you beautiful is the kindness inside you.',words:'What makes you beautiful is the kindness inside you.'},
  {n:8,name:'Courage Cape',say:'This is your courage cape. Being brave means trying, even when you feel a little scared.',words:'Being brave means trying, even when you feel a little scared.'},
  {n:12,name:'Kindness Wand',say:'This is your kindness wand. Kind words are the strongest magic of all.',words:'Kind words are the strongest magic of all.'},
  {n:16,name:'Crystal Tiara',say:'And this is your crystal tiara. You never needed a crown to be special, little Paisley. You always were.',words:'You never needed a crown to be special. You always were.'}
 ];
 /* One line for every jewel: a row per level, in kingdom order (animals, bugs, vehicles, fruits, vegetables). */
 const wisdom=[
  ["A brave heart can be small, just like a bunny's.","Every butterfly was once a little caterpillar. Growing takes time.","You don't have to be the fastest. Just keep going.","Sharing makes sweet things even sweeter.","Little seeds grow into big things, and so do you."],
  ["Be gentle with animals, and they will learn to trust you.","Bees help each other all day. Helping makes everyone happy.","When the road gets bumpy, slow down and take a breath.","Try new things. You might find a new favorite!","Taking care of your body helps you run, jump, and dance."],
  ["A good friend listens with their whole heart.","Even a tiny ladybug can brighten someone's day. So can you.","It's okay to ask for directions. Everybody needs help sometimes.","Say thank you, and watch somebody smile.","Good things grow when we are patient."],
  ["You can be strong and kind at the same time.","Look closely. The world is full of little wonders.","If you make a wrong turn, you can always try another way.","Everyone is different, and that makes the world wonderful.","Telling the truth helps trust grow."],
  ["Listen to your heart. It knows how to be kind.","You don't need wings to lift somebody up.","Big dreams start with one small step.","You are loved on happy days, and on hard days too.","What you practice today will bloom tomorrow."]
 ];
 const lines={
  newGift:'Look! A new gift for your princess outfit!',helpReady:'Twinkle can help you now. Tap the magic star!',
  together:"Let's play together! Take turns finding the matches.",teamDone:'You found every match together! What a wonderful team!',
  nextPlayer:"Next player's turn!",nextLevel:'You are ready for the next level, little Paisley!',
  wardrobe:'Here is your royal wardrobe! Look how much you have earned.',complete:'You are a real princess now, little Paisley! Your whole outfit is ready!'
 };
 const clips=window.paisleyVoiceClips||(window.paisleyVoiceClips={}),dir='assets/voice/';
 outfit.forEach((g,i)=>clips[g.say]=dir+'gift-'+(i+1)+'.mp3');
 wisdom.forEach((row,l)=>row.forEach((s,w)=>clips[s]=dir+'wisdom-'+(l+1)+'-'+(w+1)+'.mp3'));
 for(const [k,s] of Object.entries(lines))clips[s]=dir+(k==='together'?'together-play':k)+'.mp3'; /* together.mp3 is an older line */

 /* One piece per celebrated level, always in outfit order, so the tiara is last whichever level is played first. Earlier saves keep everything they earned. */
 const level=n=>outfit.findIndex(g=>g.n===n);
 const owned=(data,n)=>data.celebratedLevels.includes(n);
 const dressed=data=>Math.min(5,data.celebratedLevels.length);
 const pieces=data=>outfit.slice(0,dressed(data));
 const slot=(data,n)=>{const i=data.celebratedLevels.indexOf(n);return Math.min(4,i<0?data.celebratedLevels.length:i)};
 const item=i=>'assets/outfit/item-'+(i+1)+'.webp';
 /* A layered picture per piece would drift, so each step is a full picture. */
 const doll=i=>'assets/outfit/paisley-'+i+'.webp';
 function shelf(data,fresh=-1){return '<div class="outfit-shelf" role="list" aria-label="Princess outfit">'+outfit.map((g,i)=>{const has=i<dressed(data)||i===fresh;return '<button type="button" role="listitem" class="outfit-item '+(has?'owned':'waiting')+(i===fresh?' fresh':'')+'" data-piece="'+i+'" aria-label="'+g.name+(has?'':', still to earn')+'"><img src="'+item(i)+'" alt=""><span>'+g.name+'</span></button>'}).join('')+'</div>'}

 /* Players on one screen. */
 const crests=[{icon:'👑',name:'Paisley',color:'#f6c75b'},{icon:'🦄',name:'Unicorn',color:'#f09ad8'},{icon:'🐲',name:'Dragon',color:'#6fd39a'},{icon:'🦋',name:'Butterfly',color:'#79b8ff'}];
 const playerName=(data,i)=>(Array.isArray(data.names)&&typeof data.names[i]==='string'&&data.names[i].trim())||crests[i].name;
 return {outfit,wisdom,lines,level,owned,slot,pieces,item,dressed,doll,shelf,crests,playerName};
})();
