'use client'
import type {KeyboardEvent,ReactNode} from 'react'
import type {LucideIcon} from 'lucide-react'

export function Tabs({label,tabs,value,change}:{label:string,tabs:readonly string[],value:string,change:(v:string)=>void}){
 function move(e:KeyboardEvent<HTMLDivElement>){
 const at=tabs.indexOf(value),to=({ArrowRight:at+1,ArrowLeft:at-1,Home:0,End:tabs.length-1} as Record<string,number>)[e.key]
 if(to===undefined)return
 e.preventDefault()
 const i=(to+tabs.length)%tabs.length
 change(tabs[i]);(e.currentTarget.children[i] as HTMLElement).focus()
 }
 return <div className="tabs" role="tablist" aria-label={label} onKeyDown={move}>{tabs.map(t=><button type="button" role="tab" key={t} aria-selected={t===value} tabIndex={t===value?0:-1} onClick={()=>change(t)}>{t}</button>)}</div>
}
export function Empty({icon:Icon,title,children,action}:{icon:LucideIcon,title:string,children?:ReactNode,action?:ReactNode}){
 return <div className="empty"><Icon/><h3>{title}</h3>{children&&<p>{children}</p>}{action}</div>
}
