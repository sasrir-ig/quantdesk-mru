'use client'
import {ArrowRight,Check,Compass,Brain,CalendarDays,CalendarPlus,ClipboardList,Route} from 'lucide-react'
import {buildPlan,bucketOf,labels,type Bucket,type Evidence,type NextTask,type Plan} from '@/lib/quantdesk/profileEngine'
import type {ConceptSource} from '@/lib/quantdesk/glossary'
import {profit} from './paper'
import {percentOf} from './diagnostic-data'
import {history,subjects} from './mastery-data'
import {total,weekRows} from './adaptive'
import {weekNumber} from './plan'
import {ConceptButton} from './concepts'
import {Empty} from './ui'
import {type Desk,type Item,dur,fmt} from './model'
import './quantdesk.css'
export {buildPlan}
export type {Plan,Evidence}

/** Reads existing tracker records so the plan reflects tests and logged work, not only answers. */
export function evidenceFrom(desk:Desk,today:string):Evidence{
 const mastery=subjects(history(desk.assessments||[])),base=desk.monthlies?.at(-1)||desk.baseline
 const measured=(ids:number[])=>{
 const list=ids.map(i=>mastery[i].current??(base?percentOf(base.scores[i]):null)).filter(n=>n!==null)
 return list.length?list.reduce((a,b)=>a+b,0)/list.length:null
 }
 // Path tasks are left out because the queue already suggests their next step.
 const next=desk.rows.find(x=>x.kind==='Task'&&x.date===today&&!x.done&&!x.path&&!x.diagnostic&&!x.recheck&&!x.exam)
 return {
 math:measured([0,1]),coding:measured([3,4]),stats:measured([2]),
 experiments:desk.rows.filter(x=>x.kind==='Experiment'&&x.status==='Closed'&&x.adherence==='Followed').length+(desk.paper||[]).filter(t=>t.closed&&(t.net??profit(t,t.exit!))>-t.limit).length,
 diagnosticDone:!!desk.baseline,
 dueRevisions:desk.rows.filter(x=>x.kind==='Revision'&&x.date<=today).length,
 todayTask:next?{id:next.id,title:next.title,minutes:next.minutes}:null
 }
}
/** Dates of unfinished planner tasks by path step. */
export const plannedSteps=(rows:Item[],today:string)=>new Map(rows.filter(x=>x.kind==='Task'&&x.path&&!x.done&&x.date>=today).map(x=>[x.path as string,x.date as string]))

const icons={module:Route,revision:Brain,diagnostic:ClipboardList,session:CalendarDays}
const verbs={module:'Open',revision:'Review',diagnostic:'Start',session:'Open'}
const bucketName=(b:Bucket)=>b==='review'?'Review':labels.skill[b]
type Props={plan:Plan,desk:Desk,today:string,act:(t:NextTask)=>void,schedule:(t:NextTask)=>void,module:(id:string)=>void,practice:()=>void,planner:()=>void,concepts:(s:ConceptSource)=>void}
export function NextTasks({plan,desk,today,act,schedule,practice,planner,concepts}:Omit<Props,'module'>){
 const steps=plannedSteps(desk.rows,today)
 return <section className="card"><div className="row"><h2>Recommended next {plan.tasks.length===3?'3 tasks':'tasks'}</h2><button className="link" onClick={practice}>Practise on {plan.practice.label}</button></div>
 {plan.tasks.map((t,i)=>{const I=icons[t.kind],date=steps.get(t.key);return <div className="nextTask" key={t.key}><span className="tile"><I/></span><div><button className="topic" onClick={()=>act(t)}>{i+1}. {t.title}</button><small>{t.why} · <span className="num">{dur(t.minutes)}</span></small></div>
 <div className="cluster">{t.moduleId&&<ConceptButton title={t.title} open={()=>concepts({title:t.title,moduleId:t.moduleId})}/>}{date?<button className="link" onClick={planner}>Planned {fmt(date)}</button>:t.kind==='module'?<button className="icon border" title="Add to planner" aria-label={'Add to planner: '+t.title} onClick={()=>schedule(t)}><CalendarPlus size={17}/></button>:null}<button className="soft" onClick={()=>act(t)}>{verbs[t.kind]}</button></div></div>})}
 {!plan.tasks.length&&<Empty icon={Check} title="You are up to date">Add your own task or review a finished module.</Empty>}</section>
}
export function PlanView({plan,desk,today,module,planner}:Pick<Props,'plan'|'desk'|'today'|'module'|'planner'>){
 const week=weekRows(desk.rows,weekNumber(today)),planned=total(week),target=desk.settings.hours*60
 return <>
 <div className="diagLink"><span className="tile"><Compass/></span><div><strong>{plan.tier} tier · {plan.start?(plan.resuming?'Continue ':'Start with ')+plan.start.title:'Path complete'}</strong><p>{plan.startReason}{plan.weeksLeft>0&&' · About '+plan.weeksLeft+(plan.weeksLeft===1?' week':' weeks')+' left at '+desk.settings.hours+'h a week'}</p></div>{plan.start&&<button className="soft" onClick={()=>module(plan.start!.id)}>Open module <ArrowRight size={15}/></button>}</div>
 <section className="card"><div className="row"><h2>Readiness</h2><span className="tag mint">{plan.tier}</span></div>
 <div className="readiness">{plan.readiness.map(r=><div className="meter" key={r.skill}><div className="row"><strong>{labels.skill[r.skill]}</strong><span className="score">{r.score}<small> / 100</small></span></div><div className="track" aria-hidden="true"><i style={{width:r.score+'%'}}/></div><small>{r.basis}</small></div>)}</div>
 <details className="why"><summary>How this is scored</summary><p>Self-ratings of 1 to 5 count as 10 to 90. Diagnostic and mock scores make up 70% once you have them. Process grows as you finish research modules and log experiments that follow their rules. This is a study guide, not a hiring benchmark.</p></details></section>
 <section className="card"><div className="row"><h2>Weekly time plan</h2><button className="link" onClick={planner}>View planner</button></div><p>{dur(target)} suggested for this week. Your planner has {dur(planned)}.{planned>=target&&' It is full, so swap a session to fit path work.'}</p>
 <div className="allocation">{plan.allocation.map(a=>{const have=total(week.filter(x=>bucketOf(x.area,x.activity,x.role)===a.bucket));return <div className="meter" key={a.bucket} title={bucketName(a.bucket)+': '+dur(have)+' planned of '+dur(a.minutes)+' suggested'}><strong>{bucketName(a.bucket)}</strong><span className="allocTime">{dur(a.minutes)}</span><div className="track" aria-hidden="true"><i style={{width:(a.minutes?Math.min(100,100*have/a.minutes):0)+'%'}}/></div><small>{dur(have)} planned</small></div>})}</div></section>
 </>
}
