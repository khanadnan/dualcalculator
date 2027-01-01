import test from 'node:test';
import assert from 'node:assert/strict';
import {tools,calculate,num} from '../v2/catalog.js';
import {guides} from '../v2/guides.js';
import {evaluateExpression,formatNumber} from '../src/engine.js';
import {normalizeMathText} from '../src/safepaste.js';
const bySlug=Object.fromEntries(tools.map(t=>[t.slug,t]));
const close=(actual,expected)=>typeof expected==='number'?assert.ok(typeof actual==='number'&&Math.abs(actual-expected)<=1e-9*Math.max(Math.abs(expected),1e-12),actual+' != '+expected):assert.equal(actual,expected);
const check=(slug,inputs,expected)=>{const rows=calculate(bySlug[slug],inputs);assert.equal(rows.length,expected.length,slug);rows.forEach((r,j)=>close(r.value,expected[j]));return rows};
const cases={
 'percentage-calculator':[[25,80,'of'],[20]],
 'percentage-increase-calculator':[[50,60],[20]],
 'percentage-decrease-calculator':[[50,35],[30]],
 'percentage-difference-calculator':[[10,30],[100]],
 'fraction-calculator':[[2,3,4,5,'/'],['5 / 6']],
 'decimal-calculator':[[-0.125],['-1 / 8']],
 'ratio-calculator':[[42,56],['3 : 4']],
 'average-calculator':[['-5, 5, 12'],[4]],
 'median-calculator':[['9, 3, 1, 5, 7'],[5]],
 'square-root-calculator':[[144],[12]],
 'cube-root-calculator':[[-64],[-4]],
 'exponent-calculator':[[2,-3],[.125]],
 'algebra-calculator':[[3,2,-7],[-3]],
 'quadratic-equation-calculator':[[1,-2,1],[1,1]],
 'standard-deviation-calculator':[['1, 2, 3','sample'],[1]],
 'probability-calculator':[[3,8],[37.5]],
 'rounding-calculator':[[1.005,2],[1.01]],
 'random-number-generator':[[7,7],[7]],
 'factorial-calculator':[[0],[1]],
 'gcd-calculator':[[81,27],[27]],
 'lcm-calculator':[[15,20],[60]],
 'uk-salary-calculator':[[50000,'rUK','2','yes'],[35924.25,2993.6875,7486,2994.4,3595.35]],
 'income-tax-calculator':[[30000,'scotland'],[3451.07]],
 'national-insurance-calculator':[[60000],[3210.6]],
 'student-loan-calculator':[[35000,'4'],[108.45,9.0375]],
 'hourly-to-salary-calculator':[[12,20,50],[12000,240]],
 'overtime-calculator':[[20,3,2],[120]],
 'mortgage-calculator':[[120000,60000,0,5],[1000,0,60000]],
 'loan-calculator':[[1200,0,1],[100,0,1200]],
 'interest-calculator':[[400,10,2],[80,480]],
 'compound-interest-calculator':[[1000,10,2,'1'],[1210,210]],
 'savings-calculator':[[500,100,0,6],[1100,0]],
 'vat-calculator':[[105,'5','remove'],[105,5,100]],
 'discount-calculator':[[80,25],[60,20]],
 'tip-calculator':[[100,20,3],[40,20,120]],
 'inflation-calculator':[[100,-10,2],[81]],
 'stamp-duty-calculator':[[300000,'additional'],[20000]],
 'pension-calculator':[[5000,100,0,10],[17000]],
 'break-even-calculator':[[101,11,1],[11]],
 'profit-margin-calculator':[[80,100],[-25,-20]],
 'markup-calculator':[[40,60],[50]],
 'zakat-calculator':[[1000,500,0,800,200,500,600],[50,2000]],
 'gold-zakat-calculator':[[100,90,100,'87.48'],[225,9000,8748]],
 'silver-zakat-calculator':[[700,100,2,'612.36'],[35,1400,1224.72]],
 'zakat-on-savings-calculator':[[1000,250,500,"GBP"],[18.75]],
 'business-zakat-calculator':[[1000,500,500,400,500,"GBP"],[40]],
 'zakat-al-fitr-calculator':[[5,6,'GBP'],[30]],
 'fidya-calculator':[[3,7,'GBP'],[21]],
 'kaffarah-calculator':[[60,5,'GBP'],[300]],
 'age-calculator':[['2004-02-29','2005-02-28'],[0,365]],
 'date-difference-calculator':[['2024-03-01','2024-02-28'],[-2]],
 'days-between-dates-calculator':[['2024-02-28','2024-03-01','inclusive'],[3,0,3]],
 'working-days-calculator':[['2026-01-02','2026-01-05'],[2]],
 'time-calculator':[[1,50,0,20],[130,13/6]],
 'hours-calculator':[[22,6,45],[7.25]],
 'countdown-calculator':[['2026-12-31','2027-01-01'],[1]],
 'week-number-calculator':[['2021-01-01'],[53,2020]],
 'birthday-calculator':[['2000-02-29','2025-02-28'],[1,'2025-03-01']],
 'time-zone-converter':[['2026-07-01',12,0,'Europe/London'],['1 Jul 2026, 13:00']],
 'hijri-date-converter':[['2026-01-01'],['12 Rajab 1447 AH']],
 'pregnancy-due-date-calculator':[['2024-01-01',30],['2024-10-09']],
 'pregnancy-week-calculator':[['2026-01-01','2026-01-18'],[2,3]],
 'running-pace-calculator':[[4,30,'mi'],[7.5]],
 'bmi-calculator':[[80,200],[20]],
 'gpa-calculator':[['4, 2','1, 3'],[2.5]],
 'grade-calculator':[[42,60],[70]],
 'final-exam-calculator':[[80,50,90],[100,'Achievable']],
 'weighted-average-calculator':[['10, 20','1, 3'],[17.5]],
 'exam-percentage-calculator':[[8,2],[80]],
 'university-grade-calculator':[['50, 80','10, 20'],[70]],
 'fuel-cost-calculator':[[300,5,2],[30,15]],
 'mileage-calculator':[[300,30],[10,10]],
 'electricity-cost-calculator':[[500,4,10,.3],[6,20]],
 'gas-cost-calculator':[[200,.1,.5,20],[30]],
 'split-bill-calculator':[[99,3],[33]],
 'recipe-calculator':[[100,4,10],[250]],
 'paint-calculator':[[30,5,3],[18]],
 'flooring-calculator':[[4,3,25],[15]],
 'tile-calculator':[[1,30,30,0],[12]],
 'concrete-calculator':[[2,3,20],[1.2]],
 'wallpaper-calculator':[[21,5,0],[5]],
 'area-calculator':[['circle',2,''],[4*Math.PI]],
 'volume-calculator':[['cylinder',2,'',3],[12*Math.PI]],
 'length-converter':[[1,'mi','m'],[1609.344]],
 'weight-converter':[[16,'oz','lb'],[1]],
 'speed-converter':[[60,'mph','m/s'],[26.8224]],
 'volume-converter':[[2,'UK gal','L'],[9.09218]],
 'area-converter':[[1,'acre','m²'],[4046.8564224]],
 'data-storage-converter':[[1,'GB','MB'],[1000]],
 'pressure-converter':[[1,'atm','Pa'],[101325]],
 'energy-converter':[[1,'Wh','J'],[3600]],
 'kg-to-lbs':[[.45359237],[1]],
 'cm-to-inches':[[25.4],[10]],
 'miles-to-km':[[10],[16.09344]],
 'cooking-converter':[[3,'US tsp','US tbsp'],[1]],
 'power-converter':[[1,'MW','kW'],[1000]],
 'time-unit-converter':[[2,'weeks','days'],[14]],
 'angle-converter':[[.25,'turns','degrees'],[90]],
 'frequency-converter':[[1.5,'GHz','MHz'],[1500]],
 'temperature-converter':[[32,'F','K'],[273.15]],
 'celsius-to-fahrenheit':[[-40],[-40]],
 'currency-converter':[[80,1.5],[120]],
 'roi-calculator':[[100,75],[-25]],
 'roas-calculator':[[200,50],[4]],
 'cpm-calculator':[[60,3000],[20]],
 'cpc-calculator':[[45,150],[.3]],
 'conversion-rate-calculator':[[25,200],[12.5]],
 'freelance-rate-calculator':[[30000,6000,1200],[30]],
 'amazon-fba-calculator':[[100,35,15,5],[45,20,45]],
 'ebay-fee-calculator':[[50,40,20,2],[-2,12,-4]],
 'etsy-fee-calculator':[[40,10,5,1],[27,3,67.5]],
 'tiktok-shop-fee-calculator':[[20,5,10,1],[12,3,60]],
 'import-duty-calculator':[[200,10,20,30,"GB"],[70,20,50]],
 'revenue-calculator':[[25,4],[100]],
 'profit-calculator':[[100,150],[-50]],
 'percentage-of-total-calculator':[[15,60],[25]],
 'reverse-percentage-calculator':[[75,-25],[100]],
 'proportion-calculator':[[4,6,10],[15]],
 'pythagorean-calculator':[[5,12],[13]],
 'logarithm-calculator':[[8,2],[3]],
 'slope-calculator':[[1,2,3,1],[-.5]],
 'distance-calculator':[[1,1,4,5],[5]],
 'permutation-calculator':[[6,3],[120]],
 'combination-calculator':[[6,3],[20]]
};
test('complete guide and independent test coverage for each calculator',()=>{
 assert.deepEqual(Object.keys(cases).sort(),tools.map(t=>t.slug).sort());
 assert.deepEqual(Object.keys(guides).sort(),[...tools.map(t=>t.slug),'calculator','scientific-calculator','islamic-calendar'].sort());
 for(const [slug,steps] of Object.entries(guides)){assert.ok(steps.length>=2&&steps.length<=4,slug);assert.ok(steps.every(s=>s.length<=180),slug)}
});
for(const [slug,[inputs,expected]] of Object.entries(cases))test('independent outcome: '+slug,()=>check(slug,inputs,expected));
for(const t of tools)test('validate inputs: '+t.slug,()=>{
 const initial=t.fields.map(f=>f.value);
 for(let j=0;j<t.fields.length;j++){
  const f=t.fields[j],bad=[null,''];
  if(f.type==='select')bad.push('__invalid__');
  if(f.type==='number'){bad.push('not a number',Infinity);if(f.min!==undefined)bad.push(f.min-1);if(f.max!==undefined)bad.push(f.max+1);if(f.step===1)bad.push(f.value+.5)}
  if(f.type==='date')bad.push('2026-02-30','0000-01-01','not a date');
  for(const v of bad){const values=[...initial];values[j]=v;assert.throws(()=>calculate(t,values),t.slug+' '+f.label+' accepted '+v)}
 }
});
test('alternate modes and boundary calculations',()=>{
 for(const [inputs,expected] of [[[25,200,'share'],[12.5]],[[40,20,'whole'],[200]],[[0,100,'of'],[0]]])check('percentage-calculator',inputs,expected);
 for(const [op,expected] of [['+','5 / 6'],['-','-1 / 6'],['*','1 / 6']])check('fraction-calculator',[1,3,1,2,op],[expected]);
 check('algebra-calculator',[0,1,1],['Infinitely many solutions']);check('algebra-calculator',[0,1,2],['No solution']);
 check('quadratic-equation-calculator',[1,0,1],['0 ± 1i']);
 check('slope-calculator',[1,2,1,2],['Undefined (same point)']);
 check('slope-calculator',[1,2,1,3],['Undefined (vertical line)']);
 check('rounding-calculator',[-1.005,2],[-1.01]);check('rounding-calculator',[1.2345,3],[1.235]);
 check('tile-calculator',[1e-9,100,100,0],[1]);check('wallpaper-calculator',[1e-9,100,0],[1]);
 check('stamp-duty-calculator',[39999,'additional'],[0]);check('stamp-duty-calculator',[40000,'additional'],[2000]);
 check('stamp-duty-calculator',[500000,'first'],[10000]);check('stamp-duty-calculator',[500001,'first'],[15000.05]);
 check('income-tax-calculator',[100000,'rUK'],[27432]);check('income-tax-calculator',[125140,'rUK'],[42516]);check('income-tax-calculator',[100001,'rUK'],[27432.6]);
 check('vat-calculator',[100,'0','add'],[100,0,100]);check('vat-calculator',[120,'20','remove'],[120,20,100]);
 check('final-exam-calculator',[90,20,50],[0,'Target already met']);check('final-exam-calculator',[50,20,100],[300,'Not achievable with these inputs']);
 check('area-calculator',['triangle',4,3],[6]);check('volume-calculator',['box',2,3,4],[24]);
 check('temperature-converter',[0,'K','C'],[-273.15]);check('temperature-converter',[-40,'C','F'],[-40]);
 check('working-days-calculator',['2026-01-03','2026-01-03'],[0]);
 for(const [slug,inputs] of [
 ['percentage-calculator',[1,0,'share']],['fraction-calculator',[1,2,0,1,'/']],['decimal-calculator',[.1234567]],['probability-calculator',[7,6]],['logarithm-calculator',[10,1]],['standard-deviation-calculator',['1','sample']],['random-number-generator',[2,1]],['mortgage-calculator',[10,11,5,2]],['hours-calculator',[9,10,61]],['mileage-calculator',[0,1]],['temperature-converter',[-1,'K','C']],['gpa-calculator',['4,3','1']],['combination-calculator',[2,3]],['permutation-calculator',[2,3]],['exam-percentage-calculator',[0,0]],['average-calculator',['0x10, 2']]
 ])assert.throws(()=>calculate(bySlug[slug],inputs),slug);
});
test('all converter unit pairs round trip',()=>{
 for(const t of tools.filter(t=>t.category==='Converters'&&t.fields.length===3)){
  const units=Object.keys(t.fields[1].options);
  for(const from of units)for(const to of units){
   const value=t.slug==='temperature-converter'?300:17;
   const [r]=calculate(t,[value,from,to]);const [back]=calculate(t,[r.value,to,from]);close(back.value,value);
  }
 }
});
test('scientific calculator syntax, trig domains, signs, formatting and paste',()=>{
 const E=(x,m='DEG')=>evaluateExpression(normalizeMathText(x),{angleMode:m,ansValue:3});
 for(const [expr,expected] of [['2^3^2',512],['2^-3',.125],['-2^2',-4],['(-2)^2',4],['3!!',null],['sin(180)',0],['cos(90)',0],['tan(45)',1],['sin(30)',.5],['asin(0.5)',30],['ln(e)',1],['log(1000)',3],['2+ +3',5],['√9 × 3 − 2',7],['1,234 + 1',1235],['1,5+1',2.5],['1e-13*2',2e-13],['ANS+2',5]]){
  if(expected===null)assert.throws(()=>E(expr));else close(E(expr),expected);
 }
 close(E('sin(pi/2)','RAD'),1);close(E('atan(1)','RAD'),Math.PI/4);
 for(const expr of ['1 2+','2(3)','sin 30','sin()','1+','2*/3','tan(90)','tan(-270)','sqrt(-1)','1/0','log(0)','1.2.3','2^','(1+2','1+2)','2 3','1,2,3'])assert.throws(()=>E(expr),expr);
 assert.throws(()=>E('tan(pi/2)','RAD'));assert.equal(formatNumber(1e-13),'1e-13');assert.equal(num(1e-13),'1e-13');
});
