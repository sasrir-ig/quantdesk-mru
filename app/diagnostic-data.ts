import {paper,dueDates,cycle} from './monthly'
import {areas,seed,add,type Desk,type Item} from './model'
import {match} from './scoring'
import {books,installPlan,weekNumber} from './plan'
import {weekRows,total,hardLimit} from './adaptive'

export type Question={skill:string,ask:string,key:number,why:string,options?:string[],book:string}
export type Baseline={answers:string[],date:string,scores:number[],version:1}
export type Draft={answers:string[],section:number}
export const unknown='?'
const q=(book:string,skill:string,ask:string,key:number,why:string,options?:string[]):Question=>({book,skill,ask,key,why,options})
export const questions:Question[][]=[
 [
 q('L','Linear equations','If 3x + y = 17 and x − y = 3, what is x?',5,'Add the equations. The y terms cancel, leaving 4x = 20.'),
 q('C','Optimisation','At what value of x is x² − 12x + 40 smallest?',6,'Complete the square to get (x − 6)² + 4.'),
 q('L','Vector projections','What is the scalar coefficient c in the orthogonal projection of (3, 4) onto (2, 1), written as c(2, 1)?',2,'Divide the dot product 10 by the squared length 5.')
 ],[
 q('H','Counting outcomes','Two independent fair six-sided dice are rolled. What is the probability that their sum is 7?',1/6,'Six of the 36 ordered pairs sum to 7.'),
 q('H','Conditional probability','A bag contains 2 red and 3 blue balls. You draw two without replacement. Given that the first is blue, what is the probability the second is red?',0.5,'After removing one blue ball, 2 of the 4 remaining balls are red.'),
 q('P','Expected value','Roll a fair six-sided die. Keep the result or reroll once and accept the second roll. What is the optimal expected payoff in points?',4.25,'A reroll is worth 3.5. Replace 1, 2 and 3 with 3.5 and average the six payoffs.')
 ],[
 q('S','Resistant statistics','Which measure of centre changes least if the largest observation in 1, 2, 3, 4, 5 becomes 500?',1,'The middle value stays 3. The mean and midrange increase.',['Mean','Median','Midrange']),
 q('S','Standard error','For 64 independent observations from a population with standard deviation 12, what is the standard error of the sample mean?',1.5,'Divide the population standard deviation by √64.'),
 q('S','Hypothesis tests','A correctly specified test gives p = 0.03. What does that mean?',2,'The calculation assumes the null model and uses results at least as extreme as the observed statistic.',['The null has a 3% chance of being true.','There is a 97% chance of replication.','Under the null, results this extreme or more occur with probability 3%.'])
 ],[
 q('Y','Python iteration','What does this Python expression evaluate to?\nsum(i*i for i in range(1, 5) if i % 2)',10,'The odd values are 1 and 3. Their squares sum to 10.'),
 q('Y','Mutation and references','What does this Python snippet print?\na = [2, 4]\nb = a\nb.append(8)\nprint(len(a))',3,'Both names refer to the same list. Appending through b also changes a.'),
 q('Y','Boundary conditions','A function returns [xs[i] - xs[i-1] for i in range(len(xs))]. What change returns only consecutive differences?',0,'Start at 1 to avoid subtracting the last element from the first.',['Use range(1, len(xs))','Use range(len(xs) - 1)','Sort xs before iterating'])
 ],[
 q('B','Search complexity','Which worst-case running time describes binary search on a sorted array of n values?',1,'Every comparison discards about half of the remaining candidates.',['Θ(1)','Θ(log n)','Θ(n)','Θ(n log n)']),
 q('B','Shortest paths','Which algorithm finds the fewest edges from one vertex to all reachable vertices in an unweighted graph in O(V + E)?',2,'Breadth-first search visits vertices in order of their distance from the source.',['Depth-first search','Kruskal’s algorithm','Breadth-first search','Binary search']),
 q('B','Prefix sums','For the array [1, −1, 1, −1], how many nonempty contiguous subarrays sum to zero?',4,'Prefix sums including the empty prefix are 0, 1, 0, 1, 0. Equal pairs give 3 + 1 = 4.')
 ],[
 q('M','Compounding','A simulated portfolio starts at 100, rises 20%, then falls 20%. What is its final value?',96,'Multiply 100 by 1.2 and then by 0.8.'),
 q('M','Present value','At an annual effective discount rate of 10%, what is the present value of 121 paid in two years?',100,'Divide by 1.1 squared.'),
 q('M','Portfolio variance','Two assets have uncorrelated returns, each with variance 4 in squared percentage points. What is the variance of a 50/50 portfolio in the same units?',2,'Each weight is squared and covariance is zero, so the variance is 0.25 × 4 + 0.25 × 4.')
 ],[
 q('O','Option payoffs','You buy a call with strike 100 for 4. The underlying expires at 112. What is the net profit per unit, ignoring interest and fees?',8,'The payoff is 12. Subtract the premium of 4.'),
 q('U','Futures settlement','A short position in 2 futures contracts moves from a price of 75 to 78. Each point is worth 10 per contract. What is the signed P&L?',-60,'The short loses 3 points on each contract, so P&L is −3 × 10 × 2.'),
 q('R','Put–call parity','For European options with the same expiry and strike, spot is 104, strike is 100 and the call costs 9. At zero rates with no dividends, what is the put price?',5,'Call minus put equals spot minus strike, so 9 − put = 4.')
 ],[
 q('X','Quoted spread','The best bid is 99.95 and the best ask is 100.05. What is the full quoted spread in price units?',0.1,'Subtract the best bid from the best ask.'),
 q('X','Walking the book','The only asks are 40 units at 100 and 80 at 101. A market buy fills 100 units. What is the volume-weighted average fill price?',100.6,'It takes 40 at 100 and 60 at 101. Divide the total 10,060 by 100.'),
 q('X','Queue priority','At a single price with FIFO matching, 70 units are ahead of your 50-unit sell order. A buy executes 95 units there. With no cancellations, how many of yours fill?',25,'The first 70 units fill older orders. You receive the next 25.')
 ],[
 q('Q','Drawdown','A paper account follows 100, 125, 100, 110. What is the maximum drawdown as a positive fraction of the prior peak?',0.2,'The largest fall is 25 from a peak of 125, or 20%.'),
 q('E','Net expectancy','In a paper test, 40% of trades gain 6 each and the rest lose 3 each, before a cost of 0.4 per trade. What is the expected net result per trade?',0.2,'Use 0.4 × 6 − 0.6 × 3 − 0.4 = 0.2.'),
 q('Q','Look-ahead bias','A signal needs the official closing price, which arrives after the close. Which paper test avoids using unavailable information?',1,'The next available quote occurs after the signal becomes observable.',['Fill at that day’s opening price.','Fill at the next available quote after the signal.','Fill at that same closing price.'])
 ]
]
export function valid(q:Question,value:string){
 if(value===unknown)return true
 if(q.options)return q.options.some((_,i)=>value===String(i))
 // Use the same numerical grammar as the weekly mocks, and reject zero denominators.
 const s=value.trim().replace(/−/g,'-')
 if(!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:\/(?:\d+\.?\d*|\.\d+)|%)?$/.test(s))return false
 const [a,b]=s.replace('%','').split('/')
 return Number.isFinite(Number(a)/(b?Number(b):1))
}
export const correct=(q:Question,v:string)=>v!==unknown&&(q.options?v===String(q.key):match(v,q.key))
export const complete=(a:string[],i:number,set=questions)=>set[i].every((x,j)=>valid(x,a[i*3+j]||''))
export const points=(a:string[],set=questions)=>set.map((set,i)=>set.filter((x,j)=>correct(x,a[i*3+j])).length)
export const band=(n:number)=>n===3?'Stretch':n===2?'Build':'Priority'
export const percentOf=(n:number)=>Math.round(100*n/3)
export const diagnosticMinutes=45

