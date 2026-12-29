const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const components=['button','card','input','select','slider','dial','lever','tabs','modal','toast'];
const variants=['liquid-glass','mechanical-glow','hologram-wire','ceramic-satin','neon-grid'];
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
const studio=fs.readFileSync(path.join(root,'material-studio.html'),'utf8');
const cssPath=path.join(root,'core','flagship-variants.css');
assert(fs.existsSync(cssPath),'core/flagship-variants.css must exist');
const css=fs.readFileSync(cssPath,'utf8');
const registry=fs.readFileSync(path.join(root,'core','candyui.js'),'utf8');
for(const component of components){
  const source=fs.readFileSync(path.join(root,'components',component,`${component}.js`),'utf8');
  for(const variant of variants){
    assert.match(variants.slice(0,2).includes(variant)?source:registry,new RegExp(`${variant}`),`${component}/${variant} must be registered`);
    assert.match(css,new RegExp(`\\.candy-${component}\\[data-variant=["']${variant}["']\\]`),`${component}/${variant} must have scoped CSS`);
  }
}
assert(index.includes('core/flagship-variants.css'),'index.html must load flagship variants');
assert(studio.includes('core/flagship-variants.css'),'material-studio.html must load flagship variants');
assert(index.indexOf('core/premium-material-v3.css')<index.indexOf('core/flagship-variants.css'),'index stylesheet order');
assert(studio.indexOf('core/themes/visual-packs.css')<studio.indexOf('core/flagship-variants.css'),'studio stylesheet order');
assert.match(css,/prefers-reduced-motion\s*:\s*reduce/,'reduced motion media query');
assert.match(css,/data-candy-motion=["']reduce["']/,'reduced motion data override');
console.log(`flagship variant contract: ${components.length*variants.length} pairs checked`);
