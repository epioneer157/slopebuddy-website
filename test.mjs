import {readFileSync,existsSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import './build.mjs';
const walk=p=>readdirSync(p,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(p+'/'+e.name):[p+'/'+e.name]);
for(const path of walk('dist').filter(p=>p.endsWith('.html'))){
 const html=readFileSync(path,'utf8');
 for(const [,url] of html.matchAll(/(?:href|src|action)="(\/[^"]*)"/g)){
  const part=url.split('#')[0]; const file='dist'+part;
  assert(existsSync(part.endsWith('/')?file+'index.html':file),path+' missing '+url);
 }
 assert(html.includes('lang="en"'));
}
for(const path of ['support','privacy-choices']){
 const html=readFileSync('dist/'+path+'/index.html','utf8');
 assert.match(html,/name="slopebuddy-support" method="POST" action="\/thanks\/" data-netlify="true"/);
 assert.match(html,/name="email" required type="email"/);
 assert.match(html,/name="message"/);
}
assert.match(readFileSync('dist/index.html','utf8'),/being prepared for its App Store release/);
console.log('PASS: compiled static site, internal links, images, required support forms, confirmation and pre-release CTA.');
