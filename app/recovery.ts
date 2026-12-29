import {persistent,lesson,resource} from './intervention'
import {pending,scheduleCheck,cancelCheck,targetKey,type Target} from './recheck'
import {add,areas,type Desk,type Item} from './model'
import {weekNumber,books} from './plan'
import {weekRows,total,hardLimit} from './adaptive'
import {compare,outlook} from './progress-report'
import {history} from './mastery-data'
import {questions,drills,available} from './diagnostic-data'
import {quant,challenges} from './questions'

type Focus={target:Target,area:number,skill:string,why:string,question:string,answer:string,goal:string,book?:string}
function priorities(d:Desk,index:number){
 const focus:Focus[]=[]
 const weak=compare(d,d.monthlies?.at(-1)?.round||0)
 const include=(x:Focus)=>{if(!focus.some(v=>v.area===x.area&&v.skill===x.skill))focus.push(x)}
 const diagnostic=(x:typeof weak[number],m:typeof x.misses[number])=>{
 const j=questions[x.i].findIndex(q=>q.skill===m.skill)
 const [question,answer]=drills[x.i][j](index+5)
 include({target:{area:x.i,skill:m.skill,base:0,max:1,diag:j,source:d.monthlies?.length?'Month '+d.monthlies.at(-1)!.round:'Initial diagnostic'},area:x.i,skill:m.skill,why:m.times>=2?'Missed on '+m.times+' consecutive diagnostics':x.streak>=2?x.streak+' consecutive low diagnostic scores':'Missed on the latest diagnostic',question,answer,book:questions[x.i][j].book,goal:'2/2 checks · correct result and a valid explanation. Aim for 3/3 on the next '+x.name+' diagnostic.'})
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
 include({target:{area:p.area,skill:p.label,week:w,key:p.key,base:p.got,max:p.max,source:'Week '+w+' mock'},area:p.area,skill:p.label,why:'Week '+w+' first attempt · '+p.got+'/'+p.max+' · '+frequency(p.area)+' missed items in '+areas[p.area]+' across recent mocks',
 question:math?numeric[0]:code?spec+'\n'+example:question,
 answer:math?numeric[1]+' · '+numeric[2]:code?[test,edge,method].join('\n'):[idea,check].join('\n'),
 goal:math?'2/2 checks · solve without notes and verify by a second method.':code?'3/3 checks · trace the main case, pass an edge case and justify complexity.':'3/3 checks · give the key idea, a worked example and a limitation in 90 seconds.'})
 }
 for(const x of weak)for(const m of x.misses)diagnostic(x,m)
 const last=d.cycles?.at(-1)
 if(last?.scores){
 const gaps=last.targets.map((t,j)=>({t,got:last.scores![j]})).filter(x=>x.got<x.t.max)
 gaps.sort((a,b)=>a.got/a.t.max-b.got/b.t.max)
 const retry:Focus[]=[]
 for(const {t,got} of gaps){
 const old=d.rows.find(v=>v.target&&targetKey(v.target)===targetKey(t)&&last.taskIds.includes(v.id))
 const current=focus.find(v=>targetKey(v.target)===targetKey(t))
 if(!old&&!current)continue
 const pair=t.diag===undefined?[old?.prompt||current!.question,old?.solution||current!.answer]:drills[t.area][t.diag](index+9+last.id)
 retry.push({target:{...t,base:got,source:'Plan '+last.id+' reassessment'},skill:t.skill,area:t.area,question:pair[0],answer:pair[1],goal:old?.goal||current!.goal,book:current?.book,why:'Plan '+last.id+' retest · '+got+'/'+t.max+' · redo missed checks first'})
 }
 const cleared=new Set(last.targets.map(targetKey))
 const fresh=focus.filter(f=>!cleared.has(targetKey(f.target)))
 const fallback=focus.filter(f=>cleared.has(targetKey(f.target))&&!retry.some(x=>targetKey(x.target)===targetKey(f.target)))
 if(retry.length||fresh.length)return [...retry,...fresh]
 return fallback
 }
 if(repeated){
 const offset=(index*2)%repeated
 return [...focus.slice(offset,repeated),...focus.slice(0,offset),...focus.slice(repeated)]
 }
 return focus
}
// Restore only untouched groups. A completed drill keeps its pending recall.
function restore(rows:Item[],today:string,through=-1){
 const discard=new Set<string>()
 for(const task of rows.filter(t=>t.recovery&&t.kind==='Task'&&weekNumber(t.date)>through)){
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
 const intensive=persistent(d)
 if(!intensive.length&&results.length<4&&!d.recoveryKey)return d
 const {status,r}=outlook(results)
 const limit=intensive.length?Math.min(5,intensive.length*2):status==='Borderline'?3:status==='Off track'?5:0
 if(!limit&&!d.recoveryKey)return d
 const live=pending(d)
 if(live){
 const started=live.taskIds.some(id=>d.rows.some(t=>t.id===id&&(t.done||t.edited||t.date<today)))
 const upgrade=intensive.length&&!live.targets.some(x=>x.intervention)
 if(started||!upgrade&&limit&&weekNumber(today)>=live.start){
 const flag=limit?status+'|plan'+live.id:''
 return d.recoveryKey===flag?d:{...d,recoveryKey:flag}
 }
 if(!upgrade&&limit&&d.recoveryKey?.split('|')[0]===status&&d.recoveryKey?.split('|')[2]===(d.baseline?.date||'')&&d.recoveryKey?.split('|')[3]===String(d.monthlies?.length??''))return d
 d=cancelCheck(d,live)
 }
 const prior=d.cycles?.at(-1)
 const current=weekNumber(today)
 const capacity=intensive.length?d.rows.filter(t=>available(t,today)>0||t.loan).map(t=>t.id).join(','):''
 const key=limit?[status,current,d.baseline?.date,d.monthlies?.length,intensive.length,capacity,...r.first.map(x=>x.a.id)].join('|'):''
 if(key===d.recoveryKey&&(!limit||d.cycles?.length||!d.rows.some(x=>x.recovery&&!x.target&&x.kind==='Task'&&!x.done&&!x.edited&&x.date>=today)))return d
 const rows=restore(d.rows.map(t=>({...t})),today,prior?.end)
 const next={...d,rows,recoveryKey:key}
 if(!limit)return next
 const start=Math.max(0,current,(prior?.end??-1)+1,prior?.finished?weekNumber(prior.finished)+1:0)
 const seen=new Set<string>()
 let weeks=0
 for(let i=start;i<32&&weeks<2;i++){
 const ts=weekRows(rows,i)
 if(total(ts)>hardLimit||ts.some(t=>t.exam&&t.done)||r.first.some(t=>t.a.week===i+1))continue
 const locked=ts.filter(t=>t.recovery)
 if(locked.length)continue
 const donors=ts.filter(t=>available(t,today)>0&&!t.loan).sort((a,b)=>a.date.localeCompare(b.date)||available(b,today)-available(a,today))
 const slots=donors.filter((t,j)=>donors.findIndex(u=>u.date===t.date)===j)
 if(!slots.length)continue
 // Reserve the final slot for recall even if other sessions are close together.
 const focus:Focus[]=intensive.length?intensive.map(t=>lesson(t,seen.has(targetKey(t)))):priorities(d,i)
 if(intensive.length&&weeks)focus.sort((a,b)=>Number(seen.has(targetKey(a.target)))-Number(seen.has(targetKey(b.target))))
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
 const extra=f.target.intervention
 const applied=extra&&seen.has(targetKey(f.target))&&!recall
 seen.add(targetKey(f.target))
 const group=groupId(k),id=group+(recall?'-review':'-work')
 const minutes=recall?15:Math.min(available(donor,today),extra||limit===5?30:15)
 const title=(recall?'Recall':extra?applied?'Apply':'Prerequisite':j>=focus.length?'Retest':'Recovery')+' · '+f.skill
 const link:{url?:string,source?:string}=extra?resource(f.area,f.skill):f.book?{source:books[f.book][1],url:books[f.book][2]}:{}
 const originalNotes=donor.notes
 donor.minutes-=minutes;donor.loan=id
 donor.notes=donor.minutes+' minutes · Focus on the core example and one verification. '+minutes+' minutes reassigned to '+title+'.\n\n'+originalNotes.split('\n\n').slice(1).join('\n\n')
 const instruction=extra&&!recall?(applied?'Recall the prerequisite from memory. Apply the method without notes, then check your work against the linked resource.':'Read one worked example in '+link.source+'. Close the resource, complete the prerequisite below and connect it to '+f.skill+'.'):f.target.source.startsWith('Plan')&&!recall?'Reconstruct your failed step. Work one example with notes, then change the input and solve unaided. Record the exact check that failed.':n===1?'Solve from memory. Reserve the last five minutes to close your notes, reconstruct the steps and verify a new example.':recall?'Retrieve the solution from memory. Rate the revision card, then solve a variation.':j>=focus.length?'Change one input. Solve again and explain why the result changes. Compare with the original check.':'Attempt the prompt without hints. Record your steps, then check your result and log the first error.'
 const shared={group,recovery:true,area:areas[f.area],date:donor.date,week:i+1}
 rows.push({...shared,...link,id,kind:'Task',done:false,minutes,title,target:f.target,reason:f.why,goal:f.goal,prompt:f.question,solution:f.answer,donorId:donor.id,originalNotes,activity:recall?'Recovery revision':extra?'Intervention':'Recovery practice',role:recall?'recall':'recovery',
 notes:f.why+'\n\n'+instruction+'\n\n'+f.question+'\n\nTarget · '+f.goal+'\n\nCheck after solving · '+f.answer+'\n\nTime from '+donor.title+'.'})
 if(recall)rows.push({...shared,kind:'Revision',id:group+'-card',title:f.question,notes:f.answer+'\n'+f.goal,step:0})
 }
 weeks++
 }
 return scheduleCheck(next,today)
}
