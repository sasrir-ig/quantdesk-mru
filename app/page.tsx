'use client'
import {Backup} from './backup'
import {loadState,saveDesk,saveModuleProgress,saveProfile,setChecklistItem,updateState,type SaveResult} from '@/lib/quantdesk/storage'
import {curriculum,moduleInfo,nextModule,refOf} from '@/lib/quantdesk/curriculum'
import {searchTerms,type ConceptSource} from '@/lib/quantdesk/glossary'
import type {CurriculumModule,QuantDeskState,UserQuantProfile} from '@/lib/quantdesk/types'
import {QuantIntakeWizard} from './intake'
import {NextTasks,PlanView,buildPlan,evidenceFrom,plannedSteps} from './personal'
import {GuidedPath} from './path'
import {ConceptButton,ConceptDrawer} from './concepts'
import {Paper} from './paper'
import {Replay} from './replay'
import Image from 'next/image'
import {useState,useEffect,useEffectEvent,useMemo,useRef,type ReactNode} from 'react'
import {Empty,Tabs} from './ui'
import {adapt,hardLimit} from './adaptive'
import Effectiveness,{TrackerLink} from './effectiveness'
import {pending} from './recheck'
import {recover} from './recovery'
import {Recovery} from './recovery-view'
import {PlanFeedback} from './focus'
import {bookMonths} from './diagnostic-data'
import Diagnostic,{IntroLink,WeekAdjust} from './diagnostic'
import Mastery from './mastery'
import Academy,{StudyLink,resume} from './academy'
import {titles} from './course'
import {BookOpen} from 'lucide-react'
import Exams from './exams'
import {assessSetup,score,goal as examGoal,type Attempt} from './scoring'
import {ClipboardList,ChartNoAxesCombined,ClipboardCheck,LayoutDashboard,Map,Target,CalendarDays,Brain,FolderKanban,Trophy,LibraryBig,ChartCandlestick,Settings,PanelLeft,Search,Plus,Check,ChevronDown,ChevronRight,ChevronLeft,Clock3,ListChecks,Trash2,X,ExternalLink,GraduationCap,Menu,Pencil,LucideIcon,Copy,Route,BookA,SlidersHorizontal,Compass} from 'lucide-react'
import {installPlan,weekStart,weekNumber,weeks,projectFor} from './plan'
import {areas,phases,seed,dateString,add,fmt,dur,hours,Item,Desk} from './model'
const nav:[string,LucideIcon,string][]=[
 ['Overview',LayoutDashboard,''],['Roadmap',Map,'Milestone'],['Goals',Target,'Goal'],['Weekly planner',CalendarDays,'Task'],['Revision',Brain,'Revision'],
 ['Projects',FolderKanban,'Project'],['Competitions',Trophy,'Competition'],['Resources',LibraryBig,'Resource'],['Trading lab',ChartCandlestick,'Experiment'],['Settings',Settings,'Settings'],['Assessments',ClipboardCheck,'Assessment'],['Mastery',ChartNoAxesCombined,'Mastery'],['Diagnostic',ClipboardList,'Diagnostic'],['Recovery tracker',ListChecks,'Tracker'],['Quant classroom',BookOpen,'Study'],['Guided path',Route,'Path']]
