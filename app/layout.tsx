import type {Metadata,Viewport} from 'next'
import './tokens.css'
import './globals.css'
export const metadata:Metadata={title:'QuantDesk • Quant trading workspace',description:'Plan study sessions, measure progress and document quant research.',icons:'/favicon.svg'}
export const viewport:Viewport={themeColor:'#f7f8f8'}
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
