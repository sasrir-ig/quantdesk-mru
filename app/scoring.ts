import {quant} from './questions'
import type {Desk} from './model'
export type Draft={beganAt?:number,week:number,stage:number,start:number,seconds:number[],answers:string[],code:string,reason:string,marks:boolean[],note:string}
export type Attempt=Draft&{id:string,date:string,submittedAt?:number}
export const params=[[65,20,20,10],[75,30,20,10],[80,30,30,10],[85,30,30,15]]
export const limits=[720,1800,480]
export const goal=(w:number)=>params[Math.floor((w-1)/8)]
export function match(input:string,key:number){
 const str=input.trim().replace(/−/g,'-')
 if(!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:\/(?:\d+\.?\d*|\.\d+)|%)?$/.test(str))return false
 const [a,b]=str.replace('%','').split('/')
 const n=Number(a)/(str.endsWith('%')?100:b?Number(b):1)
 return Number.isFinite(n)&&Math.abs(n-key)<=0.000051
}
export function score(d:Draft){
 const correct=quant[d.week-1].map(([,ans],i)=>match(d.answers[i],ans))
 const math=correct.filter(Boolean).length*10
 const code=d.code.trim()?10*d.marks.slice(0,4).filter(Boolean).length:0
 const reasoning=d.reason.trim()?5*d.marks.slice(4).filter(Boolean).length:0
 const total=math+code+reasoning
 const [target,m,c,r]=goal(d.week)
 const pass=total>=target&&math>=m&&code>=c&&reasoning>=r
 return {math,code,reasoning,total,pass,correct}
}
export const firsts=(arr:Attempt[])=>arr.filter((a,i)=>arr.findIndex(b=>b.week===a.week)===i)
export function assessSetup(d:Desk){
 if(d.assessments)return d
 const rows=d.rows.map(t=>{
 if(t.kind!=='Task'||!t.week||!t.id.startsWith('plan-w')||t.activity!=='Recall')return t
 return {...t,exam:t.week,activity:'Assessment',prompt:t.title,title:'Week '+t.week+' · Interview assessment',notes:'12 min numerical questions, 30 min coding, 8 min explanation, 10 min scoring. Target '+goal(t.week)[0]+'/100.\n\nRecall prompt for review: '+t.title+'\n'+t.notes}
 })
 return {...d,rows,assessments:[]}
}
