import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tools } from '../v2/catalog.js';
import { seo, categoryContent, marketplaceSources, topics } from '../v2/seo.js';
test('generated static catalogue, canonical URLs, assets, links and sitemap',()=>{
 execFileSync(process.execPath,['scripts/build.js']);
 const files=readdirSync('dist',{recursive:true}).filter(x=>x.endsWith('.html'));
 assert.equal(files.length,144);
 const sitemap=readFileSync('dist/sitemap.xml','utf8');
 const urls=Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g),m=>m[1]);
 assert.equal(urls.length,new Set(urls).size);
 const titles=new Set(), descriptions=new Set();
 for(const file of files){
  const html=readFileSync('dist/'+file,'utf8');
  assert.equal((html.match(/<h1(?:\s|>)/g)||[]).length,1,file);
  const path=file==='index.html'?'/':'/'+file.slice(0,-5);
  assert.ok(html.includes('rel="canonical" href="https://duocalc.com'+path+'"'),file);
  assert.ok(html.includes('property="og:url" content="https://duocalc.com'+path+'"'),file);
  const title=html.match(/<title>(.*?)<\/title>/)[1];assert.ok(!titles.has(title),title);titles.add(title);
  const description=html.match(/<meta name="description" content="([^"]+)"/)?.[1];
  assert.ok(description&&!descriptions.has(description),file+' duplicate or missing description');descriptions.add(description);
  assert.ok(html.includes('property="og:description" content="'+description+'"'),file);
  assert.ok(html.includes('name="twitter:description" content="'+description+'"'),file);
  assert.equal(urls.includes('https://duocalc.com'+path),!html.includes('content="noindex, follow"'),file);
  for(const match of html.matchAll(/(?:href|src)="(\/[^"#?]*)"/g)){
   const target=match[1];const dest=target==='/'?'dist/index.html':'dist'+target;
   assert.ok(existsSync(dest)||existsSync(dest+'.html'),file+' broken link '+target);
  }
  for(const match of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g))JSON.parse(match[1]);
 }
 for(const slug of [...tools.map(t=>t.slug),'calculator','scientific-calculator','islamic-calendar']){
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
 assert.ok(zakat.includes('<option value="PKR" data-flag-region="PK">'));
 assert.ok(zakat.includes('<option value="gold"'));
 assert.ok(zakat.includes('name="nisabInput" required'));
 assert.ok(!zakat.includes('value="5000"'));
 assert.ok(zakat.includes('id="zakat-results" aria-live="polite"'));
 for(const file of ['client.js','theme.js','styles.css','zakat.js','zakat-ui.js','metal-prices.js','catalog.js','engine.js','safepaste.js'])assert.ok(existsSync('dist/assets/'+version+'/'+file));
 assert.ok(existsSync('dist/404.html'));assert.ok(sitemap.includes('https://duocalc.com/percentage-calculator'));
 assert.ok(sitemap.includes('https://duocalc.com/calculator'));assert.ok(readFileSync('dist/robots.txt','utf8').includes('https://duocalc.com/sitemap.xml'));
});


