const fs=require('fs'); global.window=global;
for (const f of ['engine/manseryeok.js','engine/tables.js','engine/chart.js']) eval(fs.readFileSync(f,'utf8'));
const cands=[
 [1994,5,12],[1991,9,8],[1996,11,3],[1990,3,21],[1993,7,14],
 [1995,2,26],[1992,10,9],[1989,6,17],[1997,8,5],[1998,12,11],
 [1994,2,8],[1991,4,16],[1996,6,23],[1990,9,2],[1993,12,18]
];
for (const [y,m,d] of cands){
  const c=NyangDomain.chart({year:y,month:m,day:d,hourIdx:null,calendar:'solar'});
  console.log(`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`, c.pillars.year.ko+c.pillars.month.ko+c.pillars.day.ko, c.dayMasterName, c.dayMasterHanja, JSON.stringify(c.counts));
}
