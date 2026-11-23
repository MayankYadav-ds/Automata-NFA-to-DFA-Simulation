const make = (title, description, count, accepting, edges, reachable, cases) => ({
  title,description,reachable,cases,
  nfa:{states:Array.from({length:count},(_,i)=>'q'+i),alphabet:['0','1'],initial:'q0',
    accepting:accepting.map(i=>'q'+i),transitions:edges.map(([s,a,t])=>['q'+s,a,'q'+t])}
});
export const examples = [
  make('Ends in 01','A nondeterministic branch guesses the final two symbols.',3,[2],[[0,'0',0],[0,'1',0],[0,'0',1],[1,'1',2]],3,[['01',true],['101',true],['010',false],['',false]]),
  make('Contains 101','An accepting sink remembers that 101 was found.',4,[3],[[0,'0',0],[0,'1',0],[0,'1',1],[1,'0',2],[2,'1',3],[3,'0',3],[3,'1',3]],6,[['101',true],['11010',true],['1001',false],['',false]]),
  make('Epsilon cycle','An ε-cycle makes the initial subset accepting. Any zeros are allowed.',3,[1],[[0,'ε',1],[1,'ε',0],[1,'0',2],[2,'ε',1]],3,[['',true],['000',true],['1',false],['01',false]]),
  make('Multiple accepting states','Accept exactly one binary symbol. Either destination is final.',3,[1,2],[[0,'0',1],[0,'1',2]],4,[['0',true],['1',true],['01',false],['',false]]),
  make('Unreachable and dead','Accept only 0. The unreachable q2 stays outside every reachable subset.',3,[1],[[0,'0',1],[2,'1',2]],3,[['0',true],['1',false],['00',false],['',false]])
];
