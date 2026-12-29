import type {Desk} from './model'
import type {Target} from './recheck'
import {drills} from './diagnostic-data'
import {quant,challenges} from './questions'
import {freshNumber} from './intervention-bank'

export function persistent(d:Desk):Target[]{
 const [a,b]=(d.cycles||[]).filter(c=>c.finished).slice(-2)
 if(!a?.scores||!b?.scores||b.id!==a.id+1)return []
 return b.targets.flatMap((t,j)=>{
 const i=a.targets.findIndex(x=>x.area===t.area&&x.skill===t.skill)
 if(i<0||!(a.scores![i]<a.targets[i].max&&b.scores![j]<t.max))return []
 return [{...t,base:b.scores![j],source:'Plan '+b.id+' reassessment',intervention:{first:a.scores![i],max:a.targets[i].max,last:b.id}}]
 }).sort((x,y)=>x.base/x.max-y.base/y.max)
}
const urls=["https://openstax.org/books/calculus-volume-1/pages/1-introduction","https://textbooks.math.gatech.edu/ila/","https://www.probabilitycourse.com/","https://www.openintro.org/book/ims/","https://docs.python.org/3/tutorial/datastructures.html","https://opendatastructures.org/","https://openstax.org/details/books/principles-finance","https://zerodha.com/varsity/module/option-theory/","https://www.investor.gov/introduction-investing/investing-basics/how-stock-markets-work/types-orders","https://www.backtrader.com/docu/commission-schemes/commission-schemes/","https://zerodha.com/varsity/module/risk-management/","https://zerodha.com/varsity/module/futures-trading/","https://www.mathsisfun.com/"]
const titles=['OpenStax · Calculus I','Georgia Tech · Interactive Linear Algebra','ProbabilityCourse · Probability and Statistics','OpenIntro · Introduction to Modern Statistics','Python tutorial · Data structures','Open Data Structures','OpenStax · Principles of Finance','Varsity · Options theory','Investor.gov · Order types','Backtrader · Commission schemes','Varsity · Risk management','Varsity · Futures trading','Math Is Fun · Numbers']
export function resource(area:number,skill=''){
 if(area===7&&/spread|quote|bid|ask/i.test(skill))return {source:'Investor.gov · Bid and ask prices',url:'https://www.investor.gov/introduction-investing/investing-basics/glossary/ask-price'}
 const id=[/arithmetic/i.test(skill)?12:/derivative|grad|optim|calculus/i.test(skill)?0:/permutation|counting/i.test(skill)?2:1,2,3,4,5,6,/futur|forward|margin/i.test(skill)?11:7,8,/cost|fee|commission/i.test(skill)?9:10][area]
 return {url:urls[id],source:titles[id]}
}
function foundation(t:Target,n:number):string[]{
 const s=t.skill
 if(t.key==='q0')return ['Expand '+n+' × 19 using 20 − 1.',String(19*n)]
 if(/permutation|counting recurrence/i.test(s))return ['Count ordered pairs of distinct numbers from 1 to '+n+'.',n+' × '+(n-1)+' = '+n*(n-1)]
 if(t.area===3||t.area===4){
 if(t.week){
 const [,spec,example,test,edge]=challenges[t.week-1]
 return [spec+'\n'+example+'\nTrace each state by hand. Design one boundary case and predict the output before coding.',test+' '+edge]
 }}
 const k=t.diag??[
 /grad|derivative|optim/i.test(s)?1:/linear system/i.test(s)?0:2,
 /conditional|bayes|base rate|without|joint/i.test(s)?1:/expected|waiting|optimal|payoff|game|value|walk|collector|mean/i.test(s)?2:0,
 /test|bonferroni|discover/i.test(s)?2:/variance|error|confidence|uncertainty|sample/i.test(s)?1:0,
 2,0,/discount/i.test(s)?1:/volatility|covariance/i.test(s)?2:0,
 /forward|future|margin/i.test(s)?1:/parity/i.test(s)?2:0,
 /queue|fifo|partial/i.test(s)?2:/execution|volume/i.test(s)?1:0,
 /leak|holdout|timing|split|search|bias/i.test(s)?2:/loss|size|drawdown/i.test(s)?0:1][t.area]
 return drills[t.area][k](n)
}
export function lesson(target:Target,apply:boolean){
 const {area,skill,intervention:v}=target
 const n=v!.last+4
 let [question,answer]=foundation(target,n)
 if(apply){
 if(target.diag!==undefined)[question,answer]=drills[area][target.diag](n+11)
 else if(target.key?.startsWith('q')){
 const [ask,key,why]=quant[target.week!-1][Number(target.key.slice(1))]
 question=ask+' Change one input and solve both versions. Explain which step changes.'
 answer=key+' · '+why
 }else{
 const [,spec,example,test,edge,method,q,idea,check]=challenges[target.week!-1]
 const reason=target.key==='reason'
 question=reason?q+' Give a counterexample if one assumption fails.':spec+'\n'+example+'\nImplement the traced solution and verify it against a simple reference.'
 answer=reason?idea+' '+check:[test,edge,method].join('\n')
 }}
 return {target,area,skill,question,answer,why:'Plans '+(v!.last-1)+' and '+v!.last+' · '+v!.first+'/'+v!.max+' → '+target.base+'/'+target.max,goal:'Verify the result and explain the method unaided. Fresh check target · '+target.max+'/'+target.max+'.'}
}
export function freshPrompt(t:Target,id:number){
 if(t.key?.startsWith('q')){
 const [ask,key,why]=freshNumber(t.week!,Number(t.key.slice(1)),id)
 return {ask,key,why,checks:[] as string[],minutes:5}
 }
 const [,spec,,,edge,method,q,idea,check]=challenges[t.week!-1]
 const n=id+3
 if(t.key==='reason')return {ask:q+'\nA teammate generalises your conclusion from '+n+' observations. Construct a numerical example and change one assumption to challenge their claim. What would you test next?',key:null,why:idea+' '+check,checks:[idea,check,'Worked a numerical case and varied one assumption.','Proposed a test that could disprove the claim.'],minutes:10}
 if(t.key==='complexity')return {ask:spec+'\nProcess '+n+' independent instances of size m sequentially, reusing memory. Compare total work and peak auxiliary space with running all simultaneously.',key:null,why:method,checks:[method+' · For k instances, k times the work either way. One workspace sequentially, k concurrently.'],minutes:10}
 return {ask:spec+'\nBuild a test harness. Generate '+n+' small valid cases, including a boundary case. Compare your implementation with a simple independent reference and report the first mismatch or all passes.',key:null,why:method,checks:['Implemented the algorithm and independent reference. '+method,edge,'Ran all '+n+' comparisons and verified matching outputs.'],minutes:15}
}
