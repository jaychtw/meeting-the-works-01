import fs from 'node:fs';
function pack(read){
 const encoded=path=>fs.readFileSync(path).toString('base64');
 const bundled={
   art:Array.from({length:6},(_,i)=>'data:image/webp;base64,'+encoded('art/'+i+'.webp')),
   roadster:encoded('model/roadster.bin'),
   mirror:encoded('model/mirror.bin'),
   fleet:encoded('model/fleet.bin')
 };
 const html=read('index.html').replace('</head>',()=>'<script>window.bundled='+JSON.stringify(bundled)+'</script></head>')
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>')
 .replace(/<script src="([^"]+)"><\/script>/g,(_,path)=>{
    const notice=path==='vendor/three.min.js'?'/*\n'+read('vendor/LICENSE-three.txt')+'\n*/\n':'';
    return '<script>\n'+notice+read(path).replace(/<\/script/gi,'<\\/script')+'\n</script>';
 });
 return html;
}
fs.writeFileSync('Meeting-the-Works-I.html',pack(f=>fs.readFileSync(f,'utf8')));
