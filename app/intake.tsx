'use client'
import {useEffect,useMemo,useRef,useState,type FormEvent} from 'react'
import {ArrowRight,X} from 'lucide-react'
import {backgrounds,goals,assetClasses,bottlenecks,type Comfort,type CurriculumProgress,type UserQuantProfile} from '@/lib/quantdesk/types'
import {buildPlan,labels,type Evidence} from '@/lib/quantdesk/profileEngine'
import {dur} from './model'
import './quantdesk.css'

type Draft=Partial<UserQuantProfile>
type Key=keyof UserQuantProfile
const steps=['About you','Time and markets','Comfort levels','Biggest bottleneck']
const fields:Key[][]=[['background','goal'],['weeklyHours','preferredAssets'],['mathComfort','codingComfort','statsComfort'],['biggestBottleneck']]
const comfort=[['mathComfort','Math','Probability, algebra, calculus'],['codingComfort','Coding','Python, NumPy, pandas'],['statsComfort','Stats','Estimates, tests, regression']] as const
const scale=['New to this','I follow examples','I can do the basics','I need little help','I work unaided']
/** The planner caps every week at 15 hours, so the wizard uses the same range. */
const problems:Record<Key,(d:Draft)=>string>={
 background:d=>d.background?'':'Choose your background.',
 goal:d=>d.goal?'':'Choose a goal.',
 weeklyHours:d=>{const h=d.weeklyHours;return h!==undefined&&h>=0.5&&h<=15&&Number.isInteger(h*2)?'':'Enter 0.5 to 15 hours, in half-hour steps.'},
 preferredAssets:d=>d.preferredAssets?.length?'':'Choose at least one market.',
 mathComfort:d=>d.mathComfort?'':'Rate your math comfort.',
 codingComfort:d=>d.codingComfort?'':'Rate your coding comfort.',
 statsComfort:d=>d.statsComfort?'':'Rate your stats comfort.',
 biggestBottleneck:d=>d.biggestBottleneck?'':'Choose your main bottleneck.'
}
const complete=(d:Draft):d is UserQuantProfile=>fields.flat().every(k=>!problems[k](d))

