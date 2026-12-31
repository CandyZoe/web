// Reusable visual recipes for every registered control. Each recipe stays inside
// the public CandyUI.styles schema so it is safe to apply to any component.
(function(C){
  'use strict';
  const definitions={
    'clear-glass':{
      label:'液态玻璃',description:'通透高光与轻盈悬浮感',
      style:{backgroundColor:'#eaf6ff',textColor:'#143c55',accentColor:'#239ec7',borderColor:'#a6d9e8',fontWeight:600,borderRadius:18,borderWidth:1,paddingX:16,paddingY:11,depth:4,glow:25,motionDuration:280}
    },
    'paper-relief':{
      label:'纸张浮雕',description:'温润纸面与细腻压印',
      style:{backgroundColor:'#fff8ec',textColor:'#503928',accentColor:'#d8875b',borderColor:'#dfb899',fontWeight:600,borderRadius:10,borderWidth:2,paddingX:15,paddingY:10,depth:3,glow:10,motionDuration:240}
    },
    'mint-clay':{
      label:'薄荷软陶',description:'柔和色块与圆润触感',
      style:{backgroundColor:'#eaf8f2',textColor:'#1a5147',accentColor:'#36b28c',borderColor:'#a6d8ca',fontWeight:600,borderRadius:20,borderWidth:1,paddingX:16,paddingY:12,depth:6,glow:18,motionDuration:300}
    },
    'electric-grid':{
      label:'霓虹网格',description:'高对比线框与能量光晕',
      style:{backgroundColor:'#0e2336',textColor:'#d8f8ff',accentColor:'#5de8ff',borderColor:'#3b7d92',fontWeight:700,borderRadius:4,borderWidth:2,paddingX:14,paddingY:10,depth:5,glow:70,letterSpacing:.3,motionDuration:180}
    },
    'mono-inset':{
      label:'极简中性',description:'克制灰阶与内嵌层次',
      style:{backgroundColor:'#eef1f4',textColor:'#273342',accentColor:'#52657a',borderColor:'#c5d0da',fontWeight:500,borderRadius:8,borderWidth:1,paddingX:14,paddingY:9,depth:1,glow:0,motionDuration:220}
    },
    'sunset-candy':{
      label:'糖果暖霞',description:'暖橙高光与柔软圆角',
      style:{backgroundColor:'#fff0e8',textColor:'#64382d',accentColor:'#f27b61',borderColor:'#e9b5a5',fontWeight:700,borderRadius:22,borderWidth:1,paddingX:17,paddingY:12,depth:6,glow:30,motionDuration:320}
    },
    'aurora-opal':{
      label:'极光蛋白石',description:'冷光渐变与柔和折射',
      style:{backgroundColor:'#eef6ff',textColor:'#243652',accentColor:'#7389f4',borderColor:'#b9c9f3',fontWeight:600,borderRadius:24,borderWidth:1,paddingX:17,paddingY:12,depth:4,glow:44,letterSpacing:.1,motionDuration:360}
    },
    'midnight-chrome':{
      label:'午夜铬',description:'深色金属与硬朗边缘',
      style:{backgroundColor:'#1d2b3b',textColor:'#e5f1fb',accentColor:'#78c9ee',borderColor:'#58728a',fontWeight:700,borderRadius:8,borderWidth:2,paddingX:15,paddingY:10,depth:7,glow:36,letterSpacing:.35,motionDuration:180}
    },
    'citrus-signal':{
      label:'柑橘信号',description:'明亮黄橙与仪表感',
      style:{backgroundColor:'#fff2bd',textColor:'#4e3a08',accentColor:'#ed9a26',borderColor:'#e7c56e',fontWeight:700,borderRadius:14,borderWidth:2,paddingX:16,paddingY:10,depth:3,glow:24,letterSpacing:.2,motionDuration:220}
    },
    'rose-quartz':{
      label:'玫瑰石英',description:'粉雾陶瓷与柔光',
      style:{backgroundColor:'#fff0f6',textColor:'#5c3045',accentColor:'#dc6d9c',borderColor:'#e8b8cd',fontWeight:600,borderRadius:18,borderWidth:1,paddingX:17,paddingY:12,depth:5,glow:32,letterSpacing:.1,motionDuration:300}
    },
    'sapphire-hologram':{
      label:'蓝宝石全息',description:'冷蓝折射与精密高光',
      style:{backgroundColor:'#e6f4ff',textColor:'#153457',accentColor:'#4f9dff',borderColor:'#a8c9ef',fontWeight:600,borderRadius:16,borderWidth:1,paddingX:16,paddingY:11,depth:5,glow:58,letterSpacing:.25,motionDuration:240}
    },
    'forest-glass':{
      label:'森林玻璃',description:'深绿透明与自然光泽',
      style:{backgroundColor:'#e8f6ec',textColor:'#183d2e',accentColor:'#2ea66d',borderColor:'#9dcdb1',fontWeight:600,borderRadius:20,borderWidth:1,paddingX:17,paddingY:12,depth:4,glow:28,letterSpacing:.05,motionDuration:320}
    },
    'lava-forge':{
      label:'熔岩锻造',description:'黑铁边缘与炽热核心',
      style:{backgroundColor:'#261b1c',textColor:'#fff0e4',accentColor:'#ff6a3d',borderColor:'#7e4038',fontWeight:700,borderRadius:6,borderWidth:2,paddingX:14,paddingY:10,depth:8,glow:62,letterSpacing:.45,motionDuration:160}
    },
    'violet-pulse':{
      label:'紫晶脉冲',description:'紫晶渐变与霓虹脉动',
      style:{backgroundColor:'#241b3d',textColor:'#f5efff',accentColor:'#c47dff',borderColor:'#7250a8',fontWeight:700,borderRadius:14,borderWidth:1,paddingX:16,paddingY:11,depth:6,glow:72,letterSpacing:.3,motionDuration:200}
    },
    'prism-depth':{
      label:'棱镜深域',description:'切面折射与纵深高光',
      style:{backgroundColor:'#eef7ff',textColor:'#18385c',accentColor:'#6d8cff',borderColor:'#afc8ee',fontWeight:700,borderRadius:12,borderWidth:2,paddingX:16,paddingY:11,depth:9,glow:52,letterSpacing:.25,motionDuration:260}
    },
    'orbit-float':{
      label:'轨道悬浮',description:'空间透视与漂浮阴影',
      style:{backgroundColor:'#eafcff',textColor:'#16465b',accentColor:'#25b6cf',borderColor:'#9bdce3',fontWeight:600,borderRadius:24,borderWidth:1,paddingX:18,paddingY:12,depth:10,glow:46,letterSpacing:.12,motionDuration:420}
    },
    'facet-armor':{
      label:'切面装甲',description:'硬朗斜切与厚重层次',
      style:{backgroundColor:'#dce4ec',textColor:'#1c2a3a',accentColor:'#4b7395',borderColor:'#7c94a8',fontWeight:700,borderRadius:5,borderWidth:3,paddingX:15,paddingY:10,depth:11,glow:18,letterSpacing:.4,motionDuration:180}
    },
    'neon-volume':{
      label:'霓虹体积',description:'立体光晕与能量边缘',
      style:{backgroundColor:'#151b3d',textColor:'#edf0ff',accentColor:'#69f0ff',borderColor:'#586ac5',fontWeight:700,borderRadius:10,borderWidth:2,paddingX:15,paddingY:10,depth:8,glow:88,letterSpacing:.5,motionDuration:200}
    }
  };
  const clone=value=>Object.fromEntries(Object.entries(value).map(([key,item])=>[key,item&&typeof item==='object'&&!Array.isArray(item)?clone(item):item]));
  function getDefinition(id){const definition=definitions[id];if(!definition)throw Error('Unknown style preset '+id);return definition;}
  const api={
    catalog(){return Object.entries(definitions).map(([id,definition])=>({id,label:definition.label,description:definition.description}));},
    get(id,component){const style=clone(getDefinition(id).style);if(component&&C.styles?.validate)C.styles.validate(component,style);return style;},
    apply(component,id,instance){if(!C[component])throw Error('Unknown component '+component);const style=api.get(id,component);if(!instance||typeof instance.setStyle!=='function')throw Error('Missing component instance');instance.setStyle(style);instance.root?.setAttribute('data-style-preset',id);return style;}
  };
  C.stylePresets=api;
})(CandyUI);
