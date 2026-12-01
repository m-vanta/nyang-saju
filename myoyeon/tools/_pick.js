const fs=require('fs'); global.window=global;
for (const f of ['engine/manseryeok.js','engine/tables.js','engine/chart.js']) eval(fs.readFileSync(f,'utf8'));
const want={목:2,화:2,토:2,금:2,수:2};
const out={};
const ages={1989:37,1990:36,1991:35,1992:34,1993:33,1994:32,1995:31,1996:30,1997:29,1998:28};
for (let y=1989;y<=1998;y++){
 for (let m=1;m<=12;m++){
  for (const d of [7,13,19,25]){
   const c=NyangDomain.chart({year:y,month:m,day:d,hourIdx:null,calendar:'solar'});
   const e=c.dayMasterElem;
   if(!out[e]) out[e]=[];
   if(out[e].length<14) out[e].push(`${y}-${String(m).padStart(2,'0')}-${d} ${c.pillars.day.ko} ${e} (${c.dayMasterHanja})`);
  }
 }
}
for(const k in out) console.log(k, out[k].slice(0,10).join(' | '));
