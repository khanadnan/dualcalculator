import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tools } from '../v2/catalog.js';
test('generated static catalogue, canonical URLs, assets, links and sitemap',()=>{
 execFileSync(process.execPath,['scripts/build.js']);
 const files=readdirSync('dist',{recursive:true}).filter(x=>x.endsWith('.html'));
 assert.equal(files.length,143);
 const sitemap=readFileSync('dist/sitemap.xml','utf8');
 const urls=Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g),m=>m[1]);
 assert.equal(urls.length,new Set(urls).size);
 const titles=new Set();
 for(const file of files){
  const html=readFileSync('dist/'+file,'utf8');
  assert.equal((html.match(/<h1(?:\s|>)/g)||[]).length,1,file);
  const path=file==='index.html'?'/':'/'+file.slice(0,-5);
  assert.ok(html.includes('rel="canonical" href="https://duocalc.com'+path+'"'),file);
  assert.ok(html.includes('property="og:url" content="https://duocalc.com'+path+'"'),file);
  const title=html.match(/<title>(.*?)<\/title>/)[1];assert.ok(!titles.has(title),title);titles.add(title);
  assert.equal(urls.includes('https://duocalc.com'+path),!html.includes('content="noindex, follow"'),file);
  for(const match of html.matchAll(/(?:href|src)="(\/[^"#?]*)"/g)){
   const target=match[1];const dest=target==='/'?'dist/index.html':'dist'+target;
   assert.ok(existsSync(dest)||existsSync(dest+'.html'),file+' broken link '+target);
  }
  for(const match of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g))JSON.parse(match[1]);
 }
 for(const slug of [...tools.map(t=>t.slug),'calculator','scientific-calculator']){
   const html=readFileSync('dist/'+slug+'.html','utf8');
   const guide=html.match(/<section class="usage-guide"[^>]*>(.*?)<\/section>/s);
   assert.ok(guide,slug+' missing guide');
   assert.ok(guide[1].includes('How to use this calculator'),slug);
   const steps=guide[1].match(/<li>/g)||[];assert.ok(steps.length>=2&&steps.length<=4,slug);
 }
 const zakat=readFileSync('dist/zakat-calculator.html','utf8');
 const version=zakat.match(/src="\/assets\/([a-f0-9]{12})\/client\.js"/)?.[1];
 assert.ok(version,'client asset version missing');
 assert.ok(zakat.includes('/assets/'+version+'/styles.css'));
 assert.ok(readFileSync('dist/assets/'+version+'/client.js','utf8').includes('./zakat-ui.js'));
 assert.ok(readFileSync('dist/assets/'+version+'/zakat-ui.js','utf8').includes('./zakat.js'));
 assert.ok(zakat.includes('id="zakat-form"'));
 assert.ok(zakat.includes('id="gold-quote"'));
 assert.ok(zakat.includes('name="goldGrams"'));
 assert.ok(zakat.includes('name="silverGrams"'));
 assert.ok(zakat.includes('https://gold-api.com/assets/gold'));
 assert.ok(zakat.includes('Rates By Exchange Rate API'));
 for(const metal of ['gold','silver']){
  const html=readFileSync('dist/'+metal+'-zakat-calculator.html','utf8');
  assert.ok(html.includes('data-specialist="'+metal+'"'));
  assert.ok(html.includes('name="'+metal+'Grams"'));
  assert.ok(html.includes('name="'+metal+'Price"'));
  assert.ok(html.includes('id="metal-refresh"'));
  const other=metal==='gold'?'silver':'gold';
  assert.ok(html.includes('id="'+metal+'-quote-tola"'));
  assert.ok(!html.includes('id="'+other+'-quote"'));
  assert.ok(!html.includes('https://gold-api.com/assets/'+other));
  assert.ok(html.includes('name="'+metal+'WeightUnit"'));
  assert.ok(html.includes('name="'+metal+'PriceUnit"'));
  assert.ok(html.includes('1 tola = 11.6638 grams'));
  assert.ok(html.includes('name="nisabUnit"'));
  assert.ok(zakat.includes('id="'+metal+'-quote-tola"'));
  assert.ok(zakat.includes('name="'+metal+'WeightUnit"'));
 }
 assert.ok(readFileSync('dist/assets/'+version+'/zakat-ui.js','utf8').includes('./metal-prices.js'));

 assert.ok(zakat.includes('id="zakat-currency"'));
 assert.ok(zakat.includes('<option value="PKR">'));
 assert.ok(zakat.includes('<option value="gold"'));
 assert.ok(zakat.includes('name="nisabInput" required'));
 assert.ok(!zakat.includes('value="5000"'));
 assert.ok(zakat.includes('id="zakat-results" aria-live="polite"'));
 for(const file of ['client.js','theme.js','styles.css','zakat.js','zakat-ui.js','metal-prices.js','catalog.js','engine.js','safepaste.js'])assert.ok(existsSync('dist/assets/'+version+'/'+file));
 assert.ok(existsSync('dist/404.html'));assert.ok(sitemap.includes('https://duocalc.com/percentage-calculator'));
 assert.ok(sitemap.includes('https://duocalc.com/calculator'));assert.ok(readFileSync('dist/robots.txt','utf8').includes('https://duocalc.com/sitemap.xml'));
});