const prepare=(data:Desk,d:string)=>recover(bookMonths(adapt(assessSetup(installPlan(data)),d),d),d)
const groups:[string,number[]][]=[['Workspace',[0,15,14,3,4]],['Progress',[1,2,12,10,11,13]],['Practice',[5,6,7,8]]]
const overviewTabs=['Today','Plan','Goals'],plannerTabs=['Schedule','Adjustments'],labTabs=['Paper trading','Replay','Experiments']
type FieldOptions={min?:number,max?:number,step?:number|string,placeholder?:string}
const kinds=['Task','Goal','Revision','Project','Competition','Resource','Experiment','Milestone']
const statuses:Record<string,string[]>={Project:['Planned','In progress','Completed'],Competition:['Upcoming','Entered','Completed'],Experiment:['Planned','Running','Closed']}
const intervals=[1,3,7,14,30,60,90]
const sum=(list:Item[],key='minutes')=>list.reduce((n,x)=>n+(+x[key]||0),0)
const done=(x:Item)=>x.done
const byDate=(a:Item,b:Item)=>(a.date||'9999').localeCompare(b.date||'9999')
const percent=(n:number,tot:number)=>tot?Math.min(100,Math.floor(n/tot*100)):0
function Tag({area}:{area:string}){return <span className={'tag t'+areas.indexOf(area)}>{area}</span>}
function Progress({n,tot}:{n:number,tot:number}){return <div className="track"><i style={{width:percent(n,tot)+'%'}}/></div>}
function Modal({title,close,children}:{title:string,close:()=>void,children:ReactNode}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const d=ref.current!;d.showModal();return ()=>d.close()},[])
 return <dialog ref={ref} onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}><section><div className="row"><h2>{title}</h2><button className="icon" aria-label="Close" onClick={close}><X/></button></div>{children}</section></dialog>
}
export default function Page(){
 const [desk,setDesk]=useState<Desk>(), [today,setToday]=useState(''),[loading,setLoading]=useState('Loading workspace…')
 const [page,setPage]=useState(0),[menu,setMenu]=useState(false),[small,setSmall]=useState(false),[quick,setQuick]=useState(false),[modal,setModal]=useState<Item|null>(null),[query,setQuery]=useState(''),[filter,setFilter]=useState(''),[week,setWeek]=useState(0),[range,setRange]=useState(0),[answer,setAnswer]=useState(false),[deleting,setDeleting]=useState(false)
 const [local,setLocal]=useState<QuantDeskState>(),[wizard,setWizard]=useState(false),[pathModule,setPathModule]=useState('')
 const [concepts,setConcepts]=useState<{source:ConceptSource|null,query?:string}|null>(null)
 const [view,setView]=useState('')
 const [reportRequested,setReportRequested]=useState(false)
 const [resultId,setResultId]=useState<string>()
 const [courseWeek,setCourse]=useState(-1),[courseTab,setTab]=useState(0)
 const [paperSymbol,setPaperSymbol]=useState("")
 const [instrument,setInstrument]=useState("")
 function study(i:number,t=0,s=""){setInstrument(s);setCourse(i);setTab(t);go(14)}
 const [examWeek,setExamWeek]=useState(1)
 const version=useRef(0),busy=useRef(false),[saving,setSaving]=useState(false),[err,setErr]=useState(''),[notice,setNotice]=useState('')
 function show(x:Item|null){setErr('');setModal(x);setQuick(false);setAnswer(false);setDeleting(false);setQuery('')}
 function go(p:number){setPage(p);setView('');setFilter('');setMenu(false);setQuick(false);setWeek(0);show(null);window.scrollTo(0,0)}
 function search(){show({id:'',title:'Search',kind:'Search'})}
 const start=useEffectEvent(()=>{
 const params=new URLSearchParams(location.search)
 if(params.has('diagnostic')||params.has('monthly'))setPage(12)
 if(params.has('mastery')||params.has('report'))setPage(11)
 if(params.has('tracker'))setPage(13)
 const lessonQuery=params.get('learn')
 if(lessonQuery!==null)study(Number.isInteger(+lessonQuery)&&+lessonQuery>=1&&+lessonQuery<=96?+lessonQuery-1:-1)
 if(params.has('research'))study(Number.isInteger(+(lessonQuery||0))&&Number(lessonQuery)>=1&&Number(lessonQuery)<=96?Number(lessonQuery)-1:0,5)
 if(params.has('markets'))study(25,5,'RELIANCE.NS')
 if(params.has('paper'))setPage(8)
 const pathQuery=params.get('path')
 if(pathQuery!==null){setPage(15);setPathModule(curriculum.some(m=>m.id===pathQuery)?pathQuery:'')}
 const requested=Number(params.get('assessment'))
 const plannerWeek=Number(params.get('planner'))
 if(Number.isInteger(plannerWeek)&&plannerWeek>=1&&plannerWeek<=96){setPage(3);setWeek(plannerWeek-1-weekNumber(dateString()))}
 if(Number.isInteger(requested)&&requested>=1&&requested<=32){setPage(10);setExamWeek(requested)}
 const {state,writable,warning}=loadState()
 if(!writable){setLoading(warning||'Browser storage is unavailable.');return}
 const d=dateString();version.current=state.deskVersion;setToday(d);setLocal(state)
 if(!state.desk&&!state.profile)setWizard(true)
 const next=prepare(state.desk||seed('2026-12-29'),d)
 if(next===state.desk)setDesk(next)
 else void commit(next,'',true)
 if(warning)setErr(warning)
 })
 const onKey=useEffectEvent((e:KeyboardEvent)=>{if(e.key==='Escape'){setMenu(false);setQuick(false)}if((e.metaKey||e.ctrlKey)&&e.key==='k'){e.preventDefault();if(!document.querySelector('dialog[open]'))search()}})
 useEffect(()=>{
 start()
 const key=(e:KeyboardEvent)=>onKey(e),t=setInterval(()=>setToday(dateString()),30000)
 window.addEventListener('keydown',key);return ()=>{window.removeEventListener('keydown',key);clearInterval(t)}
 },[])
 useEffect(()=>{if(notice){const t=setTimeout(()=>setNotice(''),2200);return ()=>clearTimeout(t)}},[notice])
 const evidence=useMemo(()=>desk&&today?evidenceFrom(desk,today):undefined,[desk,today])
 const hoursTarget=desk?.settings.hours
 // Settings and the wizard edit the same weekly target, which lives with the tracker.
 const profile=useMemo(()=>local?.profile&&hoursTarget?{...local.profile,weeklyHours:hoursTarget}:null,[local,hoursTarget])
 const plan=useMemo(()=>profile&&evidence&&local?buildPlan(profile,local.curriculum,evidence):null,[profile,evidence,local])
 async function commit(data:Desk,msg='',initial=false,restoring=false){
 if(busy.current)return
 data=recover(data,dateString())
 if(!initial&&!restoring&&desk){
 const sums=(data:Desk)=>{const map=new globalThis.Map<number,number>();for(const x of data.rows)if(x.kind==='Task'){
 const i=weekNumber(x.date);map.set(i,(map.get(i)||0)+Number(x.minutes))}return map}
 const before=sums(desk)
 for(const [i,n] of sums(data))if(n>hardLimit&&n>(before.get(i)||0)){
 setErr('The week of '+fmt(weekStart(i))+' would exceed 15 hours. Free up '+dur(n-hardLimit)+' first, or pick another week.');return}
 }
 busy.current=true;setSaving(true);setErr('')
 const result=saveDesk(data,version.current)
 busy.current=false;setSaving(false)
 if(!result.ok){setErr(result.warning||'Could not save in this browser.');if(initial)setLoading(result.warning||'Could not start your workspace.');return}
 version.current=result.version;setDesk(data);setLocal(loadState().state)
 if(!initial){show(null);setNotice(msg)}
 if(result.warning)setErr(result.warning)
 return true
 }
 const refreshRecovery=useEffectEvent(()=>{
 if(!desk?.recoveryKey||!today||saving)return
 const next=recover(desk,today)
 if(next!==desk)void commit(next,'Recovery schedule updated')
 })
 useEffect(()=>{refreshRecovery()},[today])
 if(!desk)return <div className="loading"><Image src="/favicon.svg" alt="" width={42} height={42}/>QuantDesk<p role="status">{loading}</p>{!loading.includes('…')&&<button className="soft" onClick={()=>location.reload()}>Retry</button>}</div>
 const {rows,settings}=desk
 function applied(result:SaveResult){setLocal(loadState().state);if(!result.ok)setErr(result.warning||'Could not save in this browser.')}
 async function saveIntake(p:UserQuantProfile){
 if(p.weeklyHours!==settings.hours&&!await commit({...desk!,settings:{...settings,hours:p.weeklyHours}},'Plan updated'))return 'Could not save your weekly hours in this browser.'
 const result=saveProfile(p)
 if(!result.ok)return result.warning||'Could not save your answers in this browser.'
 setLocal(loadState().state);setWizard(false);setNotice('Plan updated');return ''
 }
 function openModule(id:string){setConcepts(null);go(15);setPathModule(id)}
 function planStep(m:CurriculumModule,item:string,minutes=Math.min(60,Math.round(m.estimatedMinutes/m.starterChecklist.length/5)*5)){
 create('Task',{title:m.starterChecklist.find(c=>c.id===item)!.text,area:moduleInfo[m.id].area,minutes,path:refOf(m.id,item),notes:'Guided path · '+m.title})
 }
 const explain=(x:Item)=><ConceptButton title={x.title} open={()=>setConcepts({source:{title:x.title,notes:x.notes,area:x.area,moduleId:x.path?.split('/')[0]}})}/>
 const all=(kind:string)=>rows.filter(x=>x.kind===kind)
 const tasks=all('Task'),goals=all('Goal'),milestones=all('Milestone'),revs=all('Revision').sort(byDate),due=revs.filter(x=>x.date<=today)
 const attempts=desk.assessments||[]
 function openExam(w:number,id?:string){setResultId(id);setExamWeek(w);go(10)}
 async function saveExam(a:Attempt){
 const next=rows.map(x=>x.exam===a.week?{...x,done:true}:x)
 return !!(await commit(adapt({...desk!,rows:next,assessments:[...attempts,a]},a.date),'Assessment saved · Plan updated'))
 }
 function examLink(n:number){
 const a=attempts.find(x=>x.week===n)
 return <button className="link examLink" onClick={()=>openExam(n)}><ClipboardCheck size={16}/>{a?'First attempt '+score(a).total+'/100':'Interview assessment · Target '+examGoal(n)[0]+'/100'}</button>
 }
 const active=goals.filter(x=>!x.paused&&x.current<x.target)
 const phase=phases.findIndex((_,i)=>milestones.some(x=>x.phase===i&&!x.done))
 const at=phase<0?3:phase
 const [name,,kind]=nav[page]
 const monday=add(today,-((new Date(today+'T12:00:00').getDay()+6)%7))
 const days=(start:string)=>Array.from({length:7},(_,i)=>add(start,i))
 const weekDays=days(add(monday,week*7))
 const on=(d:string)=>tasks.filter(x=>x.date===d),focus=on(today)
 const selected=weekNumber(weekDays[0])
 const lesson=weeks[selected]
 const jump=(index:number)=>{go(3);setWeek(index-weekNumber(monday))}
 const weekly=tasks.filter(x=>weekDays.includes(x.date))
 const statDays=days([today,monday,add(today,-6),add(monday,7)][range])
 const plotted=statDays.map(d=>({date:d,total:sum(on(d)),logged:sum(on(d).filter(done))}))
 const chartMax=Math.max(3,Math.ceil(Math.max(...plotted.map(x=>x.total))/180)*3)
 const titleDate=fmt(today,{weekday:'long',day:'numeric',month:'long',year:'numeric'})
 function create(k:string,p:Partial<Item>={}){show({id:'',title:'',kind:k,area:filter||(k==='Experiment'?areas[8]:k==='Competition'?areas[4]:areas[0]),date:['Task','Revision','Experiment'].includes(k)?today:'',status:statuses[k]?.[0],...({Task:{minutes:30},Milestone:{phase:at},Goal:{current:0,target:10,unit:'problems'},Revision:{step:0},Experiment:{mode:'Paper trade',rules:settings.rules,adherence:'Pending'}} as Record<string,Partial<Item>>)[k],...p})}
 function update(x:Item,msg='',remove=false){
 if(x.kind==='Task'&&x.focus&&!remove){
 const old=rows.find(t=>t.id===x.id)
 x={...x,completedAt:x.done?(old?.done?old.completedAt:Date.now()):undefined}
 }
 let list=remove?rows.filter(r=>r.id!==x.id):x.id?rows.map(r=>r.id===x.id?x:r):[...rows,{...x,id:crypto.randomUUID()}]
 if(x.group&&x.kind==='Revision'&&x.rated&&!remove){
 const remaining=list.some(r=>r.kind==='Revision'&&r.group===x.group&&!r.rated)
 if(!remaining)list=list.map(r=>r.group===x.group&&r.role==='recall'?{...r,done:true,completedAt:r.done?r.completedAt:Date.now()}:r)
 }
 if(x.group&&x.role==='recall'&&!remove&&x.edited){
 list=list.map(r=>r.kind==='Revision'&&r.group===x.group&&!r.rated&&!r.edited?{...r,date:x.date}:r)
 }
 const was=!!rows.find(t=>t.id===x.id)?.done
 void commit({...desk!,rows:list},msg).then(ok=>{
 if(!ok||remove||!x.path||x.kind!=='Task'||!!x.done===was)return
 const [id,item]=x.path.split('/');applied(setChecklistItem(id,item,!!x.done))
 })
 }
 function openCard(x:Item){const card=revs.find(r=>r.group===x.group&&!r.rated)
 if(card)show({...card,kind:'Recall'});else show(x)}
 function linked(x:Item){
 const group=revs.filter(r=>r.group===x.group&&!r.rated)
 return x.role==='recall'&&group.length>0?<button type="button" className="link" onClick={()=>openCard(x)}>Review {group.length} {group.length>1?'cards':'card'}</button>:null
 }
 function toggle(x:Item){if(!x.done&&x.role==='recall'&&revs.some(r=>r.group===x.group&&!r.rated)){openCard(x);return}update({...x,done:!x.done},x.done?'Reopened':x.kind==='Task'?dur(x.minutes)+' logged':'Milestone completed')}
 function check(x:Item){return <button disabled={saving} role="checkbox" aria-checked={!!x.done} aria-label={x.title} onClick={()=>toggle(x)} className={'checkbox '+(x.done?'checked':'')}>{x.done&&<Check size={14} strokeWidth={3}/>}</button>}
 function resource(x:Item){
 if(x.week>=1&&x.week<=96)return <button className="lessonBtn" onClick={()=>study(x.week-1,x.activity==='Research'?[0,1,0,2,1,3,3][Math.round((Date.parse(x.date)-Date.parse(weekStart(x.week-1)))/86400000)]||0:['Timed DSA','Contest'].includes(x.activity)?2:['Milestone','Verify'].includes(x.activity)?3:x.activity==='Practice'?1:0)}>Study here</button>
 return x.url&&x.source?<a className="source" href={x.url} target="_blank" rel="noopener noreferrer"><ExternalLink size={14}/>{x.source}</a>:null}
 function task(x:Item){if(x.recheck)return <div key={x.id} className="testTask"><ClipboardList/><button className="topic" onClick={()=>go(13)}>{x.title} · {x.done?'View scores':x.expired?'Rescheduled':x.date>today?'Scheduled':'Open tracker'}</button><small>{explain(x)}{x.done?<Check size={15}/>:<Clock3 size={15}/>}<span className="num">{dur(x.minutes)}</span></small></div>
 if(x.diagnostic)return <div key={x.id} className="testTask"><ClipboardList/><button className="topic" onClick={()=>go(12)}>{x.title} · {x.done?'View results':x.date>today?'View schedule':weekNumber(x.date)<weekNumber(today)?'Check status':'Reassess'}</button><small>{explain(x)}{x.done?<Check size={15}/>:<Clock3 size={15}/>}<span className="num">{dur(x.minutes)}</span></small></div>
 if(x.exam)return <div key={x.id} className="testTask"><ClipboardCheck/><div><button className="topic" onClick={()=>openExam(x.exam)}>{x.title}</button>{examLink(x.exam)}</div><small>{explain(x)}{x.done?<Check size={15}/>:<Clock3 size={14}/>}<span className="num">{dur(x.minutes)}</span></small></div>
 if((page===3&&x.activity)||x.focus)return <div className={'session '+(x.focus?'personal ':'')+(x.done?'complete':'')} key={x.id}>{check(x)}<div><button className="topic" onClick={()=>show(x)}>{x.title}</button><div className="sessionMeta"><span className={x.activity==='Milestone'?'green':''}>{x.activity}</span>{resource(x)}{x.focus&&<span>Week {x.focus} result</span>}{x.checkLoan&&<span>Time shared with reassessment</span>}{x.loan&&<span>Time shared with recovery</span>}{x.donated&&<span>Reduced from {dur(x.donated.minutes)} · Diagnostic</span>}{x.funded&&<span>Reduced from {dur(x.funded.minutes)}</span>}{linked(x)}</div></div><Tag area={x.area}/><small>{explain(x)}<Clock3 size={14}/><span className="num">{dur(x.minutes)}</span></small></div>
 return <div key={x.id} className={'task '+(x.done?'complete':'')}>{check(x)}<button className="taskbody" onClick={()=>show(x)}><span>{x.title}</span><Tag area={x.area}/><small><Clock3 size={14}/><span className="num">{dur(x.minutes)}</span></small></button>{explain(x)}</div>}
 function stat(icon:LucideIcon,label:string,value:ReactNode,suffix:string,p:number){
 const Icon=icon;return <button className="card metric" onClick={()=>go(p)}><span><span className="muted"><Icon size={16}/>{label}</span><strong>{value}<small>{suffix}</small></strong></span></button>}
 function plannerNav(){return <div className="row weekNav"><div className="cluster"><button className="icon border" aria-label="Previous week" onClick={()=>setWeek(week-1)}><ChevronLeft/></button><h2>{fmt(weekDays[0])} – {fmt(weekDays[6],{month:'short',day:'numeric',year:'numeric'})}</h2><button className="icon border" aria-label="Next week" onClick={()=>setWeek(week+1)}><ChevronRight/></button></div><button className="soft" onClick={()=>setWeek(0)}>This week</button></div>}
 function chart(){return <div className="card chart"><div className="row"><h2>Study hours</h2><select aria-label="Study hours range" className="compact" value={range} onChange={e=>setRange(+e.target.value)}>{['Next 7 days','This week','Last 7 days','Next week'].map((v,i)=><option key={v} value={i}>{v}</option>)}</select></div>
 <div className="legend"><span/>Planned<b/>{'Logged'}</div>
 <div className="plot">{[0,1,2,3].map(i=><div className="gridline" style={{bottom:i*100/3+'%'}} key={i}><small>{chartMax*i/3}h</small></div>)}
 {plotted.map(x=><button key={x.date} className="bar" aria-label={fmt(x.date)+' planned '+dur(x.total)+' logged '+dur(x.logged)} onClick={()=>{go(3);setWeek(x.date<monday?-1:x.date>add(monday,6)?1:0)}}><span style={{height:x.total*100/(chartMax*60)+'%'}}><b style={{height:percent(x.logged,x.total)+'%'}}/></span><small className={x.date===today?'now':''}>{fmt(x.date,{weekday:'short'})}</small><em>{fmt(x.date)} · {dur(x.logged)} / {dur(x.total)}</em></button>)}</div></div>}
 function goal(x:Item){return <div className="goal" key={x.id}><button onClick={()=>show(x)}><div className="row"><Tag area={x.area}/><small>{x.current>=x.target?'Completed':x.paused?'Paused':x.date?'Due '+fmt(x.date):'Active'}</small></div><h3>{x.title}</h3><Progress n={x.current} tot={x.target}/><div className="row"><small>{x.current} / {x.target} {x.unit}</small><b>{percent(x.current,x.target)}%</b></div></button>{explain(x)}<button className="icon border" disabled={saving||x.current>=x.target||x.paused} aria-label={'Increment '+x.title} onClick={()=>update({...x,current:Math.min(x.current+1,x.target)},'Progress updated')}><Plus size={17}/></button></div>}
 function review(x:Item){return <div className="review" key={x.id}><button onClick={()=>show(x)}><strong>{x.title}</strong><small>{x.area}{x.focus?' · Week '+x.focus+' assessment':''} · {x.date<today?'Overdue':x.date===today?'Due today':fmt(x.date)} · {x.step?'Level '+x.step:'New'}</small></button>{explain(x)}<button className="soft" onClick={()=>show({...x,kind:'Recall'})}>Review</button></div>}
 function overview(){
 const tab=view||overviewTabs[0],setup=<section className="card"><Empty icon={Compass} title="Personalise your dashboard" action={<div className="cluster"><button className="primary" onClick={()=>setWizard(true)}>Set up my plan</button><button className="link" onClick={()=>go(9)}>Import a backup</button></div>}>Four short steps to a starting module, next tasks and a weekly time plan.</Empty></section>
 return <>
 <section className="phaseBar"><p>{phase<0?<strong>Roadmap complete</strong>:<><strong>Phase {at+1} of 4 · {phases[at][0]}</strong> · {phases[at][2]}</>}</p><button className="link" onClick={()=>go(1)}><Map size={16}/>View roadmap</button></section>
 <div className="stats">{stat(Clock3,'Study this week',hours(sum(weekly.filter(done))),' / '+settings.hours+'h',3)}{stat(ListChecks,'Today’s tasks',focus.filter(done).length,' / '+focus.length,3)}{stat(Target,'Active goals',active.length,'',2)}{stat(Brain,'Revisions due',due.length,'',4)}</div>
 <Tabs label="Overview" tabs={overviewTabs} value={tab} change={setView}/>
 <div className="panel" role="tabpanel" aria-label={tab}>
 {tab==='Today'&&<div className="split even">{plan?<NextTasks plan={plan} desk={desk!} today={today} planner={()=>go(3)} concepts={source=>setConcepts({source})} practice={()=>study(25,5,plan.practice.symbol)}
 schedule={t=>planStep(curriculum.find(m=>m.id===t.moduleId)!,t.itemId!,t.minutes)}
 act={t=>{if(t.kind==='module')openModule(t.moduleId!);else if(t.kind==='revision')go(4);else if(t.kind==='diagnostic')go(12);else show(rows.find(x=>x.id===t.taskId)!)}}/>:local?.intakeSkippedAt?chart():setup}
 <section className="card focus"><div className="row"><h2>Today’s focus</h2><button className="link" onClick={()=>go(3)}>View planner</button></div>
 {focus.slice(0,5).map(task)}{!focus.length&&<Empty icon={CalendarDays} title="No tasks for today">Pick a session from the planner or add your own.</Empty>}<div className="row foot"><button className="link" onClick={()=>create('Task')}><Plus size={17}/>Add task</button>{focus.length>5?<button className="link" onClick={()=>go(3)}>See all {focus.length}</button>:<small><span className="num">{dur(sum(focus))}</span> planned</small>}</div></section></div>}
 {tab==='Plan'&&<>{plan?<PlanView plan={plan} desk={desk!} today={today} module={openModule} planner={()=>go(3)}/>:setup}{chart()}</>}
 {tab==='Goals'&&<div className="split even"><section className="card"><div className="row"><h2>Active goals</h2><button className="link" onClick={()=>go(2)}>View all</button></div>{active.slice(0,3).map(goal)}{!active.length&&<Empty icon={Target} title="No active goals" action={<button className="soft" onClick={()=>create('Goal')}><Plus/>Add goal</button>}>Set a number to reach and count towards it.</Empty>}</section>
 <section className="card"><div className="row"><h2>Revision queue</h2><button className="link" onClick={()=>go(4)}>View all</button></div>{due.slice(0,3).map(review)}{!due.length&&<Empty icon={Check} title="All caught up">Cards return here on the day they are due.</Empty>}</section></div>}
 </div></>}
 function roadmap(){return <>
 <section className="card"><div className="row"><h2>{settings.name} roadmap</h2><strong>{milestones.filter(done).length} / {milestones.length} complete</strong></div><Progress n={milestones.filter(done).length} tot={milestones.length}/><p>Follow the suggested pace or adjust it around exams. Complete the milestones in a phase to advance.</p></section>
 {phases.map(([title,sub,time],i)=>{const list=milestones.filter(x=>x.phase===i);return <details key={title} open={phase===i} className={'card phase '+(phase===i?'current':'')}><summary><div><span className="kicker">Phase {i+1} · {time}</span><h2>{title}</h2></div><small><span className="num">{list.filter(done).length} / {list.length}</span></small><ChevronDown/><p>{sub}</p></summary>
 {list.map(x=><div key={x.id} className={'task '+(x.done?'complete':'')}>{check(x)}<button className="described" onClick={()=>show(x)}><strong>{x.title}</strong><p>{x.notes}</p></button>{explain(x)}<button className="icon border" title="Plan as task" aria-label={'Plan '+x.title} onClick={()=>create('Task',{title:x.title,notes:x.notes,area:x.area})}><CalendarDays/></button></div>)}
 <div className="weekGrid">{weeks.slice(i*8,i*8+8).map(([v],j)=>{const n=i*8+j;const sessions=tasks.filter(t=>weekNumber(t.date)===n);return <button key={n} onClick={()=>jump(n)}><small>Week {n+1} · {fmt(weekStart(n))}</small><strong>{v}</strong><Progress n={sessions.filter(done).length} tot={sessions.length}/><small>{sessions.filter(done).length} / {sessions.length} tasks</small>{sessions.some(t=>t.recovery)&&<small className="dWeek">Recovery · {dur(sum(sessions.filter(t=>t.recovery)))}</small>}{sessions.filter(s=>s.baselineRole==='practice').map(s=><small className="dWeek" key={s.id}>{s.title}</small>)}</button>})}</div>
 <button className="link" onClick={()=>create('Milestone',{phase:i})}><Plus/>Add milestone</button></details>})}</>}
 const repeat=tasks.filter(x=>!x.exam&&!x.focus&&!x.funded&&!x.diagnostic&&!x.recheck&&!x.checkLoan&&!x.recovery&&!x.loan&&!x.baselineRole&&!x.donated&&weekDays.includes(add(x.date,7))&&!weekly.some(y=>y.date===add(x.date,7)&&y.title===x.title&&y.area===x.area))
 function duplicateWeek(){
 const copies=repeat.map(x=>({...x,id:crypto.randomUUID(),date:add(x.date,7),done:false}))
 commit({...desk!,rows:rows.concat(copies)},copies.length+' tasks copied')
 }
 function planner(){const tab=view||plannerTabs[0],logged=sum(weekly.filter(done)),total=sum(weekly);return <>
 <section className="card weekInfo">{plannerNav()}<Progress n={logged} tot={settings.hours*60}/><div className="row"><p><span className="num">{dur(logged)}</span> logged of <span className="num">{settings.hours}h</span> target</p><small><span className="num">{dur(total)}</span> planned</small></div>{total>settings.hours*60&&<p className="over">Over your weekly target by {dur(total-settings.hours*60)}.</p>}{repeat.length>0&&total<settings.hours*60&&<button className="link repeat" onClick={()=>show({id:'',title:'Copy tasks',kind:'Copy'})}><Copy size={16}/>Copy from previous week</button>}
 <hr/>
 <div className="row"><span className="kicker">{lesson?'Phase '+(Math.floor(selected/8)+1)+' · Week '+(selected+1)+' of 32':selected===-1?'Preparation week':selected>=32?'After Week 32':'Learning roadmap'}</span>
 <select className="compact" aria-label="Jump to roadmap week" value={titles[selected]?selected:''} onChange={ev=>{if(ev.target.value!=='')jump(+ev.target.value)}}>
 <option value="" disabled>Jump to week</option>{titles.map((v,i)=><option key={v} value={i}>Week {i+1} · {v}</option>)}</select></div>
 <h2>{titles[selected]?titles[selected]:selected>=32?'Follow-up practice':'32-week study plan'}</h2>
 {lesson?<p>{projectFor(selected+1)[2]} · {lesson[5].slice(2).split('|')[0]}</p>:<p>{selected>=32?'Open the classroom to plan a research week.':'4 Jan – 15 Aug 2027 · 15 hours per week'}</p>}
 <div className="lessonLinks">{lesson?<><button className="link" onClick={()=>{const p=all('Project').find(x=>x.title===projectFor(selected+1)[2]);if(p)show(p);else go(5)}}><FolderKanban size={16}/>Project milestones</button>{examLink(selected+1)}</>:<button className="link" onClick={()=>jump(0)}><CalendarDays size={16}/>Open Week 1</button>}</div></section>
 <Tabs label="Planner" tabs={plannerTabs} value={tab} change={setView}/>
 {tab==='Adjustments'?<div className="panel" role="tabpanel" aria-label={tab}><Recovery desk={desk!} jump={jump} today={today} index={selected} edit={show}/>
 <WeekAdjust tasks={weekly} open={()=>go(12)}/>
 <PlanFeedback tasks={tasks} index={selected} attempts={attempts} jump={jump} open={openExam} edit={show}/></div>:<div className="panel" role="tabpanel" aria-label={tab}>
 {weekDays.map(d=><section key={d} className={'card day '+(today===d?'current':'')}><div className="row"><h2>{fmt(d,{weekday:'long',day:'numeric',month:'short'})}{today===d?' · Today':''}</h2><div className="cluster"><small>{dur(sum(on(d).filter(done)))} / {dur(sum(on(d)))}</small><button className="icon border" aria-label={'Add task for '+d} onClick={()=>create('Task',{date:d})}><Plus/></button></div></div>{on(d).map(task)}{!on(d).length&&<p>Nothing planned.</p>}</section>)}</div>}</>}
 function records(){
 const list=all(kind).filter(x=>!filter||x.area===filter).sort(byDate)
 if(page===8)list.reverse()
 const closed=list.filter(x=>x.status==='Closed')
 const tab=view||labTabs[0]
 return <>
 {page===8&&<><Tabs label="Trading lab" tabs={labTabs} value={tab} change={setView}/>
 {/* Stay mounted so an unfinished replay or ticket survives a tab change. */}
 <div className="panel" role="tabpanel" aria-label={labTabs[0]} hidden={tab!==labTabs[0]}><Paper initial={paperSymbol} desk={desk!} saving={saving} save={commit} study={s=>study(25,5,s)}/></div><div className="panel" role="tabpanel" aria-label={labTabs[1]} hidden={tab!==labTabs[1]}><Replay log={v=>create("Experiment",v)}/></div></>}
 {(page!==8||tab===labTabs[2])&&<>{page===8&&<section className="card"><div className="row"><h2>Experiment results</h2><button className="link" onClick={()=>go(9)}>Edit risk rules</button></div><div className="results">{[['Closed',closed.length],['Win rate',closed.length?percent(closed.filter(x=>x.pnl>0).length,closed.length)+'%':'—'],['Net P&L',closed.length?'₹'+sum(closed,'pnl').toLocaleString('en-IN',{maximumFractionDigits:2}):'—'],['Rule breaches',list.filter(x=>x.adherence==='Breach').length]].map(([k,v])=><div key={k}><small>{k}</small><strong>{v}</strong></div>)}</div><p>{settings.rules}</p></section>}
 <div className="row toolbar"><select aria-label="Filter by subject" value={filter} onChange={e=>setFilter(e.target.value)}><option value="">All subjects</option>{areas.map(a=><option key={a}>{a}</option>)}</select><button className="soft" onClick={()=>create(kind)}><Plus/>Add {kind.toLowerCase()}</button></div>
 {page===2?<div className="two">{list.map(x=><section className="card" key={x.id}>{goal(x)}</section>)}</div>:page===4?<> {['Due now','Upcoming'].map((v,i)=>{const group=list.filter(x=>i?x.date>today:x.date<=today);return <section key={v} className="card"><h2>{v} · {group.length}</h2>{group.map(review)}{!group.length&&<Empty icon={i?CalendarDays:Check} title={i?'No upcoming reviews':'All caught up'}>{i?'Rated cards are scheduled here.':'Cards return here on the day they are due.'}</Empty>}</section>})}</>:<div className="two">{list.map(x=><section className="card record" key={x.id}>
 <button className="described" onClick={()=>show(x)}><div className="row"><Tag area={x.area}/><small>{x.status||'Notes'} <Pencil size={14}/></small></div><h2>{x.title}</h2>
 {x.date&&<small><CalendarDays size={15}/>{fmt(x.date,{day:'numeric',month:'short',year:'numeric'})}{x.mode&&' · '+x.mode}</small>}
 {x.hypothesis&&<p>{x.hypothesis}</p>}{x.kind==='Experiment'&&<><p>Risk limit ₹{x.risk} · {x.adherence}</p>{x.status==='Closed'&&<strong className={x.pnl<0?'red':'green'}>₹{x.pnl} net · {(x.pnl/x.risk).toFixed(2)}R</strong>}</>}
 {x.rank&&<p>Rank {x.rank}{x.field?' of '+x.field:''}{x.field?' · Top '+Math.max(.01,Math.ceil(x.rank/x.field*10000)/100)+'%':''}</p>}{x.rating&&<p>Rating or score · {x.rating}</p>}<p className="clip">{x.notes}</p></button>
 <div className="cluster">{x.url&&<a className="link" href={x.url} rel="noopener noreferrer" target="_blank"><ExternalLink size={15}/>Open link</a>}<button className="link" onClick={()=>create(page===7?'Revision':'Task',{title:x.title,area:x.area,notes:x.notes||''})}><Plus size={16}/>{page===7?'Create revision':'Plan task'}</button>{explain(x)}</div></section>)}</div>}
 {!list.length&&page!==4&&<section className="card"><Empty icon={nav[page][1]} title={filter?'No matches yet':'Add your first '+kind.toLowerCase()} action={filter?<button className="soft" onClick={()=>setFilter('')}>Show all subjects</button>:<button className="soft" onClick={()=>create(kind)}><Plus/>Add {kind.toLowerCase()}</button>}>{filter?'Nothing is saved under this subject.':page===6?'Track a coding contest, quant challenge or hackathon. Save your rank and review missed problems.':page===8?'Record your hypothesis and risk limit before testing. Close the experiment to include its results.':page===2?'Set a number to reach and count towards it.':'Your entries will appear here.'}</Empty></section>}</>}</>}
 function editor(x:Item){
 const k=x.kind,config=k==='Settings',a=k==='Task',g=k==='Goal',m=k==='Milestone',r=k==='Revision',c=k==='Competition',e=k==='Experiment',b=k==='Resource'
 const field=(key:string,label:string,type='text',required=true,options:FieldOptions={})=><label>{label}{type==='textarea'?<textarea rows={4} name={key} defaultValue={x[key]} required={required} {...options}/>:<input type={type} name={key} defaultValue={x[key]} onChange={a&&['minutes','date'].includes(key)?ev=>setModal({...x,[key]:ev.target.value}):undefined} required={required} {...options}/>}</label>
 const num=(key:string,label:string,min=0,required=true,step:number|string=1)=>field(key,label,'number',required,{min,step})
 const select=(key:string,label:string,values:string[])=><label>{label}<select name={key} defaultValue={x[key]} onChange={ev=>setModal({...x,[key]:ev.target.value})}>{values.map(v=><option key={v}>{v}</option>)}</select></label>
 const submit=(ev:React.FormEvent<HTMLFormElement>)=>{
 ev.preventDefault()
 const form=ev.currentTarget,y={...x}
 for(const [k,v] of new FormData(form).entries()){
 const input=form.elements.namedItem(k) as HTMLInputElement
 y[k]=input.type==='number'&&v!==''?Number(v):String(v).trim()
 if(input.required&&!String(y[k])){input.focus();setErr('Please complete the required fields.');return}
 }
 if(y.url&&!/^https?:\/\//i.test(y.url)){setErr('Use a full http or https link.');return}
 if(config){const {name,course,university,hours,rules}=y;commit({...desk!,settings:{name,course,university,hours,rules}},'Settings saved');return}
 if(m)y.phase=+y.phase
 if(a)y.done=!!form.querySelector('input:checked')
 if(a||r)y.edited=true
 if(g)y.paused=!!form.querySelector('input:checked')
 if(c&&y.rank&&y.field&&y.rank>y.field){setErr('Rank cannot exceed the number of participants.');return}
 if(e){if(y.status==='Closed'&&y.adherence==='Pending'&&y.pnl>=-y.risk){setErr('Record whether the risk rules were followed.');return}
 if(y.status==='Closed'&&y.pnl< -y.risk)y.adherence='Breach'}
 update(y,k+' saved')
 }
 const planned=a&&x.date?sum(tasks.filter(t=>t.id!==x.id&&weekNumber(t.date)===weekNumber(x.date)))+Number(x.minutes):0
 return <form onSubmit={submit}>
 {a&&resource(x)}{a&&linked(x)}
 {a&&planned>Math.min(hardLimit,settings.hours*60)&&<p className="over" role="status">This would put the week {dur(planned-Math.min(hardLimit,settings.hours*60))} over {Math.min(15,settings.hours)}h. The weekly limit is 15h.</p>}
 {config?<>{field('name','Career goal')}{field('course','Degree')}{field('university','University')}{field('hours','Weekly study target (hours, up to 15)','number',true,{min:0.5,max:15,step:0.5})}{field('rules','Default risk rules for new experiments','textarea')}</>:<>
 {field('title',r?'Recall question':e?'Strategy or experiment':c?'Competition name':'Title')}
 <div className="fields">{select('area','Subject',areas)}
 {m?<label>Phase<select name="phase" defaultValue={x.phase}>{phases.map(([v],i)=><option value={i} key={v}>{v}</option>)}</select></label>:!b&&field('date',r?'Next review':a||c||e?'Date':'Target date (optional)','date',a||r||e||c)}</div>
 {a&&<div className="fields">{num('minutes','Study minutes',1)}<label className="tick"><input type="checkbox" defaultChecked={x.done}/>Completed</label></div>}
 {g&&<><div className="fields">{num('current','Progress so far')}{num('target','Target',1)}</div>{field('unit','Unit')}<label className="tick"><input type="checkbox" defaultChecked={x.paused}/>Pause this goal</label></>}
 {statuses[k]&&select('status','Status',statuses[k])}
 {(b||c||k==='Project')&&field('url',b?'Resource URL (optional)':c?'Contest URL (optional)':'Repository or demo URL (optional)','url',false,{placeholder:'https://…'})}
 {c&&<><div className="fields">{num('rank','Rank (optional)',1,false)}{num('field','Participants (optional)',1,false)}</div>{field('rating','Rating or score (optional)','text',false)}</>}
 {e&&<>{select('mode','Experiment type',['Paper trade','Backtest','Trading experiment'])}{field('instrument','Instrument or universe')}{field('hypothesis','Hypothesis and entry / exit criteria','textarea')}{field('rules','Risk rules and stop conditions','textarea')}<div className="fields">{num('risk','Loss limit (₹)',0.01,true,'any')}{select('adherence','Rules',['Pending','Followed','Breach'])}</div>{x.status==='Closed'&&<>{num('pnl','Net P&L after costs (₹)',-1e12,true,'any')}<small>Losses beyond the limit are marked as breaches. 1R equals your loss limit.</small></>}</>}
 {field('notes',r?'Answer and reasoning':m?'Completion criteria':c?'Review and problems to revisit':e?'Results, drawdown and lessons':b?'Resource notes':'Notes (optional)','textarea',r||m||(e&&x.status==='Closed'))}
 </>}
 {deleting?<div className="row"><strong>Delete permanently?</strong><button type="button" onClick={()=>setDeleting(false)}>Keep</button><button type="button" className="danger" onClick={()=>update(x,k+' deleted',true)}>Delete</button></div>:<div className="row actions">{x.id?<button type="button" className="red" onClick={()=>setDeleting(true)}><Trash2 size={17}/>Delete</button>:<span/>}<div className="cluster">{!config&&<button type="button" className="border" onClick={()=>show(null)}>Cancel</button>}<button disabled={saving} className="primary">{saving?'Saving…':config?'Save settings':'Save '+k.toLowerCase()}</button></div></div>}
 </form>}
 function recall(x:Item){
 const next=(v:number)=>v===0?0:Math.min(intervals.length,x.step+v)
 return <><Tag area={x.area}/><h2 className="prompt">{x.title}</h2>{answer?<><p className="answer">{x.notes}</p><h3>When should this return?</h3><div className="choices">{['Again','Good','Easy'].map((v,i)=>{
 const n=i===0?0:intervals[next(i)-1]
 return <button key={v} className="soft" onClick={()=>update({...x,kind:'Revision',date:add(today,n),step:next(i),rated:true},n===1?'Due tomorrow':n?'Next review in '+n+' days':'Due again today')}>{v}<small>{n===0?'Today':n===1?'Tomorrow':n+' days'}</small></button>})}</div></>:<button className="primary" onClick={()=>setAnswer(true)}>Show answer</button>}</>}
 const subtitle=['','A 32-week learning path from fundamentals to interview practice.','Track measurable outcomes across nine subjects.','Check off tasks to log time. Saving an assessment logs its hour once.','Recall the answer before revealing it. Your rating schedules the next review.','Build a portfolio of reproducible, tested research.','Benchmark your performance in timed contests and quant challenges.','Keep reading notes and turn key ideas into recall questions.','Record simulated trades, risk limits and outcomes.','Manage your study preferences and export your records.','Weekly mock interviews and first-attempt scores.','Track skills, practice outcomes and interview readiness.','Track your starting scores and monthly progress across nine subjects.','Compare weak skills before and after each recovery plan.','Study, code and build projects in one place.','Twenty modules from first program to a repeatable research process.'][page]
 const navigation=(ids:number[])=>ids.map(i=>[i,...nav[i]] as const).map(([i,label,I])=><button key={label} title={label} aria-label={label} aria-current={i===page?'page':undefined} className={i===page?'selected':''} onClick={()=>i===14?study(resume(desk!)):i===10?openExam(Math.max(1,Math.min(32,selected+1))):go(i)}><I/><span>{label}</span>{label==='Revision'&&due.length>0&&<b>{due.length}</b>}</button>)
 const needle=query.trim().toLowerCase(),foundModules=needle?curriculum.filter(m=>(m.title+' '+m.summary).toLowerCase().includes(needle)).slice(0,5):[],foundTerms=needle?searchTerms(needle).slice(0,5):[]
 const results=rows.filter(x=>[x.title,x.area,x.notes,x.kind,x.source,x.week?'Week '+x.week:'',x.instrument,x.hypothesis].join(' ').toLowerCase().includes(query.toLowerCase())).slice(0,50)
 const error=err&&<div className="error" role="alert">{err}<button onClick={()=>setErr('')}><X/></button></div>
 return <div className={'app '+(menu?'mobile ':'')+(small?'small':'')}>
 {menu&&<div className="shade" onClick={()=>setMenu(false)}/>}
 <aside><div className="brand"><Image src="/favicon.svg" alt="" width={34} height={34}/><span>QuantDesk</span><button className="icon collapse" aria-label="Toggle sidebar" onClick={()=>setSmall(!small)}><PanelLeft size={18}/></button><button className="icon mobileOnly" onClick={()=>setMenu(false)}><X/></button></div>
 <nav>{groups.map(([title,ids])=><div className="navGroup" key={title}><div className="caption">{title}</div>{navigation(ids)}</div>)}</nav>
 <div className="lower">{navigation([9])}<button className="profile" aria-label={settings.course+' '+settings.university} onClick={()=>go(9)}><div className="tile"><GraduationCap/></div><span><strong>{settings.course}</strong><small>{settings.university}</small></span></button></div></aside>
 <main><header><div className="cluster"><button className="icon mobileOnly" aria-label="Open menu" onClick={()=>setMenu(true)}><Menu/></button><div><h1>{name}</h1>{!page?<p><CalendarDays size={16}/>{titleDate}</p>:<p className="sub">{subtitle}</p>}</div></div>
 <div className="cluster tools"><button className="search border" aria-label="Search workspace" onClick={search}><Search size={18}/><span>Search</span><kbd>⌘ K</kbd></button>
 <button className="border" aria-label="Concept glossary" title="Concepts and formulas" onClick={()=>setConcepts({source:null})}><BookA size={18}/><span className="wide">Glossary</span></button>
 {local&&<button className="border" aria-label={profile?'Edit answers':'Set up my plan'} title={profile?'Edit answers':'Set up my plan'} onClick={()=>setWizard(true)}><SlidersHorizontal size={18}/><span className="wide">{profile?'Edit answers':'Set up plan'}</span></button>}
 <button className="primary" aria-label="Quick add" aria-expanded={quick} onClick={()=>setQuick(!quick)}><Plus size={19}/>Quick add<ChevronDown size={16}/></button>
 {quick&&<><div className="clickaway" onClick={()=>setQuick(false)}/><div className="dropdown">{kinds.map(k=>{const Icon=nav.find(n=>n[2]===k)![1];return <button key={k} onClick={()=>create(k)}><Icon/>{k}</button>})}</div></>}</div></header>
 {page!==0&&<p className="mobileOnly">{subtitle}</p>}
 <div className="notices">
 {([1,7,3].includes(page)||page===0&&!plan)&&<StudyLink index={page===3&&titles[selected]?selected:resume(desk)} open={()=>study(page===3&&titles[selected]?selected:resume(desk))}/>}
 {([1,11,10].includes(page)||(!desk.baseline&&(page===3||page===0&&!plan))||(page===0&&desk.rows.some(t=>t.monthly&&!t.done&&t.date<=today&&t.monthly>(desk.monthlies?.at(-1)?.round||0))))&&<IntroLink desk={desk} open={()=>go(12)}/>}
 {[0,1,10].includes(page)&&<Recovery desk={desk} jump={jump} today={today} compact/>}
 {(page===11||page===3&&weekly.some(t=>t.recheck||t.recovery)||[0,10].includes(page)&&pending(desk))&&<TrackerLink desk={desk} today={today} open={()=>go(13)}/>}
 </div>
 {page===14&&<button className="link classConcepts" onClick={()=>{const i=courseWeek<0?resume(desk):courseWeek;setConcepts({source:{title:titles[i],area:areas[1]}})}}><BookA size={16}/>Concepts and formulas for this lesson</button>}
 {page===15?<GuidedPath progress={local?.curriculum||{}} start={plan?plan.start?.id:nextModule(local?.curriculum||{})?.id} assumed={plan?.assumed||[]} opened={pathModule} open={setPathModule} planned={plannedSteps(rows,today)} tick={(id,item,on)=>applied(setChecklistItem(id,item,on))} change={(id,p)=>applied(saveModuleProgress(id,p))} schedule={planStep} lesson={study} concepts={source=>setConcepts({source})}/>:page===14?<Academy instrument={instrument} paper={s=>{setPaperSymbol(s);go(8)}} key={(courseWeek<0?resume(desk):courseWeek)+'-'+courseTab} desk={desk} today={today} i={courseWeek<0?resume(desk):courseWeek} start={courseTab} go={study} jump={jump} exam={openExam} save={commit} saving={saving}/>:page===13?<Effectiveness key={pending(desk)?.id||0} desk={desk} today={today} jump={jump} save={commit} saving={saving} report={()=>{setReportRequested(true);go(11)}}/>:page===12?<Diagnostic key={desk.monthlies?.length||0} desk={desk} go={go} today={today} jump={jump} save={commit} saving={saving}/>:page===0?overview():page===1?<><div className="row toolbar"><h2>Learning path</h2><button className="soft" onClick={()=>create('Milestone')}><Plus/>Add milestone</button></div>{roadmap()}</>:page===3?planner():page===11?<Mastery initialReport={reportRequested||new URLSearchParams(location.search).has('report')} diagnostic={()=>go(12)} desk={desk} today={today} baseline={desk.monthlies?.at(-1)||desk.baseline} rows={rows} attempts={attempts} openExam={openExam} jump={jump}/>:page===10?<Exams initialResult={resultId} mastery={()=>go(11)} key={examWeek} initial={examWeek} rows={rows} attempts={attempts} save={saveExam} saving={saving} jump={jump}/>:page===9?<section className="card settings"><h2>Workspace</h2><div key={JSON.stringify(settings)}>{editor({kind:'Settings',title:'',id:'',...settings})}</div><hr/><Backup desk={desk} version={version.current} today={today} saving={saving} changed={()=>setLocal(loadState().state)} restore={d=>commit(prepare(d,today),'Workspace imported',false,true)}/></section>:records()}
 </main>
 {wizard&&local&&evidence&&<QuantIntakeWizard profile={profile} hours={settings.hours} progress={local.curriculum} evidence={evidence} save={saveIntake} close={()=>setWizard(false)} restore={()=>{setWizard(false);go(9)}} skip={()=>{applied(updateState(()=>({intakeSkippedAt:new Date().toISOString()})));setWizard(false)}}/>}
 {concepts&&<ConceptDrawer source={concepts.source} query={concepts.query} close={()=>setConcepts(null)} module={openModule}/>}
 {modal?<Modal key={modal.kind} close={()=>show(null)} title={modal.kind==='Copy'?'Copy previous week':modal.kind==='Search'?'Search workspace':modal.kind==='Recall'?'Revision':(modal.id?'Edit ':'Add ')+modal.kind.toLowerCase()}>
 {modal.kind==='Copy'?<><p>Copy {repeat.length} tasks to the week of {fmt(weekDays[0])}? They will be unchecked. Matching tasks are skipped. This would bring the weekly total to {dur(sum(weekly)+sum(repeat))} against a {settings.hours}h target.</p><div className="cluster repeat"><button className="border" onClick={()=>show(null)}>Cancel</button><button className="primary" disabled={saving} onClick={duplicateWeek}>Copy tasks</button></div></>:modal.kind==='Search'?<><input aria-label="Search" autoFocus placeholder="Search tasks, goals, notes…" value={query} onChange={e=>setQuery(e.target.value)}/><div className="matches">{foundModules.map(m=><button key={m.id} onClick={()=>openModule(m.id)}><small>Guided path</small>{m.title}</button>)}{foundTerms.map(t=><button key={t.id} onClick={()=>{show(null);setConcepts({source:null,query:t.term})}}><small>Concept</small>{t.term}</button>)}{results.map(x=><button key={x.id} onClick={()=>x.recheck?go(13):x.diagnostic?go(12):x.exam?openExam(x.exam):show(x)}><small>{x.kind}{x.kind==='Task'?' · '+fmt(x.date):''}</small>{x.title}</button>)}{!results.length&&!foundModules.length&&!foundTerms.length&&<Empty icon={Search} title="No matches">Try a shorter word or a subject name.</Empty>}</div></>:modal.kind==='Recall'?recall(modal):editor(modal)}{error}</Modal>:err?<div className="toast">{error}</div>:notice?<div className="toast"><Check size={18}/>{notice}</div>:null}
 </div>
}
