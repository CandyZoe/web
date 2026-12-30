CandyUI.register('workflow',{
  variants:{classic:'流程画布',hologram:'全息流程',ceramic:'陶瓷流程',neon:'霓虹流程',obsidian:'曜石仪表 · WORKFLOW','porcelain-3d':'浮雕陶瓷 · WORKFLOW',levitation:'磁悬浮舱 · WORKFLOW'},
  create(ctx){
    const {root:r,options:o,signal,emit}=ctx;
    let disabled=!!o.disabled,nodes=normalizeNodes(o.nodes),edges=Array.isArray(o.edges)?o.edges:[],selected=null;
    const wrap=document.createElement('div'),svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    wrap.className='cw-wrap';svg.className='cw-svg';svg.setAttribute('viewBox','0 0 640 320');svg.setAttribute('role','img');svg.setAttribute('aria-label',o.label??'流程关系图');r.append(wrap);wrap.append(svg);
    function normalizeNodes(value){return(Array.isArray(value)?value:[]).map((node,index)=>({...node,id:String(node.id??index),label:String(node.label??node.title??node.id??index),x:Number(node.x)||80+(index%4)*150,y:Number(node.y)||80+Math.floor(index/4)*110}))}
    function nodeBy(id){return nodes.find(node=>node.id===String(id))}
    function selectNode(id){const node=nodeBy(id);if(disabled||!node)return false;selected=node.id;paint();emit('select',{id:node.id,node:{...node}});return true}
    function adjacent(index,direction){const current=nodes[index];if(!current)return null;const candidates=nodes.map((node,nodeIndex)=>({node,nodeIndex,dx:node.x-current.x,dy:node.y-current.y})).filter(entry=>entry.nodeIndex!==index);const filtered=direction==='left'?candidates.filter(entry=>entry.dx<0):direction==='right'?candidates.filter(entry=>entry.dx>0):direction==='up'?candidates.filter(entry=>entry.dy<0):candidates.filter(entry=>entry.dy>0);filtered.sort((a,b)=>Math.hypot(a.dx,a.dy)-Math.hypot(b.dx,b.dy));return filtered[0]?.node}
    function paint(){
      svg.replaceChildren();
      const edgeGroup=document.createElementNS('http://www.w3.org/2000/svg','g'),nodeGroup=document.createElementNS('http://www.w3.org/2000/svg','g');
      edgeGroup.setAttribute('class','cw-edges');nodeGroup.setAttribute('class','cw-nodes');
      for(const edge of edges){const from=nodeBy(edge.from),to=nodeBy(edge.to);if(!from||!to)continue;const line=document.createElementNS('http://www.w3.org/2000/svg','line');line.setAttribute('x1',String(from.x));line.setAttribute('y1',String(from.y));line.setAttribute('x2',String(to.x));line.setAttribute('y2',String(to.y));line.setAttribute('class','cw-edge');edgeGroup.append(line)}
      nodes.forEach((node,index)=>{
        const group=document.createElementNS('http://www.w3.org/2000/svg','g'),box=document.createElementNS('http://www.w3.org/2000/svg','rect'),label=document.createElementNS('http://www.w3.org/2000/svg','text');
        group.setAttribute('class','cw-node');group.setAttribute('role','button');group.setAttribute('tabindex',disabled?'-1':'0');group.setAttribute('aria-label',node.label);group.setAttribute('aria-selected',String(selected===node.id));
        box.setAttribute('x',String(node.x-52));box.setAttribute('y',String(node.y-22));box.setAttribute('width','104');box.setAttribute('height','44');box.setAttribute('rx','10');label.setAttribute('x',String(node.x));label.setAttribute('y',String(node.y+4));label.textContent=node.label;group.append(box,label);
        group.addEventListener('click',()=>selectNode(node.id),{signal});
        group.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();selectNode(node.id);return}const direction=event.key==='ArrowLeft'?'left':event.key==='ArrowRight'?'right':event.key==='ArrowUp'?'up':event.key==='ArrowDown'?'down':null;if(!direction)return;event.preventDefault();const target=adjacent(index,direction);if(target)selectNode(target.id)},{signal});
        nodeGroup.append(group);
      });
      svg.append(edgeGroup,nodeGroup);
    }
    function setData(value={}){if(Array.isArray(value.nodes))nodes=normalizeNodes(value.nodes);if(Array.isArray(value.edges))edges=value.edges;selected=null;paint()}
    paint();
    return{setData,getValue:()=>selected?{...nodeBy(selected)}:null,selectNode,disable(value=true){disabled=!!value;paint()},variantChanged:paint}
  }
});
