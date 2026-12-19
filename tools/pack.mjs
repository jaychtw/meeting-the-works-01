import fs from 'node:fs';
function pack(read){
 const html=read('index.html').replace('<head>','<head><script>window.packaged=true</script>')
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>')
 .replace(/<script src="([^"]+)"><\/script>/g,(_,path)=>{
    const notice=path==='vendor/three.min.js'?'/*\n'+read('vendor/LICENSE-three.txt')+'\n*/\n':'';
    return '<script>\n'+notice+read(path).replace(/<\/script/gi,'<\\/script')+'\n</script>';
 });
 return html;
}
fs.writeFileSync('Meeting-the-Works-I.html',pack(f=>fs.readFileSync(f,'utf8')));
