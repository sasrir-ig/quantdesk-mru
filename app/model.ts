// Tracker records are open-ended: each kind adds its own fields, and unknown ones must survive.
// lib/quantdesk/storage.ts checks the fields every view relies on.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Item={id:string,kind:string,title:string,[key:string]:any}
export type Desk={paper?:import("./paper").Ticket[],study?:Record<number,import("./academy").Notebook>,cycles?:import('./recheck').Cycle[],recoveryKey?:string,monthlies?:(import('./diagnostic-data').Baseline&{round:number,changed:number[]})[],monthDraft?:(import('./diagnostic-data').Draft&{round:number}),monthlyPlan?:boolean,baseline?:import('./diagnostic-data').Baseline,diagnosticDraft?:import('./diagnostic-data').Draft,adapted?:Record<number,string>,assessments?:import('./scoring').Attempt[],curriculum?:number,rows:Item[],settings:{name:string,university:string,course:string,hours:number,rules:string}}
export const areas=['Mathematics','Probability','Statistics','Programming','DSA','Finance','Derivatives','Market microstructure','Trading practice']
export const phases=[
 ['Quant Foundations','Build fluency in maths, probability and code.','Weeks 1–8'],
 ['Statistical Research','Test hypotheses and build reproducible research pipelines.','Weeks 9–16'],
 ['Markets & Execution','Explore instruments, pricing, order books and execution costs.','Weeks 17–24'],
 ['Trading & Interviews','Test ideas on paper and showcase evidence of your skills.','Weeks 25–32']
]
export function dateString(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
export function add(d:string,n:number){const day=new Date(d+'T12:00:00');day.setDate(day.getDate()+n);return dateString(day)}
export const fmt=(d:string,style:Intl.DateTimeFormatOptions={day:'numeric',month:'short'})=>new Date(d+'T12:00:00').toLocaleDateString('en-GB',style)
export const dur=(m:number)=>m>=60?Math.floor(m/60)+'h'+(m%60?' '+m%60+'m':''):m+'m'
export const hours=(m:number)=>Number((m/60).toFixed(2))
export function seed(today:string):Desk{
 const rows:Item[]=[]
 function put(kind:string,title:string,p:Partial<Item>){rows.push({kind,title,id:'start'+rows.length,...p})}
 const dates=(i:number)=>add(today,i)
 const goals:[string,number,string,number][]=[
 ['Solve linear algebra and calculus problems',60,'problems',55],
 ['Master conditional probability and expectation',45,'problems',55],
 ['Run inference and regression studies',6,'notebooks',111],
 ['Build reusable Python research tools',5,'modules',90],
 ['Solve timed data structures and algorithms problems',100,'problems',160],
 ['Model portfolios and measure drawdowns',3,'analyses',135],
 ['Implement and test option pricing models',3,'models',167],
 ['Analyse order book snapshots',10,'sessions',167],
 ['Document rule-based paper trades',30,'trades',223]]
 goals.forEach(([title,target,unit,i],j)=>put('Goal',title,{area:areas[j],target,current:0,unit,date:dates(i),notes:'',paused:false}))
 const milestones:[number,string,string][][]=[
 [[0,'Linear algebra & calculus','Explain projections and gradients. Solve a least squares problem by hand and check it in NumPy.'],
 [1,'Probability fundamentals','Solve ten counting, Bayes and expectation questions under a timer. Explain errors without notes.'],
 [3,'Python research toolkit','Load a price CSV, clean missing rows and compute returns. Add tests and a reproducible README.'],
 [4,'Algorithms under time pressure','Solve arrays, hashing and binary search tasks in a timed mock. Record complexity and re-solve misses.']],
 [[2,'Sampling and inference','Simulate repeated samples. Compare confidence interval coverage and explain sampling error.'],
 [2,'Regression diagnostics','Fit a baseline, inspect residuals and check it on later observations.'],
 [3,'Time series validation','Build a walk-forward evaluation with a held-out period and check for leakage.'],
 [4,'Competitive programming','Enter two timed contests. Track percentile, solve time and the questions you upsolve.']],
 [[5,'Portfolio arithmetic','Build an equity curve and compute rolling volatility, exposure and drawdown from returns.'],
 [6,'Options and hedging','Plot expiry payoffs and compare a binomial model to a simulation. Document assumptions.'],
 [7,'Order book mechanics','Implement price-time priority and test partial fills, cancellations and spread changes.'],
 [7,'Transaction costs','Compare simulated fills at several spreads and latencies. Report net results beside gross results.']],
 [[8,'Paper experiment','Write a falsifiable hypothesis and risk limits before simulating trades. Compare with a baseline.'],
 [8,'Out-of-sample report','Lock parameters, run on unseen dates and explain drawdowns, costs and failed assumptions.'],
 [3,'Public research portfolio','Prepare two documented repositories with tests, results and limitations. Ask for technical feedback.'],
 [1,'Mock interview circuit','Run a timed probability, mental math and coding mock with a peer. Repeat until you can explain each solution clearly.']]]
 milestones.forEach((group,phase)=>group.forEach(([a,title,notes])=>put('Milestone',title,{phase,area:areas[a],notes,done:false})))
 const plan:[number,number,string,number][]=[
 [0,1,'Solve 5 conditional probability problems',45],[0,3,'Implement a Monte Carlo simulation',60],[0,4,'Practice binary search problems',30],[0,5,'Read about market orders vs limit orders',20],
 [1,0,'Review vectors and dot products',45],[1,4,'Solve two hashing problems',30],
 [2,1,'Derive Bayes’ rule with examples',40],[2,3,'Test the simulation against exact odds',80],
 [3,2,'Simulate sampling distributions',60],
 [4,0,'Work through matrix multiplication',50],[4,4,'Run a timed coding mock',70],[4,4,'Re-solve missed problems',45],
 [5,3,'Write a reproducible notebook',90],[5,1,'Practice expected value puzzles',45],
 [6,8,'Draft a paper-trading hypothesis',30],[6,4,'Review the week and update goals',60]]
 plan.forEach(([d,a,title,minutes])=>put('Task',title,{date:dates(d),area:areas[a],minutes,done:false,notes:''}))
 ;[['What is the definition of conditional probability?',1,'Divide the probability of the intersection by the probability of the conditioning event, provided it is positive.'],['What invariant does binary search maintain?',4,'If the target exists, it remains in the current search interval. Each comparison shrinks that interval.'],['When is a dot product zero?',0,'When either vector is zero or the two nonzero vectors are perpendicular.']].forEach(([title,a,notes])=>put('Revision',String(title),{area:areas[Number(a)],notes,date:today,step:0}))
 ;[['Probability practice','Introduction to Probability • Blitzstein & Hwang',1],['Linear algebra','MIT OpenCourseWare • 18.06 Linear Algebra',0],['Algorithms','CSES Problem Set • Introductory Problems',4],['Market structure','Trading and Exchanges • Larry Harris',7]].forEach(([title,notes,a])=>put('Resource',String(title),{area:areas[Number(a)],notes,url:''}))
 put('Project','Monte Carlo probability simulator',{area:areas[3],status:'Planned',date:dates(20),notes:'Compare simulation errors at different sample sizes against exact probabilities. Include tests, a chart, and instructions to reproduce the results.'})
 put('Project','Limit order book simulator',{area:areas[7],status:'Planned',date:dates(160),notes:'Replay synthetic orders. Show the spread, queue position and transaction costs in a short research report.'})
 return {rows,settings:{name:'Quant Trader',course:'B.Tech CSE',university:'Manav Rachna University',hours:15,rules:'Paper only. Set a maximum loss before starting. Stop at the limit and record any rule breaches.'}}
}
