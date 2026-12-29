'use client'
import {Recovery} from './recovery-view'
import {useState} from 'react'
import {CalendarDays,ChartNoAxesCombined,ClipboardCheck} from 'lucide-react'
import {fmt,type Desk} from './model'
import {cycle} from './monthly'
import {weekNumber} from './plan'
import {compare,outlook} from './progress-report'
import {round,type Result} from './mastery-data'
import './report.css'

type Props={desk:Desk,results:Result[],today:string,diagnostic:()=>void,jump:(i:number)=>void,openExam:(w:number)=>void}
const delta=(v:number)=>v>0?'+'+v:String(v)
const total=(scores:number[])=>scores.reduce((n,x)=>n+x,0)
const date=(v:string)=>fmt(v,{day:'numeric',month:'short',year:'numeric'})
function Forecast({results,openExam}:{results:Result[],openExam:Props['openExam']}){
 const {r,status,sample,projected,gaps,passes,runs,wins,impossible}=outlook(results)
 const next=Array.from({length:32},(_,i)=>i+1).find(w=>!r.first.some(x=>x.a.week===w))
 const tone=!r.left?r.passed?'high':'low':impossible?'low':!runs?'':wins*3>=2*runs?'high':wins*3>=runs?'mid':'low'
 return <section className="card forecast">
 <div className="row"><h2>Week 32 outlook</h2><strong className={'dRating '+tone}>{status}</strong></div>
 <p>QuantDesk’s Tier 1 practice benchmark requires an 85+ average and at least three passes in Weeks 29–32.</p>
 <div className="repStats">
 <div><small>{r.left?'Projected average':'Final average'}</small><strong>{projected===null?'—':round(projected)+' / 100'}</strong></div>
 <div><small>Final passes · need 3</small><strong>{r.hits} of 4</strong></div>
 <div><small>Practice at final standard</small><strong>{sample.length?passes+' / '+sample.length:'—'}</strong></div></div>
 <p>{!r.left?'All four final first attempts are recorded.':impossible?'Even perfect scores on the remaining mocks cannot meet both requirements. Keep practising for your interviews.':!runs?'Complete '+(4-sample.length)+' more distinct first-attempt mock'+(sample.length===3?'':'s')+' from Weeks 1–28 for a forecast.':wins.toLocaleString()+' of '+runs.toLocaleString()+' recent-score combinations meet both requirements.'}</p>
 {r.left>0&&!impossible&&<p>Remaining target · Average {r.required}+ and pass {Math.max(0,3-r.hits)} of {r.left}.</p>}
 {!!sample.length&&<div className="repFloors">{gaps.map(g=><span key={g.name}>{g.name} below {g.min} · {g.below}/{sample.length}</span>)}</div>}
 {next&&r.left>0&&<button className="link" onClick={()=>openExam(next)}><ClipboardCheck size={16}/>Open Week {next} mock</button>}
 <details className="why"><summary>How the outlook works</summary>
 <p>Actual final results stay fixed. For each unscored final, the report tries each of your latest eight first attempts from Weeks 1–28, allowing repeats. It needs at least four. Each scenario uses the full score and its section results. The projected average is the mean across scenarios.</p>
 <p>A pass needs 85/100, math 30/40, code 30/40 and explanation 15/20. At least two thirds of scenarios passing the benchmark means on track, one third to under two thirds means borderline, and fewer means off track.</p>
 <p>This assumes similar future performance. Earlier mocks may be easier, and code and explanations are self-graded. The result is a practice guide, not a hiring probability. Diagnostic scores and retakes stay separate.</p></details>
 </section>
}
export default function Report({desk,results,today,diagnostic,jump,openExam}:Props){
 const {past,due,active}=cycle(desk,today)
 const [period,setPeriod]=useState(0)
 const selected=past.find(t=>t.round===period)||past.at(-1)
 const base=desk.baseline
 const data=compare(desk,selected?.round||0)
 const flags=data.filter(x=>x.flag)
 const first=base?total(base.scores):0
 const current=selected?total(selected.scores):0
 const previous=selected?past[past.indexOf(selected)-1]||base:null
 const scoped=period&&selected?results.filter(x=>x.a.date<=selected.date):results
 return <div className="reportStack">
 <section className="card repIntro"><div className="row"><h2>Monthly progress</h2>
 {!!past.length&&<select className="compact" aria-label="Report period" value={period} onChange={e=>setPeriod(+e.target.value)}><option value={0}>Current report</option>{past.slice().reverse().map(t=><option key={t.round} value={t.round}>Month {t.round} · {fmt(t.date)}</option>)}</select>}</div>
 {!selected?<><p>{base?'Your baseline is saved. Your first monthly check will show changes across all nine subjects.':'Take the initial diagnostic to set your nine starting scores. Your first monthly check will unlock score changes and recurring gaps.'}</p>
 <div className="repStats"><div><small>Baseline</small><strong>{base?first+' / 27':'Pending'}</strong></div><div><small>Reassessments</small><strong>0</strong></div><div><small>Next check</small><strong>{due?fmt(due):base?'—':'After baseline'}</strong></div></div></>:
 <><p>Initial diagnostic · {date(base!.date)} &nbsp; / &nbsp; Month {selected.round} · {date(selected.date)}</p>
 <div className="repStats"><div><small>Report score</small><strong>{current} / 27</strong></div><div><small>From baseline ({first}/27)</small><strong>{delta(current-first)} pts</strong></div><div><small>From previous check</small><strong>{delta(current-total(previous!.scores))} pts</strong></div></div>
 <p>{data.filter(x=>x.delta>0).length} subjects improved · {data.filter(x=>x.delta===0).length} unchanged · {data.filter(x=>x.delta<0).length} declined</p></>}
 <button className="soft" onClick={diagnostic}><CalendarDays size={16}/>{!base?'Start diagnostic':active?'Open reassessment':due?'Next check · '+fmt(due):'Diagnostic results'}</button>
 </section>
 {!period&&<Recovery desk={desk} today={today} jump={jump}/>}
 {!!selected&&<section className="card"><h2>Persistent weak areas · {flags.length}</h2>
 <p>A flag means two or more consecutive checks at 0–1 out of 3, or the same skill missed twice in a row. Checks include your baseline.</p>
 {!flags.length&&<p>No recurring gaps detected in this period.</p>}
 {flags.map(x=>{
 const next=desk.rows.filter(t=>t.baselineRole==='practice'&&t.diagnosticArea===x.i&&!t.done&&t.date>=today).sort((a,b)=>a.date.localeCompare(b.date))[0]
 return <div className="repGap" key={x.i}><strong>{x.name}</strong>
 <p>{[x.streak>=2?x.streak+' low scores in a row':'',...x.repeated.map(m=>m.skill+' missed '+m.times+' times')].filter(Boolean).join(' · ')}</p>
 {!x.repeated.length&&<p>Review {x.misses.map(m=>m.skill).join(' and ')}.</p>}
 {!period&&next&&<button className="link" onClick={()=>jump(weekNumber(next.date))}>Week {weekNumber(next.date)+1} · {next.title}</button>}</div>})}
 </section>}
 {!!base&&<section className="card"><h2>Subject scores</h2><p>Each check is out of three. Select a subject for its history.</p>
 <div className="repLine repHeader"><span>Subject</span><span>Start</span><span>{selected?'M'+selected.round:'Next'}</span><span>Change</span></div>
 {data.map(x=><details key={x.i} className="repSubject"><summary className="repLine"><strong>{x.name}</strong><span>{x.start}</span><span>{selected?x.last:'—'}</span><b className={!selected||!x.delta?'':x.delta>0?'gain':'loss'}>{selected?delta(x.delta):'—'}</b></summary>
 <div className="repTrail">{x.values.map((v,j)=><span key={j}>{j?'M'+past[j-1].round:'Start'} · {v}/3</span>)}</div><p>{x.misses.length?'Review '+x.misses.map(m=>m.skill).join(' · '):'All three skills correct.'}</p></details>)}</section>}
 <div className="repDate"><ChartNoAxesCombined size={17}/>Mock evidence through {date(period&&selected?selected.date:today)}</div>
 <Forecast results={scoped} openExam={openExam}/>
 </div>
}
