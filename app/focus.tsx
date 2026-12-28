import {SlidersHorizontal,CalendarDays,Clock3,Check} from 'lucide-react'
import {diagnose,total,weekLabel,weekRows} from './adaptive'
import {weekNumber,weekStart} from './plan'
import {type Item,dur,fmt} from './model'
import type {Attempt} from './scoring'

type Jump=(n:number)=>void
function heading(){return <div className="row"><h2><SlidersHorizontal size={19}/>Adaptive planning</h2><span className="tag mint">On</span></div>}
const when=(x:Item)=>fmt(x.date,{day:'numeric',month:'short',weekday:'short'})+' · '+dur(x.minutes)
function explain(){return <details className="why"><summary>How the planner adapts</summary>
 <p>After a saved assessment, your latest attempt guides practice. First attempts still determine readiness. Sections below their minimum go first. A small miss gets 15 minutes of practice. Coding, below-target performance and scores of half marks or less get 30 minutes. A 15-minute recall session follows at least two days later.</p>
 <p>The planner starts with the next full week after the scheduled assessment or your submission, whichever is later. It uses free time or shortens untouched study, practice and review blocks. It keeps at least half of each original session. Completed tasks, manual edits, projects, contests and assessments stay in place.</p>
 <p>A retake replaces untouched follow-ups. Work you started or edited stays in place. Revision cards use the time reserved for recall, then return in your usual revision queue.</p></details>}
export function Impact({a,rows,jump,latest}:{a:Attempt,rows:Item[],jump:Jump,latest:boolean}){
 const gaps=diagnose(a)
 const tasks=rows.filter(x=>x.kind==='Task'&&x.focus===a.week)
 const fresh=tasks.filter(x=>x.origin===a.id)
 const starts=[...new Set(fresh.map(x=>weekNumber(x.date)))].sort((x,y)=>x-y)
 const protectedWork=tasks.filter(x=>x.origin!==a.id&&!x.done)
 return <section className="card adaptive">{heading()}
 <p>{!latest?'This is an earlier attempt. The newest score for this week guides your plan.':!gaps.length?'All checks passed. No new practice needed.':fresh.length?dur(total(fresh))+' scheduled from Week '+a.week+' results, including spaced revision.':'No new sessions scheduled.'}</p>
 {gaps.map(g=>{
 const group=fresh.filter(x=>x.lane===g.lane)
 return <div className="gapItem" key={g.lane}><div className="row"><strong>{g.topic}</strong><span className={'tag '+(g.points<g.min?'orange':'t1')}>{g.lane} {g.points}/{g.max}</span></div>
 <small>{g.evidence}{g.points<g.min?' · Below section minimum':''}</small>
 {latest&&<div className="slotLine">{group.map(x=><span key={x.id}>{x.done&&<Check size={14}/>}{x.role==='drill'?'Practice':'Recall'} · {when(x)}</span>)}
 {!group.length&&<small>{protectedWork.some(x=>x.lane===g.lane)?'Existing work retained.':'No current booking for this section.'}</small>}</div>}</div>
 })}
 {latest&&protectedWork.length>0&&<p>Existing work kept for sessions you started or edited.</p>}
 {latest&&starts.map(i=><button key={i} className="soft" onClick={()=>jump(i)}><CalendarDays size={16}/>View {weekLabel(i)} · {fmt(weekStart(i))} · {dur(total(weekRows(rows,i)))}</button>)}
 {explain()}</section>
}
export function PlanFeedback({tasks,index,attempts,jump,open,edit}:{tasks:Item[],index:number,attempts:Attempt[],jump:Jump,open:(n:number)=>void,edit:(t:Item)=>void}){
 const selected=weekRows(tasks,index)
 const blocks=selected.filter(x=>x.focus).sort((a,b)=>a.date.localeCompare(b.date))
 const donors=selected.filter(x=>x.funded)
 const reduced=donors.reduce((s,x)=>s+Math.max(0,x.funded.minutes-x.minutes),0)
 const sources=[...new Set(blocks.map(x=>x.focus))]
 const next=tasks.filter(x=>x.focus&&!x.done&&weekNumber(x.date)>index).sort((a,b)=>a.date.localeCompare(b.date))[0]
 const recent=attempts.at(-1)
 return <section className="card adaptive">{heading()}
 {blocks.length?<><p>{dur(total(blocks))} for practice and recall from {sources.map(x=>'Week '+x).join(', ')}. {blocks.filter(x=>x.done).length} of {blocks.length} sessions complete.</p>
 {[...new Set(blocks.map(x=>x.group))].map(group=>{
 const pair=blocks.filter(x=>x.group===group)
 return <div key={group} className="gapItem"><strong>{pair[0].topic}</strong><div className="slotLine">{pair.map(t=><button key={t.id} onClick={()=>edit(t)}>{t.done?<Check size={14}/>:<Clock3 size={14}/>}{t.role==='drill'?'Practice':'Recall'} · {when(t)}</button>)}</div></div>})}
 {reduced>0&&<details className="why"><summary>Where the {dur(reduced)} came from</summary>{donors.map(x=><div className="row delta" key={x.id}><span>{fmt(x.date)} · {x.title}</span><small>{dur(x.funded.minutes)} to {dur(x.minutes)}</small></div>)}</details>}
 </>:<><p>{!recent?'Your first assessment will identify weak topics. Practice and revision will fit inside your 15-hour week.':next?'Your next targeted session is scheduled for '+fmt(next.date)+'.':'No targeted sessions this week. Save an assessment to update your practice priorities.'}</p>
 {next?<button className="link" onClick={()=>jump(weekNumber(next.date))}>View upcoming practice</button>:<button className="link" onClick={()=>open(Math.max(1,Math.min(32,index+1)))}>View assessment</button>}</>}
 {explain()}</section>
}
