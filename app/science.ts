export type Config={market?:boolean,latest?:boolean,symbol:string,from:string,to:string,fee:number}
export const initialMarket:Config={symbol:'USDINR',from:'2015-01-01',to:'2026-12-24',fee:2}
export const instruments=['USDINR','USDJPY','EURUSD','GBPUSD']
export const programs=[
 ['Trend backtest',`# Daily FX research example. No interest, carry or leverage.
p = df["Close"]
fast = p.rolling(20).mean()
slow = p.rolling(100).mean()
# A signal at t can trade at the next observation, t+1.
position = (fast > slow).astype(float).shift(1).fillna(0)
traded = position.diff().abs().fillna(position.abs())
r = p.pct_change(fill_method=None).fillna(0)
# Previously held units earn the return ending today.
net = position.shift(1).fillna(0)*r - traded*fee_bps/10000
net.iloc[-1] -= position.iloc[-1]*fee_bps/10000
equity = (1 + net).cumprod()
benchmark = p / p.iloc[0]
drawdown = equity / equity.cummax() - 1
print(symbol, p.index[0].date(), "to", p.index[-1].date())
print("Entries", int((position.diff() > 0).sum()))
print("Strategy net   {:.2%}".format(equity.iloc[-1]-1))
print("Spot gross     {:.2%}".format(benchmark.iloc[-1]-1))
print("Worst drawdown {:.2%}".format(drawdown.min()))
print("Annualized volatility {:.2%}".format(net.std()*np.sqrt(365 if symbol.endswith("-USD") else 252)))
if len(p)<101: print("Too few observations for the 100-day signal.")`],
 ['Inspect prices',`# df is the chosen series. prices contains all four crosses.
print(pd.__version__, np.__version__)
print(prices.head())
print(prices.isna().sum())
print(df.tail())
r = df.Close.pct_change(fill_method=None).dropna()
print("Return percentiles", np.percentile(r, [5,50,95]))
print("Worst observation", r.idxmin().date(), r.min())`],
 ['Rolling risk',`r = df.Close.pct_change(fill_method=None)
vol = r.rolling(21).std() * np.sqrt(365 if symbol.endswith("-USD") else 252)
print(vol.dropna().describe())
print("Highest rolling volatility")
print(vol.nlargest(5))
print("Monthly changes")
print(df.Close.resample("ME").last().pct_change().tail(12))`],
 ['Correlations',`# Compare all currencies in units of local currency per USD.
aligned = prices.dropna().copy()
for col in [k for k in ["EURUSD","GBPUSD"] if k in aligned]:
    aligned[col] = 1 / aligned[col]
if len(aligned.columns)==4:
    aligned.columns = ["INR","JPY","EUR","GBP"]
else:
    aligned = df[["Open","High","Low","Close"]].dropna()
r = np.log(aligned).diff().dropna()
print("Log return correlations")
print(r.corr().round(3))
print("Last 252 observations")
print(r.tail(252).corr().round(3))`],
 ['Holdout test',`# Freeze the rule before viewing the final 30%.
p = df.Close
cut = int(len(p)*0.7)
pos = (p > p.rolling(60).mean()).astype(float).shift(1).fillna(0)
r = p.pct_change(fill_method=None).fillna(0)
net = pos.shift(1).fillna(0)*r - pos.diff().abs().fillna(0)*fee_bps/10000
net.iloc[-1] -= pos.iloc[-1]*fee_bps/10000
equity = (1+net).cumprod()
benchmark = p / p.iloc[0]
for label, sl in [("Development",slice(0,cut)),("Holdout",slice(cut,None))]:
    print(label, net.iloc[sl].index[0].date())
    print("Net {:.2%}, gross spot {:.2%}".format(
        (1+net.iloc[sl]).prod()-1, (1+r.iloc[sl]).prod()-1))
print("Position carries across the split.")`]
]
let assets:Promise<{runtime:string,files:Record<string,Uint8Array>,csv:string}>|undefined
async function get(name:string){
 const r=await fetch('/'+name)
 if(!r.ok)throw Error('Missing lab file '+name)
 return r
}
async function prepare(){
 const parts=await Promise.all(Array.from({length:5},async(_,i)=>(await get('science-v1-'+i+'.bin')).arrayBuffer()))
 const bytes=new Uint8Array(await new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
 const decode=new TextDecoder()
 const files:Record<string,Uint8Array>={}
 for(let n=0;n<bytes.length;){
 const end=bytes.indexOf(10,n)
 if(end<0)throw Error('Incomplete package')
 const [file,length]=decode.decode(bytes.subarray(n,end)).split(' ')
 if(!(+length>0))throw Error('Invalid package')
 n=end+1;files[file]=bytes.subarray(n,n+Number(length));n+=Number(length)
 }
 const runtime=decode.decode(files['pyodide.js'])+'\n'+decode.decode(files['pyodide.asm.js'])+'\n'+worker
 return {runtime,files,csv:await (await get('h10.csv')).text()}
}
export function scienceAssets(){return assets??=prepare().catch(e=>{assets=undefined;throw e})}
const worker=String.raw`
self.onmessage=async ({data:{files,csv,code,config,historyCsv}})=>{
 let output=''
 const log=s=>{if(output.length<12000)output+=s+'\n'}
 try{
 self.fetch=async input=>{
 const name=String(input.url||input).split('/').pop()
 if(!Object.hasOwn(files,name))throw Error('Only bundled packages are available.')
 return new Response(files[name],{headers:{'Content-Type':name.endsWith('.wasm')?'application/wasm':'application/octet-stream'}})
 }
 const py=await self.loadPyodide({indexURL:'https://local.invalid/',stdout:log,stderr:log})
 await py.loadPackage(['numpy','pandas'],{messageCallback:()=>{},errorCallback:log})
 py.FS.writeFile('h10.csv',csv)
 if(historyCsv)py.FS.writeFile('market.csv',historyCsv)
 py.globals.set('symbol',config.symbol)
 py.globals.set('start_date',config.from)
 py.globals.set('end_date',config.to)
 py.globals.set('fee_bps',config.fee)
 await py.runPythonAsync([
 'import numpy as np, pandas as pd',
 ...(historyCsv?[
 'df = pd.read_csv("market.csv", index_col="Date", parse_dates=True).loc[start_date:end_date]',
 'prices = df[["Close"]].rename(columns={"Close":symbol})'
 ]:[
 'prices = pd.read_csv("h10.csv", index_col="Date", parse_dates=True).loc[start_date:end_date]',
 'df = prices[[symbol]].dropna().rename(columns={symbol:"Close"}).copy()',
 ]),
 'if len(df)<2: raise ValueError("Choose a range with at least two observed rates.")'
 ].join('\n'))
 const result=await py.runPythonAsync(code)
 if(result!==undefined && result!==null)log(String(result))
 let chart=[]
 if(py.globals.has('equity') && py.runPython('isinstance(equity, pd.Series) and isinstance(equity.index, pd.DatetimeIndex)')){
 try{const points=py.runPython('import json as _json\n_plot=pd.DataFrame({"strategy":equity,"spot":globals().get("benchmark",df.Close/df.Close.iloc[0])}).dropna()\n_plot.iloc[np.unique(np.linspace(0,len(_plot)-1,min(len(_plot),600),dtype=int))].to_json(orient="split",date_format="iso")')
 const {index,data}=JSON.parse(points)
 chart=data.map((v,i)=>[String(index[i]).slice(0,10),...v])}catch{log('Chart unavailable. Use numeric Series with matching dates for equity and benchmark.')}
 }
 postMessage({output:output.slice(0,12000)||'Done. Use print() to display results.',chart})
 }catch(e){postMessage({output:output+String(e).slice(-2400),chart:[]})}
}`
