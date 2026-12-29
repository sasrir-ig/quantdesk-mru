'use client'
import {useRef,useState,useEffect} from 'react'
let library:Promise<string>|undefined
// Run each snippet in a fresh worker in an opaque-origin frame. No network or desk access.
const frameSource=`<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:; connect-src 'none'"><script>
onmessage=e=>{
 if(e.source!==parent)return
 const url=URL.createObjectURL(new Blob([e.data.runtime],{type:'text/javascript'}))
 const w=new Worker(url)
 const finish=x=>{w.terminate();URL.revokeObjectURL(url);parent.postMessage(String(x).slice(0,6000),'*')}
 w.onmessage=e=>finish(e.data)
 w.onerror=e=>finish(e.message||'Unable to start Python')
 setTimeout(()=>finish('Time limit reached. Reduce the loop count.'),6000)
 w.postMessage(e.data.code)
}
<\/script>`
const run=`
self.onmessage=function(e){
 let out=''
 Sk.configure({__future__:Sk.python3,execLimit:3500,output:s=>{if(out.length<6000)out+=s},read:p=>{
 if(!Sk.builtinFiles.files[p])throw Error('Module unavailable in this lab')
 return Sk.builtinFiles.files[p]}})
 Sk.misceval.asyncToPromise(()=>Sk.importMainWithBody('<lab>',false,e.data,true)).then(()=>postMessage(out||'Completed without output. Use print() to display results.'),e=>postMessage(out+String(e)))
}`
export function Python({code}:{code:string}){
 const [result,set]=useState(''),[busy,lock]=useState(false)
 const holder=useRef<HTMLDivElement>(null)
 const stop=useRef(()=>{})
 useEffect(()=>()=>stop.current(),[])
 async function start(){
 lock(true);set('Starting Python…')
 try{
 library??=Promise.all(['/skulpt.min.js','/skulpt-stdlib.js'].map(async url=>{const r=await fetch(url);if(!r.ok)throw Error();return r.text()})).then(s=>s.join('\n')+'\n'+run)
 const runtime=await library
 if(!holder.current)return
 const f=document.createElement('iframe')
 f.setAttribute('sandbox','allow-scripts');f.hidden=true;f.title='Isolated Python session'
 function finish(s:string){stop.current();lock(false);set(s)}
 function receive(e:MessageEvent){if(e.source===f.contentWindow&&typeof e.data==='string')finish(e.data.slice(0,6000))}
 const timer=setTimeout(()=>finish('Time limit reached. Try a smaller input.'),8500)
 stop.current=()=>{clearTimeout(timer);window.removeEventListener('message',receive);f.remove()}
 window.addEventListener('message',receive)
 f.onload=()=>f.contentWindow?.postMessage({runtime,code},'*')
 f.srcdoc=frameSource;holder.current.appendChild(f)
 }catch{library=undefined;lock(false);set('Could not load the built-in Python lab. Retry when connected.')}
 }
 return <div className="pyLab"><div ref={holder}/><button className="soft" type="button" disabled={busy||!code.trim()} onClick={start}>{busy?'Running…':'▷ Run Python'}</button>{result&&<pre role="status">{result}</pre>}</div>
}
