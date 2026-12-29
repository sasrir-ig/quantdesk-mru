export const groups=[
 {name:'Indian stocks',symbols:['RELIANCE.NS','TCS.NS','INFY.NS','HDFCBANK.NS','ICICIBANK.NS','SBIN.NS','ITC.NS','BHARTIARTL.NS','WIPRO.NS','LT.NS']},
 {name:'Nifty 50',symbols:['^NSEI']},
 {name:'US stocks',symbols:['AAPL','MSFT','NVDA','TSLA','AMZN','GOOGL','META','AMD','JPM','SPY']},
 {name:'Crypto',symbols:['BTC-USD','ETH-USD','SOL-USD','XRP-USD','DOGE-USD','ADA-USD','LTC-USD','AVAX-USD']}
]
export const isCrypto=(s:string)=>s.endsWith('-USD')
export const isIndia=(s:string)=>s.endsWith('.NS')||s==='^NSEI'
export const symbolOK=(s:string)=>s==='^NSEI'||/^[A-Z0-9][A-Z0-9&-]{0,19}\.NS$/.test(s)||/^[A-Z][A-Z0-9]{0,9}(-[AB]|-USD)?$/.test(s)
export const display=(s:string)=>s==='^NSEI'?'Nifty 50':s.replace('.NS','').replace('-USD','/USD')
export type Bar=[string,number,number,number,number,number|null,number]
export type Quote={symbol:string,currency:string,price:number,stamp:number,source:string,start:number,end:number,previous?:number}
export type Market={quote:Quote,bars:Bar[]}
type Session={start:number,end:number}
type Series=(number|null)[]
/** The parts of Yahoo Finance's chart response that the app reads. */
export type YahooChart={chart:{result:{timestamp:number[],
 meta:{symbol:string,currency:string,regularMarketPrice:number,regularMarketTime:number,previousClose?:number,exchangeTimezoneName?:string,currentTradingPeriod?:{regular?:Session}},
 indicators:{quote:{open:Series,high:Series,low:Series,close:Series,volume?:Series}[],adjclose?:{adjclose:Series}[]}}[]}}
export function normalize(raw:YahooChart,symbol:string,history:boolean,now=Date.now()):Market{
 const r=raw.chart.result[0],m=r.meta,p=m.currentTradingPeriod?.regular
 const stamp=Number(m.regularMarketTime)*1000
 if(m.symbol.toUpperCase()!==symbol||m.currency!==(isIndia(symbol)?'INR':'USD')||!(m.regularMarketPrice>0)||!stamp||stamp>now+120000)throw Error('Bad quote')
 const quote:Quote={symbol,currency:m.currency,price:m.regularMarketPrice,stamp,source:'Yahoo Finance',start:(p?.start||0)*1000,end:(p?.end||0)*1000,previous:m.previousClose}
 const bars:Bar[]=[]
 if(history){
 const format=new Intl.DateTimeFormat('sv-SE',{timeZone:m.exchangeTimezoneName||'UTC',year:'numeric',month:'2-digit',day:'2-digit'})
 const q=r.indicators.quote[0],adj=r.indicators.adjclose?.[0]?.adjclose
 const today=format.format(now)
 for(const [i,sec] of r.timestamp.entries()){
 const d=format.format(sec*1000)
 if(d>today||d===today&&(isCrypto(symbol)||!quote.end||now<quote.end+1200000))continue
 const [open,high,low,close]=[q.open[i],q.high[i],q.low[i],q.close[i]]
 if(!open||!high||!low||!close||![open,high,low,close].every(v=>Number.isFinite(v)&&v>0))continue
 const row:Bar=[d,open,high,low,close,q.volume?.[i]??null,adj?.[i]||close]
 if(bars.at(-1)?.[0]===d)bars.pop()
 bars.push(row)
 }
 if(bars.length<2)throw Error('No history')
 }
 return {quote,bars}
}
export function csvFor(bars:Bar[]){
 return ['Date,Open,High,Low,Close,Volume,AdjClose',...bars.map(b=>b.join(','))].join('\n')
}
export const rate=(p:number)=>p.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:p<1?8:4})