test('all 127 calculator routes have unique, readable SEO content and valid discovery metadata',()=>{
 const base='https://duocalc.com';
 const all=[{slug:'calculator',category:'Math'},{slug:'scientific-calculator',category:'Math'},{slug:'islamic-calendar',category:'Islamic'},...tools];
 const sitemap=readFileSync('dist/sitemap.xml','utf8');
 const urls=Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g),m=>m[1]);
 const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const categoryPath=c=>'/category/'+c.toLowerCase().replace(/ & /g,'-').replaceAll(' ','-');
 const metadata=new Set(), questions=new Set(), answers=new Set();
 const parseGraph=html=>JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'];
 assert.equal(all.length,127);
 assert.deepEqual(Object.keys(seo).sort(),all.map(t=>t.slug).sort());
 assert.equal(urls.length,143);
 assert.ok(!urls.includes(base+'/404'));
 assert.ok(readFileSync('dist/404.html','utf8').includes('content="noindex, follow"'));
 assert.ok(readFileSync('dist/_headers','utf8').includes('X-Robots-Tag: noindex'));
 for(const t of all){
  const {title,description,faqs}=seo[t.slug];
  const html=readFileSync('dist/'+t.slug+'.html','utf8');
  const canonical=base+'/'+t.slug;
  assert.ok(title.length>15&&description.length>70&&description.length<=200,t.slug);
  assert.ok(!metadata.has(description),t.slug);metadata.add(description);
  assert.ok(html.includes('<title>'+esc(title)+' | DuoCalc</title>'),t.slug);
  for(const attr of ['name="description"','property="og:description"','name="twitter:description"'])assert.ok(html.includes(attr+' content="'+esc(description)+'"'),t.slug);
  assert.ok(html.includes('<p>'+esc(description)+'</p>'),t.slug);
  assert.ok(html.includes('content="index, follow"'),t.slug);
  assert.ok(urls.includes(canonical),t.slug);
  assert.ok(faqs.length>=1,t.slug);
  for(const {q,a} of faqs){
   assert.ok(q.length>15&&a.length>45,t.slug);
   assert.ok(!questions.has(q)&&!answers.has(a),t.slug);questions.add(q);answers.add(a);
   assert.ok(html.includes('<summary>'+esc(q)+'</summary><p>'+esc(a)+'</p>'),t.slug);
  }
  const graph=parseGraph(html),app=graph.find(n=>n['@type']==='WebApplication'),webpage=graph.find(n=>n['@type']==='WebPage'),crumb=graph.find(n=>n['@type']==='BreadcrumbList');
  assert.equal(app.description,description,t.slug);
  assert.equal(app.url,canonical,t.slug);
  assert.equal(webpage.mainEntity['@id'],app['@id'],t.slug);
  assert.equal(app.isAccessibleForFree,true);
  assert.deepEqual(crumb.itemListElement.map(x=>x.item),[base+'/',base+'/calculators',base+categoryPath(t.category),canonical],t.slug);
  const section=html.split('<h2>Related calculators</h2>')[1].split('</section>')[0];
  const related=[...section.matchAll(/href="\/([^"]+)"/g)].map(x=>x[1]);
  assert.ok(related.length>=2&&related.length<=4,t.slug);
  assert.equal(related.length,new Set(related).size,t.slug);
  assert.ok(related.every(slug=>slug!==t.slug&&topics.some(group=>group.includes(t.slug)&&group.includes(slug))),t.slug);
  if(marketplaceSources[t.slug]){
   assert.ok(html.includes('Prefilled rates are illustrative, not official platform fees.'),t.slug);
   for(const {url,label} of marketplaceSources[t.slug])assert.ok(html.includes('href="'+esc(url)+'"')&&html.includes(esc(label)),t.slug);
  }
 }
 const home=parseGraph(readFileSync('dist/index.html','utf8'));
 assert.ok(home.some(n=>n['@type']==='WebSite'));assert.ok(home.some(n=>n['@type']==='Organization'));
 for(const [category,[title,description,intro]] of Object.entries(categoryContent)){
  const path=categoryPath(category),html=readFileSync('dist'+path+'.html','utf8');
  assert.ok(html.includes('<title>'+esc(title)+' | DuoCalc</title>'),category);
  assert.ok(html.includes(esc(description))&&html.includes(esc(intro)),category);
  const list=parseGraph(html).find(n=>n['@type']==='ItemList');
  assert.deepEqual(list.itemListElement.map(x=>x.url),all.filter(x=>x.category===category).map(x=>base+'/'+x.slug),category);
 }
 const directory=parseGraph(readFileSync('dist/calculators.html','utf8')).find(n=>n['@type']==='ItemList');
 assert.equal(directory.numberOfItems,127);
 assert.equal(questions.size,136);
 assert.equal(answers.size,136);
});

