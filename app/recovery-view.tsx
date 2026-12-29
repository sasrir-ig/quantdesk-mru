import {CalendarDays,RefreshCw} from 'lucide-react'
import {type Desk,type Item,fmt,dur} from './model'
import {weekNumber} from './plan'
import {total,weekRows} from './adaptive'
import {history} from './mastery-data'
import {outlook} from './progress-report'
import './recovery.css'

export function Recovery({desk,jump,today,index,edit,compact=false}:{desk:Desk,jump:(i:number)=>void,today:string,index?:number,edit?:(x:Item)=>void,compact?:boolean}){
 const active=!!desk.recoveryKey
 const work=desk.rows.filter(t=>t.kind==='Task'&&t.recovery).sort((a,b)=>a.date.localeCompare(b.date))
 const upcoming=work.filter(t=>!t.done&&t.date>=today)
 const weeks=index!==undefined?[index]:[...new Set(upcoming.map(t=>weekNumber(t.date)))]
 const tasks=work.filter(t=>weeks.includes(weekNumber(t.date)))
 if(index!==undefined&&!tasks.length||compact&&!active)return null
 if(compact)return <div className="diagLink"><span className="tile mint"><RefreshCw/></span><div><strong>{desk.recoveryKey?.split('|')[0]} · Recovery plan</strong><p>{upcoming.length?fmt(upcoming[0].date)+' · '+upcoming[0].title:'No remaining eligible sessions'}</p></div>{upcoming.length>0&&<button className="soft" onClick={()=>jump(weeks[0])}>View Week {weeks[0]+1}</button>}</div>
 const {r,status}=outlook(history(desk.assessments||[]))
 const needed=Math.max(85,Math.min(100,Math.ceil(r.required/5)*5))
 return <section className="card recovery">
 <div className="row"><h2><RefreshCw size={18}/>Recovery plan</h2><span className={'tag '+(active?'orange':'mint')}>{active?status:tasks.length?'Retained':'Monitoring'}</span></div>
 {!active&&!tasks.length?<p>Borderline or off-track forecasts automatically schedule daily practice and spaced revision within your 15-hour limit. Completed work and started revision cycles stay in place.</p>:<>
 <p>{tasks.some(t=>t.target?.intervention)?'Intervention · Rebuild prerequisites with a different free resource, then practise from memory before a fresh check.':active?'Repeated diagnostic gaps take priority, followed by missed mock questions. Once a plan starts, its reassessment sets priorities for the next plan.':'Previously started or edited work is kept.'}</p>
 <div className="rescueTarget"><strong>Next mock · {needed}+/100</strong><span>Math ≥30/40 · Code ≥30/40 · Explanation ≥15/20</span></div>
 {!tasks.length&&<p>No eligible study blocks remain. Keep your existing commitments and use your next review session to redo missed mock questions.</p>}
 {weeks.map(w=>{
 const list=tasks.filter(t=>weekNumber(t.date)===w)
 return <div className="rescueWeek" key={w}><div className="row"><strong>Week {w+1} · {dur(total(list))} recovery</strong><small>{list.filter(t=>t.done).length}/{list.length} done · {dur(total(weekRows(desk.rows,w)))} planned</small></div>
 {list.map(t=><details key={t.id}><summary><span>{fmt(t.date,{weekday:'short',day:'numeric',month:'short'})}</span><strong>{t.done?'✓ ':''}{t.title}</strong><span>{dur(t.minutes)}</span></summary>
 <div className="rescueBody"><small>{t.area} · {t.reason}</small><p>{t.notes.split('\n\nCheck after solving')[0].split('\n\n').slice(1).join('\n\n')||t.notes}</p>
 {t.target?.intervention&&<p><a href={t.url} target="_blank" rel="noreferrer">{t.source} ↗</a></p>}
 <details><summary>Check solution</summary><p>{t.solution}</p></details>
 <p>Time from {desk.rows.find(v=>v.id===t.donorId)?.title||'a study block'}.</p>
 {edit&&<button className="link" onClick={()=>edit(t)}>Open task</button>}</div></details>)}
 {index===undefined&&<button className="link" onClick={()=>jump(w)}><CalendarDays size={15}/>Open Week {w+1}</button>}
 </div>})}
 </>}
 <details className="why"><summary>How recovery works</summary><p>Each plan uses two eligible weeks when available, with up to three sessions each for borderline or five for off track. Each session uses 15–30 minutes from an untouched study, practice or review block on the same day. Revision cards use the scheduled recall time. Finish tasks in the planner and rate cards in Revision.</p><p>On-track forecasts release untouched recovery sessions. The final benchmark requires an average of 85 and three passing first attempts across Weeks 29–32.</p></details>
 </section>
}
