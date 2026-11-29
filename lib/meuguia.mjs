const ORIGIN='https://meuguia.tv';
export const CATEGORIES=['Filmes','Series','Esportes','Infantil','Variedades','Documentarios','Noticias','Aberta'];
const HOUR=3600000,ZONE='America/Sao_Paulo';
const formatter=new Intl.DateTimeFormat('en-CA',{timeZone:ZONE,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function parts(now){return Object.fromEntries(formatter.formatToParts(new Date(now)).filter(p=>p.type!=='literal').map(p=>[p.type,Number(p.value)]));}
function stamp(year,month,day,hour,minute){let local=Date.UTC(year,month-1,day,hour,minute),guess=local+3*HOUR;for(let n=0;n<2;n++){const p=parts(guess);guess+=local-Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute);}return guess;}
function clean(html){return String(html).replace(/<!--[^]*?-->/g,'').replace(/<(script|style)\b[^>]*>[^]*?<\/\1>/gi,'');}
export function plain(html){return html.replace(/<[^>]*>/g,' ').replace(/&(?:#(x[\da-f]+|\d+)|([a-z]+));/gi,(all,num,name)=>{if(num){let code=num[0].toLowerCase()==='x'?parseInt(num.slice(1),16):Number(num);return code>0&&code<=0x10ffff?String.fromCodePoint(code):'';}return({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',ndash:'–',mdash:'—'})[name.toLowerCase()]??all;}).replace(/\s+/g,' ').trim();}
export function nameKey(name){return String(name).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/\b(?:hd|sd|fhd|uhd|4k|1080p|720p|h264|h265|hevc)\b/g,'').replace(/[^a-z0-9]/g,'');}
const ALIASES={sonychannel:'sony',discoverychannel:'discovery',axnchannel:'axn',bandnews:'bandnews',globonews:'globonews',cartoonnetwork:'cartoonnetwork',eentertainment:'eentertainmenttelevision',disneychannel:'disney'};
function finish(list){list.sort((a,b)=>a.start-b.start);const unique=list.filter((p,n)=>!n||p.start!==list[n-1].start);return unique.map((p,n)=>({...p,end:unique[n+1]?.start??null}));}
export function parseCategory(html,now=Date.now()){
 const today=parts(now),channels=[];html=clean(html);
 for(const a of html.matchAll(/<a\b[^>]*href=["']\/programacao\/canal\/([A-Z0-9_-]+)["'][^>]*>([^]*?)<\/a>/gi)){
  const name=plain(a[2].match(/<h2\b[^>]*>([^]*?)<\/h2>/i)?.[1]||'');if(!name)continue;const shows=[];let previous=0;
  for(const row of a[2].matchAll(/<h3\b[^>]*>([^]*?)<\/h3>/gi)){
   const time=row[1].match(/<strong[^>]*>(\d{2}):(\d{2})<\/strong>/i);if(!time)continue;const hour=+time[1],minute=+time[2];if(hour>23||minute>59)continue;
   const title=plain(row[1].replace(/<strong[^>]*>[^]*?<\/strong>/i,''));if(!title)continue;let start=stamp(today.year,today.month,today.day,hour,minute);
   if(!shows.length&&start>now)start-=24*HOUR;while(previous&&start<=previous)start+=24*HOUR;previous=start;shows.push({title,start,category:''});
  }
  if(shows.length)channels.push({id:a[1].toUpperCase(),name,source:ORIGIN+'/programacao/canal/'+a[1].toUpperCase(),programmes:finish(shows)});
 }
 if(!channels.length)throw Error('A fonte não retornou uma grade de canais reconhecida.');return channels;
}
export function parseChannel(html,now=Date.now()){
 const today=parts(now);let date=null;const programmes=[];html=clean(html);
 for(const row of html.matchAll(/<li\b([^>]*)>([^]*?)<\/li>/gi)){
  if(/\bsubheader\b/i.test(row[1])){const d=plain(row[2]).match(/(\d{1,2})\/(\d{1,2})/);if(d){let year=today.year;const month=+d[2],day=+d[1];if(month<1||month>12||day<1||day>31)continue;let candidate=stamp(year,month,day,12,0);if(candidate-now>180*24*HOUR)year--;else if(now-candidate>180*24*HOUR)year++;date={year,month,day};}continue;}
  if(!date)continue;const time=row[2].match(/<div\b[^>]*class=["'][^"']*\btime\b[^"']*["'][^>]*>\s*(\d{2}):(\d{2})\s*<\/div>/i);if(!time||+time[1]>23||+time[2]>59)continue;
  const title=plain(row[2].match(/<h2\b[^>]*>([^]*?)<\/h2>/i)?.[1]||''),category=plain(row[2].match(/<h3\b[^>]*>([^]*?)<\/h3>/i)?.[1]||'');if(!title)continue;
  programmes.push({title,category,start:stamp(date.year,date.month,date.day,+time[1],+time[2])});
 }
 const result=finish(programmes).filter(p=>(p.end??p.start)>=now-6*HOUR&&p.start<now+72*HOUR);if(!result.length)throw Error('A fonte não retornou horários válidos para este canal.');return result;
}
const escape=value=>String(value).replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'})[c]);
const xmlTime=time=>new Date(time).toISOString().slice(0,19).replace(/[-:T]/g,'')+' +0000';
export function xmltv(channels){return '<?xml version="1.0" encoding="UTF-8"?>\n<tv source-info-name="MeuGuia.tv" source-info-url="https://meuguia.tv" generator-info-name="CGTV+">\n'+channels.map(c=>'<channel id="meuguia:'+escape(c.id)+'"><display-name>'+escape(c.name)+'</display-name>'+Object.entries(ALIASES).filter(([alias,value])=>value===nameKey(c.name)).map(([alias])=>'<display-name>'+escape(alias)+'</display-name>').join('')+'</channel>').join('\n')+'\n'+channels.flatMap(c=>c.programmes.map(p=>'<programme channel="meuguia:'+escape(c.id)+'" start="'+xmlTime(p.start)+'"'+(p.end?' stop="'+xmlTime(p.end)+'"':'')+'><title lang="pt">'+escape(p.title)+'</title>'+(p.category?'<category lang="pt">'+escape(p.category)+'</category>':'')+'</programme>')).join('\n')+'\n</tv>'}