test('public build contains no personal repository, contact identifiers, local paths or footer sitemap links',()=>{
 const files=readdirSync('dist',{recursive:true}).filter(f=>/\.(html|js|css|svg|xml|txt|json)$/i.test(f));
 const forbidden=[
  /github\.com\/(?:khanadnan|[^/"']+\/dualcalculator)(?:[/"'?#]|$)/i,
  /\b(?:khanadnan|k575)\b/i,
  /(?:mailto:|[\w.+-]+@(?:gmail|hotmail|outlook|yahoo|icloud)\.com)/i,
  /(?:[A-Z]:[\\/]Users[\\/]|\/Users\/|\/home\/|\/workspace\/scratch\/)/i
 ];
 for(const file of files){
  const content=readFileSync('dist/'+file,'utf8');
  for(const pattern of forbidden)assert.ok(!pattern.test(content),file+' contains private identity/contact information');
  if(file.endsWith('.html'))assert.ok(!/<footer>[\s\S]*?href="\/sitemap\.xml"/i.test(content),file+' exposes the XML sitemap in the footer');
 }
 const contact=readFileSync('dist/contact.html','utf8');
 assert.ok(contact.includes('A dedicated DuoCalc support channel is not yet available.'));
 assert.ok(!contact.includes('GitHub'));
 assert.ok(!contact.includes('<form'));
 assert.ok(readFileSync('dist/robots.txt','utf8').includes('Sitemap: https://duocalc.com/sitemap.xml'));
 assert.equal((readFileSync('dist/sitemap.xml','utf8').match(/<loc>/g)||[]).length,143);
});

test('AdSense ownership verification is available without loading advertising scripts',()=>{
 const files=readdirSync('dist',{recursive:true}).filter(f=>f.endsWith('.html'));
 const meta='<meta name="google-adsense-account" content="ca-pub-5293493755134161">';
 assert.equal(files.length,144);
 for(const file of files){
  const html=readFileSync('dist/'+file,'utf8');
  const head=html.split('</head>')[0];
  assert.equal(head.split(meta).length-1,file==='404.html'?0:1,file);
  assert.ok(!html.includes('pagead2.googlesyndication.com/pagead/js/adsbygoogle.js'),file+' loads ads before consent setup');
 }
 assert.equal(readFileSync('dist/ads.txt','utf8'),'google.com, pub-5293493755134161, DIRECT, f08c47fec0942fa0\n');
});

test('priority guides provide accessible worked examples and valid contextual links',async()=>{
 const {featuredGroups,priorityContent}=await import('../v2/priority-content.js');
 const home=readFileSync('dist/index.html','utf8');
 assert.ok(home.includes('id="popular-topics"'));
 const featured=home.split('id="popular-topics"')[1].split('</section>')[0];
 for(const group of featuredGroups){
  assert.ok(featured.includes(group.title));
  for(const [slug] of group.links)assert.ok(featured.includes('href="/'+slug+'"'),slug);
 }
 for(const [slug,guide] of Object.entries(priorityContent)){
  const html=readFileSync('dist/'+slug+'.html','utf8');
  const block=html.match(/<section class="priority-guide"[^>]*>(.*?)<\/section>/s)?.[1];
  assert.ok(block,slug);
  assert.ok(block.includes('<h2 id="priority-title">'));
  for(const [target] of guide.links)assert.ok(block.includes('href="/'+target+'"'),slug+' '+target);
  if(guide.columns){
   assert.ok(block.includes('<table class="guide-table">'));
   assert.equal((block.match(/<th scope="col">/g)||[]).length,guide.columns.length);
   assert.equal((block.match(/<th scope="row">/g)||[]).length,guide.rows.length);
  }
  for(const [url] of guide.sources??[])assert.ok(block.includes('href="'+url+'"'),slug);
 }
 const {calculate,money}=await import('../v2/catalog.js');
 const salary=tools.find(t=>t.slug==='uk-salary-calculator');
 for(const [gross,annual,monthly] of priorityContent['uk-salary-calculator'].rows){
  const result=calculate(salary,[Number(gross.replace(/[^0-9]/g,'')),'rUK','none','no']);
  assert.equal(money(result[0].value),annual);
  assert.equal(money(result[1].value),monthly);
 }
 const percentage=tools.find(t=>t.slug==='percentage-calculator');
 for(const [a,b,mode,expected] of [[15,240,'of',36],[18,60,'share',30],[36,15,'whole',240],[2.5,480,'of',12]])
  assert.equal(calculate(percentage,[a,b,mode])[0].value,expected);
});

test('all sitemap pages are discoverable within two crawlable links from homepage',()=>{
 const sitemap=readFileSync('dist/sitemap.xml','utf8');
 const paths=[...sitemap.matchAll(/<loc>https:\/\/duocalc\.com(.*?)<\/loc>/g)].map(m=>m[1]);
 const known=new Set(paths), reached=new Set(['/']);let frontier=['/'];
 for(let depth=0;depth<2;depth++){
  const next=[];
  for(const path of frontier){
   const html=readFileSync(path==='/'?'dist/index.html':'dist'+path+'.html','utf8');
   for(const m of html.matchAll(/<a\s[^>]*href="(\/[^"#?]*)"/g)){
    const target=m[1];
    if(known.has(target)&&!reached.has(target)){reached.add(target);next.push(target)}
   }
  }
  frontier=next;
 }
 assert.deepEqual(paths.filter(path=>!reached.has(path)),[]);
 assert.equal(reached.size,143);
});

test('international Islamic and import pages expose destination selectors, flags, sources and local currency instructions',()=>{
 for(const slug of ['zakat-calculator','gold-zakat-calculator','silver-zakat-calculator','zakat-on-savings-calculator','business-zakat-calculator','zakat-al-fitr-calculator','fidya-calculator','kaffarah-calculator']){
  const html=readFileSync('dist/'+slug+'.html','utf8');
  for(const [code,flag] of [['PKR','🇵🇰'],['USD','🇺🇸'],['AED','🇦🇪'],['AFN','🇦🇫'],['JPY','🇯🇵']])assert.ok(html.includes('value="'+code+'"')&&html.includes(flag+' '+code),slug);
  assert.match(html,/Choose your currency/);
 }
 const html=readFileSync('dist/import-duty-calculator.html','utf8');
 assert.ok(html.includes('🇦🇺 Australia — AUD'));
 assert.ok(html.includes('🇸🇬 Singapore — SGD'));
 assert.ok(html.includes('id="import-rate-source"'));
 assert.ok(html.includes('id="import-tariff"'));
 assert.ok(html.includes('illustrative example only'));
 assert.ok(html.includes('12 Countries'));
});

test('every calculator form suppresses native popups and retains accessible labels and targeted help',()=>{
 let forms=0;
 for(const tool of tools){
  const html=readFileSync('dist/'+tool.slug+'.html','utf8');
  const form=html.match(/<form[^>]+id="(?:tool-form|zakat-form)"[^>]*>/);
  assert.ok(form,tool.slug);assert.match(form[0],/\bnovalidate\b/,tool.slug);forms++;
  if(form[0].includes('tool-form')){
   for(let j=0;j<tool.fields.length;j++){
    assert.ok(html.includes('for="field-'+j+'"'),tool.slug);
    assert.ok(html.includes('id="field-'+j+'"'),tool.slug);
   }
   assert.ok(html.includes('id="error" class="form-feedback" role="alert"'),tool.slug);
  }
 }
 assert.equal(forms,124);
 const savings=readFileSync('dist/zakat-on-savings-calculator.html','utf8');
 assert.match(savings,/id="field-2"[^>]*data-required-message="Enter your current Nisab threshold\."[^>]*value=""/);
 assert.match(savings,/id="field-2-help"/);
 assert.match(savings,/https:\/\/nzf\.org\.uk\/knowledge\/payment-of-zakat-deductible-liabilities\//);
 assert.match(savings,/https:\/\/nzf\.org\.uk\/knowledge\/todays-nisab-rates\//);
 assert.match(savings,/id="copy-result"[^>]*disabled/);
 const specialist=readFileSync('dist/zakat-calculator.html','utf8');
 assert.match(specialist,/id="help-debts"/);
 assert.match(specialist,/id="zakat-error" class="form-feedback" role="alert"/);
 const version=savings.match(/src="\/assets\/([a-f0-9]{12})\/client\.js"/)[1];
 assert.ok(existsSync('dist/assets/'+version+'/form-validation.js'));
 assert.ok(readFileSync('dist/assets/'+version+'/client.js','utf8').includes("import('./form-validation.js')"));
});

test('graphical flag pickers are connected to all eight monetary Islamic tools and import duty',()=>{
 for(const slug of ['zakat-calculator','gold-zakat-calculator','silver-zakat-calculator','zakat-on-savings-calculator','business-zakat-calculator','zakat-al-fitr-calculator','fidya-calculator','kaffarah-calculator']){
  const html=readFileSync('dist/'+slug+'.html','utf8');
  const select=html.match(/<select[^>]*data-flag-picker="currency"[^>]*>([\s\S]*?)<\/select>/);
  assert.ok(select,slug);
  assert.equal((select[1].match(/data-flag-region=/g)||[]).length,156,slug);
  assert.match(select[1],/value="PKR" data-flag-region="PK"/,slug);
  assert.match(select[1],/value="USD" data-flag-region="US"/,slug);
 }
 const html=readFileSync('dist/import-duty-calculator.html','utf8');
 const select=html.match(/<select[^>]*data-flag-picker="destination"[^>]*>([\s\S]*?)<\/select>/);
 assert.ok(select);assert.equal((select[1].match(/data-flag-region=/g)||[]).length,12);
 const version=html.match(/src="\/assets\/([a-f0-9]{12})\/client\.js"/)[1];
 assert.ok(readFileSync('dist/assets/'+version+'/client.js','utf8').includes('flag-picker.js'));
 assert.ok(existsSync('dist/assets/'+version+'/flag-art.js'));
 assert.ok(existsSync('dist/flag-art-license.txt'));
});

test('colourful design applies category and tool icons to every calculator and catalogue card',()=>{
 const all=[{slug:'calculator',category:'Math'},{slug:'scientific-calculator',category:'Math'},{slug:'islamic-calendar',category:'Islamic'},...tools];
 const cat=c=>c.toLowerCase().replace(/ & /g,'-').replaceAll(' ','-');
 for(const t of all){
  const html=readFileSync('dist/'+t.slug+'.html','utf8');
  assert.ok(html.includes('<main id="content" class="wrap" data-category="'+cat(t.category)+'">'),t.slug);
  assert.match(html,/class="intro-title"><span class="tile-icon" aria-hidden="true"><svg[^>]*aria-hidden="true" focusable="false"/,t.slug);
 }
 for(const category of Object.keys(categoryContent)){
  const slug=cat(category);
  const html=readFileSync('dist/category/'+slug+'.html','utf8');
  assert.ok(html.includes('class="wrap" data-category="'+slug+'"'),category);
  for(const page of ['index','calculators','features']){
   assert.ok(readFileSync('dist/'+page+'.html','utf8').includes('class="category-card" data-category="'+slug+'"'),page+' '+category);
  }
 }
 const directory=readFileSync('dist/calculators.html','utf8');
 assert.equal((directory.match(/class="tool-card" data-category=/g)||[]).length,127);
 const version=directory.match(/src="\/assets\/([a-f0-9]{12})\/client\.js"/)[1];
 const css=readFileSync('dist/assets/'+version+'/styles.css','utf8');
 assert.match(css,/@media\(forced-colors:active\)/);
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
 // Check actual palette tokens against both ends of the icon gradients,
 // category card background, primary button and result panel backgrounds.
 const lum=hex=>{
  const [r,g,b]=hex.match(/[a-f0-9]{2}/gi).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  return .2126*r+.7152*g+.0722*b;
 };
 const contrast=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
 const token=(block,name)=>block.match(new RegExp('--'+name+':(#[a-f0-9]{6})'))?.[1];
 for(const category of Object.keys(categoryContent)){
  const slug=cat(category);
  const light=css.match(new RegExp('(?:^|\\n)\\[data-category="'+slug+'"\\]\\{([^}]+)\\}'))[1];
  const dark=css.match(new RegExp(':root\\[data-theme=dark\\] \\[data-category="'+slug+'"\\]\\{([^}]+)\\}'))[1];
  for(const surface of ['tile-start','tile-end'])assert.ok(contrast('#ffffff',token(light,surface))>=4.5,slug+' icon '+surface);
  assert.ok(contrast('#ffffff',token(light,'accent'))>=4.5,slug+' light button');
  assert.ok(contrast('#101827',token(dark,'accent'))>=4.5,slug+' dark button');
  assert.ok(contrast(token(light,'accent'),token(light,'category-halo'))>=4.5,slug+' light category link');
  assert.ok(contrast(token(dark,'accent'),token(dark,'category-halo'))>=4.5,slug+' dark category link');
  assert.ok(contrast(token(light,'accent2'),token(light,'category-deep'))>=4.5,slug+' result');
  assert.ok(contrast('#e1e9f9',token(light,'category-deep'))>=4.5,slug+' result text');
  assert.ok(contrast('#4c5d76',token(light,'category-halo'))>=4.5,slug+' card text light');
  assert.ok(contrast('#b6c5de',token(dark,'category-halo'))>=4.5,slug+' card text dark');
 }
});

test('Islamic calendar is linked, indexable, prerendered and uses the local civil calendar module',()=>{
 const html=readFileSync('dist/islamic-calendar.html','utf8');
 for(const id of ['calendar-month','calendar-year','calendar-prev','calendar-next','calendar-today','calendar-body','calendar-upcoming'])assert.ok(html.includes('id="'+id+'"'),id);
 assert.match(html,/<table class="hijri-calendar-table"/);
 assert.match(html,/Moon-sighting reminder/);
 assert.match(html,/Unicode CLDR/);
 assert.ok(readFileSync('dist/category/islamic.html','utf8').includes('href="/islamic-calendar"'));
 assert.ok(readFileSync('dist/hijri-date-converter.html','utf8').includes('href="/islamic-calendar"'));
 const version=html.match(/src="\/assets\/([a-f0-9]{12})\/client\.js"/)[1];
 for(const file of ['islamic-calendar.js','islamic-calendar-ui.js'])assert.ok(existsSync('dist/assets/'+version+'/'+file));
 assert.ok(readFileSync('dist/assets/'+version+'/client.js','utf8').includes("import('./islamic-calendar-ui.js')"));
});
