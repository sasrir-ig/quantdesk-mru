import {add,areas,type Desk,type Item} from './model'
import {weekNumber,books} from './plan'
import {weekRows,total,hardLimit} from './adaptive'
import {compare,outlook} from './progress-report'
import {history} from './mastery-data'
import {questions,drills,available} from './diagnostic-data'
import {quant,challenges} from './questions'

type Focus={area:number,skill:string,why:string,question:string,answer:string,goal:string,book?:string}
function priorities(d:Desk,index:number){
 const focus:Focus[]=[]
 const weak=compare(d,d.monthlies?.at(-1)?.round||0)
 const include=(x:Focus)=>{if(!focus.some(v=>v.area===x.area&&v.skill===x.skill))focus.push(x)}
 const diagnostic=(x:typeof weak[number],m:typeof x.misses[number])=>{
 const j=questions[x.i].findIndex(q=>q.skill===m.skill)
 const [question,answer]=drills[x.i][j](index+5)
 include({area:x.i,skill:m.skill,why:m.times>=2?'Missed on '+m.times+' consecutive diagnostics':x.streak>=2?x.streak+' consecutive low diagnostic scores':'Missed on the latest diagnostic',question,answer,book:questions[x.i][j].book,goal:'2/2 checks · correct result and a valid explanation. Aim for 3/3 on the next '+x.name+' diagnostic.'})
 }
 for(const x of weak.filter(t=>t.flag))for(const m of (x.repeated.length?x.repeated:x.misses))diagnostic(x,m)
 const repeated=focus.length
 const recent=history(d.assessments||[]).filter(r=>r.ordinal===1).slice(-8).reverse()
 const errors=recent.flatMap(r=>r.parts.filter(p=>p.got<p.max).map(p=>({p,w:r.a.week})))
 const frequency=(id:number)=>errors.filter(x=>x.p.area===id).length
 for(const {p,w} of errors.sort((x,y)=>frequency(y.p.area)-frequency(x.p.area))){
 const [,spec,example,test,edge,method,question,idea,check]=challenges[w-1]
 const math=p.lane==='Math',code=p.lane==='Code'
 const numeric=quant[w-1][Number(p.key.slice(1))]
 include({area:p.area,skill:p.label,why:'Week '+w+' first attempt · '+p.got+'/'+p.max+' · '+frequency(p.area)+' missed items in '+areas[p.area]+' across recent mocks',
 question:math?numeric[0]:code?spec+'\n'+example:question,
 answer:math?numeric[1]+' · '+numeric[2]:code?[test,edge,method].join('\n'):[idea,check].join('\n'),
 goal:math?'2/2 checks · solve without notes and verify by a second method.':code?'3/3 checks · trace the main case, pass an edge case and justify complexity.':'3/3 checks · give the key idea, a worked example and a limitation in 90 seconds.'})
 }
 for(const x of weak)for(const m of x.misses)diagnostic(x,m)
 if(repeated){
 const offset=(index*2)%repeated
 return [...focus.slice(offset,repeated),...focus.slice(0,offset),...focus.slice(repeated)]
 }
 return focus
}
// Restore only untouched groups. A completed drill keeps its pending recall.
function restore(rows:Item[],today:string){
 const discard=new Set<string>()
 for(const task of rows.filter(t=>t.recovery&&t.kind==='Task')){
 const group=rows.filter(t=>t.group===task.group)
 if(group.some(t=>t.done||t.rated||t.step||t.edited||t.date<today))continue
 if(group.some(t=>t.donorId&&rows.some(v=>v.id===t.donorId&&(v.done||v.edited))))continue
 for(const t of group.filter(v=>v.kind==='Task')){
 const donor=rows.find(r=>r.id===t.donorId)
 if(donor&&donor.loan===t.id&&!donor.done&&!donor.edited&&donor.date===t.date){
 donor.minutes+=t.minutes;donor.notes=t.originalNotes;delete donor.loan
 }
 }
 discard.add(task.group)
 }
 return rows.filter(t=>!discard.has(t.group))
}
export function recover(d:Desk,today:string):Desk{
 const results=history(d.assessments||[])
 if(results.length<4&&!d.recoveryKey)return d
 const {status,r}=outlook(results)
 const limit=status==='Borderline'?3:status==='Off track'?5:0
 if(!limit&&!d.recoveryKey)return d
 const current=weekNumber(today)
 const key=limit?[status,current,d.baseline?.date,d.monthlies?.length,...r.first.map(x=>x.a.id)].join('|'):''
 if(key===d.recoveryKey)return d
 const rows=restore(d.rows.map(t=>({...t})),today)
 const next={...d,rows,recoveryKey:key}
 if(!limit)return next
 const start=Math.max(0,current)
 let weeks=0
 for(let i=start;i<32&&weeks<2;i++){
 const ts=weekRows(rows,i)
 if(total(ts)>hardLimit||ts.some(t=>t.exam&&t.done)||r.first.some(t=>t.a.week===i+1))continue
 const locked=ts.filter(t=>t.recovery)
 if(locked.length){weeks++;continue}
 const donors=ts.filter(t=>available(t,today)>0&&!t.loan).sort((a,b)=>a.date.localeCompare(b.date)||available(b,today)-available(a,today))
 const slots=donors.filter((t,j)=>donors.findIndex(u=>u.date===t.date)===j)
 if(!slots.length)continue
 // Reserve the final slot for recall even if other sessions are close together.
 const focus=priorities(d,i)
 if(!focus.length)break
 const chosen=slots.length<=limit?slots:[...slots.slice(0,limit-1),slots[slots.length-1]]
 const n=chosen.length
 const paired=n>=2
 const second=n>=4&&add(chosen[1].date,2)<=chosen[n-2].date
 const groupId=(j:number)=>'rescue-'+i+'-'+j
 for(let j=0;j<n;j++){
 const donor=chosen[j]
 const recall=paired&&j===n-1||second&&j===n-2
 const k=recall?n-1-j:j
 const f=focus[k%focus.length]
 const group=groupId(k),id=group+(recall?'-review':'-work')
 const minutes=recall?15:Math.min(available(donor,today),limit===5?30:15)
 const title=(recall?'Recall':j>=focus.length?'Retest':'Recovery')+' · '+f.skill
 const link=f.book?{source:books[f.book][1],url:books[f.book][2]}:{}
 const originalNotes=donor.notes
 donor.minutes-=minutes;donor.loan=id
 donor.notes=donor.minutes+' minutes · Focus on the core example and one verification. '+minutes+' minutes reassigned to '+title+'.\n\n'+originalNotes.split('\n\n').slice(1).join('\n\n')
 const instruction=n===1?'Solve from memory. Reserve the last five minutes to close your notes, reconstruct the steps and verify a new example.':recall?'Retrieve the solution from memory. Rate the revision card, then solve a variation.':j>=focus.length?'Change one input. Solve again and explain why the result changes. Compare with the original check.':'Attempt the prompt without hints. Record your steps, then check your result and log the first error.'
 const shared={group,recovery:true,area:areas[f.area],date:donor.date,week:i+1}
 rows.push({...shared,...link,id,kind:'Task',done:false,minutes,title,reason:f.why,goal:f.goal,prompt:f.question,solution:f.answer,donorId:donor.id,originalNotes,activity:recall?'Recovery revision':'Recovery practice',role:recall?'recall':'recovery',
 notes:f.why+'\n\n'+instruction+'\n\n'+f.question+'\n\nTarget · '+f.goal+'\n\nCheck after solving · '+f.answer+'\n\nTime from '+donor.title+'.'})
 if(recall)rows.push({...shared,kind:'Revision',id:group+'-card',title:f.question,notes:f.answer+'\n'+f.goal,step:0})
 }
 weeks++
 }
 return next
}