type Props={profile:UserQuantProfile|null,hours:number,progress:CurriculumProgress,evidence:Evidence,save:(p:UserQuantProfile)=>Promise<string>,skip:()=>void,close:()=>void,restore:()=>void}
export function QuantIntakeWizard({profile,hours,progress,evidence,save,skip,close,restore}:Props){
 const ref=useRef<HTMLDialogElement>(null),heading=useRef<HTMLHeadingElement>(null)
 const [d,set]=useState<Draft>(profile||{weeklyHours:hours,preferredAssets:[]})
 const [step,go]=useState(0),[shown,show]=useState(false),[busy,lock]=useState(false),[error,fail]=useState('')
 useEffect(()=>{const x=ref.current!;x.showModal();return ()=>x.close()},[])
 useEffect(()=>{heading.current?.focus()},[step])
 const plan=useMemo(()=>complete(d)?buildPlan(d,progress,evidence):null,[d,progress,evidence])
 const change=(p:Draft)=>{set({...d,...p});fail('')}
 const move=(n:number)=>{show(false);go(n)}
 async function submit(e:FormEvent){
 e.preventDefault()
 const bad=fields[step].find(k=>problems[k](d))
 if(bad){show(true);ref.current?.querySelector<HTMLElement>(`[name=${bad}]`)?.focus();return}
 if(step<3){move(step+1);return}
 if(!complete(d))return
 lock(true)
 const problem=await save(d)
 if(problem){fail(problem);lock(false)}
 }
 const hint=(k:Key)=>shown&&problems[k](d)?<p className="over" role="alert">{problems[k](d)}</p>:null
 const single=<T extends string>(k:Key,title:string,list:readonly T[],names:Record<T,string>)=><fieldset><legend>{title}</legend><div className="picks">{list.map(v=><label className="pick" key={v}><input type="radio" name={k} checked={d[k]===v} onChange={()=>change({[k]:v})}/>{names[v]}</label>)}</div>{hint(k)}</fieldset>
 return <dialog ref={ref} className="intake" aria-labelledby="intake-title" onCancel={e=>{e.preventDefault();if(!busy)close()}}><section>
 <div className="row"><span className="kicker">Step {step+1} of 4</span><div className="cluster">{!profile&&<button type="button" className="link" disabled={busy} onClick={skip}>Skip for now</button>}<button type="button" className="icon" aria-label="Close without saving" disabled={busy} onClick={close}><X/></button></div></div>
 <div className="intakeSteps">{steps.map((s,i)=><button type="button" key={s} aria-label={'Step '+(i+1)+': '+s} aria-current={i===step?'step':undefined} disabled={i>step&&!complete(d)} className={i<=step?'on':''} onClick={()=>move(i)}/>)}</div>
 <h2 id="intake-title" ref={heading} tabIndex={-1}>{steps[step]}</h2>
 <form onSubmit={submit} noValidate>
 {step===0&&<>{single('background','What is your background?',backgrounds,labels.background)}{single('goal','What are you working towards?',goals,labels.goal)}{!profile&&<p>Already have a QuantDesk backup? <button type="button" className="link inline" onClick={restore}>Import it</button></p>}</>}
 {step===1&&<><label>Hours you can study each week<input type="number" name="weeklyHours" min={0.5} max={15} step={0.5} value={d.weeklyHours??''} onChange={e=>change({weeklyHours:e.target.value===''?undefined:Number(e.target.value)})}/><small>This also sets the weekly target in your planner, up to 15 hours.</small></label>{hint('weeklyHours')}
 <fieldset><legend>Which markets interest you?</legend><div className="picks">{assetClasses.map((v,i)=><label className="pick" key={v}><input type="checkbox" name={i?undefined:'preferredAssets'} checked={!!d.preferredAssets?.includes(v)} onChange={e=>change({preferredAssets:e.target.checked?[...d.preferredAssets||[],v]:d.preferredAssets?.filter(x=>x!==v)})}/>{labels.asset[v]}</label>)}</div><small>Your first choice becomes your practice market.</small>{hint('preferredAssets')}</fieldset></>}
 {step===2&&comfort.map(([k,name,about])=><fieldset key={k}><legend>{name} <small>{about}</small></legend><div className="scale">{([1,2,3,4,5] as Comfort[]).map(n=><label className="pick" key={n}><input type="radio" name={k} aria-label={n+', '+scale[n-1]} checked={d[k]===n} onChange={()=>change({[k]:n})}/>{n}</label>)}</div><small>{d[k]?scale[d[k]-1]:'1 is new to this. 5 is working unaided.'}</small>{hint(k)}</fieldset>)}
 {step===3&&single('biggestBottleneck','What slows you down most?',bottlenecks,labels.bottleneck)}
 {plan&&<div className="intakePlan" role="status"><small>Your plan with these answers</small><strong>{plan.tier} · {plan.start?plan.start.title:'All modules complete'}</strong><p>{plan.readiness.map(r=>labels.skill[r.skill]+' '+r.score).join(' · ')}</p><p>{plan.allocation.map(a=>(a.bucket==='review'?'Review':labels.skill[a.bucket])+' '+dur(a.minutes)).join(' · ')}</p></div>}
 {error&&<p className="over" role="alert">{error}</p>}
 <div className="row actions">{step?<button type="button" className="border" disabled={busy} onClick={()=>move(step-1)}>Back</button>:<span/>}<button className="primary" disabled={busy}>{step<3?<>Continue <ArrowRight size={16}/></>:busy?'Saving…':profile?'Update my plan':'Build my plan'}</button></div>
 </form></section></dialog>
}
