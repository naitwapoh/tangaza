const $=id=>document.getElementById(id)
const looks=[
['Zanzibar Coast','Pwani ya Zanzibar','#fff1db','Airy Zanzibar beach, ivory sand, turquoise ocean, effortless resort styling, soft morning sun'],
['Dar Street','Mitaa ya Dar','#d8ff67','Dar es Salaam street style, brutalist concrete, low angle, cool muted shadows'],
['Crimson Studio','Studio Nyekundu','#ffdad0','Scarlet seamless studio, directional beauty dish light, confident formal pose'],
['Stone Town','Mji Mkongwe','#ffd284','Stone Town courtyard, limestone arches, patterned sunlight through palms, golden hour']]
const canvas=$('art'),ctx=canvas.getContext('2d'),editor=$('editor'),sample=new Image()
let photo=null,sw=false,look=0,x=.5,y=.5,drag=null
const tr=(en,ki)=>sw?ki:en
const names=['Coastal Edit','Urban Form','Red Edition','Island Edit']
function cards(){
 $('cards').replaceChildren();$('choices').replaceChildren()
 looks.forEach((l,i)=>{
 for(const gallery of [true,false]){
 const b=document.createElement('button')
 b.title=l[+sw];b.setAttribute('aria-label',b.title)
 b.style.setProperty('--pos',(i%2?'100%':'0%')+' '+(i>1?'100%':'0%'))
 if(gallery){b.className='card';b.innerHTML='<b>'+b.title+'</b><span>↗</span>';b.onclick=()=>edit(i)}
 else b.onclick=()=>select(i)
 $(gallery?'cards':'choices').append(b)
 }
 })
}
function select(i){
 if(!photo&&(!$('title').value||names.includes($('title').value)))$('title').value=names[i]
 if(!photo&&look!==i)clearMask();look=i;[...$('choices').children].forEach((b,j)=>{b.classList.toggle('on',i===j);b.setAttribute('aria-pressed',i===j)})
 render()
}
function edit(i=look){select(i);if(!editor.open)editor.showModal()}
$('lang').onclick=()=>{
 sw=!sw;document.documentElement.lang=sw?'sw':'en'
 document.querySelectorAll('[data-sw]').forEach(e=>{e.dataset.en??=e.textContent;e.textContent=sw?e.dataset.sw:e.dataset.en})
 $('lang').textContent=sw?'◎ EN':'◎ SW';cards();select(look)
}
function choose(){$('file').click()}
async function loadPhoto(f){
 if(!f)return
 const url=URL.createObjectURL(f)
 try{
 if(!['image/jpeg','image/webp','image/png'].includes(f.type)||f.size>15*1024*1024)throw Error()
 const p=new Image();p.src=url;await p.decode()
 if(!photo){$('title').value='';$('price').value='';$('contact').value=''}
 clearMask();photo=p;x=y=.5;$('zoom').value=100;edit()
 }catch{alert(tr('Choose a valid JPG, PNG or WebP up to 15 MB.','Chagua JPG, PNG au WebP hadi MB 15.'))}
 finally{URL.revokeObjectURL(url);$('file').value=''}
}
$('file').onchange=e=>loadPhoto(e.target.files[0])
document.ondragover=e=>{e.preventDefault();$('hero').classList.add('drag')}
document.ondragleave=()=>$('hero').classList.remove('drag')
document.ondrop=e=>{e.preventDefault();document.ondragleave();loadPhoto(e.dataTransfer.files[0])}
function render(){
 const img=photo||sample,w=1080,h=+$('format').value,l=looks[look],accent=l[2],name=$('title').value.trim()
 canvas.height=h
 if(!img.naturalWidth)return
 let iw=img.naturalWidth/(photo?1:2),ih=img.naturalHeight/(photo?1:2)
 let k=Math.max(w/iw,h/ih)*$('zoom').value/100
 let dw=w/k,dh=h/k
 ctx.fillStyle='#26221d';ctx.fillRect(0,0,w,h)
 ctx.drawImage(img,(photo?0:look%2*iw)+x*(iw-dw),(photo?0:Math.floor(look/2)*ih)+y*(ih-dh),dw,dh,0,0,w,h)
 if(mask)backdrop(iw,ih,dw,dh,w,h);let shade=ctx.createLinearGradient(0,h*.46,0,h)
 shade.addColorStop(0,'transparent');shade.addColorStop(1,'rgba(0,0,0,.92)')
 ctx.fillStyle=shade;ctx.fillRect(0,0,w,h)
 const mid=look%2===0,px=mid?w/2:64,base=h-(h===1920?200:75)
 ctx.textAlign=mid?'center':'left'
 ctx.fillStyle=accent;ctx.font=['italic 116px Georgia','900 110px Arial','108px Georgia','bold 100px Georgia'][look]
 ctx.fillText(mid?name:name.toUpperCase(),px,base-128,950)
 ctx.fillStyle='white';ctx.font='bold 54px Arial'
 let val=Number($('price').value)
 if(val)ctx.fillText('TSh '+val.toLocaleString('en-US'),px,base-52,940)
 ctx.font='34px Arial';ctx.fillText($('contact').value,px,base+7,940)
 $('promptBox').value='Create a '+({1080:'1:1',1350:'4:5',1920:'9:16'})[h]+' editorial fashion photograph for '+(name||'my collection')+'. Use my attached garment photo as the exact reference. Show the garment on an adult Tanzanian fashion model. Preserve the cut, colour, print, seams and fabric. '+l[3]+'. Natural skin texture, realistic folds, show the complete garment. Leave space below for the price. Do not add text, watermarks or accessories covering the piece.'
}
$('price').oninput=e=>e.target.value=e.target.value.replace(/\D/g,'')
editor.oninput=render
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,x,y]}
canvas.onpointermove=e=>{
 if(!drag)return
 const clamp=n=>Math.max(0,Math.min(1,n))
 x=clamp(drag[2]-(e.clientX-drag[0])/canvas.clientWidth*2)
 y=clamp(drag[3]-(e.clientY-drag[1])/canvas.clientHeight*2);render()
}
canvas.onlostpointercapture=()=>drag=null
$('save').onclick=()=>{
 let a=document.createElement('a');a.download='Tangaza-'+canvas.height+'.jpg';a.href=canvas.toDataURL('image/jpeg',.94);a.click()
}
$('copy').onclick=async()=>{
 let field=$('promptBox');field.select()
 try{await navigator.clipboard.writeText(field.value);$('copy').textContent=tr('Copied!','Imenakiliwa!')}
 catch{$('copy').textContent=tr('Select and copy above','Nakili maandishi hapo juu')}
 setTimeout(()=>$('copy').textContent=tr('Copy prompt','Nakili'),1800)
}
sample.onload=render;sample.src='looks.jpg'
cards();select(0)
let net,mask=null,version=0
function clearMask(){
 version++;mask=null
 $('ai').textContent=tr('✦ AI • Replace portrait background','✦ AI • Badili mandhari ya picha ya mtu')
 $('status').textContent=tr('For photos of a person wearing the garment.','Kwa picha ya mtu aliyevaa vazi.')
}
$('ai').onclick=async()=>{
 if(mask){clearMask();render();return}
 const v=version,button=$('ai'),status=$('status')
 button.disabled=true;status.textContent=tr('Detecting subject on this device…','AI inachambua picha kwenye kifaa hiki…')
 try{
 if(!net){net=new SelfieSegmentation({locateFile:f=>'ai/'+f});net.setOptions({modelSelection:0})}
 const img=photo||sample,iw=img.naturalWidth/(photo?1:2),ih=img.naturalHeight/(photo?1:2)
 const input=document.createElement('canvas'),scale=Math.min(1,1400/Math.max(iw,ih))
 input.width=Math.round(iw*scale);input.height=Math.round(ih*scale)
 input.getContext('2d').drawImage(img,photo?0:look%2*iw,photo?0:Math.floor(look/2)*ih,iw,ih,0,0,input.width,input.height)
 let found=false
 net.onResults(r=>{
 if(version!==v)return
 let m=document.createElement('canvas');m.width=input.width;m.height=input.height
 let g=m.getContext('2d');g.drawImage(r.segmentationMask,0,0,m.width,m.height)
 const a=g.getImageData(0,0,m.width,m.height).data
 let count=0;for(let j=3;j<a.length;j+=100)if(a[j]>128)count++
 if(count<a.length/4000)return
 mask=m;found=true
 })
 await net.send({image:input})
 if(v!==version)return
 if(!found){status.textContent=tr('No person found. Try a clearer portrait.','Mtu hakuonekana. Jaribu picha nyingine.');return}
 button.textContent=tr('Restore original background','Rudisha mandhari ya awali')
 status.textContent=tr('Check edges before exporting.','Kagua kingo kabla ya kupakua.');render()
 }catch(e){net=null;console.error(e);status.textContent=tr('AI unavailable. Use a WebGL browser over HTTP or HTTPS.','AI haipatikani. Tumia kivinjari cha WebGL kupitia HTTP au HTTPS.')}
 finally{button.disabled=false}
}
function backdrop(iw,ih,dw,dh,w,h){
 ctx.globalCompositeOperation='destination-in'
 ctx.drawImage(mask,x*(iw-dw)*mask.width/iw,y*(ih-dh)*mask.height/ih,dw*mask.width/iw,dh*mask.height/ih,0,0,w,h)
 ctx.globalCompositeOperation='destination-over'
 const colors=[['#baf2ed','#147f93'],['#b8b9ac','#363931'],['#fe5041','#670311'],['#f9c995','#87401a']][look]
 const g=ctx.createRadialGradient(w*.35,h*.25,0,w*.35,h*.25,h*.85)
 g.addColorStop(0,colors[0]);g.addColorStop(1,colors[1]);ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
 ctx.globalCompositeOperation='source-over'
}

