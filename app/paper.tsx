'use client'
import {useState} from 'react'
import {display,rate,isIndia,type Bar} from './market'
import {Picker,Tape,useFeed} from './feeds'
import type {Desk} from './model'

export type Ticket={symbol:string,qty:number,side:number,entry:number,time:number,fee:number,limit:number,rule:string,source:string,exit?:number,closed?:number,net?:number}
export function profit(t:Ticket,price:number){return t.qty*((price-t.entry)*t.side-(price+t.entry)*t.fee/10000)}
const stamp=(t:number)=>new Date(t).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'medium'})+' IST'
const unit=(symbol:string)=>symbol==='^NSEI'?'pts':isIndia(symbol)?'INR':'USD'
function Practice({bars,symbol}:{bars:Bar[],symbol:string}){
 const [path,set]=useState<Bar[]>([])
 const [steps,play]=useState<number[]>([])
 const [fee,cost]=useState(2)
 const [start,pick]=useState('')
 const i=steps.length
 const series=path.slice(0,i+1)
 const records=steps.map((s,j)=>{
 const pnl=s*(path[j+1][4]-path[j][4])-Math.abs(s)*(path[j+1][4]+path[j][4])*fee/10000
 return {pnl,line:[path[j][0],['Short','Flat','Long'][s+1],rate(path[j][4]),rate(path[j+1][4]),rate(pnl)].join(' · ')}
 })
 return <details className="paperRow"><summary>Replay historical sessions</summary>
 <p>Use a one-unit position from one daily close to the next. Each decision closes at the next observation. This practice exercise uses historical prices and keeps a separate running score.</p>
 {!path.length?<><div className="fxInputs"><label>Start on or after<input type="date" min={bars[0]?.[0]} max={bars.at(-2)?.[0]} value={start} onChange={e=>pick(e.target.value)}/></label><label>Cost per side (bps)<input type="number" min={0} max={10000} value={fee} onChange={e=>cost(+e.target.value)}/></label></div>
 <button className="soft" disabled={fee<0||fee>10000||bars.length<2||start>bars.at(-2)![0]} onClick={()=>set(start?bars.filter(b=>b[0]>=start).slice(0,31):bars.slice(-31))}>Start replay</button></>:<>
 <strong>{series[i][0]} · {rate(series[i][4])} · {i}/{path.length-1} decisions</strong>
 <small>Recent closes · {series.slice(-5).map(b=>rate(b[4])).join(' / ')}</small>
 <div className="courseLine">{i<path.length-1?['Short','Flat','Long'].map((x,j)=><button className="soft" key={x} onClick={()=>play([...steps,j-1])}>{x}</button>):<button className="border" onClick={()=>{set([]);play([])}}>New replay</button>}<strong>Net {unit(symbol)} {rate(records.reduce((a,x)=>a+x.pnl,0))}</strong></div>
 <small>{records.map(x=>x.line).join('\n')}</small></>}
 </details>
}
export function Paper({initial,desk,save,saving,study}:{initial:string,desk:Desk,save:(d:Desk,msg:string)=>Promise<boolean|undefined>,saving:boolean,study:(s:string)=>void}){
 const tickets=desk.paper||[]
 const [s,pick]=useState(initial||tickets.find(t=>!t.closed)?.symbol||'RELIANCE.NS')
 const feed=useFeed(s),q=feed.quote
 const [qty,size]=useState('1'),[fee,cost]=useState('2'),[risk,limit]=useState('100'),[rule,note]=useState('')
 const active=tickets.find(t=>t.symbol===s&&!t.closed)
 const valid=+qty>0&&+qty<=1e8&&+fee>=0&&+fee<=10000&&!!fee&&+risk>0&&Number.isFinite(+risk)&&rule.trim()
 const can=!!q&&feed.eligible&&!saving
 function trade(side:number){
 if(!q||!can||Date.now()-q.stamp>120000)return
 if(active){
 if(q.stamp<=active.time||q.source!==active.source)return
 save({...desk,paper:tickets.map(t=>t===active?{...t,exit:q.price,closed:q.stamp,net:profit(t,q.price)}:t)},'Simulated exit recorded')
 }else if(valid){
 const ticket={symbol:s,qty:+qty,side,entry:q.price,time:q.stamp,fee:+fee,limit:+risk,rule,source:q.source}
 save({...desk,paper:[ticket,...tickets]},'Paper position saved')
 }
 }
 return <section className="card marketPane"><div className="courseLine"><h2>Market paper trading</h2><span className="tag mint">Simulation only</span></div>
 <Picker symbol={s} pick={pick}/><Tape feed={feed}/>
 <button className="link" onClick={()=>study(s)}>Backtest {display(s)} in Python</button>
 <p>Simulated fills use the displayed last price. Quotes older than two minutes and closed sessions are blocked. Crypto fills require a Coinbase quote. No broker connection. Risk limits flag losses when marked or closed. There are no automatic exits. Nifty 50 uses hypothetical index units.</p>
 {!active?<><div className="fxInputs">{[['Units',qty,size],['Fee per side (bps)',fee,cost],['Loss limit · '+unit(s),risk,limit]].map(([label,value,fn])=><label key={String(label)}>{String(label)}<input type="number" step="any" min={0} value={String(value)} onChange={e=>(fn as typeof size)(e.target.value)}/></label>)}</div>
 <label>Entry and exit rule<input value={rule} maxLength={300} placeholder="Write your hypothesis and exit condition" onChange={e=>note(e.target.value)}/></label>
 <div className="courseLine"><button className="primary" disabled={!valid||!can} onClick={()=>trade(1)}>Paper long</button><button className="border" disabled={!valid||!can} onClick={()=>trade(-1)}>Paper short</button></div></>:<><strong>{active.side>0?'Long':'Short'} · {active.qty} at {rate(active.entry)}</strong>
 {q&&q.source===active.source&&<p>Estimated net at displayed price · {unit(s)} {rate(profit(active,q.price))} {profit(active,q.price)<=-active.limit?'· Loss limit reached':''}</p>}
 <button className="primary" disabled={!can||!q||q.stamp<=active.time||q.source!==active.source} onClick={()=>trade(0)}>Close paper position</button><small>Exit requires a newer quote from {active.source}.</small></>}
 <Practice key={s} bars={feed.bars} symbol={s}/>
 <details open={!!tickets.length}><summary>Market journal · {tickets.length} {tickets.length===1?'position':'positions'}</summary>
 <p>Net results include both fees. Currencies and index points stay separate from the rupee experiment log.</p>
 {tickets.map((t,i)=><div key={i} className="paperRow"><div className="courseLine"><button className="link" onClick={()=>pick(t.symbol)}>{display(t.symbol)} · {t.side===1?'Long':'Short'} {t.qty}</button><strong>{t.net==null?'Open':unit(t.symbol)+' '+rate(t.net)+(t.net<=-t.limit?' · Limit reached':'')}</strong></div>
 <small>{t.source} · {stamp(t.time)} at {rate(t.entry)}{t.closed?' → '+stamp(t.closed)+' at '+rate(t.exit!):''}</small><small>{t.rule} · {t.fee} bps per side · Limit {t.limit} {unit(t.symbol)}</small></div>)}</details>
 </section>
}
