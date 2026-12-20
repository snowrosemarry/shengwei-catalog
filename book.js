// PDF 和网页共用当前可见目录。每张 A4 横向纸包含两个竖向版面。
'use strict';
const companyLink=webUrl(co.website);
function movieURL(p){
 const override=webUrl(p.videoUrl);
 const target=override||(companyLink&&asset(p.video)?new URL(asset(p.video),companyLink.replace(/\/?$/,'/')).href:'');
 if(!target)return '';
 const host=new URL(target).hostname.toLowerCase();
 return /^(localhost|127\.|0\.|\[::1\]|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host)?'':target;
}
function qrLink(link,label='观看视频'){
 if(!link)return '';
 let svg='';
 try{
  const code=new QRCode(-1,0);code.addData(link);code.make();
  const n=code.getModuleCount();let path='';
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(code.isDark(y,x))path+='M'+(x+4)+' '+(y+4)+'h1v1h-1Z';
  svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+(n+8)+' '+(n+8)+'" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path fill="#111820" d="'+path+'"/></svg>';
 }catch(err){console.warn('二维码链接过长，保留可点击网址')}
 return '<a class="qr" href="'+h(link)+'">'+svg+'<span>'+label+'</span></a>';
}
const printLogo=()=>'<img class="plogo" alt="" src="'+asset(co.logo)+'">';
const printImage=(s,cls='')=>s?'<img class="'+cls+'" src="'+asset(s)+'" alt="">':'';
function spread(inside,cls=''){return '<section class="spread '+cls+'">'+inside+'</section>'}
function makeCover(){
 return spread('<div class="coverinfo"><div class="logoTop">'+printLogo()+'<b>'+h(co.shortName)+'</b></div>'+
 '<div class="covermain"><div class="edition"><i></i>2026</div><h1><a href="#toc">豆制品加工设备<br><strong>产品手册</strong></a></h1></div>'+
 '<div class="coverbottom"><div><h4>'+h(co.name)+'</h4>'+[co.phone,co.address].filter(Boolean).map(v=>'<p>'+h(v)+'</p>').join('')+'</div>'+qrLink(companyLink,'在线手册')+'</div></div>'+
 '<div class="coverphoto">'+printImage(co.cover||co.workshop)+'</div>','front');
}
function topBar(tag){
 return '<div class="pbar"><span>'+h(tag)+'</span><div class="hair"></div>'+printLogo()+'</div>';
}
function leaf(body,cls='',id=''){
 return '<article class="leaf '+cls+'" '+(id?'id="'+id+'"':'')+'>'+body+'</article>';
}
function companyPage(){
 return leaf(topBar('公司简介')+'<div class="about-photo">'+printImage(co.workshop||co.cover)+'</div>'+
 '<h2>'+h(co.name)+'</h2><div class="introtext">'+lines(co.intro)+'</div><div class="contactbox"><div>'+
 (co.address?'<p>'+h(co.address)+'</p>':'')+(co.phone?'<b>'+h(co.phone)+'</b>':'')+
 (companyLink?'<a href="'+h(companyLink)+'">'+h(new URL(companyLink).host)+'</a>':'')+'</div>'+qrLink(movieURL(co),'观看视频')+'</div>','introleaf');
}
function thumb(p){
 const key=h(p.photo.split('/').pop().split('.')[0]);
 return '<div class="plate-photo '+key+'">'+printImage(p.photo)+'</div>';
}
function tocPage(groups,pictures,more=false){
 const samples=groups.map(g=>g.list.find(p=>p.photo)).filter(Boolean).slice(0,3);
 const galleryLink=pictures.length&&!more?'<a class="gallery-link" href="#picture-index"><b>产品图录</b><span>'+pictures.length+' 款设备</span><div>'+
   samples.map(thumb).join('')+'</div><i></i></a>':'';
 return leaf(topBar(more?'目录续页':'产品手册')+
 '<div class="tocTitle"><h2>产品目录</h2><span>'+products.length+' 款设备与生产线</span></div><div class="toclist">'+groups.map(g=>
 '<a class="tocrow" href="#part'+g.index+'"><strong>'+pad(g.index+1)+'</strong><div><h3>'+h(g.cat)+'</h3><p>'+h(g.list.slice(0,2).map(p=>p.name).join('、'))+(g.list.length>2?'等':'')+'</p></div><b>'+pad(g.start)+(g.start!==g.end?' – '+pad(g.end):'')+'</b></a>').join('')+
 '</div>'+galleryLink+'<p class="tocnote">设备尺寸按长 × 宽 × 高或直径 × 高标注。不同机型的产能口径可能不同，选型时请确认加工原料、成品规格和配套条件。</p>','tocleaf'+(groups.length>5?' compact-toc':''),'toc'+(more?'more'+groups[0].index:''));
}
const indexId=n=>n?'picture-index-'+n:'picture-index';
const isSeries=p=>(p.photoNote||'').includes('同系列');
function picturePage(items,n,count,groups){
 const nav=(n?'<a href="#'+indexId(n-1)+'">上一页</a>':'')+
  (count>1?'<span>'+pad(n+1)+' / '+pad(count)+'</span>':'')+
  (n<count-1?'<a href="#'+indexId(n+1)+'">下一页</a>':'');
 const grid=items.map(({p,num})=>{
  return '<a class="plate" href="#entry-'+h(p.id)+'">'+thumb(p)+
   '<div class="plate-caption"><b>'+h(p.name)+(isSeries(p)?'<sup>*</sup>':'')+'</b><strong>'+pad(num)+'</strong></div></a>';
 }).join('');
 const cols=items.length>12?5:items.length>6?4:3;
 const rows=Math.max(2,Math.ceil(items.length/cols));
 const quick=items.length<rows*cols&&groups.length<=5?'<div class="plate-spec"><h3>规格速查</h3>'+groups.map(g=>
  '<a href="#part'+g.index+'"><span>'+h(g.cat)+'</span><b>'+pad(g.start)+'</b></a>').join('')+'</div>':'';
 return spread('<div class="gallery" id="'+indexId(n)+'">'+
  '<div class="gallery-head">'+printLogo()+'<h2>产品图录</h2><span>点击图片查看设备详情</span><i></i>'+nav+'<a href="#toc">返回目录</a></div>'+
  '<div class="plates" style="--cols:'+cols+';--rows:'+rows+'">'+grid+quick+'</div>'+
  '<div class="gallery-foot"><span>'+(items.some(({p})=>isSeries(p))?'* 为同系列设备示意图，具体配置以所选机型为准。':'')+'</span>'+
  '<span>红色数字对应手册内页页码</span></div></div>','gallery-spread');
}
function foot(num,index){
 return '<div class="folio"><a href="#toc">返回目录</a>'+
  (index!=null?'<a href="#'+indexId(index)+'">产品图录</a>':'')+
  '<i></i><span>'+h(co.shortName)+'</span><strong>'+pad(num)+'</strong></div>';
}
function detailLeaf(p,num,index){
 const features=featureList(p);
 const key=p.photo.split('/').pop().split('.')[0];
 return leaf(topBar(p.category)+'<div class="leafbody"><h2>'+h(p.name)+'</h2>'+
 '<div class="pimg '+h(key)+'"><div>'+printImage(p.photo)+'</div></div>'+
 (p.photoNote?'<div class="pnote">'+h(p.photoNote)+'</div>':'')+
 '<div class="descrow"><div class="pwords">'+(p.description?'<p>'+lines(p.description)+'</p>':'')+
 (features.length?'<ul>'+features.map(f=>'<li>'+h(f)+'</li>').join('')+'</ul>':'')+'</div>'+qrLink(movieURL(p))+'</div>'+
 (specRows(p).length?'<dl class="pspecs">'+specs(p)+'</dl>':'')+'</div>'+foot(num,index),'detailleaf','entry-'+h(p.id));
}
function summaryLine(p){
 const info=[p.model&&!p.name.replace(/\s/g,'').includes(p.model.replace(/\s/g,''))?p.model:'',p.size].filter(Boolean).join('　');
 const extras=!p.photo?[p.description,...featureList(p)].filter(Boolean).join('　'):(!info ? featureList(p).join('，') : '');
 const name=p.photo?'<a href="#entry-'+h(p.id)+'">'+h(p.name)+'</a>':h(p.name);
 return '<div class="specitem"><div class="specgrid"><b>'+name+'</b><span>'+h(p.capacity||'—')+'</span><span>'+h(p.power||'—')+'</span></div>'+
 (info?'<p>'+h(info)+'</p>':'')+
 (extras||(!p.photo&&movieURL(p))?'<div class="srExtra"><span>'+lines(extras)+'</span>'+(!p.photo?qrLink(movieURL(p)):'')+'</div>':'')+'</div>';
}
function compareLeaf(group,chunk,n,count,num){
 const prefix=topBar('规格速查')+'<div class="leafbody"><div class="catname"><h2>'+h(group.cat)+'</h2>'+
 (count>1?'<small>'+pad(n+1)+' / '+pad(count)+'</small>':'')+'</div>';
 return leaf(prefix+'<div class="measurebox"><div class="specgrid spectitle"><span>设备名称 / 规格</span><span>产能 / 负载</span><span>功率</span></div>'+
  chunk.map(summaryLine).join('')+'</div><div class="pdisclaimer">“—” 表示该参数未列出。设备配置以双方确认的技术方案为准。</div></div>'+foot(num),'summaryleaf '+(chunk.length>=8?'dense':'')+(chunk.length<5?' spacious':''),n===0?'part'+group.index:'');
}
// 单页按预计行数分配。录入长说明或无图视频时自动分组，不在设备中间断页。
function chunkSpecs(list,pictures){
 const scores=list.map(p=>1+Math.max(0,Math.ceil((p.name.length-13)/13))*.56+
  (p.size&&p.model&&(p.model.length+p.size.length>39)?.55:0)+
  (!p.photo?(Math.ceil(((p.description||'').length+(p.features||'').length)/30)*.53+(movieURL(p)?1.45:0)):0));
 let total=scores.reduce((a,b)=>a+b,0);
 let count=Math.min(list.length,Math.ceil(total/9.1));
 if((count+pictures)%2&&count<list.length&&list.length>=4)count++;
 const res=[];let i=0;
 while(i<list.length){
  const target=total/(count-res.length);
  let start=i,weight=0;
  do{weight+=scores[i++]}
  while(i<list.length-(count-res.length-1)&&(res.length===count-1||weight+scores[i]*.5<=target));
  res.push(list.slice(start,i));total-=weight;
 }
 return res;
}
function endLeaf(){
 return leaf(topBar('设备选型')+'<h2>选型前需要确认的事项</h2>'+
 '<div class="endqa">'+['计划加工哪种豆制品？','每小时需要加工多少？','车间能容纳多大的设备？','需要衔接哪些工序？'].map((q,i)=>'<div><b>'+h(q)+'</b><p>'+[
 '请说明产品种类、厚度和含水量要求，便于确定成型工艺。','请区分干豆投入量、豆浆量和成品重量，并注明每日生产时长。','请提供车间长、宽、层高以及进出料口位置。','请说明现有设备、供电、供水、气源和加热条件。'][i]+'</p></div>').join('')+'</div><strong>'+h(co.name)+'</strong>','endleaf');
}
function renderBook(){
 let num=1;
 const pictures=[];
 const pictureCount=products.filter(p=>p.photo).length;
 // 超过一页时平均分配，避免最后一页只有一张图片。
 const sheetCount=Math.ceil(pictureCount/20);
 const perSheet=sheetCount?Math.ceil(pictureCount/sheetCount):20;
 const groups=cats.map((cat,index)=>{
  const list=products.filter(p=>p.category===cat),pics=list.filter(p=>p.photo),g={cat,list,index,start:num};
  const chunks=chunkSpecs(list,pics.length);
  g.pages=chunks.map((part,n)=>compareLeaf(g,part,n,chunks.length,num++));
  for(const p of pics){
   g.pages.push(detailLeaf(p,num,Math.floor(pictures.length/perSheet)));
   pictures.push({p,num:num++});
  }
  g.end=num-1;return g
 });
 const leaves=[companyPage()];
 for(let i=0;i<Math.max(groups.length,1);i+=6)leaves.push(tocPage(groups.slice(i,i+6),pictures,i>0));
 const content=groups.flatMap(g=>g.pages);
 if(leaves.length%2)leaves.push(endLeaf());
 if(content.length%2)content.push(endLeaf());
 let out=makeCover();
 for(let i=0;i<leaves.length;i+=2)out+=spread(leaves[i]+leaves[i+1]);
 for(let i=0;i<sheetCount;i++)out+=picturePage(pictures.slice(i*perSheet,(i+1)*perSheet),i,sheetCount,groups);
 for(let i=0;i<content.length;i+=2)out+=spread(content[i]+content[i+1]);
 $('#book').innerHTML=out;
}
function fitPrint(){
 for(const title of $$('#book .plate-caption b')){
   for(let size=9.5;size>=7&&title.scrollWidth>title.clientWidth+1;size-=.5)title.style.fontSize=size+'pt';
   if(title.scrollWidth>title.clientWidth+1)title.classList.add('wrap-title');
 }
 for(const el of $$('#book .leafbody')){
   const host=el.parentElement;
   for(let pass=1;pass<=7&&el.scrollHeight>el.clientHeight+1;pass++){
    host.style.setProperty('--pf',String(1-pass*.055));
    host.style.setProperty('--air',String(1-pass*.1))
   }
 }
}
function buildPrintable(){
 if(!$('#book').childElementCount)renderBook();
 fitPrint();
}
async function prepareBook(){
 document.body.classList.add('preparing');
 buildPrintable();
 await document.fonts.ready;
 await Promise.all($$('#book img').map(i=>i.decode().catch(()=>{})));
 fitPrint();
 document.body.classList.remove('preparing');
}
window.addEventListener('beforeprint',buildPrintable);
if(pdfMode)prepareBook();
