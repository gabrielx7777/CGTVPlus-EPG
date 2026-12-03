import fs from 'node:fs/promises';import {spawn} from 'node:child_process';import {restoreGuides} from '../lib/fallback.mjs';import {xmltv} from '../lib/guiadetv.mjs';
async function run(file){const child=spawn(process.execPath,[file],{stdio:'inherit'});return await new Promise((resolve,reject)=>{child.once('error',reject);child.once('exit',code=>resolve(code===0));});}
if(await run('scripts/collect-guiadetv.mjs'))process.exit(0);
console.warn('Guia de TV indisponível nesta coleta. Restaurando a rotina anterior do MeuGuia.');
if(!await run('scripts/collect.mjs'))throw Error('As duas fontes falharam; programação existente preservada.');
const folder='data/guiadetv',index=JSON.parse(await fs.readFile(folder+'/channels.json','utf8')),previous=[],alternative=[],now=Date.now();
for(const row of index.channels)try{previous.push(JSON.parse(await fs.readFile(folder+'/channels/'+row.id+'.json','utf8')));}catch{}
const other=JSON.parse(await fs.readFile('data/channels.json','utf8'));for(const row of other.channels)try{alternative.push(JSON.parse(await fs.readFile('data/channels/'+row.id+'.json','utf8')));}catch{}
const result=restoreGuides(index.channels,previous,alternative,now);if(result.rows.length<50)throw Error('Poucas grades utilizáveis; índice anterior preservado.');
for(const row of result.rows)await fs.writeFile(folder+'/channels/'+row.id+'.json',JSON.stringify(row));
await fs.writeFile(folder+'/channels.json',JSON.stringify({source:'https://www.guiadetv.com',sourceUpdatedAt:now,timeZone:'America/Sao_Paulo',channels:result.rows.map(({id,name,source})=>({id,name,source}))}));
await fs.writeFile(folder+'/guide.xml',xmltv(result.rows));
const status={source:'https://www.guiadetv.com',fallbackSource:'https://meuguia.tv',sourceUpdatedAt:now,channels:result.rows.length,fresh:result.rows.filter(x=>!x.stale&&now-x.sourceUpdatedAt<30*3600000).length,programmes:result.rows.reduce((n,c)=>n+c.programmes.length,0),restoredChannels:result.replaced,unavailableChannels:result.missing};
await fs.writeFile(folder+'/status.json',JSON.stringify(status,null,2));console.log(JSON.stringify(status));
