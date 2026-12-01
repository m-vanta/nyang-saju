const fs=require('fs');
global.window=global;
for (const f of ['engine/manseryeok.js','engine/tables.js','engine/chart.js']) eval(fs.readFileSync(f,'utf8'));
for (const [y,m,d,h] of [[1990,1,23,6],[1992,5,3,2],[1996,10,21,8]]) {
const c = NyangDomain.chart({year:y,month:m,day:d,hourIdx:h,calendar:'solar',gender:'여성'});
console.log(c.pillars.year.ko, c.pillars.month.ko, c.pillars.day.ko, c.pillars.hour&&c.pillars.hour.ko, '|', c.dayMasterName, c.dayMasterHanja, '|', JSON.stringify(c.counts), 'dom',c.dominant,'min',c.tiedMin);
}
const c = NyangDomain.chart({year:1990,month:1,day:23,hourIdx:null,calendar:'solar',gender:'여성'});
console.log('nohour', c.pillars.year.ko, c.pillars.month.ko, c.pillars.day.ko, c.dayMasterHanja, JSON.stringify(c.counts), c.flags.hourUnknown);
