'use client'
import {useEffect,useMemo,useRef,useState} from 'react'
import {BookA,X} from 'lucide-react'
import {conceptsFor,glossary,searchTerms,type ConceptSource,type Term} from '@/lib/quantdesk/glossary'
import {curriculum} from '@/lib/quantdesk/curriculum'
import './quantdesk.css'

export function ConceptButton({title,open}:{title:string,open:()=>void}){
 return <button type="button" className="icon conceptBtn" title="Concepts and formulas" aria-label={'Concepts and formulas for '+title} onClick={open}><BookA size={17}/></button>
}
function Entry({t,open,module}:{t:Term,open?:boolean,module:(id:string)=>void}){
 return <details className="term" open={open}><summary><strong>{t.term}</strong><small>{t.area}</small></summary>
 <p>{t.meaning}</p>{t.formula&&<code>{t.formula}</code>}{t.watch&&<p><strong>Watch out</strong> · {t.watch}</p>}
 {t.modules.map(id=><button type="button" className="link" key={id} onClick={()=>module(id)}>Module · {curriculum.find(m=>m.id===id)!.title}</button>)}</details>
}
/** source is null when opened from the header. query presets the search. */
export function ConceptDrawer({source,query='',close,module}:{source:ConceptSource|null,query?:string,close:()=>void,module:(id:string)=>void}){
 const ref=useRef<HTMLDialogElement>(null)
 const [q,search]=useState(query)
 useEffect(()=>{const d=ref.current!;d.showModal();return ()=>d.close()},[])
 const related=useMemo(()=>source&&conceptsFor(source),[source])
 const found=q.trim()?searchTerms(q):glossary.filter(t=>!related?.terms.includes(t))
 return <dialog ref={ref} className="drawer" aria-label="Concept glossary" onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===ref.current)close()}}><section>
 <div className="row"><h2>Concepts and formulas</h2><button type="button" className="icon" aria-label="Close" onClick={close}><X/></button></div>
 <input type="search" aria-label="Search concepts" placeholder="Search concepts, e.g. Sharpe" value={q} onChange={e=>search(e.target.value)}/>
 {!q.trim()&&source&&related&&related.terms.length>0&&<div className="termGroup"><small>{related.exact?'In “'+source.title+'”':'Basics for '+source.area}</small>{related.terms.map((t,i)=><Entry key={t.id} t={t} open={i===0} module={module}/>)}</div>}
 <div className="termGroup"><small role="status">{q.trim()?found.length+(found.length===1?' match':' matches'):related?.terms.length?'All other concepts':'All concepts'}</small>{found.map(t=><Entry key={t.id} t={t} open={!!q.trim()&&found.length===1} module={module}/>)}{!found.length&&<p>No matches. Try a shorter word.</p>}</div>
 </section></dialog>
}
