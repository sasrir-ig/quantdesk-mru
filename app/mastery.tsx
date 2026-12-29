'use client'
import Report from './report'
import {paper} from './monthly'
import {type Baseline,percentOf,correct} from './diagnostic-data'
import {useState} from 'react'
import {ChevronDown,ChevronRight,ChevronLeft,FileChartColumn,ChartNoAxesCombined,ClipboardCheck,Layers,Repeat2,CalendarDays,Calculator,Dices,ChartColumn,Braces,Workflow,Landmark,ChartSpline,BookOpenCheck,ChartCandlestick} from 'lucide-react'
import {type Desk,type Item,areas,fmt,dateString} from './model'
import {weekNumber,weeks} from './plan'
import {type Attempt} from './scoring'
import {history,subjects,effects,rate,readiness,level,labelFor,round,syllabus,type Result} from './mastery-data'
import './mastery.css'
type Props={attempts:Attempt[],rows:Item[],openExam:(w:number,id?:string)=>void,jump:(i:number)=>void}
type Ready=ReturnType<typeof readiness>
const icons=[Calculator,Dices,ChartColumn,Braces,Workflow,Landmark,ChartSpline,BookOpenCheck,ChartCandlestick]
const delta=(n:number)=>n===0?'No change':(n>0?'+':'')+round(n)+' pp'
const pct=(n:number|null)=>n===null?'—':n+'%'
const date=(s:string)=>fmt(s,{day:'numeric',month:'short',year:'numeric'})
const examName=(r:Result)=>'W'+r.a.week+' · '+(r.ordinal===1?'First attempt':'Retake '+(r.ordinal-1))
const title=(n:number)=>areas[n]||'Overall'
const metric=(r:Result,n:number)=>n<0?r.s.total:rate(r.parts.filter(p=>p.area===n))
const selectOptions=areas.map((v,i)=><option value={i} key={v}>{v}</option>)
function Benchmark({ready,openExam}:{ready:Ready,openExam:Props['openExam']}){
 const {first,recentAvg,finalAvg,finals,passed,hits,section,required,left,shortfall}=ready
 const display=left?recentAvg:finalAvg
 const next=weeks.findIndex((_,i)=>!first.some(r=>r.a.week===i+1))+1
 const gap=display===null?0:85-display
 const impossible=hits+left<3||required>100
 const headline=!left?passed?'Benchmark met':'Benchmark missed':display===null?'Set your mock baseline':gap>0?round(gap)+' points below 85':gap===0?'At the 85-point target':round(-gap)+' points above 85'
 const [detail,setDetail]=useState(false)
 return <section className="masterHero">
 <div className="mTop"><div className="mSummary">
 <div className="mDial"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="51" stroke="var(--on-ink-line)"/><circle cx="60" cy="60" r="51" pathLength="100" stroke="var(--accent-on-ink)" strokeDasharray={(display||0)+' 100'} transform="rotate(-90 60 60)"/><path stroke="var(--warn-on-ink)" strokeWidth="3" d="M60 1v16" transform="rotate(306 60 60)"/></svg><div><strong>{display===null?'—':round(display)}</strong><span>out of 100</span></div></div>
 <div><b>Tier 1 interview readiness</b><h2>{headline}</h2>
 <p>{display===null?'Your first timed mock sets the readiness score.':!left?'First attempts in Weeks 29–32':('Average of your latest '+ready.recent.length+' first attempt'+(ready.recent.length===1?'':'s'))}</p>
 <div className="mTools">{next!==0&&<button onClick={()=>openExam(next)}><ClipboardCheck size={16}/>Open Week {next}</button>}<button className="criteria" aria-expanded={detail} onClick={()=>setDetail(!detail)}>Criteria <ChevronDown size={15}/></button></div>
 </div></div>
 <div className="mFinal"><div className="row"><strong>Final benchmark</strong><span>{hits} passed · 3 required</span></div>
 <div className="mMarks">{[29,30,31,32].map(n=>{const r=finals.find(v=>v.a.week===n);return <button key={n} onClick={()=>openExam(n,r?.a.id)} aria-label={'Week '+n+(r?r.s.pass?' passed':' missed':' pending')} className={r?r.s.pass?'hit':'miss':''}><span>W{n}</span><strong>{r?.s.total??'—'}</strong></button>})}</div>
 <p>{!left?passed?'All four scored. Both requirements met.':(shortfall?shortfall+' total points short. ':'')+(hits<3?(3-hits)+' more passes needed.':''):impossible?'The remaining first attempts cannot close the gap. Keep practising missed sections.':finals.length?('Need a '+required+' average and '+Math.max(3-hits,0)+' more passes across '+left+' remaining.'): 'Average 85+ and pass at least 3 of the final 4 mocks.'}</p>
 </div></div>
 {detail&&<div className="mCriteria"><p>QuantDesk uses this practice benchmark to guide preparation. Employers set their own criteria. Only first attempts in Weeks 29–32 qualify. A pass requires 85/100 overall and all three minimums. Earlier weeks show your distance from 85 without awarding a final pass.</p>
 <div className="mBars">{section.map(({min,value},i)=><div key={i}><strong>{['Math','Code','Explanation'][i]}</strong><span>{value===null?'No score':round(value)+' / '+[40,40,20][i]} · min {min}</span></div>)}</div>
 <p>Section scores above use your most recent {ready.recent.length||'up to four'} first attempts. Coding and explanation scores come from your self-grading rubric.</p></div>}
 </section>
}
function TopicMap({results,openExam,viewHistory,baseline}:{baseline?:Baseline&{round?:number},results:Result[],openExam:Props['openExam'],viewHistory:(id:number)=>void}){
 const [expanded,setExpanded]=useState(-1),[filter,setFilter]=useState('all')
 const data=subjects(results).map(s=>({...s,current:s.current??(baseline?percentOf(baseline.scores[s.id]):null)})),graded=data.filter(s=>s.current!==null)
 const visible=data.filter(s=>filter==='all'||(filter==='needs'&&s.current!==null&&s.current<85)||(filter==='untested'&&s.current===null))
 return <section className="card mPanel"><div className="row"><h2>Topic mastery</h2><select className="compact" aria-label="Topic filter" value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All subjects</option><option value="needs">Below 85%</option><option value="untested">Untested</option></select></div>
 <p>{graded.length?graded.filter(s=>s.current!>=85).length+' of '+graded.length+' tested subjects at 85% or higher.':'Select a subject to see its assessment topics.'} Each column is a roadmap week.{baseline&&' The latest diagnostic applies until the first mock in each subject.'}</p>
 <div className="mLegend">{[['none','Planned'],['weak','Below 65%'],['developing','65–84%'],['strong','85%+']].map(([k,s])=><span key={k}><i className={k}/>{s}</span>)}</div>
 <div className="mapHeader"><span>Subject</span><div className="stripLabels">{['1–8','9–16','17–24','25–32'].map(v=><span key={v}>{v}</span>)}</div><span>Recent</span><i/></div>
 {visible.map(s=>{const Icon=icons[s.id],shown=expanded===s.id,opportunities=s.cells.filter(c=>c.planned),score=s.current
 return <div key={s.id} className={'areaLine '+(shown?'unfold':'')}>
 <button className="areaToggle" aria-label={s.name+' · '+(score===null?'Untested':pct(score)+(s.count?' · '+s.count+' mocks':' · Diagnostic'))} aria-expanded={shown} onClick={()=>setExpanded(shown?-1:s.id)}>
 <div className="subj"><i className={'t'+s.id}><Icon size={18}/></i><span>{s.name}<small>{s.count? s.count+' of '+opportunities.length+' mocks':baseline?(baseline.round?'Month '+baseline.round:'Diagnostic')+' · '+baseline.scores[s.id]+'/3':'Starts Week '+opportunities[0]?.week}</small></span></div>
 <div className="mStrip">{s.cells.map(c=><i title={'Week '+c.week+' · '+(c.assessed?pct(c.value):c.planned?'Upcoming':'Outside subject')} key={c.week} className={c.planned?level(c.value):'blank'}/>)}</div>
 <div className="mPercent"><strong>{pct(score)}</strong><small className={'mLabel '+level(score)}>{labelFor[level(score)]}</small></div><ChevronDown size={16}/></button>
 {shown&&<div className="mExpand">
 <div className="row"><strong>{!s.count?'Upcoming topics':s.recent.reduce((n,x)=>n+x.got,0)+' of '+s.recent.reduce((n,x)=>n+x.max,0)+' points · '+Math.min(s.count,4)+' recent mocks'}</strong>
 {!!s.count&&<button className="link" onClick={e=>{viewHistory(s.id);e.currentTarget.closest('.mastery')?.querySelector('.mTabs')?.scrollIntoView({block:'start'})}}>View score history</button>}</div>
 {baseline&&<p>{baseline.round?'Month '+baseline.round:'Diagnostic'} · {baseline.scores[s.id]}/3 correct · {paper(baseline.round||0)[s.id].map((q,j)=>(correct(q,baseline.answers[3*s.id+j])?'✓ ':'Review ')+q.skill).join(' · ')}</p>}
 {score!==null&&s.prev!==null&&<p>{delta(score-s.prev)} compared with the preceding {Math.min(4,s.count-4)} first attempts in this subject.</p>}
 {s.skills.length>0&&<><p>Latest score by skill, including retakes. Select a row for the scored answers.</p>
 {s.skills.map(k=><button key={k.label+k.lane} className="skillEntry" onClick={()=>openExam(k.week,k.series.at(-1)!.r.a.id)}><span>{k.label}<small>{examName(k.series.at(-1)!.r)} · {k.lane}</small></span>
 <span className="skillTrail">{k.series.slice(-5).map(({p,r})=><b key={r.a.id} title={date(r.a.date)+' · '+examName(r)} className={level(rate([p]))}>{p.got}/{p.max}</b>)}</span><ChevronRight size={16}/></button>)}</>}
 {s.next&&<div className="mUpcoming"><small>Next opportunity · Week {s.next}</small><p>{syllabus[s.next-1].filter(p=>p.area===s.id).map(p=>p.label).join(' · ')}</p><button className="link" onClick={()=>openExam(s.next!)}>Open assessment</button></div>}
 {!s.count&&<div className="topicList">{[...new Set(syllabus.flat().filter(p=>p.area===s.id).map(p=>p.label))].slice(0,9).map(k=><span key={k}>{k}</span>)}</div>}
 </div>}</div>})}
 {!visible.length&&<p className="mEmpty">No subjects match this filter.</p>}
 <details className="why"><summary>How mastery is calculated</summary>
 <p>Recent mastery is the share of available points earned on the last four first attempts testing a subject, or fewer while you build a baseline. Blank weeks contribute no points to either side. A single strong score is early evidence.</p>
 <p>Each numeric item counts for its subject. Implementation, edge cases and testing contribute 30 programming points. Complexity contributes 10 DSA points. Explanation points count toward the prompt’s subject. Retakes appear in the skill detail and history only.</p></details></section>
}
function History({results,openExam,area,changeArea}:{results:Result[],openExam:Props['openExam'],area:number,changeArea:(id:number)=>void}){
 const [mode,setMode]=useState('all'),[page,setPage]=useState(0)
 const list=results.filter(r=>metric(r,area)!==null&&(mode==='all'||r.ordinal===1))
 const end=list.length-page*10,shown=list.slice(Math.max(0,end-10),end)
 const first=list[0],last=list.at(-1)
 const reference=85
 return <section className="card mPanel"><div className="row"><h2>Score history</h2><div className="mSelectors">
 <select aria-label="History subject" className="compact" value={area} onChange={e=>{changeArea(+e.target.value);setPage(0)}}><option value="-1">Overall</option>{selectOptions}</select>
 <select aria-label="Attempt type" className="compact" value={mode} onChange={e=>{setMode(e.target.value);setPage(0)}}><option value="all">All attempts</option><option value="first">First attempts</option></select></div></div>
 {!last?<div className="mEmpty"><ChartNoAxesCombined/><h3>No scores yet</h3><p>Your first {area<0?'mock':title(area)} score will start this chart.</p><button className="soft" onClick={()=>openExam(area<0?1:syllabus.findIndex(ps=>ps.some(p=>p.area===area))+1)}>Open assessment</button></div>:
 <><p>{list.length} {list.length===1?'score':'scores'} · Latest {pct(metric(last,area))}{list.length>1?' · '+delta(metric(last,area)!-metric(first,area)!)+' since the first score':''}</p>
 <div className="mLegend"><span><i className="strong"/>First attempt</span><span><i className="retaken"/>Retake</span><span>Dashed line · 85% reference</span></div>
 <div className="performancePlot">
 {[0,25,50,75,100].map(n=><span className="axis" key={n} style={{bottom:n+'%'}}><small>{n}</small></span>)}
 <span className="guide" style={{bottom:reference+'%'}}/>
 {shown.map(r=>{const value=metric(r,area)!;return <button className="mBar" key={r.a.id} title={date(r.a.date)+' · '+examName(r)+' · '+pct(value)} onClick={()=>openExam(r.a.week,r.a.id)} aria-label={examName(r)+' '+pct(value)}><i className={r.ordinal===1?'strong':'retaken'} style={{height:'max(3px, '+value+'%)'}}/><small>W{r.a.week}</small></button>})}</div>
 {list.length>10&&<div className="row pages"><button className="link" disabled={end<=10} onClick={()=>setPage(page+1)}><ChevronLeft size={15}/>Earlier</button><small>{Math.max(1,end-9)}–{end} of {list.length}</small><button className="link" disabled={!page} onClick={()=>setPage(page-1)}>Later<ChevronRight size={15}/></button></div>}
 {shown.slice().reverse().map(r=><button key={r.a.id} className="historyRow" onClick={()=>openExam(r.a.week,r.a.id)}><div><strong>{examName(r)}</strong><small>{date(r.a.date)} · {weeks[r.a.week-1][0]}</small></div>
 <small>{area<0?'Math '+r.s.math+' · Code '+r.s.code+' · Explain '+r.s.reasoning:r.parts.filter(p=>p.area===area).map(p=>p.label).join(' · ')}</small><b>{pct(metric(r,area))}</b><ChevronRight size={16}/></button>)}</>}
 </section>
}
function Practice({results,rows,jump,openExam}:{results:Result[]}&Omit<Props,'attempts'>){
 const [area,setArea]=useState(-1),[status,setStatus]=useState('all')
 const all=effects(rows,results)
 const rowsHere=all.filter(d=>area<0||d.group.some(p=>p.area===area))
 const compared=rowsHere.filter(d=>d.change!==null)
 const visible=rowsHere.filter(d=>status==='all'||(status==='scored'?d.after:status==='pending'?!d.after:d.change!==null&&d.change<=0))
 const gains=compared.filter(d=>d.change!>0).length
 const fresh=compared.filter(d=>d.after?.ordinal===1)
 const next=weeks.findIndex((_,i)=>!results.some(r=>r.a.week===i+1))+1
 return <section className="card mPanel"><div className="row"><h2>Practice impact</h2><select className="compact" aria-label="Practice subject" value={area} onChange={e=>{setArea(+e.target.value);setStatus('all')}}><option value="-1">All subjects</option>{selectOptions}</select></div>
 <p>Compare missed skills before and after targeted drills. A new question gives stronger evidence than repeating the same one.</p>
 {!rowsHere.length?<div className="mEmpty"><Repeat2/><h3>{area===-1?'No targeted drills yet':'No drills for this subject'}</h3><p>When a score triggers practice, finish the drill in your weekly planner and retest the skill.</p>{next>0&&<button className="soft" onClick={()=>openExam(next)}>Open Week {next} assessment</button>}</div>:
 <><div className="mStats">{[['Improved',compared.length?gains+' of '+compared.length:'—'],['New questions',fresh.length],['Awaiting retest',rowsHere.filter(d=>d.state==='Awaiting retest').length]].map(([name,value])=><div key={name}><small>{name}</small><strong>{value}</strong></div>)}</div>
 <details className="why"><summary>How comparisons work</summary><p>Each missed skill counts separately. Coding drills track implementation and complexity independently. Explanations use the whole prompt score. The baseline uses the last recorded attempt at the original mock by drill completion. The follow-up is the first matching retake or new mock started afterwards. Changes are in percentage points (pp). These comparisons show progress without proving what caused it.</p><p>Older drills without completion times are excluded from comparisons. Recalls are tracked separately.</p></details>
 <div className="row mFilters"><strong>{visible.length} {visible.length===1?'skill':'skills'}</strong><select className="compact" aria-label="Practice outcome" value={status} onChange={e=>setStatus(e.target.value)}><option value="all">All outcomes</option><option value="scored">Retested</option><option value="pending">Pending</option><option value="stalled">No improvement</option></select></div>
 {!visible.length&&<p className="mEmpty">No matching outcomes yet.</p>}
 {visible.map(({task,recall,title,baseline,base,after,now,state,change,group})=><article className="mEffect" key={task.id+group[0].key}>
 <div className="row"><small>{Array.from(new Set(group.map(p=>areas[p.area]))).join(' / ')} · {task.lane}</small><b className={'mLabel '+(change===null?'none':change===0?'developing':change>0?'strong':'weak')}>{state}</b></div>
 <h3>{title}</h3>
 <div className="mCompare"><button onClick={()=>openExam(baseline.a.week,baseline.a.id)}><small>{examName(baseline)}</small><strong>{pct(base)}</strong></button><ChevronRight size={16}/>
 {after?<><button onClick={()=>openExam(after.a.week,after.a.id)}><small>W{after.a.week} · {after.ordinal===1?'New question':'Retake '+(after.ordinal-1)}</small><strong>{pct(now)}</strong></button><b>{delta(change!)}</b></>:<small>{!task.done?'Complete the drill first':!task.completedAt?'Completion time unavailable':'No matching score yet'}</small>}</div>
 <p>{task.done?'Drill completed'+(task.completedAt?' '+date(dateString(new Date(task.completedAt))):''):'Drill scheduled '+date(task.date)}{recall?' · Recall '+(recall.done?'complete':'due '+fmt(recall.date)):''}</p>
 <div className="mTools"><button className="link" onClick={()=>jump(weekNumber(task.date))}><CalendarDays size={15}/>View drill</button>
 {!after&&task.done&&task.completedAt&&<button className="link" onClick={()=>openExam(task.focus)}>Retest Week {task.focus}<ChevronRight size={15}/></button>}</div>
 </article>)}</>}
 </section>
}
export default function Mastery({attempts,rows,openExam,jump,baseline,desk,today,diagnostic,initialReport}:Props&{desk:Desk,today:string,diagnostic:()=>void,initialReport:boolean,baseline?:Baseline&{round?:number}}){
 const [tab,setTab]=useState(initialReport?3:0),[area,setArea]=useState(-1)
 const results=history(attempts)
 return <div className="mastery">{tab!==3&&<Benchmark ready={readiness(results)} openExam={openExam}/>}
 <div className="mTabs">{[Layers,ChartNoAxesCombined,Repeat2,FileChartColumn].map((Icon,i)=><button key={i} aria-pressed={tab===i} onClick={()=>{setTab(i);window.scrollTo(0,0)}}><Icon size={17}/>{['Topic mastery','Score history','Practice impact','Monthly report'][i]}</button>)}</div>
 {tab===3?<Report desk={desk} today={today} results={results} diagnostic={diagnostic} jump={jump} openExam={openExam}/>:tab===0?<TopicMap baseline={baseline} results={results} openExam={openExam} viewHistory={id=>{setArea(id);setTab(1)}}/>:tab===1?<History results={results} openExam={openExam} area={area} changeArea={setArea}/>:<Practice results={results} rows={rows} openExam={openExam} jump={jump}/>}</div>
}
