// Builds the whole game into one file for the official website (GitHub Pages). Node version of build-site.ps1.
// Usage, from the repository root: node source/tools/build-site.js source index.html
const fs=require('fs'),path=require('path');
const [root,out]=process.argv.slice(2);
let html=fs.readFileSync(path.join(root,'index.html'),'utf8'),n=0;
html=html.replace(/<script src="(js\/[^"]+)"><\/script>/g,(m,p)=>{
  let js=fs.readFileSync(path.join(root,p),'utf8').split('</script').join('<\\/script').split('<!--').join('<\\!--');
  n++; return `<script>/* ${p} */\n${js}\n</script>`;
});
if(html.includes('<script src=')) throw new Error('a script was left out');
// the official address, so search engines know which copy is the real one
html=html.replace('<meta property="og:type"','<link rel="canonical" href="https://cmsjfushc.github.io/DeepDelve/"><meta property="og:url" content="https://cmsjfushc.github.io/DeepDelve/"><meta property="og:type"');
fs.writeFileSync(out,html);
console.log(`Built ${out} (${n} scripts, ${Math.round(fs.statSync(out).size/1024)} KB)`);
