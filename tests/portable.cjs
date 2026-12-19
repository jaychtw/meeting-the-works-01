// Exercise the delivered scripts together in one global scope without a network.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('Meeting-the-Works-I.html','utf8');
assert.match(html.slice(0,1024),/<meta charset="utf-8">/);
assert.doesNotMatch(html,/<script\s+src|<link\s+rel="stylesheet"|<img\s+src="https?:/i);
const scripts=Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/gi),m=>m[1]);
const paths=Array.from(fs.readFileSync('index.html','utf8').matchAll(/<script src="([^"]+)"/g),m=>m[1]);
assert.equal(scripts.length,1+paths.length);
const page=vm.createContext({console,atob});
vm.runInContext('window=globalThis',page);
vm.runInContext(scripts.shift(),page);
assert.equal(page.bundled.art.length,6);
page.bundled.art.forEach((uri,i)=>{
 assert.ok(uri.startsWith('data:image/webp;base64,'));
 assert.deepEqual(Buffer.from(uri.split(',')[1],'base64'),fs.readFileSync('art/'+i+'.webp'));
});
for(let key of ['roadster','fleet','mirror']){
 assert.deepEqual(Buffer.from(page.bundled[key],'base64'),fs.readFileSync('model/'+key+'.bin'));
}
for(let k=0;k<scripts.length;k++){
 const actual=scripts[k],original=fs.readFileSync(paths[k],'utf8');
 assert.ok(actual.includes(original.replace(/<\/script/gi,'<\\/script')),paths[k]+' needs repackaging');
 // Parse as separate classic scripts, exactly as in the portable file.
 new vm.Script(actual,{filename:paths[k]});
}
assert.ok(html.includes(fs.readFileSync('style.css','utf8')));
assert.ok(html.includes(fs.readFileSync('vendor/LICENSE-three.txt','utf8')));
console.log('Offline package matches source, six images, three binary models and all scripts.');
