export const EPS = 'ε';
export const subset = states => states.length ? '{' + states.join(', ') + '}' : '∅';
const canonical = states => [...new Set(states)].sort();
const key = states => JSON.stringify(states);
export function validate(n) {
  if (!n || !['states','alphabet','accepting','transitions'].every(k => Array.isArray(n[k]))) throw Error('Expected states, alphabet, accepting and transitions arrays.');
  for (const [label, items] of [['State names',n.states],['Alphabet symbols',n.alphabet],['Accepting states',n.accepting]]) {
    if (items.some(s => typeof s !== 'string' || !s || /[\s,{}\p{C}]/u.test(s)) || new Set(items).size !== items.length) throw Error(label + ' must be unique, nonempty and free of spaces, commas and braces.');
  }
  if (!n.states.includes(n.initial)) throw Error('Select an initial state.');
  if (n.alphabet.includes(EPS) || n.alphabet.includes('∅')) throw Error('ε and ∅ are reserved.');
  if (n.accepting.some(s => !n.states.includes(s))) throw Error('Unknown accepting state.');
  const seen = new Set();
  for (const t of n.transitions) {
    if (!Array.isArray(t) || t.length !== 3 || !n.states.includes(t[0]) || !n.states.includes(t[2]) || (t[1] !== EPS && !n.alphabet.includes(t[1]))) throw Error('A transition references an unknown state or symbol.');
    if (seen.has(key(t))) throw Error('Duplicate transition.');
    seen.add(key(t));
  }
  return n;
}
export function index(n) {
  const rows = new Map(n.states.map(s => [s,new Map()]));
  for (const [from,a,to] of n.transitions) {
    const row = rows.get(from);
    if (!row.has(a)) row.set(a,[]);
    row.get(a).push(to);
  }
  return rows;
}
export function closure(rows, seed) {
  const found = new Set(seed), queue = [...found];
  for (const s of queue) for (const t of rows.get(s).get(EPS) ?? []) {
    if (!found.has(t)) { found.add(t); queue.push(t); }
  }
  return canonical(found);
}
export const move = (rows, states, a) => canonical(states.flatMap(s => rows.get(s).get(a) ?? []));
export function* construction(n, limit = 128) {
  validate(n);
  if (!Number.isSafeInteger(limit) || limit < 1) throw Error('Enter a positive integer state limit.');
  const rows = index(n), ids = new Map(), states = [], transitions = [];
  function discover(members) {
    const id = key(members);
    if (ids.has(id)) return [ids.get(id),false];
    if (states.length >= limit) throw Error('Conversion exceeded the ' + limit + '-state limit. Raise the limit or simplify the NFA.');
    const name = 'D' + states.length;
    ids.set(id,name);
    states.push({name,members,accepting:members.some(s => n.accepting.includes(s))});
    return [name,true];
  }
  const start = closure(rows,[n.initial]);
  const [initial] = discover(start);
  yield {title:'Close the initial state',formula:'ε-closure(' + subset([n.initial]) + ') = ' + subset(start) + ' = ' + initial, active:start, target:initial, count:1};
  for (const {name,members} of states) for (const a of n.alphabet) {
    const moved = move(rows,members,a), active = closure(rows,moved);
    const [target,fresh] = discover(active);
    transitions.push([name,a,target]);
    yield {title:fresh ? 'Discover ' + target : 'Reuse ' + target,formula:'move(' + subset(members) + ', ' + a + ') = ' + subset(moved) + ' → ε-closure = ' + subset(active),active, members,moved,from:name,target,a,count:states.length};
  }
  const accepting = states.filter(s => s.accepting).map(s => s.name);
  yield {title:'Mark accepting subsets',formula:'F′ = ' + subset(accepting) + ' · Each of these subsets intersects F.',active:n.accepting, accepting,count:states.length};
  return {states:states.map(s=>s.name), subsets:new Map(states.map(s=>[s.name,s.members])), alphabet:[...n.alphabet],initial,accepting,transitions};
}
export function convert(n, limit) {
  const gen = construction(n,limit), steps = [];
  let step = gen.next();
  while (!step.done) { steps.push(step.value); step = gen.next(); }
  return {dfa:step.value,steps};
}
export function tokenize(value, alphabet) {
  const word = value.trim();
  if (word === '' || word === EPS) return [];
  return alphabet.every(s => [...s].length === 1) ? [...word] : word.split(/\s+/);
}
export function simulate(n,d,word) {
  const nr = index(n), dr = index(d);
  let active = closure(nr,[n.initial]), state = d.initial;
  const history = [{active,state}];
  for (const a of word) {
    if (!n.alphabet.includes(a)) throw Error('Unknown input symbol: ' + a);
    active = closure(nr,move(nr,active,a));
    [state] = dr.get(state).get(a);
    history.push({a,active,state});
  }
  return {history,nfa:active.some(s=>n.accepting.includes(s)),dfa:d.accepting.includes(state)};
}
// Independent reference traversal of NFA configurations (state, input position).
export function accepts(n, word) {
  const rows = index(n), queue = [[n.initial,0]], seen = new Set();
  for (const [s,i] of queue) {
    const id = key([s,i]);
    if (seen.has(id)) continue;
    seen.add(id);
    if (i === word.length && n.accepting.includes(s)) return true;
    for (const t of rows.get(s).get(EPS) ?? []) queue.push([t,i]);
    for (const t of rows.get(s).get(word[i]) ?? []) queue.push([t,i+1]);
  }
  return false;
}
export function verify(n,d) {
  const nr=index(n), dr=index(d), start=closure(nr,[n.initial]);
  const queue=[{active:start,state:d.initial,word:[]}], seen=new Set([key([start,d.initial])]);
  for (const {active,state,word} of queue) {
    if (active.some(s=>n.accepting.includes(s)) !== d.accepting.includes(state)) return {equivalent:false,word,visited:seen.size};
    for (const a of n.alphabet) {
      const targets=dr.get(state)?.get(a);
      if (targets?.length !== 1) throw Error('DFA has an incomplete or nondeterministic transition.');
      const [to]=targets, next=closure(nr,move(nr,active,a)), id=key([next,to]);
      if (!seen.has(id)) { seen.add(id); queue.push({active:next,state:to,word:[...word,a]}); }
    }
  }
  return {equivalent:true,visited:seen.size};
}
export function samples(alphabet) {
  const words=[[],...alphabet.map(a=>[a])];
  if (!alphabet.length) return words;
  let seed=42;
  for (let i=0;i<20;i++) words.push(Array.from({length:i+2},()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return alphabet[Math.floor(seed/4294967296*alphabet.length)];
  }));
  for (const a of alphabet) words.push(Array(12).fill(a));
  words.push(Array.from({length:16},(_,i)=>alphabet[i%Math.min(2,alphabet.length)]));
  return words;
}