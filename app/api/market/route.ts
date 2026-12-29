import {normalize,isCrypto,symbolOK,type Quote,type YahooChart} from '../../market'
export const dynamic='force-dynamic'
async function get<T>(url:string):Promise<T>{
 const r=await fetch(url,{headers:{Accept:'application/json','User-Agent':'QuantDesk/1.0 (personal research; educational market viewer)'},signal:AbortSignal.timeout(8500),redirect:'manual'})
 if(!r.ok)throw Error('Upstream '+r.status)
 return await r.json() as T
}
const send=(data:unknown)=>Response.json(data,{headers:{'Cache-Control':'private, no-store'}})
export async function GET(req:Request){
 // Only this app's own pages may use the proxy from a browser.
 if(req.headers.get('sec-fetch-site')==='cross-site')return new Response(null,{status:403})
 const params=new URL(req.url).searchParams
 const symbol=params.get('symbol')||'',history=params.get('history')==='1'
 if(!symbolOK(symbol))return new Response(null,{status:400})
 const id=encodeURIComponent(symbol)
 if(isCrypto(symbol)&&!history){
 try{
 const q=await get<{price:string,time:string}>('https://api.exchange.coinbase.com/products/'+id+'/ticker')
 const quote:Quote={symbol,currency:'USD',price:+q.price,stamp:Date.parse(q.time),source:'Coinbase',start:0,end:0}
 if(quote.price>0&&quote.stamp&&quote.stamp<Date.now()+120000)return send({quote,bars:[]})
 }catch(err){console.warn('feed',String(err))}
 }
 try{
 const data=await get<YahooChart>('https://query1.finance.yahoo.com/v8/finance/chart/'+id+(history?'?interval=1d&range=5y':'?interval=1m&range=1d'))
 return send(normalize(data,symbol,history))
 }catch(err){console.warn('market',String(err))
 if(isCrypto(symbol)&&history)try{
 const rows=await get<number[][]>('https://api.exchange.coinbase.com/products/'+id+'/candles?granularity=86400')
 const bars=rows.filter(r=>r[0]*1000+86400000<=Date.now()).reverse().map(([t,l,h,o,c,v])=>[new Date(t*1000).toISOString().slice(0,10),o,h,l,c,v,c])
 if(bars.length>2)return send({bars,quote:null,origin:'Coinbase'})
 }catch(err){console.warn('feed',String(err))}
 return Response.json({error:'No current data. Verify this symbol or refresh later.'},{status:503})
 }
}
