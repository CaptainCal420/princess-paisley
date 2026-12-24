/* Independent progress for all five training levels. Historic unassigned jewels stay archived. */
(function(root){
 const LEVELS=[4,6,8,12,16], KEYS=['animals','bugs','vehicles','fruits','vegetables'];
 function normalise(data){
  const old=data.jewelsByLevel&&typeof data.jewelsByLevel==='object'?data.jewelsByLevel:{};
  data.jewelsByLevel=Object.fromEntries(LEVELS.map(n=>[n,[...new Set(Array.isArray(old[n])?old[n].filter(k=>KEYS.includes(k)):[])]]));
  data.celebratedLevels=[...new Set((Array.isArray(data.celebratedLevels)?data.celebratedLevels:[]).map(Number).filter(n=>LEVELS.includes(n)))].filter(n=>data.jewelsByLevel[n].length===KEYS.length);
  if(!Array.isArray(data.legacyCompleted))data.legacyCompleted=[...new Set((Array.isArray(data.completed)?data.completed:[]).filter(k=>KEYS.includes(k)))];
  if(!LEVELS.includes(data.level))data.level=4;
  return data;
 }
 function list(d,n=d.level){return d.jewelsByLevel[n]||[]}
 function earned(d,n,key){return list(d,n).includes(key)}
 function count(d,n=d.level){return list(d,n).length}
 function total(d){return LEVELS.reduce((s,n)=>s+count(d,n),0)}
 function award(d,n,key){
  if(!LEVELS.includes(n)||!KEYS.includes(key))return {newJewel:false,completed:false};
  const a=list(d,n);if(a.includes(key))return {newJewel:false,completed:false};
  a.push(key);return {newJewel:true,completed:a.length===KEYS.length};
 }
 function pending(d,n){return count(d,n)===KEYS.length&&!d.celebratedLevels.includes(n)}
 function celebrate(d,n){if(count(d,n)===KEYS.length&&!d.celebratedLevels.includes(n))d.celebratedLevels.push(n)}
 root.RoyalProgress={LEVELS,KEYS,normalise,list,earned,count,total,award,pending,celebrate};
})(globalThis);
