// Tarayıcıdaki yapay zekâ ajanlarına (WebMCP) site araması sunar.
(()=>{
const context=navigator.modelContext||document.modelContext
if(!context?.registerTool)return
const normalize=s=>s.replace(/[İIı]/g,'i').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘]/g,"'")
const reply=data=>({content:[{type:'text',text:typeof data==='string'?data:JSON.stringify(data)}]})
let index
const load=()=>index??=fetch('/kc-v26/icerik.json').then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()}).catch(e=>{index=undefined;throw e})
const tools=[{
 ...{"name":"search_content","title":"Sitede ara","description":"Search kursatca.com (Turkish) for lessons for grades 5-12 in Social Studies and History, interactive 3D projects, games and articles. Returns titles and URLs. Omit query and give a grade to list that grade.","inputSchema":{"type":"object","properties":{"query":{"type":"string","maxLength":200,"description":"Search words, in Turkish. Example: Lozan"},"grade":{"type":"integer","minimum":5,"maximum":12,"description":"School grade, 5 to 12"}}}},
 annotations:{readOnlyHint:true},
 async execute({query='',grade}={}){
  const words=normalize(String(query)).split(/\s+/).filter(Boolean)
  const found=(await load()).filter(i=>(!grade||i.grade===Number(grade))&&words.every(w=>i.key.includes(w)))
  return reply({total:found.length,results:found.slice(0,40).map(({key,...i})=>i)})
 }
},{
 name:'open_page',
 title:'Sayfayı aç',
 description:'Open a kursatca.com page in this tab, using a URL returned by search_content.',
 inputSchema:{type:'object',properties:{url:{type:'string',description:'A kursatca.com page URL'}},required:['url']},
 async execute({url}){
  const target=new URL(url,location.origin)
  if(target.origin!==location.origin)return {...reply('Only pages on '+location.origin+' can be opened.'),isError:true}
  setTimeout(()=>location.assign(target.href),50)
  return reply('Opening '+target.href)
 }
}]
for(const tool of tools)try{Promise.resolve(context.registerTool(tool)).catch(console.warn)}catch(e){console.warn(e)}
})()
