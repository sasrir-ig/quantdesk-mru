'use client'
import {useRef,useState,useEffect} from 'react'
import {scienceAssets,initialMarket,programs,instruments,type Config} from './science'
import './research.css'
import {useFeed,Picker,Tape} from './feeds'
import {csvFor} from './market'
const invalid=(c:Config)=>!c.from||!c.to||c.from>c.to||c.from<'2000-01-03'||(!c.market&&c.to>'2026-12-24')||c.fee<0||c.fee>10000
const frame=`<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:; connect-src 'none'"><script>
onmessage=e=>{
 if(e.source!==parent)return
 const url=URL.createObjectURL(new Blob([e.data.runtime],{type:'text/javascript'}))
 const w=new Worker(url)
 const finish=x=>{w.terminate();URL.revokeObjectURL(url);parent.postMessage(x,'*')}
 w.onmessage=e=>finish(e.data)
 w.onerror=e=>finish({output:e.message||'Unable to start the Python worker'})
 w.postMessage(e.data)
}
<\/script>`
type Points=[string,number,number][]
function Plot({points}:{points:Points}){
 if(points.length<2)return null
 const values=points.flatMap(p=>[p[1],p[2]])
 const hi=Math.max(...values),lo=Math.min(...values)
 function line(k:1|2){return points.map((p,j)=>[52+560*j/(points.length-1),15+164*(hi-p[k])/(hi-lo||1)].join(',')).join(' ')}
 return <div className="equity"><div className="courseLine"><strong>Growth of 1 unit</strong><span>Strategy {points.at(-1)![1].toFixed(3)} · Spot {points.at(-1)![2].toFixed(3)}</span></div>
 <svg viewBox="0 0 620 195" role="img" aria-label="Historical growth of strategy as a solid line and spot as a dashed line">{[0,1,2,3,4].map(k=><g key={k}><text x={0} y={20+k*41} fontSize="14" fill="var(--muted)">{(hi-(hi-lo)*k/4).toFixed(2)}</text><path d={'M52 '+(15+k*41)+'h560'} stroke="var(--line)"/></g>)}<polyline points={line(2)} stroke="var(--warn)" strokeDasharray="5 4" fill="none" strokeWidth="2"/><polyline points={line(1)} stroke="var(--accent)" fill="none" strokeWidth="2.5"/></svg>
 <div className="courseLine"><small>{points[0][0]}</small><b style={{color:'var(--accent)'}}>— Strategy</b><b style={{color:'var(--warn)'}}>- - Spot</b><small>{points.at(-1)![0]}</small></div></div>
}
export function Science({code,config=initialMarket,label='Run Python',historyCsv}:{historyCsv?:string,code:string,config?:Config,label?:string}){
 const [busy,lock]=useState(false),[out,set]=useState(''),[curve,plot]=useState<Points>([])
 const host=useRef<HTMLDivElement>(null),stop=useRef(()=>{}),serial=useRef(0)
 useEffect(()=>()=>{serial.current++;stop.current()},[])
 const [snapshot,remember]=useState('')
 const signature=JSON.stringify([code,config,historyCsv?.length,historyCsv?.slice(-200)])
 async function run(){
 const id=++serial.current
 remember(signature);lock(true);plot([]);set('Loading Python, NumPy and pandas…')
 try{
 const assets=await scienceAssets()
 if(!host.current||serial.current!==id)return
 set('Running in an isolated Python session…')
 const f=document.createElement('iframe')
 f.setAttribute('sandbox','allow-scripts');f.hidden=true;f.title='Isolated research session'
 function finish(s:string){stop.current();lock(false);set(s)}
 function receive(e:MessageEvent){
 if(e.source!==f.contentWindow||typeof e.data?.output!=='string')return
 const a=e.data.chart
 if(Array.isArray(a)&&a.length<=600&&a.every(p=>Array.isArray(p)&&typeof p[0]==='string'&&Number.isFinite(p[1])&&Number.isFinite(p[2])))plot(a)
 finish(e.data.output.slice(0,15000))
 }
 const timer=setTimeout(()=>finish('Time limit reached after 60 seconds. Try a smaller sample.'),60000)
 stop.current=()=>{clearTimeout(timer);window.removeEventListener('message',receive);f.remove()}
 window.addEventListener('message',receive)
 f.onload=()=>f.contentWindow?.postMessage({...assets,code,config,historyCsv},'*')
 f.srcdoc=frame;host.current.appendChild(f)
 }catch(e){if(id===serial.current){set('Could not load the runtime. Retry when connected. '+String(e));lock(false)}}
 }
 return <div className="pyLab"><div ref={host}/><div className="courseLine"><button className="primary" disabled={busy||!!config.market&&!historyCsv||!code.trim()||invalid(config)} onClick={run}>{busy?'Running…':label}</button>
 {busy?<button className="border" onClick={()=>{serial.current++;stop.current();lock(false);set('Stopped.')}}>Stop</button>:<small>Python 3.12 · NumPy 2.0 · pandas 2.2</small>}</div>
 {out&&<>{snapshot!==signature&&<p>Inputs changed. Run again to update results.</p>}<pre role="status">{out}</pre><Plot points={curve}/></>}
 </div>
}
export type ResearchBook={config:Config,script:string,template:number}
export const defaultResearch:ResearchBook={config:initialMarket,template:0,script:programs[0][1]}
export function Research({value:v,change}:{value:ResearchBook,change:(v:ResearchBook)=>void}){
 const {config:c,script,template}=v
 const feed=useFeed(c.market?c.symbol:'')
 const latest=feed.bars.at(-1)?.[0]||new Date().toISOString().slice(0,10)
 const end=c.market&&c.latest?latest:c.to
 const market=(symbol:string)=>change({...v,config:{...c,market:true,symbol,from:c.market?c.from:'2000-01-03',latest:!c.market||!!c.latest}})
 const begin=c.market&&feed.bars.length&&c.from<feed.bars[0][0]?feed.bars[0][0]:c.from
 const [undo,backup]=useState<ResearchBook>()
 const set=(opt:Partial<Config>)=>change({...v,config:{...c,...opt}})
 return <div className="research">
 <div className="courseLine"><h2>Market research</h2><button className="soft" onClick={()=>c.market?change({...v,config:initialMarket}):market('RELIANCE.NS')}>{c.market?'Use FX snapshot':'Open live markets'}</button></div>
 {c.market?<><Picker symbol={c.symbol} pick={market}/><Tape feed={feed}/><p>Research uses completed daily bars. The latest quote is separate. Tick “Through latest” to include new bars automatically.</p></>:<p>Federal Reserve · Historical FX snapshot. Choose a currency pair or switch to live markets for stocks, Nifty 50 and crypto.</p>}
 <div className="fxInputs">
 {!c.market&& <label>Currency pair<select value={c.symbol} onChange={e=>set({symbol:e.target.value})}>{instruments.map(s=><option key={s} value={s}>{s.slice(0,3)}/{s.slice(3)}</option>)}</select></label>}
 <label>From<input type="date" min="2000-01-03" max={c.market?latest:'2026-12-24'} value={begin} onChange={e=>set({from:e.target.value})}/></label>
 <label>Through<input type="date" min="2000-01-03" max={c.market?latest:'2026-12-24'} disabled={!!(c.market&&c.latest)} value={end} onChange={e=>set({to:e.target.value})}/></label>
 <label>Cost per side (bps)<input type="number" min={0} max={10000} step={0.5} value={c.fee} onChange={e=>set({fee:+e.target.value})}/></label>
 </div>
 {c.market&&<div><label style={{display:'inline-flex',alignItems:'center'}}><input type="checkbox" style={{width:18,minHeight:18}} checked={!!c.latest} onChange={e=>set({latest:e.target.checked,to:end})}/>Through latest</label></div>}
 {invalid({...c,from:begin,to:end})&&<p role="alert">Select dates in order within the dataset and a cost from 0 to 10,000 basis points.</p>}
 <details><summary>Data, assumptions and Python variables</summary>
 {c.market?<><p>Historical data comes from Yahoo Finance, with Coinbase as a shorter crypto fallback. Coverage is up to five years. Live snapshots can be delayed. Indices are for simulated exposure only. Confirm the date range above before running.</p>
 <p><code>df</code> holds Open, High, Low, Close, Volume and AdjClose by trading date. <code>prices</code> has the selected close. <code>pd.read_csv(&quot;market.csv&quot;)</code> reads all loaded bars. The examples use Close, without dividend reinvestment. Try AdjClose for provider adjustments. Volume can be missing or zero for indices. The correlation example compares OHLC log changes. Crypto history and the Coinbase quote may represent different venues.</p></>:<><p>6,764 dates from 3 Jan 2000 to 24 Dec 2026. Rates express the second currency per unit of the first. These are historical reference observations, with no intraday prices or volume. No live feed. Days missing for all pairs are omitted. USD/INR is missing on 26 Jan 2010.</p>
 <p><code>prices</code> is a pandas DataFrame of all four series within your dates. <code>df.Close</code> contains the selected reference rate with missing observations dropped. <code>np</code>, <code>pd</code>, <code>fee_bps</code> and <code>symbol</code> are ready to use. The full snapshot is available as <code>pd.read_csv(&quot;h10.csv&quot;)</code>. Assign a dated growth series to <code>equity</code> to draw a chart.</p></>}
 <p>Backtests are illustrative. Signals trade one observation later at a hypothetical reference price. Costs apply on changes in exposure and final liquidation. One basis point is 0.01%. The benchmark is gross spot. There is no financing, interest, spread beyond your chosen cost, or guarantee of a fill. Publication delays can prevent trading at these rates.</p>
 {!c.market&&<p>Federal Reserve H.10 sources · {['in','ja','eu','uk'].map((id,i)=><a key={id} href={'https://www.federalreserve.gov/releases/h10/hist/dat00_'+id+'.htm'} target="_blank" rel="noreferrer">{instruments[i]} </a>)} · <a href="/h10.csv" download>CSV</a> · <a href="/science-licenses.txt" target="_blank" rel="noreferrer">Licences</a></p>}</details>
 <div className="courseLine"><label>Example <select value={template} onChange={e=>{const t=+e.target.value;backup(v);change({...v,template:t,script:programs[t][1]})}}>{programs.map(([s],j)=><option key={s} value={j}>{s}</option>)}</select></label>
 {undo&&<button className="link" onClick={()=>{change(undo);backup(undefined)}}>Restore previous script</button>}</div>
 <textarea aria-label="Research Python" className="editor" rows={16} spellCheck={false} maxLength={6500} value={script} onChange={e=>change({...v,script:e.target.value})}/>
 <Science code={script} config={{...c,from:begin,to:end}} historyCsv={c.market&&feed.bars.length?csvFor(feed.bars):undefined} label="Run research"/>
 <small>Save notebook stores this week’s script, instrument, dates and costs. Copy important results into your notes. Each new example replaces the editor contents.</small>
 </div>
}
