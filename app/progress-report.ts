import {areas,type Desk} from './model'
import {paper} from './monthly'
import {correct} from './diagnostic-data'
import {readiness,type Result} from './mastery-data'
import {goal} from './scoring'

export function compare(d:Desk,month:number){
 const rounds=(d.monthlies||[]).filter(x=>x.round<=month)
 if(!d.baseline)return []
 const tests=[{...d.baseline,round:0},...rounds]
 const sets=tests.map(t=>paper(t.round))
 return areas.map((name,i)=>{
 const values=tests.map(t=>t.scores[i])
 const last=values.at(-1)!,start=values[0]
 let streak=0
 for(const s of values.slice().reverse()){if(s>1)break;streak++}
 const misses=sets[0][i].flatMap((q,j)=>{
 let times=0
 for(let k=tests.length-1;k>=0;k--){
 if(correct(sets[k][i][j],tests[k].answers[3*i+j]))break
 times++
 }
 return times?[{skill:q.skill,times}]:[]
 })
 const repeated=misses.filter(m=>m.times>=2)
 return {name,i,values,last,start,delta:last-start,previous:values.at(-2),streak,misses,repeated,flag:streak>=2||!!repeated.length}
 }).sort((a,b)=>Number(b.flag)-Number(a.flag)||a.last-b.last||b.streak-a.streak||a.i-b.i)
}

// Replay entire scored mocks, keeping section scores together. Lock actual finals.
export function outlook(results:Result[]){
 const r=readiness(results)
 const sample=r.first.filter(x=>x.a.week<29).slice(-8)
 const [target,m,c,e]=goal(32)
 const qualifies=(x:Result)=>x.s.total>=target&&x.s.math>=m&&x.s.code>=c&&x.s.reasoning>=e
 const locked=r.finals.reduce((s,x)=>s+x.s.total,0)
 const impossible=r.hits+r.left<3||locked+r.left*100<340
 const enough=sample.length>=4
 const avg=sample.length?sample.reduce((s,x)=>s+x.s.total,0)/sample.length:0
 const projected=!r.left?locked/4:enough?(locked+r.left*avg)/4:null
 let runs=0,wins=0
 function replay(left:number,sum:number,hits:number){
 if(!left){runs++;if(sum>=340&&hits>=3)wins++;return}
 for(const x of sample)replay(left-1,sum+x.s.total,hits+Number(qualifies(x)))
 }
 if(enough&&r.left)replay(r.left,locked,r.hits)
 const status=!r.left?r.passed?'Benchmark met':'Benchmark missed':impossible?'Benchmark out of reach':!enough?'Building evidence':wins*3>=2*runs?'On track':wins*3>=runs?'Borderline':'Off track'
 const gaps=[['Math',m],['Code',c],['Explanation',e]].map(([name,min],i)=>({name,min,below:sample.filter(x=>[x.s.math,x.s.code,x.s.reasoning][i]<Number(min)).length}))
 return {r,sample,gaps,status,projected,runs,wins,impossible,passes:sample.filter(qualifies).length}
}
