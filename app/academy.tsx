'use client'
import {useState,useEffect} from 'react'
import {BookOpen,ArrowRight,ChevronLeft,ChevronRight} from 'lucide-react'
import {chapter,titles,testFor,algorithms,primer} from './course'
import {weekStart,weekNumber} from './plan'
import {type Desk,add,dur} from './model'
import {match} from './scoring'
import {Research,Science,defaultResearch,type ResearchBook} from './research'
import './academy.css'
export type Notebook={research?:ResearchBook,code:string,notes:string,practice:string,passed:boolean,done:boolean}
export function resume(d:Desk){const i=titles.findIndex((_,i)=>!d.study?.[i]?.done);return i<0?95:i}
export function StudyLink({index,open}:{index:number,open:()=>void}){
 return <div className="diagLink"><span className="tile mint"><BookOpen/></span><div><strong>Quant classroom · Week {index+1}</strong><p>{titles[index]} · Lesson, Python lab and practice</p></div><button className="soft" onClick={open}>{index?'Open lesson':'Start here'} <ArrowRight size={15}/></button></div>
}
const sessions=['Study the concept and derive the example','Rebuild the Python lab from memory','Solve the numerical check and vary its inputs','Complete both algorithm drills','Test the research question and compare baselines','Build the project and document failure cases','Defend the result and review your mistakes']
export function advanced(d:Desk,i:number){
 const rows=d.rows.slice()
 let left=900-rows.filter(t=>t.kind==='Task'&&weekNumber(t.date)===i).reduce((a,t)=>a+t.minutes,0)
 sessions.forEach((s,k)=>{
 const id='studio-'+i+'-'+k
 if(left<=0||rows.some(x=>x.id===id))return
 const minutes=Math.min(left,k===5?180:120)
 rows.push({id,title:s,activity:'Research',kind:'Task',area:k===3?'DSA':i<48?'Probability':i<64?'Statistics':i<72?'Derivatives':i<80?'Market microstructure':'Programming',minutes,week:i+1,date:add(weekStart(i),k),notes:titles[i]+'\n'+chapter(i).objective+'\n'+chapter(i).exercise,done:false})
 left-=minutes
 })
 return {...d,rows}
}
type Props={instrument:string,paper:(symbol:string)=>void,desk:Desk,i:number,start:number,go:(i:number,tab?:number)=>void,jump:(i:number)=>void,exam:(n:number)=>void,save:(d:Desk,msg:string)=>Promise<boolean|undefined>,saving:boolean,today:string}
export default function Academy({instrument,paper,desk,i,start,go,jump,exam,save,saving,today}:Props){
 const c=chapter(i),record=desk.study?.[i]
 const [tab,show]=useState(start),[search,filter]=useState('')
 const initial=record||{code:(i>=32&&i%4?desk.study?.[i-1]?.code:undefined)||c.code,notes:'',practice:'',passed:false,done:false}
 const [book,edit]=useState<Notebook>(()=>{
 if(!instrument)return initial
 const v=initial.research||defaultResearch
 return {...initial,research:{...v,config:{...v.config,market:true,symbol:instrument,from:'2000-01-03',latest:true}}}
 })
 const [answer,type]=useState(''),[feedback,mark]=useState('')
 const [timer,time]=useState(0),[now,tick]=useState(0)
 useEffect(()=>{if(!timer)return;const t=setInterval(()=>tick(Date.now()),1000);return ()=>clearInterval(t)},[timer])
 const [q,key,why]=testFor(i)
 const count=Object.values(desk.study||{}).filter(v=>v.done).length
 const list=desk.rows.filter(t=>t.kind==='Task'&&weekNumber(t.date)===i)
 const total=list.reduce((a,x)=>a+x.minutes,0)
 const saveBook=async(d=desk,b=book,msg='Notebook saved')=>save({...d,study:{...d.study,[i]:b}},msg)
 const dirty=record?JSON.stringify(record)!==JSON.stringify(book):!!(book.research||book.notes||book.practice||book.passed||book.code!==c.code)
 async function move(fn:()=>void){if(!dirty||await saveBook())fn()}
 function update(b:Partial<Notebook>){edit({...book,...b})}
 const setTab=(n:number)=>{show(n);window.scrollTo(0,0)}
 const choices=['Lesson','Python lab','Practice','Project','All weeks','Market data']
 const card='classroom-card-'+i
 const next=(n:number)=><button className="primary" onClick={()=>setTab(n)}>{choices[n]} <ArrowRight size={16}/></button>
 return <div className="academy">
 <section className="courseHead"><div className="courseLine"><strong>{i<32?'Core course':'Research studio · Project '+(1+Math.floor((i-32)/4))} · Week {i+1}</strong><span>{count} / 96 complete</span></div>
 <h2>{titles[i]}</h2>
 <div className="ruler">{titles.map((t,j)=><i title={t} key={j} className={i===j?'current':desk.study?.[j]?.done?'complete':''}/>)}</div>
 <div className="courseLine"><button disabled={!i} onClick={()=>move(()=>go(i-1))}><ChevronLeft size={16}/> Previous</button><button onClick={()=>move(()=>jump(i))}>{dur(total)} planned · View week</button><button disabled={i===95} onClick={()=>move(()=>go(i+1))}>Next <ChevronRight size={16}/></button></div></section>
 <div className="courseNav">{choices.map((t,j)=><button key={t} aria-pressed={tab===j} onClick={()=>setTab(j)}>{t}</button>)}</div>
 {tab===5&&<section className="card"><Research value={book.research||defaultResearch} change={research=>update({research})}/><button className="soft" onClick={()=>move(()=>paper(book.research?.config.market?book.research.config.symbol:''))}>Open paper trading</button></section>}
 {tab===0&&<section className="card">
 <span className="kicker">01 / Understand</span>
 {i===0&&<div className="worked"><strong>Your first 15 hours</strong><p>Start with this lesson. Run the code, change one input and predict what will happen. Use Practice for Thursday’s coding blocks, Project on Saturday and your weekly assessment on Sunday. Check off the corresponding planner blocks once. External reading is optional.</p><p>Quant traders use maths, code and market knowledge to price uncertainty and manage risk. We start with simulated positions and keep money out of the exercises.</p></div>}
 <details><summary>Beginner guide · Maths, markets and Python</summary>{primer.map(([name,body])=><div className="worked" key={name} style={{marginTop:12}}><strong>{name}</strong><p>{body}</p></div>)}</details>
 {i>=32&&<div className="worked"><strong>This week · {c.objective}</strong><p>{c.exercise}</p>{i%4!==0&&desk.study?.[i-1]&&<details><summary>Previous week’s notes</summary><p>{desk.study[i-1].notes}</p></details>}</div>}
 <h2>{i===0?'How much did the position change?':titles[i].split(' · ')[0]}</h2><p>{c.idea}</p>
 <div className="worked"><strong>Worked example</strong><p>{c.example}</p></div>
 <h3>Try it without notes</h3><p>{q}</p>
 <div className="courseLine"><input type="text" aria-label="Numerical answer" placeholder="Number, fraction or %" value={answer} onChange={e=>{type(e.target.value);mark('')}}/><button className="soft" disabled={!answer.trim()} onClick={()=>{const ok=match(answer,Number(key));if(ok)update({passed:true});mark(ok?'Correct. '+(why||c.example):'Try again. Check the units and the denominator, then use the worked example.')}}>Check answer</button></div>
 {feedback&&<p role="status">{feedback}</p>}
 <details><summary>Show reasoning</summary><p>{why||c.example} Answer · {key}</p></details>
 <div className="courseLine"><button className="link" disabled={saving||desk.rows.some(x=>x.id===card)} onClick={()=>saveBook({...desk,rows:[...desk.rows,{id:card,kind:'Revision',title:q,notes:key+' · '+(why||c.example),area:'Mathematics',step:0,date:add(today,1)}]},book,'Added to tomorrow’s revision')}>{desk.rows.some(x=>x.id===card)?'In revision':'Add to revision'}</button>{next(1)}</div></section>}
 {tab===1&&<section className="card"><span className="kicker">02 / Experiment</span><h2>Python lab</h2>
 <p>Predict the output, then run the example. Edit the inputs and test your prediction. Use print() to see values. NumPy and pandas are preloaded as np and pd. Try print(df.tail()) for USD/INR or choose Market data to edit a backtest. The first run loads about 15 MB. External packages and network access are disabled.</p><button className="soft" onClick={()=>setTab(5)}>Open historical market data</button>
 <details open={i===0}><summary>Python from zero</summary><p>Use = to store a value and == to compare. Lists use square brackets and start at index 0. A function begins with def, takes inputs in parentheses and sends a value back with return. Indent its body by four spaces. A for loop repeats once per item. range(3) gives 0, 1, 2. An assert stops on a false condition.</p><p>Use * to multiply, ** for powers and / for division. A colon begins an indented block. # starts a comment. The expression [x*x for x in range(4)] creates [0,1,4,9]. zip pairs corresponding elements. A random seed lets you repeat a simulation.</p></details>
 <textarea aria-label="Python notebook" className="editor" spellCheck={false} rows={13} maxLength={5000} value={book.code} onChange={e=>update({code:e.target.value})}/>
 <Science code={book.code}/><details><summary>Original example</summary><pre>{c.code}</pre></details>
 <div className="worked"><strong>Your experiment</strong><p>{c.exercise}</p></div>
 {next(2)}</section>}
 {tab===2&&<section className="card"><span className="kicker">03 / Algorithms</span><h2>Timed coding practice</h2>
 <p>Use these two exercises in place of external problem sets. Spend 40 minutes implementing each and 20 verifying edge cases and complexity. For a 100-minute contest use 50 minutes each. In shorter blocks prioritise one test and one explanation.</p>
 <button className="soft" onClick={()=>{time(timer?0:Date.now());tick(Date.now())}}>{timer?'Stop · '+Math.floor((now-timer)/60000)+'m '+Math.floor((now-timer)/1000%60)+'s':'Start stopwatch'}</button>
 {[algorithms[i%16],algorithms[(i+5)%16]].map(([name,lesson,prompt,solution,extension],k)=><div key={name} className="worked"><strong>{k+1} · {name}</strong><p>{lesson}</p><p>{prompt}</p><details><summary>Check the trace</summary><p>{solution}</p></details><p>{extension}</p>{i>=16&&<p>Round {Math.floor(i/16)+1} · {['','Compare with brute force on 20 generated inputs.','Measure operations as input size doubles.','Rewrite for streaming input or justify why buffering is necessary.','Generate 100 random tests and isolate the smallest failing case.','Explain your invariant, prove correctness and give a counterexample to a shortcut.'][Math.floor(i/16)]}</p>}</div>)}
 <details><summary>What is time complexity?</summary><p>Count how work grows with input size n. O(1) stays bounded. A single pass is O(n). Two nested full passes take O(n²). Halving the search region each time takes O(log n). Count extra memory separately. Test empty inputs, duplicates and extremes.</p></details>
 <textarea className="editor" aria-label="Practice code" rows={10} maxLength={3000} value={book.practice} placeholder="# Write your solution and print test results" onChange={e=>update({practice:e.target.value})}/><Science code={book.practice}/>{next(3)}</section>}
 {tab===3&&<section className="card"><span className="kicker">04 / Evidence</span><h2>{c.objective}</h2><p>{c.exercise}</p>
 <div className="worked"><strong>Submission checklist</strong><p>Save your implementation in the Python lab. Record the input, expected result, actual output and an edge case below. Explain a limitation and the next test. Use this notebook in place of an external repository. Only mark complete after checking your evidence.</p></div>
 <p>{book.passed?'✓ Numerical check passed':'Complete the numerical check in Lesson'} · {book.done?'Project self-reviewed':'Project awaiting review'}</p>
 {i<32?<button className="soft" onClick={()=>move(()=>exam(i+1))}>Open weekly assessment</button>:<p>Sunday review · Score one point each for a correct derivation, runnable code, boundary tests, an independent comparison and a clear defence. Aim for 4/5 and repeat any missed step.</p>}
 </section>}
 {tab===4&&<section className="card"><h2>96-week study path</h2><p>At 15 hours per week the full path is 1,440 planned hours. The first 32 weeks cover all nine subjects. The next 64 develop independent research. Use the dates as study weeks, with breaks as needed.</p>
 <details><summary>Readiness milestones</summary><p>Week 8 · Explain a simulation and its error. Week 16 · Validate a model without future data. Week 24 · Demonstrate a tested matching engine. Week 32 · Target 85/100 on three consecutive fresh mocks and defend two projects.</p><p>Week 64 · Reproduce an independent result with a baseline and uncertainty. Week 96 · Defend two complete studies including cost stress, failed tests and a timed implementation. These are self-study targets. Professional hiring also depends on external evaluation and experience.</p></details>
 <input type="search" aria-label="Search lessons" value={search} placeholder="Search a topic or week" onChange={e=>filter(e.target.value)}/>
 {titles.map((t,j)=>('Week '+(j+1)+' '+t+' '+chapter(j).idea).toLowerCase().includes(search.toLowerCase())&&<button className="syllabus" key={j} onClick={()=>move(()=>go(j))}><small>{String(j+1).padStart(2,'0')}</small><span>{t}</span>{desk.study?.[j]?.done?'✓':<ChevronRight size={15}/>}</button>)}</section>}
 {tab!==4&&<section className="card"><div className="courseLine"><h2>Week {i+1} notebook</h2><small>{dirty?'Unsaved changes':record?'Saved':'New entry'}</small></div>
 <textarea rows={5} aria-label="Study notes" placeholder="My reasoning, test results, errors and project evidence…" maxLength={2500} value={book.notes} onChange={e=>update({notes:e.target.value})}/>
 <div className="courseLine"><button className="primary" disabled={saving} onClick={()=>saveBook()}>Save notebook</button><button className="border" disabled={saving||!book.done&&(!book.passed||!book.notes.trim()||!book.code.trim())} onClick={async()=>{const b={...book,done:!book.done};if(await saveBook(desk,b,b.done?'Week self-reviewed':'Week reopened'))edit(b)}}>{book.done?'Reopen week':'Mark self-reviewed'}</button></div>
 <small>Save before leaving the classroom. Self-review requires a correct numerical answer, code and notes. Log study time in the planner.</small></section>}
 {i>=32&&<section className="card"><h2>Research week · {dur(total)} planned</h2><p>{sessions.map((s,k)=>['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][k]+' · '+(k===5?'3h':'2h')+' · '+s).join('\n')}</p><button className="soft" disabled={saving} onClick={async()=>{if(total===900||await saveBook(advanced(desk,i),book,'Research week added within 15 hours'))jump(i)}}>{total===900?'View planner':'Add to planner · up to '+dur(900-total)}</button></section>}
 </div>
}
