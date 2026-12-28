import {topics,themes} from './adaptive'
import {challenges} from './questions'
import {type Item,areas} from './model'
import {score,goal,type Attempt} from './scoring'

// Tag each scored item once so the nine subjects reconcile to the mock's 100 points.
const discussion=[3,0,0,1,1,1,2,3,2,2,2,2,8,2,2,3,5,5,6,6,6,7,7,7,8,8,8,8,8,1,7,7]
const byWeek=[0,0,0,0,1,1,1,1,2,2,2,2,2,2,2,2,5,5,6,6,6,7,7,7,8,8,8,8,8,1,7,1]
const overrides:Record<string,number>={'8:2':2,'8:3':2,'18:3':0,'25:2':2,'28:3':2,'29:2':2,'29:3':2,'31:3':2,'32:3':7}
export type Point={area:number,label:string,lane:string,key:string,got:number,max:number}
export function items(week:number,a?:Attempt):Point[]{
 const s=a?score(a):null
 const list=topics[week-1]
 const nums=['Mental arithmetic',...list].map((label,i)=>({
 area:i===0?0:i===1?1:(overrides[week+':'+i]??byWeek[week-1]),
 label,lane:'Math',key:'q'+i,got:s?.correct[i]?10:0,max:10}))
 const code=challenges[week-1][0]
 // Implementation, edge handling and tests contribute 30. Complexity contributes 10.
 const marks=a?.code.trim()?a.marks:[]
 return [...nums,
 {area:3,label:code,lane:'Code',key:'implementation',got:[0,1,3].filter(j=>marks[j]).length*10,max:30},
 {area:4,label:code+' · complexity',lane:'Code',key:'complexity',got:marks[2]?10:0,max:10},
 {area:discussion[week-1],label:themes[week-1],lane:'Explain',key:'reason',got:s?.reasoning||0,max:20}]
}
export const syllabus=Array.from({length:32},(_,i)=>items(i+1))
export type Result={a:Attempt,ordinal:number,parts:Point[],s:ReturnType<typeof score>}
export function history(attempts:Attempt[]):Result[]{
 const counts=new Map<number,number>()
 return attempts.map(a=>{
 const ordinal=(counts.get(a.week)||0)+1
 counts.set(a.week,ordinal)
 return {a,ordinal,parts:items(a.week,a),s:score(a)}
 })
}
export const round=(n:number)=>Number(n.toFixed(1))
export function rate(points:Point[]){
 const possible=points.reduce((n,p)=>n+p.max,0)
 return possible?round(100*points.reduce((n,p)=>n+p.got,0)/possible):null
}
export const level=(n:number|null)=>n==null?'none':n>=85?'strong':n>=65?'developing':'weak'
export const labelFor={none:'Untested',strong:'On target',developing:'Building',weak:'Focus'}
export function readiness(results:Result[]){
 const first=results.filter(r=>r.ordinal===1)
 const recent=first.slice(-4)
 const finals=first.filter(r=>r.a.week>=29&&r.a.week<=32)
 const points=finals.reduce((n,r)=>n+r.s.total,0),hits=finals.filter(r=>r.s.pass).length
 const left=4-finals.length
 const required=left?Math.max(0,Math.ceil((340-points)/left*10)/10):0
 const passed=left===0&&hits>=3&&points>=340
 const mean=(list:Result[])=>list.length?list.reduce((n,r)=>n+r.s.total,0)/list.length:null
 const floors=goal(32).slice(1)
 const section=(['math','code','reasoning'] as const).map((k,i)=>({min:floors[i],value:recent.length?recent.reduce((n,r)=>n+r.s[k],0)/recent.length:null}))
 return {first,recent,finals,hits,left,required,passed,section,finalAvg:mean(finals),recentAvg:mean(recent),shortfall:Math.max(340-points,0)}
}
export function subjects(results:Result[]){
 const first=results.filter(r=>r.ordinal===1)
 return areas.map((name,id)=>{
 const scoped=first.filter(r=>r.parts.some(p=>p.area===id))
 const graded=(r:Result)=>r.parts.filter(p=>p.area===id)
 const recent=scoped.slice(-4).flatMap(graded)
 const current=rate(recent)
 const prev=rate(scoped.slice(-8,-4).flatMap(graded))
 const cells=syllabus.map((list,i)=>{
 const r=scoped.find(r=>r.a.week===i+1)
 return {week:i+1,assessed:!!r,planned:list.some(p=>p.area===id),value:r?rate(graded(r)):null}
 })
 const seen=new Map<string,{p:Point,r:Result}[]>()
 for(const r of results)for(const p of graded(r)){
 const key=p.lane+'|'+p.label
 const records=seen.get(key)||[]
 records.push({p,r});seen.set(key,records)
 }
 const skills=[...seen.values()].map(series=>{
 const {p,r}=series[series.length-1]
 const value=rate([p])!
 return {label:p.label,lane:p.lane,week:r.a.week,series,value,base:rate([series[0].p])!}
 }).sort((a,b)=>a.value-b.value||a.label.localeCompare(b.label))
 return {name,id,current,prev,cells,count:scoped.length,recent,skills,next:cells.find(c=>c.planned&&!c.assessed)?.week}
 })
}
// A drill only receives credit for a score on a matching item, collected after
// completion. Follow-ups use the first eligible attempt, never the best score.
export function effects(rows:Item[],results:Result[]){
 const drills=rows.filter(x=>x.kind==='Task'&&x.role==='drill'&&x.origin)
 return drills.flatMap(task=>{
 const origin=results.find(r=>r.a.id===task.origin)
 if(!origin)return []
 const recall=rows.find(x=>x.kind==='Task'&&x.group===task.group&&x.role==='recall')
 const before=origin.parts.filter(p=>p.lane===task.lane&&p.got<p.max)
 // Keep implementation and complexity separate, just as in subject scoring.
 return before.map(skill=>{
 const group=[skill]
 const title=skill.label+(skill.key==='implementation'?' · implementation':'')
 const completed=task.done?task.completedAt:undefined
 const comparable=(r:Result)=>group.map(g=>r.parts.find(p=>p.area===g.area&&(p.key===g.key||p.lane==='Math'&&g.lane==='Math')&&p.label===g.label)).filter((v):v is Point=>!!v)
 const same=results.filter(r=>r.a.week===origin.a.week)
 const baseline=completed?same.filter(r=>r.a.submittedAt&&r.a.submittedAt<=completed).at(-1)||origin:origin
 const base=rate(comparable(baseline))!
 const after=completed?results.find(r=>r.a.id!==baseline.a.id&&r.a.id!==origin.a.id&&r.a.beganAt&&r.a.beganAt>completed&&
 (r.a.week===origin.a.week||r.ordinal===1)&&comparable(r).length===group.length):undefined
 const now=after?rate(comparable(after)):null
 return {task,recall,title,base,now,baseline,after,group,change:now===null?null:round(now-base),
 state:!task.done?'Scheduled':!completed?'Date unknown':now===null?'Awaiting retest':now>base?'Improved':now===base?'Unchanged':'Lower'}
 })
 }).sort((a,b)=>b.task.date.localeCompare(a.task.date))
}
