import {getChatGPTUser} from '../../chatgpt-auth'
import {getDb} from '@/db'
import {desks} from '@/db/schema'
import {eq,and} from 'drizzle-orm'
export const dynamic='force-dynamic'
async function identity(){
 const u=await getChatGPTUser()
 return u?.userId || null
}
export async function GET(){
 const owner=await identity()
 if(!owner)return new Response(null,{status:401})
 const row=await getDb().select().from(desks).where(eq(desks.owner,owner)).get()
 return Response.json({version:row?.version||0,data:row?JSON.parse(row.data):null},{headers:{'Cache-Control':'no-store'}})
}
export async function PUT(request:Request){
 const owner=await identity()
 if(!owner)return new Response(null,{status:401})
 if(request.headers.get('content-type')!=='application/json')return new Response(null,{status:415})
 const {data:desk,version:v}=await request.json() as any
 if(!Number.isInteger(v)||!Array.isArray(desk?.rows)||!desk.settings)return new Response(null,{status:400})
 const data=JSON.stringify(desk)
 if(new TextEncoder().encode(data).length>1800000)return new Response(null,{status:413})
 const db=getDb(),version=v+1
 const changed=v===0?await db.insert(desks).values({owner,version,data}).onConflictDoNothing().returning({version:desks.version}).get():await db.update(desks).set({data,version}).where(and(eq(desks.owner,owner),eq(desks.version,v))).returning({version:desks.version}).get()
 if(!changed)return new Response(null,{status:409})
 return Response.json({version})
}
