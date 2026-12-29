import {freshPrompt} from './intervention'
import {type Desk,type Item,add} from './model'
import {weekNumber,weekStart} from './plan'
import {weekRows,total,hardLimit} from './adaptive'
import {available} from './diagnostic-data'
import {paper} from './monthly'
import {match} from './scoring'
import {quant,challenges} from './questions'
export type Target={intervention?:{first:number,max:number,last:number},area:number,skill:string,source:string,base:number,max:number,diag?:number,week?:number,key?:string}
export type Response={value:string,checks:boolean[]}
export type Cycle={id:number,start:number,end:number,due:string,status:string,targets:Target[],minutes:number,taskIds:string[],finished?:string,scores?:number[],answers?:Response[],outcome?:string,completed?:number}
export const pending=(d:Desk)=>d.cycles?.find(x=>!x.finished)
export const targetKey=(x:Target)=>x.area+'|'+x.skill
export const pct=(x:number)=>Math.round(100*x)
export const rateOf=(c:Cycle,after=false)=>pct(c.targets.reduce((n,t,i)=>n+(after?c.scores![i]:t.base)/t.max,0)/c.targets.length)
export function prompt(t:Target,id:number){
 if(t.diag!==undefined){
 const q=paper(9+id)[t.area][t.diag]
 return {ask:q.ask,key:q.key,why:q.why,checks:[] as string[],minutes:5}
 }
 if(t.intervention)return freshPrompt(t,id)
 const w=t.week!-1
 if(t.key?.startsWith('q')){
 const [ask,key,why]=quant[w][Number(t.key.slice(1))]
 return {ask,key,why,checks:[] as string[],minutes:5}
 }
 const [,spec,example,test,edge,method,question,idea,check]=challenges[w]
 const reason=t.key==='reason',complex=t.key==='complexity'
 return {ask:reason?question:spec+'\n'+example+(complex?'\nDerive the runtime and space bounds.':'\nWrite your solution and test it locally.'),key:null,why:reason?idea+' '+check:method,
 checks:reason?[idea,check,'Gave a concrete example and stated an assumption.','Explained the conclusion aloud and identified a limitation.']:complex?['Correct time and space bounds · '+method]:[test,edge,'Passed an independent test without hints.'],minutes:reason||complex?10:15}
}
export function grade(c:Cycle,answers:Response[]){
 return c.targets.map((t,i)=>{
 const q=prompt(t,c.id),a=answers[i]
 if(!a?.value.trim()||a.value==='?')return 0
 return q.key===null?t.max*q.checks.filter((_,j)=>a.checks[j]).length/q.checks.length:match(a.value,q.key)?t.max:0
 })
}
export function bookCheck(d:Desk,c:Cycle,day:string,today:string):Desk{
 const index=weekNumber(day),all=weekRows(d.rows,index)
 const reserved=all.find(t=>t.recheck===c.id)
 if(reserved)return d
 let need=Math.max(0,total(all)+c.minutes-hardLimit)
 const costs=new Map<string,number>()
 for(const x of all.filter(t=>t.date>=today&&!t.loan).sort((a,b)=>available(b,today)-available(a,today))){
 const amount=Math.min(need,available(x,today))
 if(amount){costs.set(x.id,amount);need-=amount}
 }
 // A 15-minute recall may already use half the flexible portion of a
 // 60-minute practice block. Its remaining margin is still available.
 for(const x of all.filter(t=>t.loan&&!t.edited&&!t.done&&t.date>=today&&t.activity!=='Study')){
 const n=Math.min(need,Math.max(0,x.minutes-30))
 if(n){costs.set(x.id,n);need-=n}
 }
 for(const x of all.filter(t=>c.taskIds.includes(t.id)&&!t.edited&&!t.done&&t.date>=today)){
 const n=Math.min(need,Math.max(0,x.minutes-10))
 if(n){costs.set(x.id,n);need-=n}
 }
 if(need)return d
 const rows=d.rows.map(t=>{
 const n=costs.get(t.id)
 if(!n)return t
 return {...t,minutes:t.minutes-n,checkLoan:c.id,priorNotes:t.notes,priorMinutes:t.minutes,notes:t.recovery?t.notes:(t.minutes-n)+' minutes · Work the main example and verify it. '+n+' minutes moved to recovery reassessment.\n\n'+t.notes.split('\n\n').slice(1).join('\n\n')}
 })
 rows.push({kind:'Task',id:'recheck-'+c.id+'-'+index,title:(c.targets.some(t=>t.intervention)?'Intervention reassessment':'Recovery reassessment')+' · Plan '+c.id,activity:'Reassessment',recheck:c.id,date:day,area:'Recovery',minutes:c.minutes,done:false})
 return {...d,rows}
}
export function cancelCheck(d:Desk,c:Cycle){
 const rows=d.rows.filter(t=>t.recheck!==c.id).map(t=>{
 if(t.checkLoan!==c.id||t.done||t.edited)return t
 const rest:Item={...t,minutes:t.priorMinutes,notes:t.priorNotes}
 delete rest.checkLoan;delete rest.priorNotes;delete rest.priorMinutes
 return rest
 })
 return {...d,rows,cycles:d.cycles?.filter(x=>x.id!==c.id)}
}
export function scheduleCheck(d:Desk,today:string):Desk{
 const prev=d.cycles?.at(-1)
 const work=d.rows.filter(t=>t.kind==='Task'&&t.recovery&&t.target&&(!prev||weekNumber(t.date)>prev.end))
 if(!work.length)return d
 const unique=new Map<string,Target>()
 for(const t of work)unique.set(targetKey(t.target),t.target)
 const targets=Array.from(unique.values())
 const id=(prev?.id||0)+1
 const start=Math.min(...work.map(t=>weekNumber(t.date))),end=Math.max(...work.map(t=>weekNumber(t.date)))
 const due=add(weekStart(end),6)
 const minutes=targets.reduce((n,t)=>n+prompt(t,id).minutes,0)
 const c:Cycle={id,start,end,due,targets,minutes,taskIds:work.map(t=>t.id),status:d.recoveryKey!.split('|')[0]}
 return bookCheck({...d,cycles:[...d.cycles||[],c]},c,due,today)
}
export function finishCheck(d:Desk,c:Cycle,answers:Response[],today:string):Desk{
 if(today<c.due||pending(d)?.id!==c.id||answers.length!==c.targets.length||answers.some(a=>!a.value.trim()))return d
 const booked=bookCheck(d,c,today,today)
 const task=booked.rows.find(t=>t.recheck===c.id&&weekNumber(t.date)===weekNumber(today))
 if(!task)return d
 const completed=d.rows.filter(t=>c.taskIds.includes(t.id)&&t.done).length
 const rows=booked.rows.map(t=>t===task?{...t,done:true,date:today}:t.recheck===c.id?{...t,expired:true}:t)
 return {...booked,rows,recoveryKey:undefined,cycles:d.cycles!.map(v=>v.id===c.id?{...c,finished:today,completed,answers,scores:grade(c,answers),outcome:d.recoveryKey?'Forecast at reassessment · '+d.recoveryKey.split('|')[0]+'.':'No active recovery forecast at reassessment.'}:v)}
}
