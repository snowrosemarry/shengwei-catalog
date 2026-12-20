'use strict';
const $=q=>document.querySelector(q);
const $$=q=>[...document.querySelectorAll(q)];
const h=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const lines=v=>h(v).replace(/\n/g,'<br>');
const pad=v=>String(v).padStart(2,'0');
function webUrl(v){
 try{const u=new URL(v);if(/^https?:$/.test(u.protocol)&&!u.username&&!u.password)return u.href}catch{}return '';
}
function asset(v){return /^(?:(?:media|uploads)\/)?[\w.-]+$/.test(v||"")?h(v):''}
const paths={
 download:'M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
 arrow:'M3 12h17m-7-7 7 7-7 7',prev:'m15 5-7 7 7 7',next:'m9 5 7 7-7 7',up:'M12 21V3m-7 7 7-7 7 7',
 close:'M5 5l14 14M5 19 19 5',search:'M17 17l4 4M18.5 10.5a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 list:'M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12',expand:'M3 10V3h7m4 0h7v7m0 4v7h-7m-4 0H3v-7',
 play:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',link:'M14 4h6v6M20 4 8 16M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4'
};
const icon=n=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[n]+'"/>'+(n==='play'?'<path fill="currentColor" stroke="none" d="M10 7.8v8.4l6.6-4.2z"/>':'')+'</svg>';
if(!window.CATALOG){
 document.body.innerHTML='<div class="loaderr">未找到产品数据。请完整解压客户网页包后打开 index.html，或通过“启动手册”进入本机预览。</div>';
 throw new Error('No catalog data');
}
const co=CATALOG.company, products=CATALOG.products.filter(p=>p.visible!==false);
const defaultOrder=['泡豆与制浆','煮浆设备','千张设备','豆腐与豆干','油炸与深加工'];
const priority=c=>defaultOrder.includes(c)?defaultOrder.indexOf(c):99;
const cats=[...new Set(products.map(p=>p.category))].sort((a,b)=>priority(a)-priority(b));
const pdfMode=new URLSearchParams(location.search).get('pdf')==='1';
const hasVideo=p=>asset(p.video)||webUrl(p.videoUrl);
const videoList=[co,...products].filter(hasVideo);
const specRows=p=>[[/^承重/.test(p.capacity)?'承重':/^可装/.test(p.capacity)?'装载量':'产能',p.capacity.replace(/^承重\s*|^可装/,'')],['功率',p.power],['外形尺寸',p.size],['型号与配置',p.model]].filter(a=>a[1]);
const specs=p=>specRows(p).map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+h(value)+'</dd></div>').join('');
const videoTitle=p=>p===co?(co.video==='demo1.mp4'?'泡豆、磨浆与煮浆现场':'企业视频'):p.name;
const featureList=p=>(p.features||'').split('\n').map(s=>s.trim()).filter(Boolean);
const art=(p,kind='')=>'<div class="art '+kind+'" data-img="'+asset(p.photo).split('/').pop()+'"><img src="'+asset(p.photo)+'" alt="'+h(p.name)+'"></div>';
let category='',mode='grid',query='',scene=0;
function showStatus(msg){$('.status').hidden=!msg;$('.status').textContent=msg}
function init(){
 document.title=co.shortName+' · 豆制品加工设备产品手册';
 if(pdfMode){$('#site').remove();$('#pdfbar').hidden=false;document.body.classList.add('printing');return}
 $$('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
 $('.brand strong').textContent=co.shortName;
 $('.brand img').src=asset(co.logo);document.querySelector('link[rel=icon]').href=asset(co.logo);
 const photos=[...new Set([co.cover,co.workshop,products.find(p=>p.id==='ppt23')?.photo].filter(asset))];
 $('.scenes').innerHTML=photos.map((src,i)=>'<img src="'+asset(src)+'" class="'+(i?'':'active')+'" alt="">').join('');
 $('.carousel').hidden=photos.length<2;
 function go(n){
  scene=(n+photos.length)%photos.length;
  $$('.scenes img').forEach((el,i)=>el.classList.toggle('active',scene===i));
  $('#slideIndex').innerHTML='<b>'+pad(scene+1)+'</b><span>/</span>'+pad(photos.length);
 }
 go(0);$('#prev').onclick=()=>go(scene-1);$('#next').onclick=()=>go(scene+1);
 let startX=0;$('.hero').addEventListener('touchstart',e=>{startX=e.changedTouches[0].clientX},{passive:true});
 $('.hero').addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>70)go(scene-Math.sign(dx))});
 $('#watch').hidden=!videoList.length;$('#watch').onclick=()=>playMovie(videoList[0]);
 $('.filters').innerHTML=['',...cats].map((c,i)=>'<button data-cat="'+i+'" aria-pressed="'+(i===0)+'">'+h(c||'全部产品')+'</button>').join('');
 $('.filters').onclick=e=>{const t=e.target.closest('button');if(t){category=cats[Number(t.dataset.cat)-1]||'';render()}};
 $('#search').oninput=e=>{query=e.target.value.trim();render()};
 $('#list').onclick=()=>{mode='list';render()};
 $('#grid').onclick=()=>{mode='grid';render()};
 $('#products').onclick=e=>{
  const t=e.target.closest('[data-pid]');if(t)detail(products.find(p=>p.id===t.dataset.pid));
  if(e.target.closest('.clear')){$('#search').value=category=query='';render()}
 };
 $('#videos').hidden=$('nav a[href="#videos"]').hidden=!videoList.length;
 $('.videos').innerHTML=videoList.map((p,i)=>'<button data-video="'+i+'"><img src="'+asset(p===co?co.cover:p.photo||co.workshop)+'" alt=""><span>'+icon('play')+h(videoTitle(p))+'</span></button>').join('');
 $('.videos').onclick=e=>{const t=e.target.closest('button');if(t)playMovie(videoList[t.dataset.video])};
 const site=webUrl(co.website);
 $('#about').innerHTML='<img alt="生产车间" src="'+asset(co.workshop||co.cover)+'"><div><h2>'+h(co.name)+'</h2><p>'+lines(co.intro)+'</p><div class="contact">'+[h(co.address),co.phone?'<a href="tel:'+h(co.phone.replace(/[^+\d-]/g,''))+'">'+h(co.phone)+'</a>':'',site?'<a href="'+h(site)+'" target="_blank" rel="noopener">公司网站 '+icon('link')+'</a>':''].filter(Boolean).join('')+'</div></div>';
 $('#copyright').textContent='© '+co.name;
 const sections=$$('nav a').filter(a=>!a.hidden);
 function syncNav(){
  let current=sections.filter(a=>$(a.hash).getBoundingClientRect().top<=135).pop()||sections[0];
  if(window.innerHeight+scrollY>=document.body.scrollHeight-8)current=sections.at(-1);
  sections.forEach(a=>a.classList.toggle('current',a===current))
 }
 window.addEventListener('scroll',syncNav,{passive:true});
 const dlg=$('#modal');dlg.onclick=e=>{if(e.target===dlg||e.target.closest('.close'))dlg.close()};
 dlg.onclose=()=>{document.documentElement.classList.remove('locked');dlg.innerHTML=''};
 $('.export').onclick=download;
 if(!window.LOCAL_CATALOG&&!window.PDF_FILE)$('.export span').textContent='导出 PDF';
 if(window.PDF_FILE&&location.protocol==='file:')$('.export').innerHTML=icon('link')+'<span>查看 PDF</span>';
 render();
 if(location.hash)requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView());
}
function render(){
 const norm=v=>String(v).toLowerCase().replace(/\s/g,'').replace(/＃/g,'#').replace(/(\d+)号/g,'$1#').replace(/千瓦/g,'kw').replace(/千张|干张|豆皮/g,'豆腐皮').replace(/[x*]/g,'×');
 const found=products.filter(p=>(!category||p.category===category)&&[p.category,p.name,p.model,p.power,p.size,p.capacity,p.description,p.features].some(v=>norm(v).includes(norm(query))));
 $('#total').textContent='共 '+found.length+' 款';
 $$('.filters button').forEach((el,i)=>el.setAttribute('aria-pressed',(cats[i-1]||'')===category));
 $$('.switch button').forEach(el=>el.setAttribute('aria-pressed',el.id===mode));
 const pictured=mode==='grid'?found.filter(p=>p.photo):[],rows=mode==='list'?found:found.filter(p=>!p.photo);
 let html='';
 if(pictured.length)html='<div class="gallery">'+pictured.map(p=>'<button class="card" data-pid="'+h(p.id)+'">'+art(p)+
  (hasVideo(p)?'<span class="playMark">'+icon('play')+'</span>':'')+
  '<div class="card-body"><div class="titletext">'+h(p.name)+icon('arrow')+'</div><p>'+[p.capacity,p.power].filter(Boolean).map(h).join('<em></em>')+(!p.capacity&&!p.power?h(p.model||p.size||p.category):'')+'</p></div></button>').join('')+'</div>';
 if(rows.length){
  if(pictured.length)html+='<h3 class="other">更多设备规格</h3>';
  html+='<div class="datatable"><div class="tr thead"><span>设备名称</span><span>产能 / 负载</span><span>功率</span><span>外形尺寸</span><span></span></div>'+
   rows.map(p=>'<button class="tr" data-pid="'+h(p.id)+'"><span>'+h(p.name)+(p.model&&!p.name.includes(p.model)?'<small>'+h(p.model)+'</small>':'')+'</span>'+
   [p.capacity,p.power,p.size].map(c=>'<span '+(!c?'class="missing"':'')+'>'+h(c||'—')+'</span>').join('')+icon('next')+'</button>').join('')+'</div>';
 }
 $('#products').innerHTML=html||'<div class="empty">没有找到符合条件的设备<button class="clear">查看全部产品</button></div>';
}
function dialog(content,kind){
 const modal=$('#modal');modal.className=kind;
 modal.innerHTML='<div class="dialog-body"><button class="close" aria-label="关闭">'+icon('close')+'</button>'+content+'</div>';
 if(!modal.open)modal.showModal();modal.scrollTop=0;document.documentElement.classList.add('locked');
}
function detail(p){
 const feature=featureList(p);
 dialog((p.photo?'<div class="productImage">'+art(p,'large')+(p.photoNote?'<small>'+h(p.photoNote)+'</small>':'')+'</div>':'')+
  '<div class="info"><div class="tag">'+h(p.category)+'</div><h2>'+h(p.name)+'</h2>'+(p.description?'<p>'+lines(p.description)+'</p>':'')+
  '<dl>'+specs(p)+'</dl>'+(feature.length?'<ul>'+feature.map(f=>'<li>'+h(f)+'</li>').join('')+'</ul>':'')+
  (hasVideo(p)?'<button class="primary moviebtn">'+icon('play')+'观看运行视频</button>':'')+
  (co.phone?'<a class="call" href="tel:'+h(co.phone.replace(/[^\d+-]/g,''))+'">咨询 '+h(co.phone)+'</a>':'')+'</div>',p.photo?'detail':'brief');
 if(hasVideo(p))$('.moviebtn').onclick=()=>playMovie(p,true);
}
function playMovie(p,back=false){
 const link=webUrl(p.videoUrl);
 dialog('<div class="player"><h3>'+h(videoTitle(p))+'</h3>'+(asset(p.video)?'<video controls autoplay playsinline preload="metadata" src="'+asset(p.video)+'"></video>':'')+
 '<div class="moviefoot">'+(back?'<button class="return">'+icon('prev')+'返回设备详情</button>':'')+(link?'<a href="'+h(link)+'" rel="noopener noreferrer" target="_blank">打开在线视频 '+icon('link')+'</a>':'')+'</div></div>','movie');
 if(back)$('.return').onclick=()=>detail(p);
}
async function download(){
 function save(url){const a=document.createElement('a');a.href=url;a.download=co.shortName+'产品手册.pdf';document.body.append(a);a.click();a.remove()}
 if(window.PDF_FILE&&location.protocol==='file:'){window.open(window.PDF_FILE,'_blank','noopener');return}
 if(window.PDF_FILE)return save(window.PDF_FILE);
 if(window.LOCAL_CATALOG){
  const btn=$('.export');btn.disabled=true;showStatus('正在生成 PDF 手册…');
  try{
   const r=await fetch('/api/book.pdf');if(!r.ok)throw new Error();
   const obj=URL.createObjectURL(await r.blob());save(obj);setTimeout(()=>URL.revokeObjectURL(obj),60000);return
  }catch{ /* 未安装支持的桌面浏览器时改用系统打印。 */ }
  finally{btn.disabled=false;showStatus('')}
 }
 await prepareBook();window.print();
}
init();
