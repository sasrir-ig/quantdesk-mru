'use client'
import {useRef,useState,type ChangeEvent} from 'react'
import {Download,Upload} from 'lucide-react'
import type {Desk} from './model'
import {exportState,parseImport,updateState,type ImportedState} from '@/lib/quantdesk/storage'

type Props={desk:Desk,version:number,today:string,saving:boolean,warning:string,changed:()=>void,restore:(d:Desk)=>Promise<boolean|undefined>}
export function Backup({desk,version,today,saving,warning,changed,restore}:Props){
 const [file,setFile]=useState<ImportedState&{name:string}>(),[error,setError]=useState(''),[message,setMessage]=useState('')
 const picker=useRef<HTMLInputElement>(null)
 function download(label=''){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([exportState(desk,version)],{type:'application/json'}))
 a.download='QuantDesk-'+label+today+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)
 }
 async function choose(e:ChangeEvent<HTMLInputElement>){
 const input=e.target,picked=input.files?.[0]
 setError('');setMessage('');setFile(undefined)
 if(!picked)return
 try{setFile({...parseImport(await picked.text()),name:picked.name})}
 catch(err){setError(err instanceof Error?err.message:'Could not read this file.')}
 input.value=''
 }
 async function apply(){
 if(!file)return
 const {state,legacy}=file
 download('before-import-')
 // Save the workspace first. If the server refuses it, local progress stays as it was.
 if(state.desk&&!await restore(state.desk))return
 const saved=legacy?{ok:true,warning:''}:updateState(()=>({profile:state.profile,intakeSkippedAt:state.intakeSkippedAt,curriculum:state.curriculum}))
 changed();setFile(undefined)
 if(saved.ok)setMessage('Import complete.');else setError((state.desk?'Workspace restored, but profile and curriculum progress were not. ':'')+saved.warning)
 }
 return <div>
 <div className="row"><div><h3>Export workspace</h3><p>Download your records, profile and curriculum progress as JSON.</p></div><button onClick={()=>download()} className="border"><Download/>Export</button></div>
 <hr/>
 <div className="row"><div><h3>Import workspace</h3><p>Restore a QuantDesk export. Older exports work too.</p></div><button className="border" style={{flexShrink:0}} disabled={saving} onClick={()=>picker.current?.click()}><Upload/>Choose file</button><input ref={picker} type="file" accept=".json,application/json" aria-label="QuantDesk export file" hidden onChange={choose}/></div>
 {file&&<div role="status"><p><strong>{file.name}</strong> · {file.state.desk?file.state.desk.rows.length+' records':'No workspace records'}{file.legacy?' · Older export':' · '+Object.keys(file.state.curriculum).length+' modules with progress'}</p>
 <p className="over">{file.state.desk?'This replaces your current workspace.':'Your current records stay in place.'}{file.legacy?' Your profile and curriculum progress stay in place.':' This replaces your profile and curriculum progress.'} A backup of your current data downloads first.</p>
 <div className="cluster" style={{marginTop:12}}><button className="border" disabled={saving} onClick={()=>setFile(undefined)}>Cancel</button><button className="danger" disabled={saving} onClick={apply}>{saving?'Importing…':'Back up and import'}</button></div></div>}
 {message&&<p role="status">{message}</p>}
 {(error||warning)&&<p className="over" role="alert">{error||warning}</p>}
 </div>
}
