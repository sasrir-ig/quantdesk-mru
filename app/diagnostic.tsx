'use client'
import {useState} from 'react'
import {ClipboardCheck,Clock3,CalendarDays,ChartNoAxesCombined,ListChecks,BookOpen,ChevronDown} from 'lucide-react'
import {areas,fmt,dur,type Desk,type Item} from './model'
import {questions,correct,complete,valid,band,unknown,percentOf,reserve,personalise,sessions,type Baseline,type Draft,type Question} from './diagnostic-data'
import {weekNumber,weeks} from './plan'
import {total,weekRows} from './adaptive'
import './diagnostic.css'
type Props={desk:Desk,today:string,save:(d:Desk,message?:string)=>Promise<boolean|undefined>,saving:boolean,jump:(i:number)=>void,go:(i:number)=>void}
const blank=()=>Array(27).fill('') as string[]
const count=(answers:string[])=>questions.flat().filter((q,i)=>valid(q,answers[i]||'')).length
const display=(q:Question,v:string)=>v===unknown?'Not sure':q.options?q.options[Number(v)]:v
const prior=(n:number)=>n===3?'high':n===2?'mid':'low'
export function IntroLink({desk,open}:{desk:Desk,open:()=>void}){
 const draft=desk.diagnosticDraft,b=desk.baseline
 return <div className="diagLink"><span className="tile mint"><ClipboardCheck/></span><div><strong>{b?'Diagnostic baseline · '+fmt(b.date):draft?'Continue your diagnostic':'Start with the diagnostic'}</strong><p>{b?sessions(desk.rows).length+' personalised weeks · View answers and time allocation':draft?count(draft.answers)+' of 27 answered · Progress saved':'Nine subjects · 45 minutes · Personalise your 32 weeks'}</p></div><button className="soft" onClick={open}>{b?'View results':draft?'Resume':'Open diagnostic'}</button></div>
}
export function WeekAdjust({tasks,open}:{tasks:Item[],open:()=>void}){
 const s=tasks.filter(t=>t.baselineRole)
 if(!s.length)return null
 return <div className="diagLink"><span className="tile mint"><CalendarDays/></span><div><strong>{s[0].area} · {s[0].baselineSkill}</strong><p>{dur(total(s))} from your diagnostic · {s.map(t=>fmt(t.date)+' '+dur(t.minutes)).join(' · ')}</p></div><button className="link" onClick={open}>View baseline</button></div>
}
function Report({desk,go,jump,b}:{desk:Desk,go:Props['go'],jump:Props['jump'],b:Baseline}){
 const rows=desk.rows,blocks=sessions(rows),times=rows.filter(t=>t.kind==='Task'&&t.baselineRole)
 const order=areas.map((_,a)=>a).sort((a,c)=>b.scores[a]-b.scores[c])
 const untouched=weeks.map((_,i)=>i).filter(i=>i>=weekNumber(b.date)&&!blocks.some(s=>weekNumber(s.date)===i))
 const got=b.scores.reduce((a,v)=>a+v,0)
 return <div className="diagnosis">
 <section className="dHero"><div className="dTitle"><span className="dKicker">Initial diagnostic · {fmt(b.date,{day:'numeric',month:'short',year:'numeric'})}</span><h2>{got} of 27 correct</h2>
 <p>{blocks.length?'Your roadmap now includes '+dur(total(times))+' of focused practice and recall across '+blocks.length+' weeks.':'There were no eligible future blocks to adjust.'} Your weekly mocks still determine interview readiness.</p>
 <div className="dActions"><button className="primary" onClick={()=>go(1)}>View roadmap</button><button className="border" onClick={()=>go(11)}>Open mastery</button></div></div></section>
 <div className="card"><h2>Starting levels</h2><p>Each subject has three questions. Open a row to review answers and see the scheduled practice.</p>
 {order.map(a=>{
 const slots=blocks.filter(t=>t.diagnosticArea===a)
 const minutes=total(times.filter(t=>t.diagnosticArea===a))
 const n=b.scores[a]
 return <details key={a} className="dResult"><summary><span><strong>{areas[a]}</strong><small>{n}/3 correct · {percentOf(n)}%</small></span>
 <span className={'dRating '+prior(n)}>{band(n)}</span>
 <span className="dTime">{dur(minutes)}<small>{slots.length} {slots.length===1?'week':'weeks'}</small></span><ChevronDown size={16}/></summary>
 <div className="dAnswer">{questions[a].map((q,j)=>{
 const v=b.answers[a*3+j],ok=correct(q,v)
 return <div key={j}><strong>{q.skill}</strong><p>{q.ask}</p><p className={ok?'right':'missed'}>{ok?'Correct':'Your answer'} · {display(q,v)}{!ok&&' · Answer · '+display(q,String(q.key))}</p><p>{q.why}</p></div>
 })}</div>
 {slots.length>0&&<div className="dSlots">{slots.map(s=><button key={s.id} className="link" onClick={()=>jump(weekNumber(s.date))}>Week {weekNumber(s.date)+1} · {s.baselineSkill}</button>)}</div>}
 </details>})}</div>
 <section className="card"><h2>Where your time went</h2><p>Priority (0–1 correct) gets the most practice. Build (2) targets a missed skill. Stretch (3) adds a harder variation. Each week keeps its core topics, projects and mock.</p>
 <p>Completed, edited and adaptive tasks stay in place. Weeks without two available sessions at least two days apart keep their existing plan.</p>
 {untouched.length>0&&<div className="dSlots">{untouched.map(i=><button key={i} className="link" onClick={()=>jump(i)}>Week {i+1} · No diagnostic block</button>)}</div>}
 {blocks.map(s=>{
 const i=weekNumber(s.date),all=weekRows(rows,i)
 return <details className="dAllocation" key={s.id}><summary><span>Week {i+1} · {s.title}</span><small>{dur(total(all))} total</small></summary>
 <p>{weeks[i]?.[0]}</p>
 {all.filter(x=>x.donated).map(x=><p key={x.id}>{fmt(x.date)} · {x.title} · {dur(x.donated.minutes)} reduced to {dur(x.minutes)} for {x.donated.title}</p>)}
 <button className="link" onClick={()=>jump(i)}>Open Week {i+1}</button></details>
 })}
 </section></div>
}
function Answer({question:q,index,value,update}:{question:Question,index:number,value:string,update:(v:string)=>void}){
 const unsure=value===unknown
 return <fieldset className="dQuestion"><legend><span className="dNumber">{index+1}</span><span>{q.ask}</span></legend>
 {q.options?<div className="dOptions">{q.options.map((label,j)=><label key={label} className={value===String(j)?'chosen':''}><input type="radio" name={'question'+index} value={j} checked={value===String(j)} onChange={()=>update(String(j))}/>{label}</label>)}</div>:
 <input type="text" aria-label={'Answer '+(index+1)} autoComplete="off" maxLength={36} value={unsure?'':value} onChange={e=>update(e.target.value.replaceAll('?',''))} placeholder="Number, fraction or percentage"/>}
 <label className="unsure"><input type="checkbox" checked={unsure} onChange={()=>update(unsure?'':unknown)}/>I’m not sure</label>
 {value&&!valid(q,value)&&<p role="alert">Use a number, a fraction with a nonzero denominator, or a percentage.</p>}
 </fieldset>
}
export default function Diagnostic({desk,today,save,saving,jump,go}:Props){
 const [section,setSection]=useState(desk.diagnosticDraft?.section??-1)
 const [answers,setAnswers]=useState<string[]>(()=>desk.diagnosticDraft?.answers||blank())
 const [hint,setHint]=useState('')
 const budget=reserve(desk,today)
 const done=count(answers),all=done===27
 const step=(n:number)=>{setHint('');setSection(n);window.scrollTo(0,0)}
 async function persist(n:number,exit=false){
 if(saving)return
 const draft:Draft={answers,section:n}
 if(await save({...desk,diagnosticDraft:draft},exit?'Diagnostic saved':'')){
 if(exit)go(11)
 else step(n)
 }}
 async function finish(){
 if(!all||budget.short||saving)return
 if(await save(personalise(desk,answers,today),'Baseline saved · Roadmap updated'))window.scrollTo(0,0)
 }
 if(desk.baseline)return <Report b={desk.baseline} desk={desk} go={go} jump={jump}/>
 const budgetText=budget.short?'Free '+dur(budget.short)+' in this week’s planner before submitting. You can save your answers and return.':budget.need?'The diagnostic uses '+dur(budget.need)+' from upcoming study, practice or review blocks this week.':'Your 45-minute diagnostic fits in this week’s remaining study time.'
 if(section<0)return <div className="diagnosis">
 <section className="dHero"><div className="dTitle"><span className="dKicker">Initial diagnostic</span><h2>Find your starting level</h2>
 <p>Test all nine subjects. Your answers determine which skills get extra practice and which get a harder challenge.</p>
 <div className="dMeta"><span><ListChecks size={17}/>27 questions</span><span><Clock3 size={17}/>45 minutes</span></div>
 <button className="primary" onClick={()=>step(0)}>Start diagnostic</button></div></section>
 <section className="card"><div className="row"><h2>What you’ll cover</h2><small>3 questions each</small></div>
 <div className="dSubjects">{areas.map((a,i)=><div key={a}><span className={'t'+i}>{i+1}</span>{a}</div>)}</div></section>
 <section className="card dInfo"><h2>How your roadmap changes</h2>
 <div><Clock3/><p><strong>Stay within 15 hours.</strong> {budgetText} Each adjusted week reallocates 30 minutes to practice and 15 minutes to recall.</p></div>
 <div><BookOpen/><p><strong>Work without notes.</strong> Allow five minutes per subject. Choose “I’m not sure” instead of guessing. Each correct answer earns one point. Progress saves when you continue.</p></div>
 <div><ChartNoAxesCombined/><p><strong>Keep a separate baseline.</strong> These short checks guide your study plan. Your timed mocks measure interview readiness.</p></div>
 {budget.short>0&&<button className="link" onClick={()=>jump(weekNumber(today))}>View current week</button>}
 </section></div>
 return <div className="diagnosis"><div className="card dQuiz">
 <div className="row"><span className="dKicker">{section===9?'Review':'Subject '+(section+1)+' of 9'}</span><small>{done} / 27 answered</small></div>
 <div className="dTrack">{areas.map((a,i)=><span key={a} className={complete(answers,i)?'finished':i===section?'here':''}/>)}</div>
 {section===9?<><h2>Review your answers</h2><p>You can change any answer before saving your one-time baseline. “I’m not sure” counts as a missed question.</p>
 {areas.map((a,i)=><button key={a} className="dReview" onClick={()=>step(i)} disabled={saving}><span><strong>{a}</strong><small>{questions[i].map((q,j)=>{const v=answers[3*i+j];return valid(q,v)?display(q,v):'Unanswered'}).join(' · ')}</small></span><span>Edit</span></button>)}
 <div className="dNote"><p>{budgetText} Saving will grade your answers and personalise eligible weeks within the 15-hour limit. You can edit the new tasks in your planner.</p>{budget.short>0&&<button className="link" onClick={()=>jump(weekNumber(today))}>View this week</button>}</div>
 </>:<><h2>{areas[section]}</h2><p>Allow about five minutes. For repeating decimals, use a fraction or round to four decimal places.</p>
 {questions[section].map((q,j)=>{const idx=3*section+j;return <Answer key={idx} index={idx} question={q} value={answers[idx]} update={v=>{const next=answers.slice();next[idx]=v;setHint('');setAnswers(next)}}/>})}</>}
 {hint&&<p className="dWarning" role="alert">{hint}</p>}
 <div className="dFooter"><button className="link" disabled={saving} onClick={()=>persist(section,true)}>Save & exit</button>
 <div className="dActions">{section>0&&<button className="border" onClick={()=>step(section-1)} disabled={saving}>Back</button>}
 {section===9?<button className="primary" disabled={saving||!all||!!budget.short} onClick={finish}>{saving?'Saving…':'Personalise roadmap'}</button>:
 <button className="primary" disabled={saving} onClick={()=>{if(!complete(answers,section)){setHint('Answer all three questions or select “I’m not sure” for anything you want to revisit.');return}
 persist(all||section===8?9:section+1)}}>{saving?'Saving…':all||section===8?'Review answers':'Save & continue'}</button>}</div></div>
 </div></div>
}
