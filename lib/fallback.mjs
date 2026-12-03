// Preserve the current guide identifiers and regional distinctions when the
// previous, working collector supplies a replacement schedule.
export function nameKey(value){return String(value||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/\b(?:hd|sd|fhd|uhd|4k)\b/g,'').replace(/[^a-z0-9]/g,'');}
const aliases={bbcworld:'bbcworldnews',discoverytheater:'discoveryhdtheater',e:'eentertainmenttelevision',history:'historychannel',tcm:'tcmturnerclassic',travelboxbrasil:'travelboxbrazil',tvaparecida:'tvaparecidaaberta',universaltv:'universalchannel',warner:'warnerchannel'};
export function usable(row,now){return row&&Number.isFinite(row.sourceUpdatedAt)&&now-row.sourceUpdatedAt<72*3600000&&Array.isArray(row.programmes)&&row.programmes.some(p=>Number.isFinite(p.start)&&p.start>now-6*3600000&&(p.end==null||p.end>now));}
export function restoreGuides(targets,previous,alternative,now){
 const rows=[],replaced=[],missing=[];
 for(const channel of targets){const current=previous.find(x=>x.id===channel.id);if(usable(current,now)&&now-current.sourceUpdatedAt<30*3600000){rows.push(current);continue;}
  const key=nameKey(channel.name),matches=alternative.filter(x=>{const candidate=nameKey(x.name);return candidate===key||candidate===aliases[key];}).filter(x=>usable(x,now));
  if(matches.length===1){const source=matches[0];rows.push({...source,id:channel.id,name:channel.name,sourceName:'MeuGuia.tv',stale:false});replaced.push(channel.id);}
  else if(usable(current,now))rows.push({...current,stale:true});else missing.push(channel.id);
 }return {rows,replaced,missing};
}
