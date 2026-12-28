const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const [,,qs,script]=process.argv;const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1280,height:720}});
p.on('console',m=>{if(!/GPU stall|GL Driver/.test(m.text()))console.log('C:',m.text())});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file:///tmp/villaggio/villaggio.html?'+qs);await p.waitForFunction('window.prova&&prova.pronto()',{timeout:120000});
const out=await p.evaluate(script);for(const [n,d] of Object.entries(out||{}))if(typeof d==='string'&&d.startsWith('data:'))fs.writeFileSync('/tmp/villaggio/'+n+'.jpg',Buffer.from(d.split(',')[1],'base64'));else console.log(n,JSON.stringify(d));
await b.close()})();
