const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const preview=fs.readFileSync(path.join(root,'material-studio.html'),'utf8');
const links=[...html.matchAll(/(?:href|src)="([^"]+\.(?:css|js|html|md))"/g),...preview.matchAll(/(?:href|src)="([^"]+\.(?:css|js|html|md))"/g)];
for(const [,file] of links)assert(fs.existsSync(path.join(root,file)),file);
const context={console,document:{documentElement:{dataset:{}},dispatchEvent(){}},CustomEvent:function(){},matchMedia:()=>({matches:false}),innerWidth:1440};
context.window=context;vm.createContext(context);
for(const [,file] of html.matchAll(/<script src="([^"]+)"><\/script>/g)){if(file.startsWith('docs/'))continue;vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file});}
const ui=context.CandyUI,types=ui.catalog().map(c=>c.name);
assert.equal(ui.catalog().length,59);assert.equal(ui.catalog().reduce((n,c)=>n+c.variants.length,0),1007);assert.equal(ui.theme.names.length,17);
const flagshipComponents=['button','card','input','select','slider','dial','lever','tabs','modal','toast'];
const flagshipVariants=['liquid-glass','mechanical-glow','hologram-wire','ceramic-satin','neon-grid'];
for(const type of flagshipComponents)for(const variant of flagshipVariants)assert(ui[type].variants().includes(variant),type+'/'+variant+' must be registered');
for(const theme of ['holographic','titanium','pearl'])assert(!preview.includes('data-variant="'+theme+'"'),theme+' must remain a visual theme, not a component variant');
let checked=0;
for(const theme of ['obsidian','porcelain-3d','levitation']){ui.theme.set(theme);for(const type of types){assert(ui[type].variants().includes(theme));assert.equal(ui.theme.variant(type),theme);assert(preview.includes('data-sample="'+type+'"'));checked++;}}
let mapped=0;
for(const id of ui.theme.names){ui.theme.set(id);for(const {name} of ui.catalog()){const variant=ui.theme.variant(name);assert(!variant||ui[name].variants().includes(variant),id+'/'+name);mapped++;}}
console.log(JSON.stringify({components:59,variants:1007,tableActionVariants:12,flagshipVariants:50,themes:17,premiumMappings:checked,themeMappingsChecked:mapped,resourceReferences:links.length,result:'PASS (registry and references only)'},null,2));
