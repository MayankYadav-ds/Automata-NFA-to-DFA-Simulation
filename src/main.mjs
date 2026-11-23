import {EPS,subset,validate,index,construction,simulate,tokenize,verify,samples,accepts} from './core.mjs';
import {examples} from './examples.mjs';
import {graph} from './graph.mjs';
const $=id=>document.getElementById(id);
const el=(tag,value)=>{const node=document.createElement(tag);if(value!==undefined)node.textContent=value;return node;};
const button=(label,fn)=>{const b=el('button',label);b.type='button';b.onclick=fn;return b;};
const options=(id,values,selected)=>{$(id).replaceChildren(...values.map(([key,label])=>new Option(label,key)));if(selected!==undefined)$(id).value=selected;};
const entries=items=>items.map(x=>[x,x]);
const message=(value='',error=false)=>{$('notice').textContent=value;$('notice').classList.toggle('error',error);};
const pause=()=>{clearInterval(timer);timer=null;};
let n,dfa,steps=[],step=-1,timer,revision=0,nHighlight,dHighlight;
function download(name,data,type){
  const url=URL.createObjectURL(new Blob([data],{type})),a=el('a');
  a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function safe(fn){try{fn();}catch(e){message(e.message,true);}}
function update(change){
  safe(()=>{
    const draft=structuredClone(n);change(draft);
    if(draft.states.length)validate(draft);
    n=draft;$('examples').value='';$('example-note').textContent='Custom automaton';refresh();
  });
}
function refresh(){
  pause();revision++;dfa=null;steps=[];step=-1;
  for(const id of ['result','proof','history'])$(id).replaceChildren();
  $('convert').disabled=!n.states.length;
  $('nfa-meta').textContent=n.states.length+' states · '+n.transitions.length+' transitions';
  $('dfa-meta').textContent='Awaiting conversion';
  options('initial',entries(n.states),n.initial);
  for(const id of ['from','to'])options(id,entries(n.states));
  options('symbol',entries([...n.alphabet,EPS]));
  $('alphabet').value=n.alphabet.join(', ');
  $('states').replaceChildren(...n.states.map(s=>{
    const item=el('li'),label=el('label'),check=el('input');
    check.type='checkbox';check.checked=n.accepting.includes(s);check.setAttribute('aria-label',s+' accepting');
    check.onchange=()=>update(d=>{d.accepting=check.checked?[...d.accepting,s]:d.accepting.filter(x=>x!==s);});
    label.append(check,' '+s);
    item.append(label,button('Rename',()=>{
      const field=el('input');field.value=s;field.setAttribute('aria-label','New name for '+s);
      const save=()=>update(d=>{
        const name=field.value.trim();
        d.states[d.states.indexOf(s)]=name;
        if(d.initial===s)d.initial=name;
        d.accepting=d.accepting.map(x=>x===s?name:x);
        d.transitions=d.transitions.map(([from,a,to])=>[from===s?name:from,a,to===s?name:to]);
      });
      item.replaceChildren(field,button('Save',save),button('Cancel',()=>{item.replaceChildren(...original);}));
      field.onkeydown=e=>{if(e.key==='Enter')save();};field.focus();field.select();
    }),button('Delete',()=>update(d=>{
      d.states=d.states.filter(x=>x!==s);d.accepting=d.accepting.filter(x=>x!==s);
      d.transitions=d.transitions.filter(([from,,to])=>from!==s&&to!==s);
      if(d.initial===s)d.initial=d.states[0]??null;
    })));
    const original=[...item.childNodes];
    return item;
  }));
  $('edges').replaceChildren(...n.transitions.map(([from,a,to],i)=>{
    const li=el('li'),value=el('span',from+' —'+a+'→ '+to);
    li.append(value,button('Remove',()=>update(d=>d.transitions.splice(i,1))));
    return li;
  }));
  nHighlight=graph($('nfa-graph'),n,'nfa',download);
  dHighlight=graph($('dfa-graph'),null,'dfa',download);
  renderTables();showStep();message();
}
function load(i){
  const ex=examples[i];n=structuredClone(ex.nfa);$('examples').value=i;
  $('example-note').textContent=ex.description+' Expected: '+ex.reachable+' reachable subsets.';
  refresh();
}
function submit(id,fn){$(id).onsubmit=e=>{e.preventDefault();fn();};}
options('examples',[['','Custom automaton'],...examples.map((e,i)=>[i,e.title])],0);
$('examples').onchange=()=>{if($('examples').value!=='')load(Number($('examples').value));else $('examples').value=examples.findIndex(e=>JSON.stringify(e.nfa)===JSON.stringify(n));};
$('reset').onclick=()=>{n={states:[],alphabet:['0','1'],initial:null,accepting:[],transitions:[]};$('examples').value='';$('example-note').textContent='Custom automaton';refresh();};
submit('add-state',()=>{const field=$('state-name'),name=field.value.trim();const old=n;update(d=>{d.states.push(name);d.initial??=name;});if(n!==old)field.value='';});
$('initial').onchange=()=>update(d=>{d.initial=$('initial').value;});
submit('alphabet-form',()=>update(d=>{
  const value=$('alphabet').value.trim();
  const alphabet=value===''?[]:value.split(',').map(s=>s.trim());
  validate({...d,states:['alphabet-check'],initial:'alphabet-check',accepting:[],transitions:[],alphabet});
  if(d.transitions.some(([,a])=>a!==EPS&&!alphabet.includes(a)))throw Error('Remove transitions using symbols you want to delete first.');
  d.alphabet=alphabet;
}));
submit('add-edge',()=>update(d=>{
  if(!d.states.length)throw Error('Add states before adding a transition.');
  d.transitions.push(['from','symbol','to'].map(id=>$(id).value));
}));
$('import').onclick=()=>$('file').click();
$('file').onchange=async()=>{
  const f=$('file').files[0];$('file').value='';
  if(!f)return;
  try{
    if(f.size>1000000)throw Error('Choose a JSON file smaller than 1 MB.');
    const {states,alphabet,initial,accepting,transitions}=validate(JSON.parse(await f.text()));
    n={states,alphabet,initial,accepting,transitions};$('examples').value='';$('example-note').textContent='Imported automaton';refresh();
    message('NFA imported.');
  }catch(e){message('Import failed. '+e.message,true);}
};
$('export').onclick=()=>safe(()=>download('nfa.json',JSON.stringify(validate(n),null,2),'application/json'));
const csvCell=value=>'"'+value.replaceAll('"','""')+'"';
function table(m){
  const rows=index(m),alphabet=m.subsets?m.alphabet:[...m.alphabet,EPS];
  return [['State',...(m.subsets?['NFA subset']:[]),...alphabet],...m.states.map(s=>[
    (s===m.initial?'→ ':'')+(m.accepting.includes(s)?'★ ':'')+s,
    ...(m.subsets?[subset(m.subsets.get(s))]:[]),
    ...alphabet.map(a=>m.subsets?rows.get(s).get(a)[0]:subset(rows.get(s).get(a)??[]))
  ])];
}
function drawTable(host,m){
  host.replaceChildren();
  if(!m?.states.length){host.append(el('p',m?'Add states to populate the table.':'Convert to populate the table.'));return;}
  const [head,...body]=table(m),t=el('table'),thead=t.createTHead(),tbody=t.createTBody();
  thead.insertRow().append(...head.map(s=>{const cell=el('th',s);cell.scope='col';return cell;}));
  for(const row of body)tbody.insertRow().append(...row.map(s=>el('td',s)));
  host.append(t);
}
function renderTables(){drawTable($('nfa-table'),n);drawTable($('dfa-table'),dfa);$('csv').disabled=!dfa;}
$('csv').onclick=()=>download('dfa.csv',table(dfa).map(row=>row.map(csvCell).join(',')).join('\r\n'),'text/csv;charset=utf-8');
const yieldUI=()=>new Promise(resolve=>setTimeout(resolve,0));
$('convert').onclick=async()=>{
  const version=++revision;
  pause();$('convert').disabled=true;
  dfa=null;steps=[];step=-1;renderTables();showStep();
  for(const id of ['result','proof','history'])$(id).replaceChildren();
  $('dfa-meta').textContent='Converting…';dHighlight=graph($('dfa-graph'),null,'dfa',download);
  message('Converting reachable subsets…');await yieldUI();
  try{
    const limit=Number($('limit').value);
    if(limit>4096)throw Error('The maximum configurable limit is 4096 states.');
    const generator=construction(n,limit), trace=[];
    let next=generator.next();
    while(!next.done){
      if(version!==revision)return;
      trace.push(next.value);
      if(trace.length%100===0){message('Converting · '+next.value.count+' subsets discovered');await yieldUI();if(version!==revision)return;}
      next=generator.next();
    }
    if(version!==revision)return;
    dfa=next.value;steps=trace;step=0;
    $('dfa-meta').textContent=dfa.states.length+' reachable states · '+dfa.transitions.length+' transitions';
    dHighlight=graph($('dfa-graph'),dfa,'dfa',download);
    renderTables();showStep();message('Conversion complete.');
  }catch(e){if(version===revision){$('dfa-meta').textContent='Awaiting conversion';message(e.message,true);}}
  finally{if(version===revision)$('convert').disabled=false;}
};
function showStep(){
  const s=steps[step];
  $('step-count').textContent=s?'Step '+(step+1)+' / '+steps.length:'Subset construction';
  $('step-title').textContent=s?.title??'Ready to convert';
  $('formula').textContent=s?.formula??'ε-closure → move → ε-closure';
  for(const b of $('controls').querySelectorAll('button'))b.disabled=!s||(b.dataset.step==='previous'&&step===0)||(b.dataset.step==='next'&&step===steps.length-1);
    $('test-help').textContent=dfa?'Type a word such as 101, or use Test ε for the empty string.':'Convert the example to start testing.';
  for(const id of ['empty','verify'])$(id).disabled=!dfa;
  $('test-form').querySelector('button').disabled=!dfa;
  nHighlight?.(s?.active,s?.members,s?.a);
  dHighlight?.(s?.accepting??[s?.from,s?.target],s?.from,s?.a,s?.target);
}
$('controls').onclick=e=>{
  const action=e.target.dataset.step;if(!action||!steps.length)return;
  pause();
  if(action==='play'){
    if(step===steps.length-1)step=0;
    timer=setInterval(()=>{step++;showStep();if(step===steps.length-1)pause();},950);
  }
  if(action==='next')step=Math.min(step+1,steps.length-1);
  if(action==='previous')step=Math.max(0,step-1);
  if(action==='reset')step=0;
  showStep();
};
function run(word){
  pause();
  $('history').replaceChildren();$('result').textContent='';
  safe(()=>{
    const out=simulate(n,dfa,word),frames=out.history;
    const buttons=frames.map((f,i)=>button(i===0?'Start':i+' · '+f.a,()=>{pause();draw(i);}));
    $('history').append(...buttons);
    function draw(i){
      const {a,active,state}=frames[i],prev=frames[i-1];
      const complete=i===frames.length-1;
      buttons.forEach((b,j)=>b.setAttribute('aria-current',String(i===j)));
      nHighlight(active,prev?.active,a);
      dHighlight([state],prev?.state,a,state);
      $('result').textContent='NFA '+subset(active)+' · DFA '+state+'\n'+(complete?
        'NFA: '+(out.nfa?'Accepted':'Rejected')+' · DFA: '+(out.dfa?'Accepted':'Rejected')+' · '+(out.nfa===out.dfa?'Agreement for this input':'Mismatch'):
        'Reading prefix '+i+' / '+word.length);
    }
    let i=0;draw(i);
    if(frames.length>1)timer=setInterval(()=>{draw(++i);if(i===frames.length-1)pause();},550);
    message();
  });
}
submit('test-form',()=>run(tokenize($('word').value,n.alphabet)));
$('empty').onclick=()=>{$('word').value=EPS;run([]);};
$('verify').onclick=()=>safe(()=>{
  const words=samples(n.alphabet),failures=words.filter(word=>accepts(n,word)!==simulate(n,dfa,word).dfa);
  const formal=verify(n,dfa);
  $('proof').textContent=(words.length-failures.length)+' / '+words.length+' sample cases agree.\n'+
    (formal.equivalent?'Formal check: language equivalent · '+formal.visited+' reachable pairs.':'Formal check: mismatch on '+(formal.word.join(' ')||EPS)+'.');
});
for(const id of ['builder','algorithm']){
  document.querySelector('nav a[href="#'+id+'"]').addEventListener('click',()=>{$(id).open=true;});
}
load(0);
