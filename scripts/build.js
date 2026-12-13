// Generate both standalone entry points from the maintainable source files.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname,'..');
const read = name => fs.readFileSync(path.join(root,name),'utf8');
const template = read('src/page.html');
const css = read('styles.css'), core = read('search.js'), app = read('app.js');
if(!template.includes('<!-- INLINE_STYLE -->') || !template.includes('<!-- INLINE_SCRIPT -->')) throw Error('Template markers missing');
const html = template.replace('<!-- INLINE_STYLE -->',()=>'<style>\n'+css+'\n</style>').replace('<!-- INLINE_SCRIPT -->',()=>'<script>\n'+core+'\n'+app+'\n</script>');
for(const name of ['index.html','SearchEngine.html']) {
  const file = path.join(root,name);
  if(process.argv.includes('--check')) { if(read(name)!==html) throw Error(name+' is out of date; run node scripts/build.js'); }
  else fs.writeFileSync(file,html);
}
console.log('Standalone HTML '+(process.argv.includes('--check')?'verified':'built')+'.');
