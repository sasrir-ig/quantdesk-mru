'use client'
import {useEffect,useState} from 'react'
import {groups,display,isIndia,isCrypto,rate,symbolOK,type Bar,type Quote} from './market'
import './markets.css'
const backup=['RELIANCE.NS','INFY.NS','TCS.NS','HDFCBANK.NS','^NSEI','MSFT','AAPL','NVDA','TSLA','BTC-USD','ETH-USD','SOL-USD']
const readable=(n:number)=>new Date(n).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'medium',timeZone:'Asia/Kolkata'})+' IST'
type Loaded={symbol:string,bars:Bar[],source:string,updated:number,quote?:Quote,bad?:boolean,missing?:boolean}
export function useFeed(symbol:string){
 const [rev,reload]=useState(0)
 const [data,store]=useState<Loaded>({symbol:'',bars:[],source:'',updated:0})
 const [now,tick]=useState(()=>Date.now())
 useEffect(()=>{
 if(!symbol)return
 const controller=new AbortController(),{signal}=controller
 let inQuote=false,inHistory=false
 const key='quantdesk-bars-'+symbol
 // Updates for a new symbol start from an empty record, never the previous symbol's.
 const set=(f:(d:Loaded)=>Loaded)=>store(d=>f(d.symbol===symbol?d:{symbol,bars:[],source:'',updated:0}))
 async function restore(){try{
 await Promise.resolve()
 if(signal.aborted)return
 const prior=JSON.parse(localStorage.getItem(key)||'null')
 if(prior?.bars?.length)set(d=>d.updated?d:{...d,...prior,source:'Saved history'})
 }catch{}}
 void restore()
 if(backup.includes(symbol))fetch('/markets/'+symbol.replace('^','')+'.json',{signal}).then(r=>r.json()).then(bars=>{if(!signal.aborted&&Array.isArray(bars))set(d=>d.bars.length?d:{...d,bars,source:'Bundled Yahoo Finance snapshot'})}).catch(()=>{})
 async function load(history:boolean){
 if(signal.aborted||document.hidden||(history?inHistory:inQuote))return
 if(history)inHistory=true;else inQuote=true
 try{
 const res=await fetch('/api/market?symbol='+encodeURIComponent(symbol)+'&history='+Number(history),{signal,cache:'no-store'})
 if(!res.ok)throw Error()
 const {bars,quote,origin}=await res.json() as {bars:Bar[],quote:Quote,origin?:string}
 if(signal.aborted)return
 if(history){
 if(!bars?.length)throw Error()
 const save={bars,updated:Date.now(),source:origin||'Yahoo Finance'}
 set(d=>d.bars.at(-1)?.[0]&&d.bars.at(-1)![0]>bars.at(-1)![0]?{...d,missing:true}:{...d,...save,missing:false,quote:d.quote||(isCrypto(symbol)?undefined:quote)})
 try{localStorage.setItem(key,JSON.stringify(save))}catch{}
 }else{
 if(!quote||quote.symbol!==symbol)throw Error()
 set(d=>({...d,quote,bad:false}))
 }
 }catch{if(!signal.aborted)set(d=>history?{...d,missing:true}:{...d,bad:true})}
 finally{if(history)inHistory=false;else inQuote=false;if(!signal.aborted)tick(Date.now())}
 }
 const refresh=()=>{load(false);load(true)}
 refresh()
 const q=setInterval(()=>load(false),30000),h=setInterval(()=>load(true),900000),t=setInterval(()=>tick(Date.now()),5000)
 document.addEventListener('visibilitychange',refresh)
 return ()=>{controller.abort();clearInterval(q);clearInterval(h);clearInterval(t);document.removeEventListener('visibilitychange',refresh)}
 },[symbol,rev])
 const same=data.symbol===symbol
 const bars=same?data.bars:[],quote=same?data.quote:undefined
 const age=quote?now-quote.stamp:Infinity
 const closed=!!quote&&!isCrypto(symbol)&&(now<quote.start||now>quote.end)
 const eligible=(!isCrypto(symbol)||quote?.source==='Coinbase')&&!!quote&&!closed&&!data.bad&&age>=-60000&&age<=120000
 const status=!quote?(data.bad?'Quote unavailable':'Checking quote…'):closed?'Outside session':data.bad?'Update failed':isCrypto(symbol)&&quote.source!=='Coinbase'?'Indicative only':!eligible?'Delayed or stale':'Recent quote'
 return {bars,quote,eligible,status,symbol,source:data.source,updated:data.updated,missing:data.missing,refresh:()=>{store(d=>({...d,bad:false,missing:false}));reload(x=>x+1)}}
}
export type Feed=ReturnType<typeof useFeed>
export function Picker({symbol,pick}:{symbol:string,pick:(s:string)=>void}){
 const group=groups.findIndex(x=>x.symbols.includes(symbol))
 const g=group>=0?group:isIndia(symbol)?0:isCrypto(symbol)?3:2
 const [custom,input]=useState(''),[error,warn]=useState('')
 function apply(){
 const v=custom.toUpperCase().trim()
 const s=g===0?v.replace(/\.NS$/,'')+'.NS':g===3?v.replace(/[-/]?USD$/,'')+'-USD':v
 if(!v||!symbolOK(s)||g===2&&(isIndia(s)||isCrypto(s))){warn('Enter a valid exchange symbol.');return}
 pick(s);input('');warn('')
 }
 return <div className="instrument"><div className="marketTabs">{groups.map((x,j)=><button type="button" key={j} aria-pressed={g===j} onClick={()=>{input('');warn('');pick(x.symbols[0])}}>{x.name}</button>)}</div>
 <div className="marketControls"><select aria-label="Instrument" value={symbol} onChange={e=>pick(e.target.value)}>{[...new Set([...groups[g].symbols,symbol])].map(s=><option key={s} value={s}>{display(s)}</option>)}</select>
 {g!==1&&<><input aria-label="Custom ticker" value={custom} maxLength={24} placeholder={g===0?'NSE ticker, e.g. AXISBANK':g===3?'Coin, e.g. LINK':'US ticker, e.g. NFLX'} onKeyDown={e=>{if(e.key==='Enter')apply()}} onChange={e=>input(e.target.value)}/><button type="button" className="border" onClick={apply}>Load</button></>}</div>
 {error&&<small role="alert">{error}</small>}</div>
}
export function Tape({feed:f}:{feed:Feed}){
 const {symbol,quote:q,bars}=f
 const data=bars.slice(-90),p=data.map(b=>b[4]),lo=Math.min(...p),hi=Math.max(...p)
 return <div className="tape">
 <div className="courseLine"><strong>{display(symbol)} · {q?(symbol==='^NSEI'?'':q.currency+' ')+rate(q.price):'—'}</strong><span className={'tag '+(f.eligible?'mint':'orange')}>{f.status}</span></div>
 <small>{q?q.source+' · '+readable(q.stamp):'No price assumed'} · Quotes checked every 30s. Exchange delays may apply.</small>
 {p.length>1&&<><svg viewBox="0 0 600 86" role="img" aria-label="Recent daily closes" preserveAspectRatio="none"><polyline points={p.map((v,j)=>[j*600/(p.length-1),78-70*(v-lo)/(hi-lo||1)].join(',')).join(' ')} fill="none" stroke="var(--accent)" strokeWidth="2" vectorEffect="non-scaling-stroke"/></svg><div className="courseLine"><small>{data[0][0]}</small><small>{data.at(-1)![0]} · Close {rate(p.at(-1)!)}</small></div></>}
 <div className="courseLine"><small>{bars.length?f.source+' · '+bars.length+' daily bars · '+bars[0][0]+' to '+bars.at(-1)![0]:f.missing?'No history for this ticker. Try another symbol.':'Loading daily bars…'}</small><button className="link" onClick={f.refresh}>Refresh</button></div>
 <small>{f.missing&&bars.length?'Refresh failed. Showing saved data. ':''}{f.updated?'History checked '+readable(f.updated):'Waiting for fresh history.'} Refreshes on open and every 15 min while visible.</small>
 </div>
}
