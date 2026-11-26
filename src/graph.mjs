import {subset} from './core.mjs';
const ns='http://www.w3.org/2000/svg';
function shape(type,attrs={},value) {
  const el=document.createElementNS(ns,type);
  for(const [k,v] of Object.entries(attrs)) el.setAttribute(k,v);
  if(value!==undefined) el.textContent=value;
  return el;
}
export function graph(host,m,id,download) {
  host.replaceChildren();
  if(!m?.states.length) {
    const p=document.createElement('p'); p.className='blank';
    p.textContent=id==='dfa'?'Convert an NFA to see its reachable subsets.':'Add a state to begin.';
    host.append(p); return ()=>{};
  }
  const r=29, cols=Math.min(5,Math.ceil(Math.sqrt(m.states.length)));
  const positions=new Map(m.states.map((s,i)=>[s,[90+i%cols*145,85+Math.floor(i/cols)*135]]));
  const width=cols*145+30,height=Math.ceil(m.states.length/cols)*135+25;
  const svg=shape('svg',{viewBox:'0 0 '+width+' '+height,role:'group','aria-label':id.toUpperCase()+' transition diagram'});
  const defs=shape('defs'), marker=shape('marker',{id:id+'-arrow',viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:7,markerHeight:7,orient:'auto-start-reverse'});
  marker.append(shape('path',{d:'M0 0L10 5L0 10Z',fill:'#667587'})); defs.append(marker); svg.append(defs);
  const tools=document.createElement('div'); tools.className='graph-tools';
  const info=document.createElement('p'); info.className='graph-info';
  let zoom=1,cx=width/2,cy=height/2,drag;
  function view(){svg.setAttribute('viewBox',[cx-width/zoom/2,cy-height/zoom/2,width/zoom,height/zoom].join(' '));}
  svg.style.touchAction='none';
  svg.addEventListener('pointerdown',e=>{if(e.target.closest('.node'))return;drag=[e.clientX,e.clientY];svg.setPointerCapture(e.pointerId);});
  svg.addEventListener('pointermove',e=>{
    if(!drag)return;
    const matrix=svg.getScreenCTM();
    cx-=(e.clientX-drag[0])/matrix.a; cy-=(e.clientY-drag[1])/matrix.d;
    drag=[e.clientX,e.clientY]; view();
  });
  for(const ev of ['pointerup','pointercancel','lostpointercapture']) svg.addEventListener(ev,()=>{drag=null;});
  for(const [label,fn] of [['Zoom +',()=>{zoom=Math.min(5,zoom*1.3);view();}],['Zoom −',()=>{zoom=Math.max(.5,zoom/1.3);view();}],['Reset view',()=>{zoom=1;cx=width/2;cy=height/2;view();}],['Save SVG',()=>{
    const copy=svg.cloneNode(true);
    copy.setAttribute('viewBox','0 0 '+width+' '+height);
    copy.setAttribute('width',width); copy.setAttribute('height',height);
    copy.prepend(shape('style',{},'.edge{fill:none;stroke:#667587;stroke-width:2}.edge.active{stroke:#a36712;stroke-width:3}.edge-label{fill:#293542;stroke:#ffffff;stroke-width:5;paint-order:stroke;text-anchor:middle;font:14px monospace}.node circle{fill:#edf4ff;stroke:'+ (id==='dfa'?'#26734d':'#245d9e') +';stroke-width:2}.node.active circle{stroke:#a36712}.node text{fill:#172334;text-anchor:middle;dominant-baseline:central;font:14px monospace}'));
    copy.insertBefore(shape('rect',{width,height,fill:'#ffffff'}),copy.children[1]);
    download(id+'.svg',new XMLSerializer().serializeToString(copy),'image/svg+xml');
  }]]){const b=document.createElement('button'); b.textContent=label;b.onclick=fn;tools.append(b);}
  const groups=new Map(), edges=[], nodes=new Map();
  for(const [from,a,to] of m.transitions){
    const k=JSON.stringify([from,to]);
    if(!groups.has(k)) groups.set(k,{from,to,symbols:[]});
    groups.get(k).symbols.push(a);
  }
  const arrow='url(#'+id+'-arrow)';
  for(const {from,to,symbols} of groups.values()){
    const [x,y]=positions.get(from),[tx,ty]=positions.get(to);
    let d,lx,ly;
    if(from===to){d=`M ${x-18} ${y-23} C ${x-52} ${y-76}, ${x+52} ${y-76}, ${x+18} ${y-23}`;lx=x;ly=y-65;}
    else{
      const dist=Math.hypot(tx-x,ty-y),ux=(tx-x)/dist,uy=(ty-y)/dist;
      const bend=groups.has(JSON.stringify([to,from]))?42:dist>170?25:0;
      const mx=(x+tx)/2-uy*bend,my=(y+ty)/2+ux*bend;
      const sd=Math.hypot(mx-x,my-y), ed=Math.hypot(tx-mx,ty-my);
      const sx=x+(mx-x)/sd*r,sy=y+(my-y)/sd*r;
      const ex=tx+(mx-tx)/ed*(r+3),ey=ty+(my-ty)/ed*(r+3);
      d=`M ${sx} ${sy} Q ${mx} ${my} ${ex} ${ey}`;lx=(sx+2*mx+ex)/4;ly=(sy+2*my+ey)/4-6;
    }
    const path=shape('path',{d,class:'edge','marker-end':arrow});
    edges.push({from,to,symbols,path});
    svg.append(path,shape('text',{class:'edge-label',x:lx,y:ly},symbols.join(', ')));
  }
  if(positions.has(m.initial)){
    const [x,y]=positions.get(m.initial);
    svg.append(shape('path',{d:`M ${x-67} ${y} H ${x-r-3}`,class:'edge','marker-end':arrow}));
  }
  const describe=s=>s+' · '+[m.subsets ? subset(m.subsets.get(s)) : 'NFA state',s===m.initial?'Initial':'',m.accepting.includes(s)?'Accepting':''].filter(Boolean).join(' · ');
  for(const [s,[x,y]] of positions){
    const g=shape('g',{class:'node',tabindex:0,role:'button','aria-label':describe(s)});
    g.append(shape('title',{},describe(s)),shape('circle',{cx:x,cy:y,r}));
    if(m.accepting.includes(s))g.append(shape('circle',{cx:x,cy:y,r:r-5}));
    g.append(shape('text',{x,y},s.length>6?s.slice(0,5)+'…':s));
    g.onclick=()=>{info.textContent=describe(s);highlight([s]);};
    g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();g.onclick();}};
    nodes.set(s,g);svg.append(g);
  }
  info.textContent='Select a state to inspect it. Drag to pan.';
  host.append(tools,svg,info);
  function highlight(active=[],from,a,to){
    const names=new Set(active);
    for(const [s,g] of nodes)g.classList.toggle('active',names.has(s));
    for(const edge of edges)edge.path.classList.toggle('active',a!==undefined&&edge.symbols.includes(a)&& (Array.isArray(from)?from.includes(edge.from):edge.from===from) && (to===undefined||edge.to===to));
  }
  return highlight;
}