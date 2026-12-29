import {score,goal,type Attempt} from './scoring'
import {weeks,weekNumber,weekStart,installPlan,books} from './plan'
import {add,areas,seed,type Desk,type Item} from './model'
import {quant,challenges} from './questions'

// The first item is a speed calculation. Tag each of the other three independently.
export const topics=`Coin counting|Dot products|Linear systems
Dice sums|Orthogonal projections|Least squares
Expected payoff|Derivatives|Gradient descent
Sampling without replacement|Permutations|Counting recurrences
Bayes with coins|Base rates|Conditional dice
Geometric waiting times|Indicator variables|Expected maxima
Geometric probability|Density normalisation|Continuous means
Consecutive heads|Covariance|Variance of a sum
Sampling without replacement|Median|Mean after removal
Complement rule|Standard error|Bootstrap sampling
Multiple testing|Bonferroni correction|Test statistics
Conditional dice|Regression slope|Explained variance
Binomial probabilities|Classification recall|Odds to probability
Random walks|Mean squared error|Forecast uncertainty
Uniform maxima|Expanding folds|Label leakage
Distinct outcomes|Bias and variance|Relative error reduction
Optimal reroll|Discounting|Maximum drawdown
Waiting times|Portfolio volatility|Eigenvalues
Inclusion and exclusion|Forward pricing|Futures P&L
Expected option payoff|Call spreads|Put-call parity
Order statistics|Risk-neutral pricing|Replicating delta
Order signs|Execution VWAP|FIFO fills
Joint probabilities|Execution shortfall|Book imbalance
Informed flow|Partial fills|Passive fill value
Break-even odds|Data splits|Position sizing
Binomial tails|Position turnover|Net trading P&L
Sampling without replacement|Mean R multiple|Strategy expectancy
False discoveries|Break-even costs|Robust summaries
Conditional maxima|Mean testing|Confidence intervals
Coupon collector|Pattern waiting times|Optimal stopping
Alternating games|Conditional fair value|Variance of a spread
Biased coin runs|Optimal rerolls|Adverse selection`.split('\n').map(s=>s.split('|'))
export const themes=['Simulation checks','Projection geometry','Optimiser stability','Dice distributions','Diagnostic precision','Linearity of expectation','Robust statistics','Simulation error','Data leakage','Dependent samples','Multiple comparisons','Model diagnostics','Trading costs','Forecast baselines','Fold isolation','Reproducible research','Path risk','Covariance sensitivity','Margin risk','Valuation vs payoff','Risk-neutral measures','Queue position','Spread and impact','Volume conservation','Falsifiable hypotheses','Fill timing','Selection bias','Parameter search','Holdout discipline','First-step analysis','Timestamp alignment','Informed order flow']
const probabilityVariants=`In four fair flips, what is the probability of exactly two heads?|6/16. Choose two of the four positions.
With two independent fair dice, what is the probability of a total of 9?|4/36. The first die must be 3, 4, 5 or 6.
Win 8 with probability 0.25 and lose 2 otherwise. Expected net payoff?|0.5. Subtract 1.5 from 2.
Two draws without replacement from 3 red and 4 blue. Probability both are red?|1/7. Multiply 3/7 by 2/6.
Choose a fair or a two-headed coin with equal probability. After three heads, probability it is two-headed?|8/9. Likelihoods are 1 and 1/8.
Expected rolls of a fair die until a 1 or 2, including the last roll?|3. The success probability is 1/3 per roll.
Independent uniforms on [0,1]. Probability their sum exceeds 1.5?|1/8. The upper triangular corner has legs 0.5.
Expected flips for two consecutive heads when p = 0.5, starting after one head?|4. One more flip plus half the fresh-start expectation of 6.
Draw two without replacement from 2 black and 6 white. Probability colours differ?|3/7. Count 12 mixed pairs out of 28.
At least one head in five fair independent flips?|31/32. Exclude five tails.
Two independent tests at size 0.05 with true nulls. Chance of any false rejection?|0.0975. Subtract 0.95 squared from 1.
Two fair dice include at least one 5. Probability their sum equals 8?|2/11. Favourable pairs are (5,3) and (3,5).
Exactly two successes from four independent trials with p = 0.25?|27/128. Multiply 6 by 0.25 squared and 0.75 squared.
Probability a symmetric ±1 walk returns to the origin after four independent steps?|3/8. Choose two up moves among four.
Two independent uniforms on [0,1]. Probability the maximum is below 0.6?|0.36. Both must be below 0.6.
Three independent fair dice. Probability of three different results?|5/9. Multiply 5/6 by 4/6.
You may reroll a fair four-sided die once and keep the final result. Optimal mean prize?|3. Replace 1 and 2 with the reroll mean of 2.5.
How many independent fair die rolls on average before a result different from the first, counting both ends?|2.2. The first costs one, then wait with p = 5/6.
Select an integer uniformly from 1 to 30. Chance it is divisible by 2 or 3?|2/3. Count 15 + 10 − 5 values.
A fair die pays max(roll − 3, 0). Expected payoff?|1. Sum the payoffs 1, 2 and 3, then divide by 6.
Expected minimum of three independent uniforms on [0,1]?|1/4. Integrate (1−x)³ on [0,1].
Four independent fair buy or sell signs. Chance all alternate?|1/8. Two of sixteen sequences alternate.
An order fills with probability 0.8. Given fill, price improves with probability 0.25. Probability of both?|0.2. Multiply the conditional probability by the fill probability.
Prior informed share 0.25. Buy probabilities 0.8 if informed and 0.4 otherwise. Informed share among buys?|0.4. Divide 0.2 by 0.2 + 0.3.
Win 4 or lose 1 and always pay 0.5. Break-even win probability?|0.3. Solve 5p − 1.5 = 0.
Four fair flips. Chance of at least three tails?|5/16. Four sequences with three tails, one with four.
Shuffle four wins and two losses. Probability the first two are losses?|1/15. Multiply 2/6 by 1/5.
Five independent true null tests at size 0.1. Chance of at least one rejection?|0.40951. Subtract 0.9 to the fifth from 1.
Two independent fair dice have maximum 4. Probability the lower is 2?|2/7. Two of seven ordered pairs qualify.
Expected rolls to see every face on a fair four-sided die?|25/3. Sum 1, 4/3, 2 and 4.
Two players alternate tossing a fair coin. First head wins. Starter win probability?|2/3. Solve p = 1/2 + p/4.
Coin has p = 1/3 for heads. Expected flips until HH?|12. Use (1+p)/p².`.split('\n').map(s=>s.split('|'))
// A second problem for transfer practice, separate from the assessment key.
const variants=`Solve x + y = 8 and 3x − y = 4. What is x?|3. Adding gives 4x = 12.
Project (6,2) onto the line y = x. What is the squared residual?|8. The projection is (4,4), so the residual is (2,−2).
Start at 4 on f(x)=(x−1)². Take a gradient step of size 0.25. New x?|2.5. Subtract 0.25 × 6.
How many permutations of AABBC exist?|30. Divide 5! by 2! twice.
With a 20% event rate, 80% sensitivity and 5% false-positive rate, what is P(event given alert)?|0.8. Divide 0.16 by 0.16 + 0.04.
What is the expected maximum of two independent fair four-sided dice numbered 1 to 4?|25/8. Sum k(2k−1) over k = 1 to 4 and divide by 16.
Find the mean of a variable with density 3x² on [0,1].|3/4. Integrate 3x³ over the unit interval.
Two variables have SD 2 and 3 and correlation 0.5. Find the variance of their sum.|19. Add 4 + 9 + 2 × 0.5 × 2 × 3.
A sample of eight has mean 11. Add one observation of 20. New mean?|12. The new total is 108 over nine observations.
What is the SE of the mean of 81 independent observations with SD 18?|2. Divide the SD by 9.
For 25 tests and family level 0.1, what is the Bonferroni threshold?|0.004. Divide 0.1 by 25.
SSE is 18 and total sum of squares is 90. Find R².|0.8. Subtract 18/90 from 1.
An alert system has 12 true positives and 8 false negatives. Find recall.|0.6. Divide 12 by 20.
Independent increments have SD 2. Find the nine-step forecast error SD.|6. Multiply 2 by the square root of 9.
Labels use data through t+3. Testing starts at 80. What is the last safe training index?|76. The last label ends at 79.
MAE falls from 5 to 4.25. What is the fractional improvement?|0.15. Divide the decrease by 5.
Find the largest fractional drawdown for 80, 100, 75, 90, 60.|0.4. The peak is 100 and the subsequent low is 60.
Two independent assets both have SD 0.2. What is the variance of their equal-weight portfolio?|0.02. Add 0.25 × 0.04 twice.
A short position of two futures moves from 81 to 78. The multiplier is 15. Signed P&L?|90. The short gains 3 × 2 × 15.
European call 7, strike 80, spot 82, zero rates and dividends. Find the put price.|5. Put-call parity gives 7 + 80 − 82.
Stock is 50 now and ends at 65 or 40. At zero rates, what is the risk-neutral up weight?|0.4. Divide 50 − 40 by 65 − 40.
Buy six units against two at 10 and six at 13. What is the fill VWAP?|12. The cost is 20 + 52.
Buy 50 units at 20.08 against a midpoint of 20 with a total fee of 1. Cash shortfall?|5. Price impact is 4 plus 1 fee.
A fill earns 3 ticks with probability 0.7, losing 5 otherwise. Expected ticks?|0.6. Subtract 1.5 from 2.1.
Simulated win 5, loss 3, cost 1 per round. Break-even win probability?|0.5. Solve 5p − 3(1−p) − 1 = 0.
A simulated position moves from −18 to +12. How many units change hands?|30. Take the absolute difference.
Paper results are −1R, 2R, 2R, −1R, 1R. What is mean R?|0.6R. Divide the 3R total by five.
Gross result 300 for 100 fills with fee 0.5 each. Break-even extra slippage per fill?|2.5. Divide 250 by 100.
Mean 0.8, SE 0.25. What is the lower endpoint using 1.96 standard errors?|0.31. Subtract 0.49 from 0.8.
A fair four-sided die can be rerolled once for free. What is the optimal expected payout?|3. Reroll 1 and 2. Average 2.5, 2.5, 3 and 4.
A hidden value is 80 or 120 with posterior high probability 0.75. What is the conditional mean?|110. Weight 120 by 0.75 and 80 by 0.25.
Conditional value after a buy is 52.40 and fee is 0.15. What ask breaks even?|52.55. Add cost to the conditional value.`.split('\n').map(s=>s.split('|'))
type Card={title:string,notes:string,area:string}
export type Gap={lane:string,topic:string,evidence:string,points:number,max:number,min:number,area:string,minutes:number,drill:string,cards:Card[],key:string}
const mathArea=(w:number,i:number)=>i===0?0:i===1?1:w<=3?0:w===4?0:w<=8?1:w<=16?2:w<=18?5:w<=21?6:w<=24?7:w<=29?8:1
function resourceKey(area:string){
 return ['L','P','S','Y','B','M','O','X','Q'][areas.indexOf(area)]||'B'
}
export function diagnose(a:Attempt):Gap[]{
 const gaps:Gap[]=[],w=a.week,s=score(a),[target,m,c,r]=goal(w)
 const [name,spec,example,test,edge,method,question,idea,check]=challenges[w-1]
 const push=(lane:string,topic:string,evidence:string,points:number,max:number,min:number,area:string,drill:string,cards:Card[],key=resourceKey(area))=>{
 const minutes=points<min||points<=max/2||s.total<target||lane==='Code'?30:15
 gaps.push({lane,topic,evidence,points,max,min,area,minutes,drill,cards,key})
 }
 const missed=[0,1,2,3].filter(i=>!s.correct[i])
 if(missed.length){
 const labels=missed.map(i=>i===0?'Mental arithmetic':topics[w-1][i-1])
 const cards=missed.map(i=>{
 const [title,n,why]=quant[w-1][i]
 return {title,notes:'Answer: '+Number(n.toFixed(6))+'. '+why,area:areas[mathArea(w,i)]}
 })
 const drill=missed.map((i,j)=>labels[j]+' · '+cards[j].title+'\nYour response: '+(a.answers[i]||'blank')).join('\n\n')
 const main=cards[cards.length-1].area
 const [prompt,solution]=missed.some(i=>i>=2)?variants[w-1]:missed.includes(1)?probabilityVariants[w-1]:
 ['Compute '+(41+w)+' × '+(39+w)+' mentally.',String((41+w)*(39+w))+'. Use ('+(40+w)+')² − 1.']
 cards.push({title:prompt,notes:solution,area:main})
 const k=missed.length===1&&missed[0]===0?'':missed.at(-1)===1?'P':resourceKey(main)
 push('Math',labels.join(' · '),'Missed '+missed.map(i=>'Q'+(i+1)).join(', '),s.math,40,m,main,drill+'\n\nRe-solve each item from scratch. Identify the first incorrect step, then change one input and verify the new answer with a second method. Finish with a fresh problem.\n\n'+prompt+'\nCheck your result during recall.',cards,k)
 }
 if(s.code<40){
 const missing=['Main test','Edge case','Complexity','Independent testing'].filter((_,i)=>!a.code.trim()||!a.marks[i])
 const todo=['Trace this case by hand, then run it: '+test,'Build a regression test for this boundary: '+edge,'Identify the bottleneck. Derive the time and space bounds before coding and check against the rubric.','Create an additional adversarial input, predict the answer, then run it without hints.'].filter((_,i)=>!a.code.trim()||!a.marks[i])
 push('Code',name,missing.join(' · '),s.code,40,c,areas[4],spec+'\nExample: '+example+'\n\nRewrite the solution in your own editor.\n'+todo.join('\n')+'\n\nFinish by explaining the invariant and the runtime.',[{area:areas[4],title:'How would you solve “'+name+'” efficiently? '+spec,notes:method+'\nCheck: '+test+'\nBoundary: '+edge}],'B')
 }
 if(s.reasoning<20){
 const missing=['Core concept','Follow-up','Worked example','Limitations'].filter((_,i)=>!a.reason.trim()||!a.marks[i+4])
 const prompts=['Defend the central claim: '+idea,'Address the follow-up: '+check,'State an assumption and show a small numerical example.','Explain one failure mode and how you would check it.'].filter((_,i)=>!a.reason.trim()||!a.marks[i+4])
 const key=weeks[w-1][1][0],area=areas[books[key][0]]
 push('Explain',themes[w-1],missing.join(' · '),s.reasoning,20,r,area,question+'\n\n'+prompts.join('\n')+'\n\nGive a 90-second answer without notes. Record it, listen for missing steps and give it again in 60 seconds.',[{area,title:question,notes:idea+' '+check+' Give an example and one assumption that would change the conclusion.'}],key)
 }
 return gaps.sort((x,y)=>Number(y.points<y.min)-Number(x.points<x.min)||x.points/x.max-y.points/y.max)
}
export const hardLimit=900
export const total=(rows:Item[])=>rows.reduce((n,x)=>n+(x.kind==='Task'?Number(x.minutes):0),0)
export const weekRows=(rows:Item[],index:number)=>rows.filter(x=>x.kind==='Task'&&weekNumber(x.date)===index)
export const weekLabel=(i:number)=>i>=0&&i<32?'Week '+(i+1):'Follow-up week'
let original:Map<string,Item>|undefined
function template(t:Item){
 if(!original)original=new Map(installPlan(seed('2026-12-29')).rows.map(r=>[r.id,r]))
 return original.get(t.id)
}
// Only unedited curriculum blocks can lend minutes. Preserve at least half of each.
function room(t:Item){
 if(t.kind!=='Task'||t.done||t.edited||t.exam||t.focus||t.funded||!t.id.startsWith('plan-w'))return 0
 const min=t.activity==='Practice'?30:t.activity==='Study'?45:t.activity==='Review'&&t.title.startsWith('Review Week')?30:Infinity
 if(min>=t.minutes)return 0
 const base=template(t)
 if(!base||['title','notes','date','minutes','area','activity'].some(k=>base[k]!==t[k]))return 0
 return t.minutes-min
}
function shorten(t:Item,n:number,group:string){
 t.funded={group,minutes:t.minutes,notes:t.notes}
 t.minutes-=n
 const rest=t.notes.split('\n\n').slice(1).join('\n\n')
 t.notes=(t.activity==='Study'?'Read or watch the key example, then explain it in your own words.':t.activity==='Review'?'Review due cards, revisit your weakest solution and update the goal counts.':'Attempt the core exercise, check your result and record the main error.')+' Time budget: '+t.minutes+' min.'+(rest?'\n\n'+rest:'')
}
function retire(rows:Item[],a:Attempt,today:string){
 const keep=new Set<string>()
 const groups=new Set(rows.filter(t=>t.focus===a.week&&t.group).map(t=>t.group))
 for(const group of groups){
 const members=rows.filter(t=>t.group===group)
 const tasks=members.filter(t=>t.kind==='Task')
 const locked=members.some(t=>t.edited||t.done||t.rated||t.step||t.date<today)
 if(locked){
 if(tasks.some(t=>!t.done&&t.date>=today))keep.add(members[0].lane)
 continue
 }
 // Restore only the minutes actually released in that week, never a completed donor.
 for(const t of rows.filter(x=>x.funded?.group===group)){
 if(!t.done&&!t.edited&&t.date>=today){
 const restored=t.funded.minutes-t.minutes
 const released=total(tasks.filter(x=>weekNumber(x.date)===weekNumber(t.date)))
 if(total(weekRows(rows,weekNumber(t.date)))-released+restored<=hardLimit){
 t.minutes=t.funded.minutes;t.notes=t.funded.notes
 }
 }
 delete t.funded
 }
 rows=rows.filter(t=>t.group!==group)
 }
 return {rows,keep}
}
function allocate(rows:Item[],a:Attempt,g:Gap,start:number,limit:number){
 const group='focus-'+a.id+'-'+g.lane
 for(let i=start;i<Math.max(start+36,68);i++){
 const week=weekRows(rows,i),available=limit-total(week)
 if(available<0||week.filter(t=>t.focus&&t.role==='drill').length>=3)continue
 const day=(d:number)=>add(weekStart(i),d)
 const slot=(d:number,n:number,budget:number)=>{
 const same=week.filter(t=>t.date===day(d))
 const free=Math.min(budget,Math.max(0,(d===5?180:120)-total(same)),n)
 const need=n-free
 const donor=need?same.filter(t=>room(t)>=need).sort((x,y)=>room(x)-room(y))[0]:undefined
 return !need||donor?{d,n,free,donor}:null
 }
 // Place the two sessions at least two days apart. Reserve both before shortening anything.
 for(const d of [0,1,2,3,4]){
 const first=slot(d,Math.min(g.minutes,limit-15),available)
 if(!first)continue
 const second=[d+4,d+3,d+2,4,6,5].filter(v=>v<=6&&v>=d+2).map(v=>slot(v,15,available-first.free)).find(Boolean)
 if(!second)continue
 const common={focus:a.week,origin:a.id,group,lane:g.lane,topic:g.topic,area:g.area}
 for(const s of [first,second]){
 if(s.donor)shorten(s.donor,s.n-s.free,group)
 const drill=s===first,role=drill?'drill':'recall'
 const link=drill&&g.key?{url:books[g.key][2],source:books[g.key][1]}:{}
 rows.push({...common,...link,kind:'Task',id:group+'-'+role,role,date:day(s.d),week:i+1,done:false,minutes:s.n,
 title:(drill?'Practice · ':'Recall · ')+g.topic,activity:drill?'Targeted practice':'Spaced revision',
 notes:'Week '+a.week+' · '+g.lane+' '+g.points+'/'+g.max+' · '+g.evidence+'\n\n'+(drill?g.drill:'Answer the linked revision cards from memory. Rate each response, then rework a missed step or give a new example.')})
 }
 g.cards.forEach((card,j)=>rows.push({...common,...card,id:group+'-card-'+j,kind:'Revision',date:day(second.d),step:0}))
 return true
 }
 }
 return false
}
export function adapt(d:Desk,today:string):Desk{
 const latest=new Map<number,Attempt>()
 for(const a of d.assessments||[])latest.set(a.week,a)
 const pending=[...latest.values()].filter(a=>d.adapted?.[a.week]!==a.id)
 if(!pending.length)return d
 let rows=d.rows.map(x=>({...x}))
 const adapted={...d.adapted}
 for(const a of pending){
 const active=retire(rows,a,today)
 rows=active.rows
 const start=Math.max(a.week,weekNumber(today)+1)
 for(const g of diagnose(a)){
 if(!active.keep.has(g.lane))allocate(rows,a,g,start,Math.min(hardLimit,60*d.settings.hours))
 }
 adapted[a.week]=a.id
 }
 return {...d,rows,adapted}
}