// Vary the inputs on each visit. Each exercise has an independent check.
type Exercise=(n:number)=>[string,string]
export const drills:Exercise[][]=[
 [
 n=>['Solve 2x + y = '+(3*n+1)+' and x − y = 2. Verify in both equations.', 'x = '+(n+1)+', y = '+(n-1)],
 n=>['Minimise x² − '+(2*n)+'x + '+(n*n+2)+' by completing the square, then check with derivatives.', 'Minimum 2 at x = '+n],
 n=>['Project ('+n+', 2) onto (1, 1). Verify the residual is perpendicular.', 'Both coordinates equal '+((n+2)/2)]
 ],[
 n=>['Roll two independent fair '+(n+2)+'-sided dice numbered from 1. Count the ways to obtain a total of '+(n+3)+'. Verify with enumeration.',(n+2)+' pairs, probability 1/'+(n+2)],
 n=>['A bag contains '+n+' red and 4 black balls. Given a red first draw without replacement, find the chance of black next. Reverse the colours and repeat.', '4/'+(n+3)+' for black after red, '+n+'/'+(n+3)+' for red after black'],
 n=>['A game pays '+(2*n)+' with probability 1/3 and loses '+n+' otherwise. Find its fair entry fee, then charge one unit and simulate 500 plays.', 'Fair fee 0. After the fee the expected gain is −1 per play.']
 ],[
 n=>['Compare the mean and median of 0, 1, 2, 3, '+(10*n)+' before and after doubling the largest value.', 'Median stays 2. Mean rises by '+(2*n)+'.'],
 n=>['With independent observations and standard deviation '+(n*2)+', compare standard errors for samples of 16 and 64. Simulate both.', n/2+' and '+n/4],
 n=>['Run '+(n*20)+' valid tests of true nulls at an exact 5% significance level. Predict the expected false positives. Explain why this differs from the chance of at least one error.',n+' expected false positives by linearity. Under independence the probability of any is 1 − 0.95^'+(n*20)+'.']
 ],[
 n=>['Write a Python generator for the first '+n+' positive odd integers. Sum them and test zero and one term separately.', 'Sum = '+n*n+'. Zero terms give 0, one term gives 1.'],
 n=>['Set a = list(range('+n+')), b = a, c = a[:]. Append 0 to b. Predict and test the three lengths. Repeat with a nested list.', 'Lengths '+(n+1)+', '+(n+1)+', '+n+'. A shallow slice still shares nested objects.'],
 n=>['Implement consecutive differences for [0, '+n+', 1]. Add tests for an empty list and a singleton. Avoid wraparound.', '['+n+', '+(1-n)+']. Both short lists return [].']
 ],[
 n=>['Write lower_bound on [1, '+n+', '+n+', '+(n+3)+']. Test the first occurrence of '+n+' and an absent key above the maximum. Explain the invariant.', 'Zero-based positions 1 and 4. Halving gives logarithmic time.'],
 n=>['Build an unweighted chain from vertex 0 to '+(n+2)+' with one edge between successive integers. Add an edge from 0 to '+n+'. Run BFS and reconstruct a shortest route to the end.', '3 edges via 0, '+n+', '+(n+1)+', '+(n+2)+'.'],
 n=>['Count zero-sum contiguous subarrays in [1, −1] repeated '+n+' times. Use prefix frequencies and verify by brute force.', n*n+' subarrays. Prefixes 0 and 1 occur '+(n+1)+' and '+n+' times.']
 ],[
 n=>['Start a fictional index at 10,000. Apply a '+n+'% rise then an equal percentage fall. Reverse the order and explain.', 'Both finish at '+(10000-n*n)+'.'],
 n=>['Discount a payment of '+(121*n)+' due in two years at an annual effective rate of 10%. Check by compounding forward.', 'Present value '+(100*n)+'.'],
 n=>['Two assets have equal variance '+(n*4)+'. Derive equal-weight portfolio variance at correlations 0 and 1.', 'At zero correlation '+(2*n)+'. At one '+(4*n)+'.']
 ],[
 n=>['Graph the net payoff of a long call with strike 50 and premium '+n+' at expiry prices 40, 50 and '+(50+2*n)+'. Ignore fees and interest.', '−'+n+', −'+n+', +'+n+'. Break-even '+(50+n)+'.'],
 n=>['In a paper example, short '+n+' futures at 110 with multiplier 5. Mark to 112 and then 109. Reconcile daily results.', 'Daily P&L −'+(10*n)+' and +'+(15*n)+', total +'+(5*n)+'.'],
 n=>['At zero rates and no dividends, a European call costs '+(n+3)+' and its matching put costs 3. Strike is 100. Infer spot and prove parity with two expiry scenarios.', 'Spot '+(100+n)+'. Call plus cash equal to strike matches stock plus put.']
 ],[
 n=>['A book quotes '+(200-n)+' bid and '+(200+n)+' ask. Calculate spread, midpoint and immediate round-trip cost for 3 units with enough depth and no fees.', 'Spread '+(2*n)+', midpoint 200, cost '+(6*n)+'.'],
 n=>['Paper buy '+(n*3)+' units when '+n+' are offered at 100 and the rest at 103. Calculate VWAP and cost relative to the first ask.', 'VWAP 102. Total extra cost '+(2*n)+'.'],
 n=>['Join a FIFO bid with '+(n*3)+' units ahead and an order for '+(2*n)+'. One third of the queue ahead cancels, then a sell fills '+(3*n)+' units at that price. Replay the queue.',n+' of yours fill, '+n+' remain.']
 ],[
 n=>['A paper equity curve goes 90, 100, '+(100-n)+', 103. Track running peaks, maximum drawdown and recovery.', 'Drawdown '+n+'%. The last observation sets a new high.'],
 n=>['A paper strategy wins '+(3*n)+' on one trade in four, loses '+n+' on each other trade and pays 0.5 per trade. Derive the mean and stress double costs.', 'Mean −0.5, then −1.'],
 n=>['Simulate a signal published after the close of session '+n+'. List the earliest permissible next-session fill and which timestamps a rolling feature may use. Add a test for future leakage.', 'Use session '+(n+1)+' or later for execution. Changing later data must leave the signal on session '+n+' unchanged.']
 ]
]
let source:Map<string,Item>|undefined
export function available(t:Item,today:string){
 if(t.kind!=='Task'||!t.id.startsWith('plan-w')||t.done||t.edited||t.date<today||t.exam||t.funded||t.focus||t.donated)return 0
 if(!source)source=new Map(installPlan(seed('2026-12-29')).rows.map(r=>[r.id,r]))
 const base=source.get(t.id)
 if(!base||['title','notes','date','area','minutes','activity'].some(k=>t[k]!==base[k]))return 0
 return t.activity==='Practice'||(t.activity==='Review'&&t.title.startsWith('Review Week'))?30:t.activity==='Study'&&t.minutes===60?15:0
}
function lend(t:Item,m:number,forTitle:string){
 t.donated={minutes:t.minutes,title:forTitle}
 t.minutes-=m
 const action=t.activity==='Practice'?'Solve the core exercise and verify one edge case.':t.activity==='Study'?'Focus on the indicated topic and one worked example.':'Review due cards, check the project and update goals.'
 t.notes=t.minutes+' minutes. '+action+' '+m+' minutes moved to '+forTitle+'.\n\n'+t.notes.split('\n\n').slice(1).join('\n\n')
}
// Account for the sitting once, in the actual completion week. Never borrow
// from a finished task, an assessment, an edited session or an earlier day.
export function reserve(d:Desk,today:string,round=0){
 const week=weekNumber(today),current=weekRows(d.rows,week)
 const need=Math.max(0,total(current)+(current.some(t=>t.monthly===round&&!t.done)?0:diagnosticMinutes)-hardLimit)
 const candidates=current.filter(x=>available(x,today)>0).sort((a,b)=>available(b,today)-available(a,today))
 return {need,candidates,short:Math.max(0,need-candidates.reduce((n,t)=>n+available(t,today),0))}
}
export function bookMonths(d:Desk,today:string):Desk{
 if(!d.baseline||d.monthlyPlan)return d
 const rows=d.rows.map(t=>({...t}))
 dueDates(d.baseline.date).forEach((date,i)=>{
 if(date<today&&weekNumber(date)!==weekNumber(today))return
 const budget=reserve({...d,rows},date<today?today:date, i+1)
 // A future booking may borrow from earlier in its own week.
 const donors=weekRows(rows,weekNumber(date)).filter(t=>available(t,today)>0).sort((a,b)=>available(b,today)-available(a,today))
 if(donors.reduce((n,t)=>n+available(t,today),0)<budget.need)return
 let left=budget.need
 const title='Monthly diagnostic · '+(i+1)
 for(const t of donors){
 if(!left)break
 const m=Math.min(left,available(t,today))
 lend(t,m,title)
 left-=m
 }
 rows.push({kind:'Task',id:'monthly-'+(i+1),monthly:i+1,title,diagnostic:true,activity:'Diagnostic',area:'All subjects',date,minutes:45,done:false})
 })
 return {...d,rows,monthlyPlan:true}
}
export function personalise(d:Desk,answers:string[],today:string,round=0):Desk{
 if(!round&&d.baseline)return d
 const period=cycle(d,today)
 if(round&&(!period.active||period.round!==round||period.past.some(x=>x.round===round)))return d
 const questions=paper(round),changed:number[]=[]
 if(!areas.every((_,i)=>complete(answers,i,questions)))throw Error('Finish all nine subjects before submitting.')
 const rows=d.rows.map(t=>({...t})),scores=points(answers,questions)
 const budget=reserve({...d,rows},today,round)
 if(budget.short)throw Error('Free '+budget.short+' minutes in the current week first.')
 let remaining=budget.need
 for(const t of budget.candidates){
 if(!remaining)break
 const m=Math.min(remaining,available(t,today))
 lend(t,m,round?'Monthly diagnostic':'Initial diagnostic')
 remaining-=m
 }
 if(round){
 const booked=rows.find(t=>t.monthly===round&&weekNumber(t.date)===weekNumber(today))
 if(booked)Object.assign(booked,{date:today,done:true})
 else rows.push({kind:'Task',id:'monthly-late-'+round,monthly:round,title:'Monthly diagnostic · '+round,diagnostic:true,area:'All subjects',date:today,minutes:45,done:true})
 }else rows.push({kind:'Task',id:'diagnostic-complete',title:'Initial diagnostic',area:areas[0],date:today,minutes:diagnosticMinutes,activity:'Diagnostic',diagnostic:true,done:true})
 const start=Math.max(0,weekNumber(today))
 const count=areas.map(()=>0)
 const foundation=[0,1,3,4].sort((a,b)=>scores[a]-scores[b])
 const anchor=[foundation.indexOf(0),foundation.indexOf(1),8,foundation.indexOf(3),foundation.indexOf(4),16,18,21,24]
 let previous=-1
 const weight=scores.map(s=>[6,4,2,1][s])
 // Reserve a curriculum-linked week per subject. Other weeks use weighted
 // fair allocation. A perfect subject gets a stretch session, never a skip.
 for(let i=start;i<32;i++){
 const ts=weekRows(rows,i)
 if(total(ts)>hardLimit)continue
 const pair=ts.filter(t=>t.baselineRole)
 if(round&&pair.length){
 if(pair.length!==2||pair.some(t=>t.edited||t.done||t.date<=today||t.week!==i+1))continue
 }
 const replace=round&&pair.length===2
 const donors=ts.filter(t=>available(t,today)>0).sort((a,b)=>scores[areas.indexOf(b.area)]-scores[areas.indexOf(a.area)]||a.date.localeCompare(b.date))
 const drill=replace?pair.find(t=>t.baselineRole==='practice'):donors.find(t=>available(t,today)>=30&&donors.some(v=>v.date>=add(t.date,2)))
 if(!drill)continue
 const recall=replace?pair.find(t=>t.baselineRole==='recall'):donors.find(t=>t.date>=add(drill.date,2))
 if(!recall||round&&drill.date<=today)continue
 changed.push(i+1)
 const priority=(a:number)=>weight[a]/(1+count[a])*(ts.some(t=>t.area===areas[a])?1.25:1)*(a===previous?0.55:1)
 const order=areas.map((_,j)=>j).sort((a,b)=>priority(b)-priority(a)||a-b)
 const a=!round&&anchor.includes(i)?anchor.indexOf(i):order[0]
 previous=a
 const missed=questions[a].map((x,j)=>correct(x,answers[3*a+j])?-1:j).filter(j=>j>=0)
 const pool=missed.length?missed:[0,1,2]
 const visit=count[a]++,k=pool[visit%pool.length],item=questions[a][k]
 const [exercise,solution]=drills[a][k](3+visit+round*2)
 const level=band(scores[a]),[,source,url]=books[item.book]
 const method=scores[a]===3?'Work without hints. Derive a general rule and try to break it with an edge case.':scores[a]===2?'Solve independently. Check a boundary case and explain the mistake in your diagnostic.':'Review the linked concept for 10 minutes. Work the example on paper and explain each step aloud.'
 for(const [t,m] of [[drill,30],[recall,15]] as const){
 const isDrill=m===30
 const title=(isDrill?level:'Recall')+' · '+item.skill
 const donor=replace?ts.find(x=>x.donated?.title===t.title&&x.date===t.date):t
 if(!replace)lend(t,m,title)
 else if(donor&&!donor.edited&&!donor.done&&donor.date>today){
 donor.donated={...donor.donated,title}
 donor.notes=donor.notes.replace(t.title,title)
 }
 const updated={id:'baseline-'+i+'-'+m,kind:'Task',title,area:areas[a],date:t.date,week:i+1,minutes:m,done:false,baselineSkill:item.skill,diagnosticArea:a,baselineRole:isDrill?'practice':'recall',activity:isDrill?'Diagnostic practice':'Diagnostic recall',source,url,
 notes:(round?'Month '+round+' score · ':'Starting score · ')+areas[a]+' '+scores[a]+'/3. Time from “'+(donor?.title||'reserved diagnostic block')+'”.\n\n'+(isDrill?method:'Close your notes. Redo this from memory, then change one input and check the new result independently.')+'\n\n'+exercise+'\n\nCheck after solving · '+solution,round}
 if(replace)Object.assign(t,updated)
 else rows.push(updated)
 }
 }
 const result:Baseline={version:1,date:today,answers:answers.slice(),scores}
 if(round)return {...d,monthlies:[...period.past,{...result,round,changed}],monthDraft:undefined,rows}
 return bookMonths({...d,baseline:result,diagnosticDraft:undefined,rows},today)
}
export const sessions=(rows:Item[])=>rows.filter(t=>t.kind==='Task'&&t.baselineRole==='practice').sort((a,b)=>a.date.localeCompare(b.date))
