import {writeFileSync} from 'node:fs'
let cells=[],repos=7
if(process.argv.includes('--snapshot')){
  const rows=['52:2','46:7 47:22','47:22 48:24 50:18 51:2','45:12 48:90 50:12','45:12 48:10 49:14 51:21','43:2 45:10 49:18 50:3 51:13','40:7 45:6 48:18']
  rows.forEach((s,y)=>s.split(' ').forEach(p=>{let [x,n]=p.split(':').map(Number);cells.push({x,y,n})}))
}else{
 const query='query { user(login:"Rtre0"){ repositories(privacy:PUBLIC,ownerAffiliations:[OWNER]){totalCount} contributionsCollection{contributionCalendar{weeks{contributionDays{weekday contributionCount}}}}}}'
 const response=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:'Bearer '+process.env.GH_TOKEN,'Content-Type':'application/json'},body:JSON.stringify({query})})
 const {data,errors}=await response.json()
 if(errors||!data?.user)throw Error(JSON.stringify(errors))
 repos=data.user.repositories.totalCount
 data.user.contributionsCollection.contributionCalendar.weeks.forEach((w,x)=>w.contributionDays.forEach(d=>{if(d.contributionCount)cells.push({x,y:d.weekday,n:d.contributionCount})}))
}
const total=cells.reduce((a,c)=>a+c.n,0)
console.log(repos,total,cells.length)
const save=(name,h,body)=>writeFileSync('assets/'+name+'.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 '+h+'" width="900" height="'+h+'"><rect width="900" height="'+h+'" rx="16" fill="#0b1221"/><g font-family="monospace">'+body+'</g></svg>')
let art=''
;[[repos,'PUBLIC REPOS'],[total,'CONTRIBUTIONS'],[cells.length,'ACTIVE DAYS']].forEach(([v,label],i)=>{
 let x=150+i*300
 art+='<g text-anchor="middle"><text x="'+x+'" y="53" fill="#67e8f9" font-size="38" font-weight="bold">'+v+'</text><text x="'+x+'" y="82" font-size="16" fill="#c2cce8">'+label+'</text></g>'
})
let path=[],timing={}
for(let x=52;x>=0;x--)for(let j=0;j<7;j++){
 let y=x%2?6-j:j
 timing[x+','+y]=path.length
 path.push((28+x*16)+' '+(112+y*16))
}
for(let x=0;x<53;x++)for(let y=0;y<7;y++){
 const n=cells.find(c=>c.x===x&&c.y===y)?.n||0
 const color=n>20?'#a5f3fc':n>10?'#22d3ee':n>4?'#0891b2':n?'#386284':'#1d2a41'
 art+='<rect x="'+(28+x*16)+'" y="'+(112+y*16)+'" width="12" height="12" rx="3" fill="'+color+'">'
 if(n)art+='<animate attributeName="fill" calcMode="discrete" values="'+color+';#1d2a41;'+color+'" keyTimes="0;'+((timing[x+','+y]+1)/400)+';0.98" dur="20s" repeatCount="indefinite"/>'
 art+='</rect>'
}
for(let i=6;i>=0;i--){
 const pts=[...Array(i+1).fill('900 112'),...path,...Array(29-i).fill('-30 208')]
 art+='<rect x="0" y="0" width="13" height="13" rx="4" fill="'+(i?'#a78bfa':'#fef08a')+'" opacity="'+(1-i*.1)+'"><animateTransform attributeName="transform" type="translate" values="'+pts.join(';')+'" dur="20s" repeatCount="indefinite"/></rect>'
}
save('activity',252,art)
save('hello',105,'<text x="28" y="65" textLength="328" lengthAdjust="spacingAndGlyphs" font-size="34" fill="#67e8f9">&gt;&gt;&gt; <tspan fill="#f8fafc">import Rtre0</tspan></text><rect y="20" width="900" height="65" fill="#0b1221"><animate attributeName="x" calcMode="discrete" values="110;110;130;151;171;192;212;233;253;274;294;315;335;360;360;360;360;360;360;360" dur="5s" repeatCount="indefinite"/></rect><rect width="4" height="38" y="35" fill="#a78bfa"><animate attributeName="x" calcMode="discrete" values="110;110;130;151;171;192;212;233;253;274;294;315;335;360;360;360;360;360;360;360" dur="5s" repeatCount="indefinite"/></rect>')

