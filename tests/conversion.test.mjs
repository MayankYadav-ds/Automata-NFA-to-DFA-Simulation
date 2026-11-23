import test from 'node:test';
import assert from 'node:assert/strict';
import {convert,verify,simulate,accepts,tokenize,validate} from '../src/core.mjs';
import {examples} from '../src/examples.mjs';
const intended=[
  w=>w.endsWith('01'),w=>w.includes('101'),w=>/^0*$/.test(w),w=>w.length===1,w=>w==='0'
];
const words=[''];
for(let len=1;len<=8;len++)for(let x=0;x<2**len;x++)words.push(x.toString(2).padStart(len,'0'));
for(const [i,ex] of examples.entries())test(ex.title,()=>{
  const {nfa:n,reachable,cases}=ex,{dfa:d,steps}=convert(n);
  assert.equal(d.states.length,reachable);
  assert.equal(d.transitions.length,d.states.length*d.alphabet.length);
  assert.equal(new Set([...d.subsets.values()].map(s=>JSON.stringify(s))).size,d.states.length);
  for(const state of d.states)for(const a of d.alphabet){
    const matches=d.transitions.filter(([from,label])=>from===state&&label===a);
    assert.equal(matches.length,1);assert.ok(d.states.includes(matches[0][2]));
  }
  for(const [word,expected] of [...cases,...words.map(w=>[w,intended[i](w)])]){
    const result=simulate(n,d,[...word]);
    assert.equal(result.nfa,expected,word);
    assert.equal(result.dfa,expected,word);
    assert.equal(accepts(n,[...word]),expected,word);
  }
  assert.equal(steps.length,d.transitions.length+2);
  assert.deepEqual(verify(n,d),{equivalent:true,visited:reachable});
});
test('epsilon cycle closes the initial subset and terminates',()=>{
  const {dfa}=convert(examples[2].nfa);
  assert.deepEqual(dfa.subsets.get(dfa.initial),['q0','q1']);
  assert.ok(dfa.accepting.includes(dfa.initial));
});
test('unreachable state excluded and empty subset loops for all inputs',()=>{
  const {dfa}=convert(examples[4].nfa);
  assert.ok([...dfa.subsets.values()].every(s=>!s.includes('q2')));
  const [dead]=[...dfa.subsets].find(([,s])=>!s.length);
  assert.deepEqual(dfa.transitions.filter(([s])=>s===dead),[['D2','0',dead],['D2','1',dead]]);
});
test('empty alphabet and empty transition relation',()=>{
  const n={states:['a'],initial:'a',accepting:['a'],transitions:[],alphabet:[]};
  const {dfa}=convert(n);
  assert.deepEqual(dfa.transitions,[]);
  assert.equal(simulate(n,dfa,[]).dfa,true);
  assert.throws(()=>simulate(n,dfa,['x']),/Unknown input symbol/);
  assert.equal(convert({...n,alphabet:['a']}).dfa.states.length,2);
});
test('reject malformed NFA and duplicate states or transitions',()=>{
  const n=examples[0].nfa;
  for(const draft of [null,{...n,states:['q0','q0']},{...n,states:['','q0']},{...n,initial:'missing'},
  {...n,transitions:[['q0','0','missing']]},{...n,transitions:[['q0','x','q1']]},
  {...n,transitions:[n.transitions[0],n.transitions[0]]},{...n,alphabet:['ε']}])assert.throws(()=>validate(draft));
});
test('state limit aborts conversion and word tokenization handles epsilon and multi-character symbols',()=>{
  assert.throws(()=>convert(examples[0].nfa,2),/exceeded/);
  assert.throws(()=>convert(examples[0].nfa,0),/positive/);
  assert.deepEqual(tokenize('ε',['0']),[]);
  assert.deepEqual(tokenize('cat dog',['cat','dog']),['cat','dog']);
  assert.deepEqual(tokenize('101',['0','1']),['1','0','1']);
});
test('formal check returns a shortest counterexample',()=>{
  const n=examples[0].nfa,{dfa}=convert(n);
  assert.deepEqual(verify(n,{...dfa,accepting:[]}).word,['0','1']);
});