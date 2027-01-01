// Generates a single offline HTML from the same source files. No external deps.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8').replace(/\r\n/g,'\n');
const output=process.argv[2]||path.join(root,'dist','CareerFlow.html');
let html=read('index.html');
html=html.replace('<link rel="stylesheet" href="styles.css">','<style>\n'+read('styles.css')+'\n</style>');
html=html.replace('<script defer src="core.js"></script>\n<script defer src="app.js"></script>','');
const scripts=['core.js','app.js'].map(name=>'<script>\n'+read(name).replace(/<\/script/gi,'<\\/script')+'\n</script>').join('\n');
html=html.replace('</body>',scripts+'\n</body>');
fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,html);
console.log('Generated '+output);
