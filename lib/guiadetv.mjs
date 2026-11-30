export const ORIGIN='https://www.guiadetv.com';
export const CATEGORIES=['filmes-e-series','documentarios','esportes','infantil','tv-aberta','noticias','variedades'];
export function plain(text){return String(text).replace(/<[^>]+>/g,' ').replace(/&(?:amp|quot|apos|nbsp|lt|gt);|&#(\d+);/gi,(m,n)=>n?String.fromCodePoint(Number(n)):({'&amp;':'&','&quot;':'"','&apos;':"'",'&nbsp;':' ','&lt;':'<','&gt;':'>'}[m.toLowerCase()]||m)).replace(/\s+/g,' ').trim();}
export function parseChannels(html){const channels=[];for(const m of html.matchAll(/<a\b[^>]*href=["'](?:https:\/\/www\.guiadetv\.com)?\/canal\/([a-z0-9-]+)["'][^>]*>([^]*?)<\/a>/gi)){const name=plain(m[2]),id=m[1].toUpperCase().replaceAll('-','_');if(name&&/^[A-Z0-9_]{1,30}$/.test(id))channels.push({id,name,source:ORIGIN+'/canal/'+m[1]});}return channels;}
export function parseProgrammes(html){
 const found=new Map();for(const m of html.matchAll(/<time\b[^>]*datetime=["']([^"']+)["'][^>]*>[^]*?<\/time>([^]*?)(?=<time\b|$)/gi)){
  const start=Date.parse(m[1]);const title=plain(m[2].match(/<a\b[^>]*href=["']\/programa\/[^"']+["'][^>]*>([^]*?)<\/a>/i)?.[1]||'');if(!Number.isFinite(start)||!title)continue;
  const duration=plain(m[2].match(/<span\b[^>]*>([^]*?)<\/span>/i)?.[1]||''),time=duration.match(/^(?:(\d+)h)?(?:(\d+)min)?$/),minutes=time?Number(time[1]||0)*60+Number(time[2]||0):0;
  found.set(start+'|'+title,{title:title.slice(0,512),start,end:minutes>0?start+minutes*60000:null,category:''});
 }
 // JSON-LD also supplies precise ending times when an HTML duration is absent.
 for(const script of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([^]*?)<\/script>/gi))try{const data=JSON.parse(script[1]);for(const row of data.broadcastEvent||[]){const start=Date.parse(row.startDate),end=Date.parse(row.endDate),title=plain(row.name||'');if(title&&Number.isFinite(start)&&Number.isFinite(end)&&end>start)found.set(start+'|'+title,{title:title.slice(0,512),start,end,category:''});}}catch{}
 const list=[...found.values()].sort((a,b)=>a.start-b.start);for(let n=0;n<list.length-1;n++)if(!list[n].end&&list[n+1].start>list[n].start)list[n].end=list[n+1].start;if(!list.length)throw Error('No published programmes found');return list.slice(0,600);
}
const escape=x=>String(x).replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]));
const time=x=>new Date(x).toISOString().slice(0,19).replace(/[-:T]/g,'')+' +0000';
export function xmltv(channels){return '<?xml version="1.0" encoding="UTF-8"?>\n<tv source-info-name="Guia de TV" source-info-url="'+ORIGIN+'" generator-info-name="CGTV+">\n'+channels.map(c=>'<channel id="guiadetv:'+escape(c.id)+'"><display-name>'+escape(c.name)+'</display-name></channel>').join('\n')+'\n'+channels.flatMap(c=>c.programmes.map(p=>'<programme channel="guiadetv:'+escape(c.id)+'" start="'+time(p.start)+'"'+(p.end?' stop="'+time(p.end)+'"':'')+'><title lang="pt">'+escape(p.title)+'</title></programme>')).join('\n')+'\n</tv>';}
