'use client'
import {useEffect,useRef,useState} from 'react'
import {BookOpen,CalendarPlus,Check,ChevronDown} from 'lucide-react'
import {curriculum,isReady,moduleInfo,modulesIn,refOf,stages} from '@/lib/quantdesk/curriculum'
import type {CurriculumModule,CurriculumProgress,ModuleProgress,Stage} from '@/lib/quantdesk/types'
import type {ConceptSource} from '@/lib/quantdesk/glossary'
import {ConceptButton} from './concepts'
import {titles} from './course'
import {dur,fmt} from './model'
import './quantdesk.css'

type Props={progress:CurriculumProgress,start?:string,assumed:string[],opened:string,open:(id:string)=>void,planned:Map<string,string>,
 tick:(id:string,item:string,on:boolean)=>void,change:(id:string,p:Partial<Omit<ModuleProgress,'updatedAt'>>)=>void,
 schedule:(m:CurriculumModule,item:string)=>void,lesson:(week:number)=>void,concepts:(s:ConceptSource)=>void}
export function GuidedPath(p:Props){
 const {progress,opened}=p,known=new Set(p.assumed),here=useRef<HTMLDivElement>(null)
 useEffect(()=>{here.current?.scrollIntoView({block:'start'})},[opened])
 const done=curriculum.filter(m=>progress[m.id]?.status==='completed').length
 return <><section className="card"><div className="row"><h2>Zero to one quant</h2><strong>{done} / {curriculum.length} complete</strong></div><div className="track"><i style={{width:100*done/curriculum.length+'%'}}/></div><p>Work through the stages in order. Each module links to its classroom lessons, and you can add any step to your planner.</p></section>
 {([0,1,2,3,4] as Stage[]).map(s=><section className="card" key={s}><span className="kicker">Stage {s}</span><h2 className="stageTitle">{stages[s].title}</h2><p>{stages[s].outcome}</p>
 {modulesIn(s).map(m=>{
 const r=progress[m.id],isOpen=opened===m.id,complete=r?.status==='completed'
 const missing=isReady(m,progress,known)?[]:m.prerequisites.filter(id=>progress[id]?.status!=='completed'&&!known.has(id))
 const state=complete?'Complete':r?.checked.length?r.checked.length+' / '+m.starterChecklist.length+' done':p.start===m.id?'Start here':known.has(m.id)?'Optional for you':missing.length?'After '+curriculum.find(x=>x.id===missing[0])!.title:'Ready'
 return <div className={'module '+(isOpen?'open':'')} key={m.id} ref={isOpen?here:undefined}>
 <div className="moduleRow"><button className="described" aria-expanded={isOpen} onClick={()=>p.open(isOpen?'':m.id)}><strong>{complete&&<Check size={15} aria-hidden="true"/>}{m.title}</strong><small><span className={'tag '+(complete||p.start===m.id?'mint':r?.checked.length?'blue':'neutral')}>{state}</span>{dur(m.estimatedMinutes)}</small></button><ConceptButton title={m.title} open={()=>p.concepts({title:m.title,moduleId:m.id})}/><ChevronDown className="chev" size={18} aria-hidden="true"/></div>
 {isOpen&&<Detail m={m} r={r} {...p}/>}</div>})}</section>)}</>
}
function Detail({m,r,planned,tick,change,schedule,lesson,concepts}:Props&{m:CurriculumModule,r?:ModuleProgress}){
 const [notes,write]=useState(r?.notes||'')
 const all=m.starterChecklist.every(c=>r?.checked.includes(c.id)),complete=r?.status==='completed'
 return <div className="moduleBody"><p>{m.summary}</p>
 <h3>Steps</h3>{m.starterChecklist.map(c=>{const on=!!r?.checked.includes(c.id),date=planned.get(refOf(m.id,c.id));return <div className={'task '+(on?'complete':'')} key={c.id}><button role="checkbox" aria-checked={on} aria-label={c.text} className={'checkbox '+(on?'checked':'')} onClick={()=>tick(m.id,c.id,!on)}>{on&&<Check size={14} strokeWidth={3}/>}</button><span className="stepText">{c.text}</span>{date?<small>Planned {fmt(date)}</small>:!on&&<button className="icon border" title="Add to planner" aria-label={'Add to planner: '+c.text} onClick={()=>schedule(m,c.id)}><CalendarPlus size={17}/></button>}</div>})}
 <div className="two"><div><h3>Key concepts</h3><ul>{m.keyConcepts.map(x=><li key={x}>{x}</li>)}</ul><button className="link" onClick={()=>concepts({title:m.title,moduleId:m.id})}>Definitions and formulas</button></div><div><h3>Common pitfalls</h3><ul>{m.commonPitfalls.map(x=><li key={x}>{x}</li>)}</ul></div></div>
 <h3>Classroom lessons</h3><div className="slotLine">{moduleInfo[m.id].weeks.map(w=><button key={w} onClick={()=>lesson(w-1)}><BookOpen size={15}/>Week {w} · {titles[w-1]}</button>)}</div>
 <label>Notes<textarea rows={3} maxLength={4000} value={notes} placeholder="What you built, what broke, what to revisit" onChange={e=>write(e.target.value)} onBlur={()=>{if(notes!==(r?.notes||''))change(m.id,{notes})}}/></label>
 <div className="row"><small>{all?'All steps done':'Finish every step to complete this module'}</small>{complete?<button className="border" onClick={()=>change(m.id,{status:'in-progress'})}>Reopen</button>:<button className="primary" disabled={!all} onClick={()=>change(m.id,{status:'completed'})}>Mark complete</button>}</div></div>
}
