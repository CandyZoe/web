(function(){
'use strict';
const scope=document.querySelector('.studio-shell'), title=document.getElementById('studioTitle'), subtitle=document.getElementById('studioSubtitle'), log=document.getElementById('studioLog'), disabled=document.getElementById('studioDisabled'), sceneCanvas=document.getElementById('studioSceneCanvas'), sceneStatus=document.getElementById('studioSceneStatus'), sceneTheme=document.getElementById('studioSceneTheme'), sceneMotion=document.getElementById('studioSceneMotion'), sceneGraphics=[...document.querySelectorAll('[data-scene-graphics]')], sceneFps=document.getElementById('studioSceneFps'), sceneReason=document.getElementById('studioSceneReason');
document.querySelector('[data-filter="all"]')?.replaceChildren(document.createTextNode('全部 56'));
const newControlPanels=[...document.querySelectorAll('.studio-new-control')],studioGrid=scope?.querySelector('.studio-grid');
if(studioGrid)for(const panel of newControlPanels)studioGrid.append(panel);
 const flagshipComponents=new Set(['button','card','input','select','slider','dial','lever','tabs','modal','toast']);
 const themes={
  obsidian:{title:'曜石仪表',subtitle:'深石墨 · 拉丝金属 · 香槟刻度',variant:'obsidian',scene:'obsidian',accent:'#e4bd71'},
  'porcelain-3d':{title:'浮雕陶瓷',subtitle:'温润白釉 · 青瓷光泽 · 柔和阴影',variant:'porcelain-3d',scene:'porcelain-3d',accent:'#7faaa8'},
  levitation:{title:'磁悬浮舱',subtitle:'深海光学 · 悬浮导轨 · 冷光边缘',variant:'levitation',scene:'levitation',accent:'#67e4e2'},
  holographic:{title:'全息棱镜',subtitle:'紫青霓虹 · 玻璃边缘 · 全息色带',variant:'levitation',scene:'holographic',accent:'#63f5ff'},
  titanium:{title:'钛合金舱',subtitle:'冷灰金属 · 机械切角 · 白色高光',variant:'obsidian',scene:'titanium',accent:'#b9e8ff'},
   pearl:{title:'珍珠陶境',subtitle:'柔白釉面 · 彩色折射 · 轻盈悬浮',variant:'porcelain-3d',scene:'pearl',accent:'#f5b7d9'},
   'liquid-glass':{title:'液态玻璃',subtitle:'冷白折射 · 半透明层叠 · 柔光边缘',variant:'liquid-glass',flagship:true,fallbackVariant:'levitation',scene:'liquid-glass',accent:'#b9f3ff'},
   'mechanical-glow':{title:'发光机械',subtitle:'深色合金 · 冷光槽线 · 压感反馈',variant:'mechanical-glow',flagship:true,fallbackVariant:'levitation',scene:'mechanical-glow',accent:'#38e3ff'},
   'hologram-wire':{title:'全息线框',subtitle:'蓝青线框 · 网格深度 · 光学描边',variant:'hologram-wire',flagship:true,fallbackVariant:'levitation',tableVariant:'holo-sheet',scene:'holographic',accent:'#71f6ff'},
   'ceramic-satin':{title:'缎面陶瓷',subtitle:'暖白釉面 · 软质高光 · 细腻触感',variant:'ceramic-satin',flagship:true,fallbackVariant:'porcelain-3d',tableVariant:'ceramic-grid',scene:'porcelain-3d',accent:'#d5a887'},
   'neon-grid':{title:'霓虹网格',subtitle:'紫粉霓虹 · 工程网格 · 夜间控制',variant:'neon-grid',flagship:true,fallbackVariant:'mechanical-glow',tableVariant:'neon-rails',scene:'mechanical-glow',accent:'#ff4fd8'}
 };
const options={
 button:{text:'应用设置'},
 input:{text:'设备名称',value:'Candy Studio'},
 checkbox:{text:'自动保存',value:true},
 radio:{text:'速度',items:[{value:'normal',label:'标准'},{value:'fine',label:'精细'}],value:'fine'},
 switch:{text:'启用控制',value:true},
 slider:{text:'输出强度',min:0,max:100,step:.1,value:56.7},
 dial:{text:'精密旋钮',min:0,max:100,step:.1,value:37.5,unit:'%',fineDrag:true},
 lever:{text:'机械拨杆',states:[{value:'stop',label:'停止'},{value:'idle',label:'待机'},{value:'run',label:'运行'}],value:'idle'},
 gauge:{text:'负载',min:0,max:100,step:1,value:68,unit:'%'},
 segmented:{text:'显示模式',items:[{value:'a',label:'概览'},{value:'b',label:'控制'},{value:'c',label:'详情'}],value:'b'},
 tabs:{items:[{id:'a',label:'状态',content:'所有模块运行正常'},{id:'b',label:'参数',content:'精密模式 · 0.1 步进'}],value:'a'},
 select:{items:[{value:'auto',label:'自动模式'},{value:'manual',label:'手动模式'},{value:'precision',label:'精密模式'}],value:'precision'},
 progress:{value:63,text:'加载进度'},
 label:{text:'在线 · 已连接'},
 card:{title:'设备状态',content:'运行正常 · 所有模块已连接',status:'在线',backContent:'详细状态：已连接，数据同步正常。点击返回。'},
 table:{items:[{id:'a',name:'通道 01',value:'37.5%',status:'正常'},{id:'b',name:'通道 02',value:'68.0%',status:'正常'},{id:'c',name:'通道 03',value:'0.0%',status:'待机'}],columns:[{key:'name',label:'通道'},{key:'value',label:'读数'},{key:'status',label:'状态'}]},
 kanban:{lanes:[{id:'backlog',label:'待处理'},{id:'doing',label:'处理中'},{id:'done',label:'已完成'}],items:[{id:'task-a',lane:'backlog',title:'校准雷达阵列',content:'优先级 P1'},{id:'task-b',lane:'doing',title:'复核温度曲线',content:'今日 16:00 前'},{id:'task-c',lane:'done',title:'同步检测报告',content:'已归档'}]},
 heatmap:{rows:[{id:'A',label:'A区'},{id:'B',label:'B区'},{id:'C',label:'C区'}],columns:[{id:'m1',label:'09:00'},{id:'m2',label:'12:00'},{id:'m3',label:'15:00'},{id:'m4',label:'18:00'}],cells:[{row:'A',column:'m1',value:42,label:'42%'},{row:'A',column:'m2',value:76,label:'76%'},{row:'A',column:'m3',value:58,label:'58%'},{row:'A',column:'m4',value:88,label:'88%'},{row:'B',column:'m1',value:35,label:'35%'},{row:'B',column:'m2',value:64,label:'64%'},{row:'B',column:'m3',value:91,label:'91%'},{row:'B',column:'m4',value:72,label:'72%'},{row:'C',column:'m1',value:18,label:'18%'},{row:'C',column:'m2',value:46,label:'46%'},{row:'C',column:'m3',value:69,label:'69%'},{row:'C',column:'m4',value:54,label:'54%'}]},
 splitter:{direction:'vertical',sizes:[62,38],minSize:[20,20],firstContent:'实时控制区 · 主面板',secondContent:'事件日志 · 辅助面板'},
 command:{items:[{id:'scene.reset',label:'重置三维场景',keywords:'场景 复位'},{id:'preset.save',label:'保存当前方案',keywords:'方案 快照 本地'},{id:'theme.obsidian',label:'切换曜石主题',keywords:'主题 视觉'},{id:'style.apply-all',label:'批量应用控件风格',keywords:'风格 批量 统一'},{id:'style.clear-all',label:'清除全部控件风格',keywords:'风格 清除 默认'}]},
 gantt:{range:{start:'2026-01-01',end:'2026-01-18'},items:[{id:'phase-a',label:'传感器校准',start:'2026-01-02',end:'2026-01-08',progress:72},{id:'phase-b',label:'数据复核',start:'2026-01-06',end:'2026-01-14',progress:46},{id:'phase-c',label:'报告发布',start:'2026-01-12',end:'2026-01-17',progress:18,milestone:true}]},
 radar:{label:'设备健康多维指标',dimensions:[{id:'response',label:'响应'},{id:'stable',label:'稳定'},{id:'coverage',label:'覆盖'},{id:'efficiency',label:'效率'},{id:'safety',label:'安全'}],values:[84,72,91,66,88]},
 contextmenu:{items:[{id:'inspect',label:'查看设备详情',shortcut:'I'},{id:'isolate',label:'隔离当前通道',shortcut:'⇧I'},{id:'archive',label:'归档检测记录',shortcut:'A'}]},
 virtual:{height:260,rowHeight:38,items:Array.from({length:28},(_,index)=>({id:'channel-'+(index+1),label:`通道 ${String(index+1).padStart(2,'0')} · ${index%3===0?'在线':'待机'}`}))},
 workflow:{label:'设备流程关系图',nodes:[{id:'input',label:'数据采集',x:90,y:90},{id:'clean',label:'清洗校验',x:260,y:90},{id:'analyze',label:'指标分析',x:430,y:90},{id:'report',label:'生成报告',x:260,y:220}],edges:[{from:'input',to:'clean'},{from:'clean',to:'analyze'},{from:'clean',to:'report'}]},
 viewport:{camera:{preset:'perspective',rotation:'orbit',zoom:1}},
 inspector:{groups:[{id:'camera',label:'相机参数',fields:[{id:'fov',label:'视场角',type:'number',value:60,min:30,max:120,step:1},{id:'near',label:'近裁剪面',type:'number',value:.1,min:.01,max:10,step:.01}]},{id:'render',label:'渲染设置',fields:[{id:'quality',label:'渲染质量',type:'select',value:'high',options:[{value:'low',label:'低'},{value:'high',label:'高'}]},{id:'shadows',label:'启用阴影',type:'toggle',value:true}]}]},
 notification:{items:[{id:'n1',type:'warning',title:'温度通道波动',content:'通道 03 在过去 5 分钟内出现异常波动'},{id:'n2',type:'success',title:'场景已同步',content:'三维场景资源同步完成',read:true},{id:'n3',type:'info',title:'新的检测记录',content:'检测报告已生成，可前往报告中心查看'}]},
 scenegraph:{nodes:[{id:'root',label:'检测场景',children:[{id:'radar',label:'雷达阵列',children:[{id:'sensor',label:'温度探头'}]},{id:'camera',label:'视觉终端',locked:true}]}],value:'sensor'},
 transform:{value:{position:{x:1.2,y:.4,z:-2.1},rotation:{x:0,y:15,z:0},scale:{x:1,y:1,z:1}},mode:'local'},
 assetbrowser:{items:[{id:'radar-mesh',name:'雷达阵列',type:'模型',meta:'2.4 MB',icon:'◇'},{id:'metal-mat',name:'曜石金属',type:'材质',meta:'PBR · 4K',icon:'◆'},{id:'normal-map',name:'表面法线',type:'纹理',meta:'2048 × 2048',icon:'▦'},{id:'camera-rig',name:'检测相机',type:'预设',meta:'透视 · 60°',icon:'◉'}],value:'radar-mesh'},
 materialeditor:{value:{color:'#477eae',metallic:.72,roughness:.34,emission:.08,opacity:1,blend:'opaque'}},
 lightstudio:{value:{type:'spot',color:'#fff0c2',intensity:3.2,distance:18,angle:35,shadows:true}},
 sequencer:{duration:12,time:2.4,loop:true,tracks:[{id:'camera',label:'相机轨道',keyframes:[{id:'c0',time:0,label:'起始镜头'},{id:'c1',time:5,label:'推进'},{id:'c2',time:12,label:'结束镜头'}]},{id:'light',label:'灯光轨道',keyframes:[{id:'l0',time:2,label:'点亮'},{id:'l1',time:8,label:'变色'}]}]},
 accordion:{items:[{id:'a',title:'设备概览',content:'连接正常 · 本次会话已初始化',expanded:true},{id:'b',title:'高级设置',content:'支持精细控制及设备参数调整'}]},
 breadcrumb:{items:[{id:'a',label:'工作台'},{id:'b',label:'设备'},{id:'c',label:'设置'}],value:'c'},
 carousel:{items:[{label:'传感器阵列',content:'通道 01 · 状态正常'},{label:'设备参数',content:'精度 0.1 · 采集频率 10 Hz'},{label:'检测记录',content:'数据已同步 · 3 条记录'}]},
 cascader:{items:[{value:'project',label:'检测项目',children:[{value:'section',label:'管段',children:[{value:'record',label:'检测记录'}]},{value:'report',label:'报告'}]},{value:'device',label:'设备'}],value:['project','section']},
 colorpicker:{value:'#477eae',alpha:true,gradient:true},
 datepicker:{value:'2026-12-21'},
 daterange:{value:['2026-12-15','2026-12-21']},
 descriptions:{editable:true,items:[{key:'device',label:'设备编号',value:'C-001'},{key:'status',label:'状态',value:'正常'},{key:'precision',label:'精度',value:'0.1'}]},
 dropdown:{items:[{id:'a',label:'精密模式'},{id:'b',label:'标准模式'},{id:'c',label:'省电模式'}],value:'a'},
 form:{fields:[{name:'project',label:'项目名称',required:true,value:'Candy Studio'},{name:'code',label:'设备编号',required:true,pattern:'[A-Z]-[0-9]{3}',value:'C-001'}]},
 loading:{text:'数据同步中',value:true},
 login:{title:'工作空间登录',description:'本地表单演示',submitText:'登录'},
 menu:{items:[{id:'a',label:'控制中心',children:[{id:'a1',label:'参数管理'}]},{id:'b',label:'数据管理'},{id:'c',label:'系统设置'}],value:'b'},
 modal:{text:'打开确认窗口',title:'应用设备设置',content:'确认保存当前参数？',confirmText:'应用'},
 pagination:{total:10,value:3},
 rating:{max:5,step:0.5,value:3.5,text:'体验评分'},
 skeleton:{value:true,content:'检测记录已加载'},
 steps:{items:[{id:'a',label:'连接'},{id:'b',label:'采集'},{id:'c',label:'分析'}],value:1},
 timeline:{items:[{id:'a',title:'设备连接',time:'09:00',content:'设备正常'},{id:'b',title:'检测开始',time:'09:15',content:'数据采集中'},{id:'c',title:'报告完成',time:'10:20',content:'准备复核'}],value:'b'},
 timepicker:{value:'09:30:00'},
 toast:{text:'触发通知',message:'设置已保存',duration:4000},
 tooltip:{text:'悬停或聚焦',content:'支持精细调整与键盘操作'},
 transfer:{items:[{id:'radar',label:'雷达'},{id:'camera',label:'相机'},{id:'sonar',label:'声呐'}],value:['camera']},
 tree:{items:[{id:'a',label:'检测项目',children:[{id:'b',label:'管段 A'},{id:'c',label:'管段 B'}]},{id:'d',label:'历史报告'}],value:'b'},
 upload:{accept:'.txt,.csv,.json',maxSize:2000000,maxFiles:4,text:'选择文件'}
};
 let current='obsidian', instances={}, customOptions={}, scene=null, dataLinkForm=null, dataLinkTable=null;
 const PRESET_STORAGE_KEY='candyui.material-studio.presets.v1',presetName=document.getElementById('studioPresetName'),presetSelect=document.getElementById('studioPresetSelect'),presetStatus=document.getElementById('studioPresetStatus'),presetSave=document.getElementById('studioPresetSave'),presetLoad=document.getElementById('studioPresetLoad'),presetDelete=document.getElementById('studioPresetDelete'),presetJson=document.getElementById('studioPresetJson'),presetCode=document.getElementById('studioPresetCode'),comparePresetA=document.getElementById('studioComparePresetA'),comparePresetB=document.getElementById('studioComparePresetB'),compareSummary=document.getElementById('studioCompareSummary'),compareDiffList=document.getElementById('studioCompareDiffList'),compareLoadA=document.getElementById('studioCompareLoadA'),compareLoadB=document.getElementById('studioCompareLoadB'),batchStylePreset=document.getElementById('studioBatchStylePreset'),styleWorkflowStatus=document.getElementById('studioStyleWorkflowStatus'),applyStylePresetAllButton=document.getElementById('studioApplyStylePresetAll'),clearStylePresetsButton=document.getElementById('studioClearStylePresets');
 function resolveVariant(name,theme){const candidate=name==='table'&&theme.tableVariant?theme.tableVariant:(theme.flagship&&flagshipComponents.has(name)?theme.variant:(theme.fallbackVariant||theme.variant));const available=CandyUI[name]?.variants?.()||[];return available.includes(candidate)?candidate:(available[0]||candidate)}
function record(type,e){log.textContent=type+' / '+e.type+(e.value===undefined||type==='login'?'':' · '+JSON.stringify(e.value))}
function syncSceneControls(state=scene?.status){if(!state)return;if(sceneMotion)sceneMotion.checked=state.motion!=='reduce';sceneGraphics.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.sceneGraphics===state.graphics)));}
function sceneReasonLabel(reason){return ({ready:'ready',frame:'running',pulse:'event pulse',theme:'theme sync',motion:'motion sync',graphics:'graphics sync',enabled:'enabled sync','context-lost':'context lost','context-restored':'context restored','context-restore-failed':'restore failed','graphics-fallback':'CSS fallback','graphics-restore-failed':'WebGL unavailable',fallback:'fallback'})[reason]||reason||'ready';}
function updateSceneStatus(state){if(!sceneStatus||!state)return;sceneStatus.textContent=state.available?(state.active?'WebGL active':'WebGL paused'):'CSS fallback';sceneTheme.textContent=(state.theme||current).replace('-3d','').toUpperCase();if(sceneFps)sceneFps.textContent=state.fpsEstimate?String(state.fpsEstimate):'—';if(sceneReason)sceneReason.textContent=sceneReasonLabel(state.reason);syncSceneControls(state);}
function applySceneMotion(mode){CandyUI.quality.setPreferences({motion:mode});if(scene)scene.setMotion(mode);syncSceneControls(scene?.status);}
function applySceneGraphics(mode){CandyUI.quality.setPreferences({graphics:mode});if(scene)scene.setGraphics(mode);syncSceneControls(scene?.status);}
function initScene(){if(sceneMotion){const prefs=CandyUI.quality?.getPreferences?.()||{};sceneMotion.checked=prefs.motion!=='reduce';}if(!sceneCanvas||!window.CandyScene)return;try{scene=window.CandyScene.create({elem:sceneCanvas,theme:themes[current].scene,onStatus:updateSceneStatus});updateSceneStatus(scene.status)}catch(error){sceneCanvas.hidden=true;sceneCanvas.parentElement?.classList.add('studio-scene--fallback');sceneStatus.textContent='CSS fallback';if(sceneReason)sceneReason.textContent='init failed';}}
const sceneEventTypes=['change','click','input','open','close','select','invalid','submit','confirm','files','progress','uploadStart','uploadSuccess','uploadError','cellChange','pageChange','loaded','rowAction','detailOpen','detailClose','style','batchActionStart','batchAction','batchActionError','move','timeChange','playState'];
sceneEventTypes.forEach(type=>scope.addEventListener('candy:'+type,e=>{const component=e.target.closest?.('.candy')?.className.match(/candy-([\w-]+)/)?.[1]||'studio';if(scene)scene.pulse({type,component,value:e.detail?.value});},true));
sceneMotion?.addEventListener('change',()=>applySceneMotion(sceneMotion.checked?'system':'reduce'));
sceneGraphics.forEach(button=>button.addEventListener('click',()=>applySceneGraphics(button.dataset.sceneGraphics)));
 function executeStudioCommand(event){
   const id=event?.id||event?.item?.id;
   try{
     if(id==='scene.reset'){if(!scene?.reset)throw Error('场景未初始化');scene.reset();log.textContent='场景已复位';return true;}
     if(id==='theme.obsidian'){setTheme('obsidian');log.textContent='已切换主题：曜石仪表';return true;}
     if(id==='preset.save'){const preset=snapshotPreset(presetName?.value);savePreset(preset);log.textContent='方案已保存：'+preset.name;return true;}
     if(id==='style.apply-all'){applyStylePresetToAll(batchStylePreset?.value);log.textContent='已批量应用风格：'+CandyUI.stylePresets.catalog().find(item=>item.id===batchStylePreset.value)?.label;return true;}
     if(id==='style.clear-all'){clearAllStylePresets();log.textContent='已清除全部局部风格';return true;}
     log.textContent='未知命令 · '+String(id||'未命名');return false;
   }catch(error){log.textContent='命令失败 · '+error.message;return false;}
 }
 function mountAll(){for(const [name,opts] of Object.entries(options)){instances[name]=CandyUI[name].render({...opts,...(customOptions[name]||{}),elem:document.querySelector('[data-sample="'+name+'"]'),variant:resolveVariant(name,themes[current]),onAction:e=>{record(name,e);if(name==='command'&&e.type==='execute')executeStudioCommand(e);}});if(name==='command')instances[name].root.setAttribute('aria-keyshortcuts','Control+K Meta+K');}}
 function isEditableTarget(target){return target instanceof Element&&(/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)||target.isContentEditable||!!target.closest?.('[contenteditable="true"]'));}
 document.addEventListener('keydown',event=>{if(!(event.ctrlKey||event.metaKey)||event.key.toLowerCase()!=='k'||isEditableTarget(event.target))return;const command=instances.command;if(!command?.focus)return;event.preventDefault();command.focus();log.textContent='命令面板已聚焦';});
 function setTheme(id){const theme=themes[id];if(!theme)return;current=id;scope.dataset.candyTheme=id;title.textContent=theme.title;subtitle.textContent=theme.subtitle;if(scene)scene.setTheme(theme.scene);updateSceneStatus(scene?.status||{theme:theme.scene,available:false,active:false});document.querySelectorAll('[data-style]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.style===id)));for(const [name,instance] of Object.entries(instances))instance.setVariant(resolveVariant(name,theme));dataLinkForm?.setVariant(resolveVariant('form',theme));dataLinkTable?.setVariant(resolveVariant('table',theme))}
 function updateDataLinkStatus(status,prefix){const selected=dataLinkTable?.getSelectedRows?.().length||0;status.textContent=(prefix||'数据已更新')+' · 已选 '+selected+' 条'}
 function initDataLink(){const formHost=document.getElementById('studioDataLinkForm'),tableHost=document.getElementById('studioDataLinkTable'),status=document.getElementById('studioDataLinkStatus');if(!formHost||!tableHost)return;const records=Array.from({length:18},(_,index)=>({id:String(index+1).padStart(3,'0'),name:['雷达阵列','温度探头','压力阀组','视觉终端'][index%4]+' '+String(index+1).padStart(2,'0'),state:index%5===0?'告警':index%3===0?'维护':'在线',value:(36.5+index*1.7).toFixed(1)+'%',zone:['A区','B区','C区'][index%3]}));const loadData=async params=>{await new Promise(resolve=>setTimeout(resolve,140));const keyword=String(params.query||'').trim().toLowerCase(),stateFilter=String(params.state||''),filtered=records.filter(row=>(!keyword||Object.values(row).some(value=>String(value).toLowerCase().includes(keyword)))&&(!stateFilter||row.state===stateFilter));if(params.sort)filtered.sort((a,b)=>String(a[params.sort]||'').localeCompare(String(b[params.sort]||''),undefined,{numeric:true})*(Number(params.dir)||1));const page=Number(params.page)||1,pageSize=Number(params.pageSize)||5;return{rows:filtered.slice((page-1)*pageSize,page*pageSize),total:filtered.length}};const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));const csvEscape=value=>{const text=String(value??'');return /[",\n]/.test(text)?'"'+text.replace(/"/g,'""')+'"':text};const batchActions=[{id:'mark',label:'批量标记',async run(rows){await wait(180);const ids=new Set(rows.map(row=>String(row.id)));records.forEach(row=>{if(ids.has(String(row.id)))row.state='已标记'});await dataLinkTable.reload();return{count:rows.length}}},{id:'export',label:'导出 CSV',run(rows){const headers=['编号','设备','状态','读数','区域'];const csv=[headers,...rows.map(row=>headers.map((_,index)=>csvEscape([row.id,row.name,row.state,row.value,row.zone][index])))].map(line=>line.join(',')).join('\n');return{count:rows.length,csv}}}];dataLinkTable=CandyUI.table.render({elem:tableHost,variant:resolveVariant('table',themes[current]),columns:[{key:'id',label:'编号'},{key:'name',label:'设备'},{key:'state',label:'状态'},{key:'value',label:'读数'},{key:'zone',label:'区域'}],pagination:true,pageSize:5,rowActions:[{id:'inspect',label:'查看'},{id:'flag',label:'标记'}],batchActions,detailView:row=>({title:row.name+' · 设备详情',subtitle:'设备 '+row.id+' · 实时数据链路',fields:[{label:'编号',value:row.id},{label:'状态',value:row.state},{label:'读数',value:row.value},{label:'区域',value:row.zone},{label:'提示',value:row.state==='告警'?'请优先处理告警':'数据链路正常'}]}),onRowAction:event=>{status.textContent=(event.action==='inspect'?'查看设备 ':'已标记设备 ')+event.row.name+' · 已选 '+(dataLinkTable.getSelectedRows?.().length||0)+' 条'},loadData});const reportView=()=>{const view=dataLinkTable.getViewConfig?.();const visible=view?.columns?.filter(column=>!column.hidden).length||0;status.textContent='视图已更新 · '+visible+' 列 · '+(view?.density==='compact'?'紧凑模式':'舒适模式')};tableHost.addEventListener('candy:change',()=>updateDataLinkStatus(status,'选择已更新'));tableHost.addEventListener('candy:style',reportView);tableHost.addEventListener('candy:detailOpen',event=>{status.textContent='已打开设备详情 · '+event.detail.row.name+' · 已选 '+(dataLinkTable.getSelectedRows?.().length||0)+' 条'});tableHost.addEventListener('candy:detailClose',()=>updateDataLinkStatus(status,'详情已关闭'));tableHost.addEventListener('candy:batchAction',event=>{const result=event.detail.result||{};status.textContent=event.detail.action==='mark'?'批量标记完成 · '+(result.count||0)+' 条':'导出 CSV 完成 · '+(result.count||0)+' 条'});tableHost.addEventListener('candy:batchActionError',event=>{status.textContent='批量操作失败 · '+event.detail.error});dataLinkForm=CandyUI.form.render({elem:formHost,variant:resolveVariant('form',themes[current]),fields:[{name:'query',label:'设备或区域',placeholder:'例如：A区 / 雷达'},{name:'state',label:'状态',type:'select',options:[{value:'',label:'全部状态'},{value:'在线',label:'在线'},{value:'维护',label:'维护'},{value:'告警',label:'告警'}]}],onSubmit:event=>{status.textContent='正在加载数据…';dataLinkTable.setQuery({query:event.value.query||'',state:event.value.state||'',page:1}).then(()=>{updateDataLinkStatus(status,'查询完成 · '+dataLinkTable.getVisibleCount()+' 条当前页')}).catch(error=>{status.textContent='查询失败 · '+error.message})}});dataLinkTable.reload().then(()=>{updateDataLinkStatus(status,'示例数据已连接 · '+dataLinkTable.getPageCount()+' 页')}).catch(()=>{status.textContent='示例数据连接失败'})}
 const tableViewLabel='列视图';
 function presetSafeOptions(value){if(Array.isArray(value))return value.map(presetSafeOptions);if(value&&typeof value==='object'){const result={};for(const [key,item] of Object.entries(value)){if(['elem','variant','style','onAction'].includes(key)||typeof item==='function')continue;result[key]=presetSafeOptions(item)}return result}return value}
 function validPreset(value){return value&&typeof value.name==='string'&&Boolean(themes[value.theme])&&value.components&&typeof value.components==='object'}
 function readPresets(){try{const raw=window.localStorage.getItem(PRESET_STORAGE_KEY),parsed=raw?JSON.parse(raw):[];return Array.isArray(parsed)?parsed.filter(validPreset):[]}catch{return[]}}
 function writePresets(list){try{window.localStorage.setItem(PRESET_STORAGE_KEY,JSON.stringify(list));return true}catch{presetStatus.textContent='浏览器存储不可用，方案未保存';return false}}
 function snapshotPreset(name){return{name:(name||'').trim()||themes[current].title,theme:current,components:Object.fromEntries(Object.keys(options).map(component=>{const merged={...options[component],...(customOptions[component]||{})},style=instances[component]?.getStyle?.()||merged.style||{};return[component,{options:presetSafeOptions(merged),variant:resolveVariant(component,themes[current]),style:presetSafeOptions(style)}]}))}}
 function syncPresetCompareSelects(){const list=readPresets();[comparePresetA,comparePresetB].forEach(select=>{if(!select)return;const selected=select.value;select.replaceChildren(new Option('选择方案',''));list.forEach(item=>select.append(new Option(item.name,item.name)));if(list.some(item=>item.name===selected))select.value=selected})}
 function refreshPresetSelect(){const selected=presetSelect.value;const list=readPresets();presetSelect.replaceChildren(new Option('选择方案',''));list.forEach(item=>presetSelect.append(new Option(item.name,item.name)));if(list.some(item=>item.name===selected))presetSelect.value=selected;syncPresetCompareSelects()}
 function hasSavedStyle(component){const style=component?.style;return style&&typeof style==='object'&&Object.keys(style).length>0}
 function comparePresets(nameA,nameB){const presetA=readPresets().find(item=>item.name===nameA),presetB=readPresets().find(item=>item.name===nameB);if(!presetA||!presetB)return{ready:false,theme:null,style:{a:0,b:0,same:false},options:{count:0},components:[],remaining:0,message:'请选择两个已保存方案'};const names=[...new Set([...Object.keys(presetA.components||{}),...Object.keys(presetB.components||{})])],changed=names.filter(name=>{const a=presetA.components?.[name]||{},b=presetB.components?.[name]||{};return a.variant!==b.variant||JSON.stringify(presetSafeOptions(a.options||{}))!==JSON.stringify(presetSafeOptions(b.options||{}))||JSON.stringify(presetSafeOptions(a.style||{}))!==JSON.stringify(presetSafeOptions(b.style||{}))}),styleA=names.filter(name=>hasSavedStyle(presetA.components?.[name])).length,styleB=names.filter(name=>hasSavedStyle(presetB.components?.[name])).length;return{ready:true,theme:{a:presetA.theme,b:presetB.theme,same:presetA.theme===presetB.theme},style:{a:styleA,b:styleB,same:styleA===styleB},options:{count:changed.length},components:changed.slice(0,8),remaining:Math.max(0,changed.length-8),message:changed.length?'发现 '+changed.length+' 个控件差异':'两个方案的控件参数一致'}}
 function renderPresetComparison(){if(!comparePresetA||!comparePresetB)return null;const result=comparePresets(comparePresetA.value,comparePresetB.value);compareSummary.textContent=result.ready?[(result.theme.same?'主题一致':'主题 '+(themes[result.theme.a]?.title||result.theme.a)+' / '+(themes[result.theme.b]?.title||result.theme.b)),'风格覆盖 '+result.style.a+' / '+result.style.b,'参数差异 '+result.options.count].join(' · '):result.message;compareDiffList?.replaceChildren(...result.components.map(name=>{const item=document.createElement('li');item.textContent=name;return item}));if(compareDiffList&&result.remaining){const item=document.createElement('li');item.textContent='还有 '+result.remaining+' 个控件';compareDiffList.append(item)}return result}
 function loadComparedPreset(name){const preset=readPresets().find(item=>item.name===name);if(!preset){compareSummary.textContent='请选择有效的已保存方案';return false}try{applyPreset(preset);renderPresetComparison();return true}catch(error){compareSummary.textContent='加载失败：'+error.message;return false}}
 function savePreset(preset){const list=readPresets().filter(item=>item.name!==preset.name);list.push(preset);if(!writePresets(list))return;presetName.value=preset.name;refreshPresetSelect();presetSelect.value=preset.name;presetStatus.textContent='已保存：'+preset.name}
 function applyPreset(preset){if(!validPreset(preset))throw new Error('未知材质方案');for(const instance of Object.values(instances))instance.destroy();instances={};customOptions={};setTheme(preset.theme);for(const [component,data] of Object.entries(preset.components||{}))if(options[component])customOptions[component]={...(data.options||{}),style:data.style||{}};mountAll();syncAllStylePresets();presetName.value=preset.name;presetSelect.value=preset.name;presetStatus.textContent='已加载：'+preset.name}
 function deletePreset(name){const target=(name||'').trim();if(!target)return;const next=readPresets().filter(item=>item.name!==target);if(next.length===readPresets().length){presetStatus.textContent='未找到方案：'+target;return}if(!writePresets(next))return;refreshPresetSelect();presetStatus.textContent='已删除：'+target}
 function exportPreset(preset,format){if(format==='json')return JSON.stringify(preset,null,2);return Object.entries(preset.components||{}).map(([name,component])=>{const config={...(component.options||{}),variant:component.variant,style:component.style||{},elem:`#${name}-target`};return'// '+name+'\nCandyUI.'+name+'.render('+JSON.stringify(config,null,2)+');'}).join('\n\n')}
 function copyText(value,label){const fallback=()=>{const textarea=document.createElement('textarea');textarea.value=value;textarea.setAttribute('readonly','');textarea.style.position='fixed';textarea.style.opacity='0';document.body.append(textarea);textarea.select();try{document.execCommand('copy');presetStatus.textContent=label+'已复制'}catch{presetStatus.textContent='代码已选中，请按 Ctrl+C'}textarea.remove()};if(navigator.clipboard?.writeText){navigator.clipboard.writeText(value).then(()=>{presetStatus.textContent=label+'已复制'}).catch(fallback)}else fallback()}
 function selectedOrCurrentPreset(){const selected=readPresets().find(item=>item.name===presetSelect.value);return selected||snapshotPreset(presetName.value)}
 presetName.value=themes[current].title;refreshPresetSelect();comparePresetA?.addEventListener('change',renderPresetComparison);comparePresetB?.addEventListener('change',renderPresetComparison);compareLoadA?.addEventListener('click',()=>loadComparedPreset(comparePresetA?.value));compareLoadB?.addEventListener('click',()=>loadComparedPreset(comparePresetB?.value));presetSave.addEventListener('click',()=>savePreset(snapshotPreset(presetName.value)));presetLoad.addEventListener('click',()=>{const preset=readPresets().find(item=>item.name===presetSelect.value);if(!preset){presetStatus.textContent='请选择已保存方案';return}try{applyPreset(preset)}catch(error){presetStatus.textContent='加载失败：'+error.message}});presetDelete.addEventListener('click',()=>deletePreset(presetSelect.value||presetName.value));presetJson.addEventListener('click',()=>copyText(exportPreset(selectedOrCurrentPreset(),'json'),'JSON '));presetCode.addEventListener('click',()=>copyText(exportPreset(selectedOrCurrentPreset(),'code'),'代码 '));
document.querySelectorAll('[data-style]').forEach(b=>b.addEventListener('click',()=>setTheme(b.dataset.style)));
disabled.addEventListener('change',()=>{if(scene)scene.setEnabled(!disabled.checked);for(const instance of Object.values(instances))instance.disable?.(disabled.checked)});
document.getElementById('studioReset').addEventListener('click',()=>{for(const instance of Object.values(instances))instance.destroy();instances={};customOptions={};disabled.checked=false;if(scene)scene.setEnabled(true);mountAll();syncAllStylePresets();if(scene)scene.setTheme(themes[current].scene);log.textContent='已恢复样例初始值'});
document.querySelectorAll('[data-demo-toggle]').forEach(button=>button.addEventListener('click',()=>{const name=button.dataset.demoToggle,instance=instances[name];instance.setValue(!instance.getValue());button.textContent=instance.getValue()?'停止加载':'开始加载';}));
document.querySelectorAll('[data-demo-action]').forEach(button=>button.addEventListener('click',()=>{const [name,action]=button.dataset.demoAction.split(':');instances[name]?.[action]?.();}));
disabled.addEventListener('change',()=>document.querySelectorAll('[data-demo-toggle],[data-demo-action]').forEach(b=>b.disabled=disabled.checked));
document.getElementById('studioReset').addEventListener('click',()=>document.querySelectorAll('[data-demo-toggle],[data-demo-action]').forEach(b=>{b.disabled=false;if(b.dataset.demoToggle)b.textContent='停止加载';}));
document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{const key=button.dataset.filter;document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));document.querySelectorAll('.studio-panel[data-group]').forEach(panel=>panel.hidden=key!=='all'&&panel.dataset.group!==key);}));
// Open a real, independent preview for configuration; apply explicitly to the originating card.
function editParameters(name,panel){
  const dialog=document.createElement('dialog');dialog.className='cui-dialog';dialog.setAttribute('aria-label','控件参数调试');
  dialog.innerHTML='<div class="cui-dialog-head"><h2></h2><button type="button" class="cui-parameter-btn" data-close>关闭</button></div><div class="cui-dialog-grid"><section class="cui-dialog-preview"><div class="cui-dialog-preview-title"><span>实时预览</span><select aria-label="预览主题"></select></div><div class="cui-dialog-stage"></div><p>参数即时生效；预览主题仅供比较，同步时保留工作台主题。</p><div style="padding:0 14px 14px"><button type="button" class="cui-parameter-btn cui-primary" data-apply>应用到当前控件</button></div></section><div class="cui-parameter-editor"></div></div>';
  const stage=dialog.querySelector('.cui-dialog-stage'),themeSelect=dialog.querySelector('select'),editorHost=dialog.querySelector('.cui-parameter-editor'),previewTitle=dialog.querySelector('h2');
  Object.entries(themes).forEach(([id,theme])=>{const option=document.createElement('option');option.value=id;option.textContent=theme.title;themeSelect.append(option);});
  let previewThemeId=current;
  previewTitle.textContent=panel.querySelector('h2').firstChild.textContent.trim()+' · 参数调试';
  document.body.append(dialog);
  let preview=null,opts={...options[name],...(customOptions[name]||{}),variant:resolveVariant(name,themes[current]),style:instances[name].getStyle()};
  if(instances[name].getValue&& !['login','table','form','upload','button','modal','toast','tooltip'].includes(name)){try{opts.value=instances[name].getValue();}catch{}}
  function draw(next){
    const host=document.createElement('div'),previewVariant=resolveVariant(name,themes[previewThemeId]),candidate=CandyUI[name].render({elem:host,...next,variant:previewVariant});
    preview?.destroy();preview=candidate;opts={...next,variant:previewVariant};stage.replaceChildren(preview.root);stage.dataset.candyTheme=previewThemeId;themeSelect.value=previewThemeId;
  }
  try{draw(opts);}catch(e){dialog.remove();log.textContent='参数预览错误：'+e.message;return;}
  const {variant:initialVariant,style:initialStyle,...initialData}=opts;
  const editor=CandyStyleEditor.mount(editorHost,{name,getInstance:()=>preview,getOptions:()=>opts,applyOptions:draw});
  themeSelect.addEventListener('change',()=>{previewThemeId=themeSelect.value;draw(opts);editor.refresh(true)});
  dialog.querySelector('[data-close]').onclick=()=>dialog.close();
  dialog.querySelector('[data-apply]').onclick=()=>{
    const {variant,style,...data}=opts;
    try{
      const original=instances[name],previous=customOptions[name]||{},newStyle=preview.getStyle();
      const hasOptionsChange=JSON.stringify(initialData)!==JSON.stringify(data);
      if(hasOptionsChange){
        const host=document.createElement('div'),candidate=CandyUI[name].render({...data,elem:host,variant:resolveVariant(name,themes[current]),style:newStyle,disabled:disabled.checked,onAction:e=>record(name,e)});
        candidate.root.removeAttribute('data-style-preset');
        original.destroy();panel.querySelector('[data-sample]').replaceChildren(candidate.root);instances[name]=candidate;
      }else{original.resetStyle();original.setStyle(newStyle);original.root.removeAttribute('data-style-preset');}
      customOptions[name]={...(hasOptionsChange?data:previous),style:newStyle};log.textContent=name+' / 参数已应用';dialog.close();
      syncStylePreset(panel,name);
    }catch(e){editorHost.querySelector('.cui-parameter-status').textContent='应用失败：'+e.message;}
  };
  dialog.addEventListener('close',()=>{preview?.destroy();dialog.remove();},{once:true});
  dialog.showModal();
}
function syncStylePreset(panel,name){
  const picker=panel?.querySelector('[data-style-preset-picker]'),instance=instances[name];
  if(!picker||!instance)return;
  const id=instance.root.dataset.stylePreset||'';
  const select=picker.querySelector('select');
  if(select)select.value=id;
  picker.dataset.active=id;
  const output=picker.querySelector('output');
  if(output){const item=CandyUI.stylePresets.catalog().find(entry=>entry.id===id);output.textContent=item?item.description:'主题默认';}
}
function syncAllStylePresets(){document.querySelectorAll('.studio-panel[data-group]').forEach(panel=>syncStylePreset(panel,panel.querySelector('[data-sample]').dataset.sample));}
function setStylePreset(name,id){
  const instance=instances[name];
  if(!instance)return false;
  if(!id){instance.resetStyle();instance.root.removeAttribute('data-style-preset');const next={...(customOptions[name]||{})};delete next.style;customOptions[name]=next;return true;}
  instance.resetStyle();CandyUI.stylePresets.apply(name,id,instance);customOptions[name]={...(customOptions[name]||{}),style:instance.getStyle()};
  return true;
}
function applyStylePreset(panel,name,id){
  try{
    setStylePreset(name,id);
    syncStylePreset(panel,name);log.textContent=name+' / '+(id?CandyUI.stylePresets.catalog().find(item=>item.id===id)?.label:'主题默认');
  }catch(error){log.textContent='风格预设失败 · '+error.message;syncStylePreset(panel,name);}
}
function applyStylePresetToAll(id){
  if(!id)throw new Error('请先选择批量风格');
  let applied=0;
  for(const name of Object.keys(instances))if(setStylePreset(name,id))applied++;
  syncAllStylePresets();
  const item=CandyUI.stylePresets.catalog().find(entry=>entry.id===id);
  if(styleWorkflowStatus)styleWorkflowStatus.textContent='已应用 '+(item?.label||id)+' · '+applied+' 个控件';
  return applied;
}
function clearAllStylePresets(){
  let cleared=0;
  for(const name of Object.keys(instances))if(setStylePreset(name,''))cleared++;
  syncAllStylePresets();
  if(styleWorkflowStatus)styleWorkflowStatus.textContent='已清除局部覆盖 · '+cleared+' 个控件';
  if(batchStylePreset)batchStylePreset.value='';
  return cleared;
}
function syncStyleWorkflow(){
  if(!batchStylePreset)return;
  const selected=batchStylePreset.value;
  batchStylePreset.replaceChildren(new Option('选择风格',''));
  CandyUI.stylePresets.catalog().forEach(item=>batchStylePreset.append(new Option(item.label,item.id)));
  if([...batchStylePreset.options].some(option=>option.value===selected))batchStylePreset.value=selected;
}
for(const panel of document.querySelectorAll('.studio-panel[data-group]')){
  const name=panel.querySelector('[data-sample]').dataset.sample,button=document.createElement('button'),picker=document.createElement('div'),label=document.createElement('label'),select=document.createElement('select'),output=document.createElement('output');
  button.type='button';button.className='studio-parameter-open';button.textContent='参数 / 代码';button.setAttribute('aria-label',name+' 参数与代码');button.onclick=()=>editParameters(name,panel);panel.querySelector('h2').append(button);
  picker.className='studio-style-presets';picker.dataset.stylePresetPicker='true';label.textContent='风格预设';select.setAttribute('aria-label',name+' 风格预设');select.append(new Option('主题默认',''));CandyUI.stylePresets.catalog().forEach(item=>select.append(new Option(item.label,item.id)));output.textContent='主题默认';label.append(select);picker.append(label,output);select.addEventListener('change',()=>applyStylePreset(panel,name,select.value));panel.querySelector('[data-sample]').after(picker);
}
initScene();mountAll();setTheme(current);initDataLink();syncStyleWorkflow();syncAllStylePresets();applyStylePresetAllButton?.addEventListener('click',()=>{try{applyStylePresetToAll(batchStylePreset?.value)}catch(error){if(styleWorkflowStatus)styleWorkflowStatus.textContent=error.message;}});clearStylePresetsButton?.addEventListener('click',()=>clearAllStylePresets());window.materialStudio={get theme(){return current},get instances(){return instances},get scene(){return scene},sceneControls:{setMotion:applySceneMotion,setGraphics:applySceneGraphics,get status(){return scene?.status||null}},dataLink:{getViewConfig:()=>dataLinkTable?.getViewConfig?.(),resetViewConfig:()=>dataLinkTable?.resetViewConfig?.()},setTheme};
})();
