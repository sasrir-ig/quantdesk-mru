'use client'
import {useState} from 'react'
import type {Item} from './model'
export function path(seed:number){
 let x=seed,p=100
 return Array.from({length:38},()=>{
 x=(x*16807)%2147483647
 p+=(x%9-4)*.25
 return p
 })
}
export function Replay({log}:{log:(v:Partial<Item>)=>void}){
 const [seed,setSeed]=useState(17),[risk,limit]=useState('5'),[fee,cost]=useState('0.05')
 const [idea,write]=useState(''),[actions,play]=useState<number[]>([])
 const series=path(seed),prices=series.slice(0,8+actions.length),last=prices.at(-1)!
 const valid=Number(risk)>0&&Number(risk)<=10000&&Number(fee)>=0&&fee!==''&&Number(fee)<=10&&idea.trim()
 let net=0,peak=0,dd=0,fees=0
 const records:string[]=[]
 for(const [i,a] of actions.entries()){
 const change=a*(series[8+i]-series[7+i]),friction=Math.abs(a)*(.2+2*Number(fee))
 fees+=friction;net+=change-friction;peak=Math.max(peak,net);dd=Math.max(dd,peak-net)
 records.push([i+1,['Short','Flat','Long'][a+1],series[7+i],series[8+i],(change-friction).toFixed(2)].join(' · '))
 }
 const done=actions.length===30||net<=-Number(risk)&&!!actions.length
 const lo=Math.min(...prices)-.25,hi=Math.max(...prices)+.25
 const coords=prices.map((x,i)=>[5+490*i/(prices.length-1),8+94*(hi-x)/(hi-lo)].join(',')).join(' ')
 return <section className="card academy replay"><div className="courseLine"><h2>Paper market</h2><span className="tag mint">Synthetic · {actions.length}/30</span></div>
 <p>Write a rule first. Choose a one-unit position for the next tick. Each trade closes automatically at the next quote. You pay ₹0.20 spread plus two fees. Flat costs nothing. The simulation stops after 30 decisions or when the net loss reaches your limit.</p>
 <input aria-label="Trading hypothesis" placeholder="My entry rule and prediction" disabled={!!actions.length} value={idea} maxLength={300} onChange={e=>write(e.target.value)}/>
 <div className="courseLine"><label>Loss limit (₹) <input type="number" step=".01" min=".01" max="10000" disabled={!!actions.length} value={risk} onChange={e=>limit(e.target.value)}/></label><label>Fee per side (₹) <input type="number" min="0" max="10" step=".01" disabled={!!actions.length} value={fee} onChange={e=>cost(e.target.value)}/></label></div>
 <svg viewBox="0 0 500 110" role="img" aria-label={'Simulated midpoints '+prices.join(', ')} style={{width:'100%',maxHeight:195,background:'var(--raised)',borderRadius:'var(--r-lg)'}}><polyline points={coords} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round"/></svg>
 <div className="courseLine"><strong>Bid ₹{(last-.1).toFixed(2)} / Ask ₹{(last+.1).toFixed(2)}</strong><span>Last move ₹{(last-prices.at(-2)!).toFixed(2)}</span></div>
 <div className="courseLine"><strong>Net ₹{net.toFixed(2)}</strong><span>Costs ₹{fees.toFixed(2)}</span><span>Max drawdown ₹{dd.toFixed(2)}</span></div>
 {!done?<div className="courseLine">{['Short','Flat','Long'].map((t,j)=><button key={t} disabled={!valid} className="soft" onClick={()=>play([...actions,j-1])}>{t}</button>)}</div>:<strong>{actions.length===30?'Replay complete':'Loss limit reached'}</strong>}
 {actions.length>0&&<><details><summary>Decision ledger · entry and exit midpoints · net ₹</summary><p>{records.join('\n')}</p></details>
 <button className="primary" onClick={()=>log({title:'Paper replay · Seed '+seed,instrument:'Synthetic series '+seed,hypothesis:idea,rules:'One unit per tick. Stop at ₹'+risk+' net loss or 30 decisions. Fee ₹'+fee+' per side plus ₹0.20 spread.',risk:+risk,adherence:net< -Number(risk)?'Breach':'Followed',status:'Closed',pnl:+net.toFixed(2),notes:'Costs ₹'+fees.toFixed(2)+' · Maximum drawdown ₹'+dd.toFixed(2)+'\n'+records.join('\n')})}>Review and log experiment</button></>}
 <div className="courseLine"><small>Practice only · Log before leaving to keep your decisions.</small>{done&&<button className="link" onClick={()=>{setSeed(seed+1);play([]);write('')}}>New series</button>}</div>
 </section>
}
