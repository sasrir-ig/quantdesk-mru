'use client'
import {Python} from './python'
import {useState,useEffect,useRef} from 'react'
import {ClipboardCheck,Clock3,Check,ChevronLeft,CalendarDays,Code2,Target,Timer,CheckCircle2} from 'lucide-react'
import {weeks,weekStart} from './plan'
import {fmt,add,phases,Item,dateString} from './model'
import {Impact} from './focus'
import {quant,challenges} from './questions'
import {type Attempt,type Draft,firsts,goal,limits,params,score} from './scoring'
const time=(s:number)=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')
const names=['Numerical reasoning','Coding challenge','Interview discussion','Score and review']
const avg=(arr:Attempt[])=>arr.length?Number((arr.reduce((n,x)=>n+score(x).total,0)/arr.length).toFixed(1)):0
const draftKey='qd-current-practice-v1'
const read=():Draft|null=>{try{return JSON.parse(localStorage.getItem(draftKey)||'null')}catch{return null}}
function blank(week:number):Draft{return {week,beganAt:Date.now(),stage:0,start:Date.now(),seconds:[],answers:['','','',''],code:'',reason:'',note:'',marks:Array(8).fill(false)}}
function Benchmarks(){
 return <details className="card bench"><summary>How the benchmarks work</summary>
 <p>These are QuantDesk practice targets. They reflect skills described in <a href="https://www.janestreet.com/trading-interviews/" target="_blank" rel="noreferrer">Jane Street’s trading interviews</a> and <a href="https://www.citadel.com/careers/career-perspectives/our-quantitative-research-interview-process/" target="_blank" rel="noreferrer">Citadel’s research interviews</a>. They are independent of your university and do not predict a hiring decision.</p>
 <p>Meet the total and every section minimum in the same attempt. QuantDesk scores the numbers. You check your code and explanation against the answer key.</p>
 <table><thead><tr>{['Weeks','Total','Math','Code','Explain'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{params.map((row,i)=><tr key={i}><td>{8*i+1}–{8*i+8}</td>{row.map((n,j)=><td key={j}>{n}/{[100,40,40,20][j]}</td>)}</tr>)}</tbody></table>
 <p>For the final interview benchmark, average at least 85 across the first attempts in Weeks 29–32 and meet all targets in at least three of those four weeks. Retakes are for practice only.</p></details>
}
function Breakdown({d}:{d:Draft}){
 const s=score(d),[target,m,c,r]=goal(d.week)
 return <div className="scorebox"><div className="row"><h2>{s.total} / 100</h2><span className={'tag '+(s.pass?'mint':'orange')}>{s.pass?'Target met':'Below target'} · {target}</span></div>
 {([['Math',s.math,m,40],['Code',s.code,c,40],['Explanation',s.reasoning,r,20]] as const).map(([k,v,min,max])=><div className="scoreline" key={k}><span>{k}</span><div className="track"><i style={{width:(100*v/max)+'%'}}/></div><small className={v<min?'under':'green'}>{v}/{max} · min {min}</small></div>)}
 <p>{s.math<m?'Rework missed calculations without a calculator. Explain the denominator or units in each answer.':s.code<c?'Rebuild the solution from scratch. Check edge cases and explain its complexity before retiming.':s.reasoning<r?'Repeat the explanation aloud with an assumption, a worked example and one limitation.':!s.pass?'The section minimums are met. Revisit missed checks to gain '+(target-s.total)+' more points.':'Repeat this standard on a fresh problem. Record the slowest step in your review.'}</p></div>
}
function Marking({d,change}:{d:Draft,change?:(x:Partial<Draft>)=>void}){
 const {correct}=score(d),[name,spec,,test,edge,solution,question,idea,check]=challenges[d.week-1]
 function tick(n:number,label:string,blocked:boolean){
 return <label key={n} className="mark"><input type="checkbox" checked={d.marks[n]} disabled={blocked||!change} onChange={e=>{const marks=d.marks.slice();marks[n]=e.target.checked;change?.({marks})}}/><span>{label}</span><small>+{n<4?10:5}</small></label>
 }
 return <>
 {change&&<Breakdown d={d}/>}
 <div className="card answers"><h2>Numerical answers · {time(d.seconds[0])}</h2>
 {quant[d.week-1].map(([q,key,why],i)=><div className="solution" key={q}><strong>{q}</strong><p className={correct[i]?'green':'under'}>{correct[i]?'Correct':'Missed'} · Your answer {d.answers[i]||'—'} · Key {Number(key.toFixed(6))}</p><p>{why}</p></div>)}</div>
 <div className="card answers"><h2>{name} · {time(d.seconds[1])}</h2><p>{spec}</p><pre>{d.code||'No code submitted. Zero coding points.'}</pre>{change&&<Python code={d.code}/>} 
 <p>{solution}</p>{change&&<p>Run the submitted version below without changes. Check only the criteria you verified.</p>}
 {[test,edge,'Met the time and space bounds above.','Passed both checks and an additional test of my own without hints.'].map((v,j)=>tick(j,v,!d.code.trim()))}</div>
 <div className="card answers"><h2>Discussion · {time(d.seconds[2])}</h2><p>{question}</p><pre>{d.reason||'No explanation submitted. Zero discussion points.'}</pre>
 {[idea,check,'Stated an assumption and gave a concrete example.','Explained my conclusion aloud and identified a limitation.'].map((v,j)=>tick(j+4,v,!d.reason.trim()))}</div>
 {change?<div className="card"><label>Next practice priority<textarea rows={2} maxLength={600} placeholder="Which mistake will you revisit on Sunday?" value={d.note} onChange={e=>change({note:e.target.value})}/></label></div>:d.note&&<section className="card"><h2>Review notes</h2><p>{d.note}</p></section>}</>
}
type Props={initialResult?:string,mastery:()=>void,initial:number,rows:Item[],attempts:Attempt[],save:(a:Attempt)=>Promise<boolean>,saving:boolean,jump:(i:number)=>void}
export default function Exams({initialResult,mastery,initial,rows,attempts,save,saving,jump}:Props){
 const [draft,setDraft]=useState<Draft|null>(read),[w,setW]=useState(initial),[phase,setPhase]=useState(Math.floor((initial-1)/8)),[now,setNow]=useState(Date.now()),[review,setReview]=useState<Attempt|null>(()=>attempts.find(a=>a.id===initialResult&&a.week===initial)||null),[warning,setWarning]=useState(false),[confirm,setConfirm]=useState(false)
 const ref=useRef<HTMLDivElement>(null)
 const d=draft?.week===w?draft:null
 const records=attempts.filter(x=>x.week===w),first=firsts(attempts),last=first.filter(x=>x.week>=29),hits=last.filter(x=>score(x).pass).length
 const ready=last.length===4&&avg(last)>=85&&hits>=3
 const latest=first.slice(-4)
 const item=(n:number)=>rows.find(t=>t.exam===n)
 const date=(n:number)=>fmt(item(n)?.date||add(weekStart(n-1),6))
 const [target,m,c,r]=goal(w)
 const [name,spec,example,,,,question]=challenges[w-1]
 const remaining=d&&d.stage<3?Math.max(0,limits[d.stage]-Math.floor((now-d.start)/1000)):0
 const isTest=!!d&&d.stage<3
 function top(){window.scrollTo(0,0)}
 function choose(n:number){setW(n);setPhase(Math.floor((n-1)/8));setReview(null);setConfirm(false);top()}
 function sync(v:Draft|null){setDraft(v);try{if(v)localStorage.setItem(draftKey,JSON.stringify(v));else localStorage.removeItem(draftKey)}catch{setWarning(true)}}
 function change(p:Partial<Draft>){if(d&&(d.stage===3||Date.now()<d.start+limits[d.stage]*1000))sync({...d,...p})}
 function next(){
 if(!d||d.stage>2)return
 const seconds=[...d.seconds,Math.max(0,Math.min(limits[d.stage],Math.ceil((Date.now()-d.start)/1000)))]
 const ts=Date.now()
 setNow(ts);sync({...d,seconds,stage:d.stage+1,start:ts});top()
 }
 useEffect(()=>{if(!isTest)return
 const clock=setInterval(()=>setNow(Date.now()),300)
 return ()=>clearInterval(clock)},[isTest])
 async function finish(){
 if(!d)return
 const a={...d,id:crypto.randomUUID(),date:dateString(),submittedAt:Date.now()}
 if(await save(a)){sync(null);setReview(a);top()}
 }
 const inputKey='Numeric response'
 if(review)return <div className="examStack"><div className="row"><button className="link" onClick={()=>choose(w)}><ChevronLeft/>Week {w}</button><small>Attempt {records.findIndex(a=>a.id===review.id)+1} · {fmt(review.date)}</small></div><Breakdown d={review}/><button className="link" onClick={mastery}>View mastery</button><Impact a={review} rows={rows} jump={jump} latest={records.at(-1)?.id===review.id}/><Marking d={review}/><button className="primary" onClick={()=>choose(w)}>Back to assessments</button></div>
 if(d)return <div className="examStack" ref={ref}>
 <section className="card examHead"><div className="row"><div><span className="kicker">Week {w} · {d.stage+1} of 4</span><h2>{names[d.stage]}</h2></div>
 {isTest?<strong className={'clock '+(remaining<=60?'under':'')}><Timer/>{time(remaining)}</strong>:<small>Allow 10 min</small>}</div>
 <p>{isTest?(remaining?'Your timer keeps running if you leave. Answers lock at zero.':'Time is up. Your responses are locked.'): 'Check your submission against the rubric. Saving adjusts upcoming practice and revision within 15 hours per week.'}</p>
 {warning&&<p className="over">Draft storage unavailable. Keep this page open until you save.</p>}</section>
 {d.stage===0?<section className="card answers"><p>No calculator. Use a number, a fraction or a percentage. Omit thousands separators. Round decimals to at least four places. Give probabilities on a 0–1 scale.</p>
 {quant[w-1].map(([q],i)=><label key={i} className="solution">{i+1}. {q}<input autoComplete="off" aria-label={inputKey+' '+(i+1)} maxLength={42} disabled={!remaining} placeholder="Your answer" value={d.answers[i]} onChange={e=>{const answers=d.answers.slice();answers[i]=e.target.value;change({answers})}}/></label>)}</section>:d.stage===1?<section className="card answers"><h2>{name}</h2><p>{spec}</p><pre>Example · {example}</pre><p>Use any language in your own editor. Save your unassisted solution here before time runs out. Include the runtime and memory costs. You’ll run the checks locally after the discussion.</p>
 <label>Code and complexity<textarea className="codebox" maxLength={7000} spellCheck={false} rows={11} disabled={!remaining} value={d.code} onChange={e=>change({code:e.target.value})}/></label><p>Use # for explanation comments. Include print calls for test cases.</p><Python code={d.code}/></section>:d.stage===2?<section className="card answers"><h2>{question}</h2><p>Think aloud. State your assumptions, give an example and explain a limitation. Record your argument below.</p><label>Explanation<textarea maxLength={1800} rows={7} disabled={!remaining} value={d.reason} onChange={e=>change({reason:e.target.value})}/></label></section>:<Marking d={d} change={change}/>}
 <div className="card controls">{isTest?<><p>{remaining?'Continuing locks this section. Unanswered questions earn zero.':'Continue when ready for the next section.'}</p><button className="primary" onClick={next}>{['Start coding · 30 min','Start discussion · 8 min','Reveal answer key'][d.stage]}</button></>:<><strong>{score(d).total}/100 · Target {target}</strong><button disabled={saving} className="primary" onClick={finish}>{saving?'Saving…':'Save assessment'}</button></>}</div>
 {confirm?<section className="card"><p>Discard this unsaved attempt? Your previous scores will be kept.</p><div className="cluster repeat"><button className="border" onClick={()=>setConfirm(false)}>Keep working</button><button className="danger" onClick={()=>{sync(null);choose(w)}}>Discard draft</button></div></section>:<button className="link" disabled={saving} onClick={()=>setConfirm(true)}>Discard this attempt</button>}</div>
 return <div className="examStack">
 {draft&&<button className="soft" onClick={()=>choose(draft.week)}>Resume Week {draft.week} · {names[draft.stage]}</button>}
 <section className="card weekInfo prep"><div className="row"><span className="kicker">Week {w} · {date(w)}</span><button className="link" onClick={()=>jump(w-1)}><CalendarDays size={16}/>Weekly planner</button></div>
 <h2>{weeks[w-1][0]}</h2><p>Target <strong>{target}/100</strong> · Coding challenge · {name}</p>
 <div className="rounds">{['Math · 12 min','Code · 30 min','Explain · 8 min','Review · 10 min'].map((v,i)=><div key={v}><small>{v}</small><strong>{[m+' of 40 pts',c+' of 40 pts',r+' of 20 pts','Self-check'][i]}</strong></div>)}</div>
 <p>These are minimum scores for practice, independent of employer cutoffs. First attempts count for readiness. The latest saved score adjusts upcoming practice and revision inside your 15-hour week. Start without notes and have your editor ready. Timed drafts stay in this browser until you save.</p>
 <button className="primary" disabled={!!draft||saving} onClick={()=>{setNow(Date.now());sync(blank(w));top()}}><Timer/>{records.length?'Retake for practice':'Start assessment'}</button>
 {records.slice().reverse().map((a,i)=><button className="resultRow" key={a.id} onClick={()=>{setReview(a);top()}}><span>{i===records.length-1?'First attempt':'Retake '+(records.length-i-1)} · {fmt(a.date)}</span><strong>{score(a).total}/100 · View results</strong></button>)}
 </section>
 <section className="card progressPanel"><div className="row"><h2>Interview readiness</h2><span className={'tag '+(ready?'mint':'blue')}>{ready?'Benchmark met':last.length===4?'Below benchmark':'In progress'}</span></div>
 <div className="results">{[['Assessed',first.length+' / 32'],['Targets met',first.length?first.filter(a=>score(a).pass).length+' / '+first.length:'—'],['Recent avg.',latest.length?avg(latest)+'/100':'—'],['Final passes',hits+' / 4']].map(([k,v])=><div key={k}><small>{k}</small><strong>{v}</strong></div>)}</div>
 <p>Final benchmark · Average 85+ and meet the targets in at least three of Weeks 29–32 on first attempts. {last.length?'Final average so far '+avg(last)+'/100.':''}</p>
 <button className="link" onClick={mastery}>View mastery</button>
 {latest.length>0&&<p>Recent averages ({latest.length} weeks) · {(['math','code','reasoning'] as const).map((k,i)=>['Math','Code','Explanation'][i]+' '+Number((latest.reduce((n,a)=>n+score(a)[k],0)/latest.length).toFixed(1))+'/'+[40,40,20][i]).join(' · ')}</p>}</section>
 {records.length>0&&<Impact a={records[records.length-1]} rows={rows} jump={jump} latest={true}/>}
 <Benchmarks/>
 {item(w)?.prompt&&<details className="card bench"><summary>Sunday recall prompt</summary><p>{item(w)?.prompt}</p><p>Use the separate weekly review hour to revisit this question and any missed checks.</p></details>}
 <section className="card schedule"><div className="row"><h2>Assessment calendar</h2><select className="compact" value={phase} aria-label="Assessment phase" onChange={e=>setPhase(+e.target.value)}>{phases.map((p,i)=><option value={i} key={i}>{p[2]}</option>)}</select></div>
 {weeks.slice(phase*8,phase*8+8).map(([title],i)=>{const n=phase*8+i+1,a=first.find(v=>v.week===n)
 return <button className={'resultRow '+(n===w?'chosen':'')} key={n} onClick={()=>choose(n)}><span><small>Week {n} · {date(n)}</small><strong>{title}</strong></span><span className={'tag '+(a?score(a).pass?'mint':'orange':'neutral')}>{a?score(a).total+'/100 · '+(score(a).pass?'Met ':'Missed ')+goal(n)[0]:'Target '+goal(n)[0]}</span></button>})}</section>
 </div>
}
