'use client'
import {useState} from 'react'
import {ChartNoAxesCombined} from 'lucide-react'
import {type Desk,areas,fmt,dur} from './model'
import {weekNumber} from './plan'
import {bookCheck,pending,targetKey,prompt,rateOf,finishCheck,type Cycle,type Response} from './recheck'
import {valid,questions} from './diagnostic-data'
import {history} from './mastery-data'
import {outlook} from './progress-report'
import {persistent,resource} from './intervention'
import './effectiveness.css'

type Props={desk:Desk,today:string,jump:(i:number)=>void,save:(d:Desk,msg?:string)=>Promise<boolean|undefined>,saving:boolean,report:()=>void}
const date=(s:string)=>fmt(s,{day:'numeric',month:'short',year:'numeric'})
const diff=(n:number)=>(n>0?'+':'')+n+' pp'
const label=(c:Cycle)=>c.start===c.end?'Week '+(c.start+1):'Weeks '+(c.start+1)+'–'+(c.end+1)
export function TrackerLink({desk,today,open}:{desk:Desk,today:string,open:()=>void}){
 const c=pending(desk),last=desk.cycles?.at(-1)
 return <div className="diagLink"><span className="tile mint"><ChartNoAxesCombined/></span><div><strong>Recovery effectiveness</strong><p>{c?label(c)+' · '+(c.due<=today?'Reassessment due':'Reassess '+fmt(c.due))+' · '+dur(c.minutes):last?'Last plan · '+diff(rateOf(last,true)-rateOf(last)):'Compare weak skills before and after each recovery plan.'}</p></div><button className="soft" onClick={open}>{c&&today>=c.due?'Reassess':'Open tracker'}</button></div>
}
function Results({c,next}:{c:Cycle,next?:Cycle}){
 const unresolved=c.targets.filter((t,i)=>c.scores![i]<t.max)
 const carried=unresolved.filter(t=>next?.targets.some(u=>targetKey(u)===targetKey(t)&&u.source==='Plan '+c.id+' reassessment'))
 const before=rateOf(c),after=rateOf(c,true)
 return <section className="card"><div className="row"><h2>Plan {c.id} · {label(c)}</h2><small>{date(c.finished!)}</small></div>
 <div className="repStats"><div><small>Before</small><strong>{before}%</strong></div><div><small>After</small><strong>{after}%</strong></div><div><small>Change</small><strong>{diff(after-before)}</strong></div></div>
 <p>{c.completed}/{c.taskIds.length} sessions completed · {c.targets.filter((t,i)=>c.scores![i]===t.max).length}/{c.targets.length} skills at full marks</p>
 <div className="effDetail">
 <strong>{after>before?'Scores improved':after<before?'Scores fell':'Overall score unchanged'}</strong>
 <p>{c.outcome} {unresolved.length===0?'All checked skills reached full marks.':carried.length?'Plan '+next!.id+' prioritises '+carried.map(t=>t.skill).join(', ')+'.':'Review '+unresolved.map(t=>t.skill).join(', ')+'.'}</p>
 {c.completed!==c.taskIds.length&&<p>Some practice was incomplete. Treat the change as a score comparison only.</p>}
 </div>
 {c.targets.map((t,i)=>{
 const a=c.scores![i],q=prompt(t,c.id)
 return <details key={i} className="effItem"><summary><span><strong>{t.skill}</strong><small>{areas[t.area]} · {t.intervention?'Intervention · ':''}{t.source}</small></span><span>{t.base}/{t.max} → {a}/{t.max}</span><b className={a===t.max?'high':a>t.base?'mid':'low'}>{a===t.max?'Met':a>t.base?'Partial':a===t.base?'Unchanged':'Lower'}</b></summary>
 <div className="effDetail"><p>{q.ask}</p><p>Your response · {c.answers![i].value==='?'?'Not sure':c.answers![i].value}</p><p>{q.key===null?'Rubric':Number(q.key.toFixed(5))} · {q.why}</p>
 {q.checks.map((v,j)=><p key={j}>{c.answers![i].checks[j]?'✓':'Missed'} · {v}</p>)}</div></details>
 })}
 </section>
}
export default function Effectiveness({desk,today,jump,save,saving,report}:Props){
 const c=pending(desk),past=(desk.cycles||[]).filter(t=>t.finished).reverse()
 const [stage,setStage]=useState(0)
 const [answers,change]=useState<Response[]>(()=>c?.targets.map(()=>({value:'',checks:[]}))||[])
 const [warn,setWarn]=useState('')
 const status=outlook(history(desk.assessments||[])).status
 const carry=c?.targets.filter(t=>!t.intervention&&t.source.startsWith('Plan '))||[]
 const gaps=persistent(desk)
 const active=c?.targets.filter(t=>t.intervention)||[]
 const work=desk.rows.filter(t=>c?.taskIds.includes(t.id))
 const ready=c&&today>=c.due
 const booked=c&&bookCheck(desk,c,ready?today:c.due,today).rows.some(t=>t.recheck===c.id&&weekNumber(t.date)===weekNumber(ready?today:c.due))
 const step=(n:number)=>{setStage(n);setWarn('');window.scrollTo(0,0)}
 function update(i:number,a:Response){change(answers.map((v,j)=>i===j?a:v));setWarn('')}
 if(c&&stage>0&&ready)return <div className="effectiveness"><section className="card">
 <div className="row"><h2>{stage===1?'Reassess weak skills':'Review and score'}</h2><small>Plan {c.id} · {dur(c.minutes)}</small></div>
 <p>{stage===1?'Work without notes. Use fractions or four decimal places for numerical answers. Enter ? if unsure.':'Numbers are graded automatically. For written answers, select only the checks your submitted solution meets. Unchecked items score zero.'}</p>
 {c.targets.map((t,i)=>{
 const q=prompt(t,c.id),a=answers[i]
 return <div className="effQuestion" key={i}><small>{areas[t.area]} · {t.intervention?'Fresh intervention check':t.diag===undefined?'Mock retry':'Fresh question'} · {q.minutes} min</small>
 <h3>{t.skill}</h3><p>{q.ask}</p>
 {stage===1?q.key===null?<textarea aria-label={t.skill} rows={5} value={a.value} maxLength={3500} onChange={e=>update(i,{value:e.target.value,checks:[]})}/>:<input aria-label={t.skill} value={a.value} maxLength={38} placeholder="Your answer" onChange={e=>update(i,{value:e.target.value.trim(),checks:[]})}/>:
 <><p>Your response · {a.value==='?'?'Not sure':a.value}</p>{q.checks.map((v,j)=><label key={j}><input type="checkbox" disabled={a.value.trim()==='?'} checked={!!a.checks[j]} onChange={e=>{const checks=a.checks.slice();checks[j]=e.target.checked;update(i,{...a,checks})}}/>{v}</label>)}</>}
 </div>})}
 {warn&&<p role="alert">{warn}</p>}
 <div className="row"><button className="link" disabled={saving} onClick={()=>step(stage-1)}>Back</button>
 {stage===1?<button className="primary" onClick={()=>{
 const i=answers.findIndex((a,i)=>!a.value.trim()||prompt(c.targets[i],c.id).key!==null&&!valid(questions[0][0],a.value))
 if(i>=0)setWarn('Check your response for '+c.targets[i].skill+'. Enter ? if unsure.')
 else step(2)
 }}>Review answers</button>:<button className="primary" disabled={saving||!booked} onClick={async()=>{
 const result=finishCheck(desk,c,answers,today)
 if(result!==desk&&await save(result,'Reassessment saved · Practice updated'))step(0)
 }}>Save scores and update plan</button>}</div></section></div>
 return <div className="effectiveness">
 <section className="dHero"><div className="dTitle"><span className="dKicker">Week 32 · {status}</span>
 <h2>{c?ready?'Reassessment due':'Reassess on '+fmt(c.due):past.length?'Recovery history':'Waiting for a recovery plan'}</h2>
 <p>{c?'Plan '+c.id+' · '+label(c)+' · '+c.targets.length+(c.targets.length===1?' skill · ':' skills · ')+dur(c.minutes)+' · '+work.filter(x=>x.done).length+'/'+c.taskIds.length+' sessions complete':past.length?'Your completed comparisons are saved below.':'A borderline or off-track forecast starts a plan and schedules a check at the end of its second week.'}</p>
 <div className="dActions">{ready&&booked&&<button className="primary" onClick={()=>step(1)}>Start reassessment</button>}
 <button className="border" onClick={report}>Monthly report</button></div></div></section>
 <section className="card intervention"><div className="row"><h2>Topic intervention</h2><span className={'tag '+(active.length?'orange':'mint')}>{active.length?'Active':gaps.length?'Awaiting space':'Monitoring'}</span></div>
 <p>Below full marks on the same skill in two consecutive recovery checks? Your next plan switches to a different free resource, prerequisite exercises and a fresh test within 15 hours a week.</p>
 {gaps.map(t=>{
 const v=t.intervention!,link=resource(t.area,t.skill)
 const sessions=work.filter(x=>x.target?.intervention&&targetKey(t)===targetKey(x.target))
 return <div key={targetKey(t)} className="effItem">
 <div className="row"><strong>{t.skill}</strong><strong>{v.first}/{v.max} → {t.base}/{t.max}</strong></div>
 <small>{areas[t.area]} · Plans {v.last-1} and {v.last} · Target {t.max}/{t.max}</small>
 <p><a href={link.url} target="_blank" rel="noreferrer">{link.source} ↗</a></p>
 {sessions.length?<><p>{sessions.map(s=>fmt(s.date)+' · '+s.title.split(' · ')[0]+' · '+dur(s.minutes)).join('\n')}</p><button className="soft" onClick={()=>jump(weekNumber((sessions.find(x=>!x.done)||sessions[0]).date))}>View practice</button></>:<p>No intervention slot reserved. Started plans and existing commitments are protected through Week 32.</p>}
 </div>})}
 {!gaps.length&&<details className="effItem"><summary><strong>Free resources by subject</strong><span>9 subjects</span></summary>{areas.slice(0,9).map((name,i)=>{const r=resource(i);return <p className="row" key={name}><span>{name}</span><a href={r.url} target="_blank" rel="noreferrer">{r.source} ↗</a></p>})}</details>}
 <small>A full score or a cycle without that skill resets its streak.</small>
 </section>
 {c&&<section className="card"><div className="row"><h2>Starting scores</h2><strong>{rateOf(c)}%</strong></div>
 <p>{booked?'Time included in the 15-hour limit.':'There is not enough space for this '+dur(c.minutes)+' check. Free time in the planner to continue.'} Aim for full marks on each skill.</p>
 {carry.length>0&&<div className="effDetail"><strong>Repeat practice</strong><p>{carry.map(t=>t.skill).join(' · ')}</p><p>Rebuild the missed step with notes, then solve a variation unaided.</p></div>}
 {c.targets.map((t,i)=><div key={i} className="effItem row"><span><strong>{t.skill}</strong><small>{areas[t.area]} · {t.intervention?'Intervention · ':''}{t.source}</small></span><strong>{t.base}/{t.max}</strong></div>)}
 <div className="dActions">{Array.from(new Set([c.start,c.end])).map(i=><button key={i} className="soft" onClick={()=>jump(i)}>View Week {i+1}</button>)}{ready&&weekNumber(today)!==c.end&&<button className="link" onClick={()=>jump(weekNumber(today))}>Current week</button>}</div></section>}
 {past.map(v=><Results key={v.id} c={v} next={desk.cycles?.find(t=>t.id===v.id+1)}/>)}
 <section className="card"><h2>How progress is measured</h2><p>Each skill has equal weight. The change in percentage points (pp) compares the original missed items with your check. A repeat plan starts with the last reassessment score for skills still below target.</p>
 <p>Diagnostic skills get a new problem. Interventions use fresh questions. Other mock retries use the original prompt and rubric. Improvement on a retry can reflect familiarity. Only first-attempt mocks determine the forecast.</p>
 <p>While the forecast is borderline or off track, missed skills lead the next eligible plan. Sessions use existing study time through Week 32.</p></section>
 </div>
}
