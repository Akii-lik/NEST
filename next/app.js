import {eventPanel,bindCalendarClick,signal,setCalendar} from "./events.js?v=2";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const main=$("#main"),views=["home","game","ai","collection","tools"];
const escape=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safeURL=s=>{try{const u=new URL(s);return /^https?:$/.test(u.protocol)?u.href:""}catch{return ""}};
const nowDay=()=>{const d=new Date;return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")};
const dateLabel=d=>new Intl.DateTimeFormat("zh-CN",{month:"long",day:"numeric",weekday:"short"}).format(d);
$("#today").textContent=dateLabel(new Date());
function toast(msg){const t=$("#toast");t.textContent=msg;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>t.hidden=true,3400)}
function get(k,v){try{return JSON.parse(localStorage.getItem("nest-next-"+k))??v}catch{return v}}
function set(k,v){try{localStorage.setItem("nest-next-"+k,JSON.stringify(v));return true}catch{toast("本地设置保存失败");return false}}
const dbReady=new Promise((resolve,reject)=>{const req=indexedDB.open("nest-next-local",1);req.onupgradeneeded=()=>{req.result.createObjectStore("captures",{keyPath:"id"})};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});
dbReady.catch(()=>toast("浏览器拒绝本地存储，收集功能可能不可用。"));
async function dbOp(mode,fn){const db=await dbReady;return new Promise((res,rej)=>{const tx=db.transaction("captures",mode),req=fn(tx.objectStore("captures"));tx.oncomplete=()=>res(req.result);tx.onerror=()=>rej(tx.error||req.error);tx.onabort=()=>rej(tx.error||Error("未保存"))})}
const all=()=>dbOp("readonly",s=>s.getAll());
const save=x=>dbOp("readwrite",s=>s.put(x));
const remove=id=>dbOp("readwrite",s=>s.delete(id));
let saved=[],objectURLs=[],view="home",generation=0,news={sources:[]},newsLoading=true;
const objectURL=b=>{const u=URL.createObjectURL(b);objectURLs.push(u);return u};
const freshId=()=>crypto.randomUUID?.()||String(Date.now())+Math.random();
const itemBase=(kind,title)=>({id:freshId(),kind,title,date:nowDay(),time:Date.now()});
const foot='<footer>NEST NEXT · 轻轻收集，不用打卡。<br>预览新增内容仅保存在当前浏览器，旧版数据不动。<a href="../"> 返回旧版 ↗</a></footer>';
const head=(tag,title,desc)=>'<header class="page-title"><span class="tiny">'+tag+'</span><h1>'+title+'</h1><p>'+desc+'</p></header>';
const section=(t,d="")=>'<div class="section-head"><div><h2>'+t+'</h2>'+(d?'<p>'+d+'</p>':"")+'</div></div>';
const tile=(a,cls,icon,title,desc)=>'<button class="tile '+cls+'" data-action="'+a+'"><span class="arrow">↗</span><i>'+icon+'</i><h3>'+title+'</h3><p>'+desc+'</p></button>';
const monster='<div class="monster" aria-hidden="true"><i class="eye left"></i><i class="eye right"></i><i class="mouth"></i><i class="cheek left"></i><i class="cheek right"></i></div>';
const sources=[
 {key:"yy",name:"燕云十六声",icon:"燕",link:"https://www.yysls.cn/m/news/"},
 {key:"idv",name:"第五人格",icon:"庄",link:"https://www.sina.cn/media/6140485374"},
 {key:"steam",name:"Steam 特惠",icon:"S",link:"https://store.steampowered.com/search/?specials=1"},
 {key:"ns",name:"Nintendo",icon:"N",link:"https://www.nintendo.com/"}
];
const gameLinks=()=>'<div class="game-links">'+sources.map(s=>'<a class="game-link" target="_blank" rel="noopener noreferrer" href="'+s.link+'"><b>'+s.icon+'</b>'+s.name+' ↗</a>').join("")+'</div>';
const moods=[["🌙","静静"],["☁️","有点累"],["🍵","还不错"],["🌱","有动力"],["✸","开心"]];
function moodHTML(){const mood=get("mood",{});return '<div class="panel"><h2>今天是什么心情？</h2><p>点一下就好，不要求写日记。</p><div class="mood-row">'+moods.map(([e,t])=>'<button class="mood '+(mood[nowDay()]===t?"selected":"")+'" data-mood="'+t+'"><span>'+e+'</span>'+t+'</button>').join("")+'</div></div>'}
function newsHTML(home=false){if(newsLoading)return '<div class="panel"><p>正在收集公开资讯…</p></div>';const rows=[];
 for(const s of sources){const data=news.sources?.find(x=>x.key===s.key);if(data?.items?.length){for(const n of data.items.slice(0,home?1:6))if(safeURL(n.url))rows.push('<a class="news-row" href="'+escape(safeURL(n.url))+'" target="_blank" rel="noopener noreferrer"><span class="news-icon '+s.key+'">'+s.icon+'</span><span><strong>'+escape(n.title)+'</strong>'+(n.signal||signal(n.title)?'<span class="news-signal">'+escape(n.signal||signal(n.title))+'</span>':"")+(n.dateHint?'<span class="date-hint">原文提到：'+escape(n.dateHint)+'</span>':"")+'<small>'+s.name+' · '+escape(n.date||"")+'</small></span><b>↗</b></a>')}else if((!home&&s.key!=="ns")||s.key==="steam")rows.push('<a class="news-row" href="'+s.link+'" target="_blank" rel="noopener noreferrer"><span class="news-icon '+s.key+'">'+s.icon+'</span><span><strong>打开 '+s.name+' 官方资讯</strong><small>'+(s.key==="steam"?"查看官方折扣，无需录入游戏":"暂未抓取到内容")+'</small></span><b>↗</b></a>')}
 return (rows.length?'<div class="news-rows">'+rows.join("")+'</div>':'<div class="panel"><p>暂时未获取到更新，可通过快捷入口查看原站。</p></div>')+'<p class="section-note">公开资讯 · 最近刷新 '+escape(news.updated||"暂无")+'。燕云官网、网易第五人格官方账号镜像、Steam RSS；以原文为准。</p>';
}
function shelf(items,kind){if(!items.length)return '<div class="empty"><b>✦</b>这里不用填资料。直接'+(kind==="ai"?"导入角色卡":"丢进图片 / 链接")+'就好。</div>';
 return items.map(x=>'<article class="saved '+(x.kind==="photo"?"polaroid":"")+'">'+(x.preview?'<img class="'+(x.kind==="ai"?"ai-cover":"")+'" alt="" src="'+escape(objectURL(x.preview))+'">':'<div class="placeholder">'+(x.kind==="ai"?"❋":x.kind==="link"?"↗":"✎")+'</div>')+'<h3>'+escape(x.title)+'</h3><div class="meta">'+escape(x.date)+(x.kind==="ai"&&x.identified?" · 已识别角色":"")+'</div>'+(x.description?'<p class="description">'+escape(x.description)+'</p>':"")+'<div class="controls">'+(x.url?'<a class="quiet" href="'+escape(safeURL(x.url))+'" target="_blank" rel="noopener noreferrer">打开 ↗</a>':"")+(x.blob?'<button class="quiet" data-download="'+x.id+'">原文件 ↓</button>':"")+(x.kind==="photo"?'<button class="quiet" data-polaroid="'+x.id+'">拍立得 ↓</button>':"")+'<button class="quiet" data-delete="'+x.id+'">移除</button></div></article>').join("")}
function home(){return '<section class="hero"><div class="hero-copy"><span class="tiny">YOUR LITTLE UNIVERSE</span><h1>今天也来<br>小窝待一会儿。</h1><p>不是工作台，是喜欢的东西在这里等你。</p></div>'+monster+'<span class="spark">✦</span></section>'+
 section("随手收集","不用建档，不用分类")+'<div class="grid triple">'+tile("photo","pink","▣","丢张照片","相册 → 拍立得收藏")+tile("card","lav","❋","导入角色","PNG / JSON 自动识别")+tile("text","yellow","✎","塞个链接","文字、网址，一次收好")+'</div>'+
 eventPanel(true)+section("兴趣雷达","不用你维护，直接看动态")+newsHTML(true)+'<div class="controls"><button class="quiet" data-action="game">更多游戏动态 ↗</button></div>'+
 section("小窝工具")+'<div class="grid">'+tile("game","green","✳","今天玩什么","随机决定，省去纠结")+tile("tools","blue","✧","奇怪小工具","专注计时 / COS 清单 / 心情")+'<a class="tile lav" href="create.html"><span class="arrow">↗</span><i>✎</i><h3>创作工坊</h3><p>自介条、COS 拼图、拍立得相框</p></a></div>'+
 section("我的口袋","刚刚收进来的小事")+'<div class="shelf">'+shelf([...saved].sort((a,b)=>b.time-a.time).slice(0,3),"collection")+'</div>'+foot}
const gameChoices=["燕云十六声","第五人格","Nintendo Switch","Steam 游戏"];
let gameResult="还没决定";
function game(){return head("PLAYROOM","玩乐雷达","更新、入口和小小的随机决定，不需要输入游戏库。")+gameLinks()+eventPanel()+section("最新动向","每4小时自动收集公开资讯；失败保留上次内容")+newsHTML()+
 section("选择困难症治疗仪")+'<div class="panel"><p>想玩点什么？让小窝替你抽签。</p><div class="chosen" id="gameResult">'+escape(gameResult)+'</div><button class="primary" data-action="pick">✳ 帮我选一个</button></div>'+foot}
function ai(){return head("CHARACTER POCKET","角色卡图鉴","酒馆、Mufy 导出的常见 PNG 或 JSON 直接选文件，不用重新抄名字。")+'<button class="tile lav capture-callout" style="width:100%" data-action="card"><span class="big">❋</span><h2>＋ 批量导入角色卡</h2><p>自动读取常见 SillyTavern 卡片格式；其他卡片按文件名保存。全程本机处理。</p></button>'+section("我的角色 "+saved.filter(x=>x.kind==="ai").length)+'<div class="shelf">'+shelf(saved.filter(x=>x.kind==="ai").sort((a,b)=>b.time-a.time),"ai")+'</div>'+foot}
function collection(){return head("POCKET","碎片口袋","收集就好，整理以后再说。名字和日期自动生成。")+'<div class="grid">'+tile("photo","pink","▣","相册 / 拍立得","选照片自动收藏，还能下载白边照片")+tile("text","yellow","✎","文字 / 链接","粘贴后直接收藏")+'</div>'+section("我的收藏 "+saved.filter(x=>x.kind!=="ai").length)+'<div class="shelf">'+shelf(saved.filter(x=>x.kind!=="ai").sort((a,b)=>b.time-a.time),"collection")+'</div>'+foot}
const cosItems=["角色参考图 / 设定","服装与鞋袜","假发 / 发型","妆造与美瞳","道具与配饰","拍摄时间 / 地点","修图与返图"];
let timer=get("timer",{end:0,remaining:1500});
function seconds(){return timer.end?Math.max(0,Math.ceil((timer.end-Date.now())/1000)):timer.remaining}
function tick(){const t=seconds();const el=$("#timer");if(el)el.textContent=String(Math.floor(t/60)).padStart(2,"0")+":"+String(t%60).padStart(2,"0");if(timer.end&&t===0){timer={end:0,remaining:1500};set("timer",timer);toast("专注时间到啦，休息一会儿。");if(view==="tools")render()}}
setInterval(tick,500);
function tools(){const checklist=get("cos-check",{});return head("LITTLE TOOLS","奇怪小工具箱","打开就能用，不用为工具再做一套资料。")+'<a class="tile lav studio-entrance" href="create.html"><span class="arrow">↗</span><i>✎</i><h2>创作工坊</h2><p>自介条、COS 拼图、拍立得相框 · 直接导出图片</p></a><div class="grid tools-grid"><div class="panel"><h2>✧ 专注一下</h2><p>25 分钟。切换页面回来计时仍在。</p><div class="timer" id="timer">25:00</div><div class="controls"><button class="primary" data-action="timer">'+(timer.end?"暂停":"开始")+'</button><button class="quiet" data-action="resetTimer">重置</button></div></div>'+moodHTML()+'<div class="panel"><h2>✿ COS 出门前</h2><p>已经为你准备了常用清单，点一下就完成。</p>'+cosItems.map((x,i)=>'<label class="check"><input type="checkbox" data-cos="'+i+'" '+(checklist[i]?"checked":"")+'> '+x+'</label>').join("")+'<button class="quiet" data-action="resetCos">重置清单</button></div><div class="panel"><h2>☁ 本地小窝</h2><p>这份预览的新增资料存储在本机浏览器，不会上传。旧版记录仍在原入口。</p><div class="controls"><a href="../" class="quiet">打开旧版 ↗</a><button class="quiet" data-action="export">导出新收藏</button></div><p class="section-note">导出 JSON 含原始文件编码，请私下保存。正式迁移功能待方向确定后完善。</p></div></div>'+foot}
function render(){generation++;for(const u of objectURLs)URL.revokeObjectURL(u);objectURLs=[];
 main.innerHTML=({home,game,ai,collection,tools}[view])();$$("[data-view]").forEach(b=>{b.classList.toggle("active",b.dataset.view===view);b.setAttribute("aria-current",b.dataset.view===view?"page":"false")});tick()}
function navigate(v){view=views.includes(v)?v:"home";if(location.hash!=="#"+view)history.replaceState(null,"","#"+view);render();window.scrollTo(0,0)}
async function refresh(){try{saved=await all();render()}catch{toast("无法读取本地收藏")}}
let fetchingNews=false;
async function getNews(){
 if(fetchingNews)return;fetchingNews=true;
 const remote="https://raw.githubusercontent.com/Akii-lik/NEST/main/next/news.json";
 for(const url of [remote,"./news.json"]){try{const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),5000);let data;try{const r=await fetch(url,{cache:"no-store",signal:controller.signal});if(!r.ok)throw Error("not ready");data=await r.json()}finally{clearTimeout(timeout)}if(!Array.isArray(data.sources))throw Error("invalid");news=data;break}catch{}}
 setCalendar(news);fetchingNews=false;newsLoading=false;if(view==="home"||view==="game")render()
}
function decodeCard(raw){const decode=new TextDecoder("utf-8");let obj;
 if(raw[0]===137&&raw[1]===80&&raw[2]===78&&raw[3]===71){const dv=new DataView(raw.buffer,raw.byteOffset,raw.byteLength);let p=8;while(p+12<=raw.length){const len=dv.getUint32(p);if(len>raw.length-p-12)break;const kind=decode.decode(raw.subarray(p+4,p+8));if(kind==="tEXt"){const chunk=raw.subarray(p+8,p+8+len),i=chunk.indexOf(0),key=decode.decode(chunk.subarray(0,i));if(i>=0&&["chara","ccv3"].includes(key)){try{const b64=decode.decode(chunk.subarray(i+1));const bytes=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));obj=JSON.parse(decode.decode(bytes))}catch{}}}p+=len+12}}
 else{try{obj=JSON.parse(decode.decode(raw))}catch{}}
 const d=obj?.data&&typeof obj.data==="object"?obj.data:obj;
 return d&&typeof d.name==="string"&&d.name.trim()?{title:d.name.trim().slice(0,150),description:String(d.description||d.personality||"").slice(0,250),identified:true}:{identified:false}
}
async function imagePreview(file,max=1000){const url=URL.createObjectURL(file);try{const img=new Image();await new Promise((res,rej)=>{img.onload=res;img.onerror=()=>rej(Error("此图片格式无法预览"));img.src=url});const scale=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(img.naturalWidth*scale));c.height=Math.max(1,Math.round(img.naturalHeight*scale));const ctx=c.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);return await new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(Error("无法生成预览")),"image/jpeg",.83))}finally{URL.revokeObjectURL(url)}}
async function addFiles(files,kind){let n=0,skipped=0;for(const f of files){try{if(f.size>20*1024*1024)throw Error("文件大于20MB");let obj=itemBase(kind,kind==="photo"?"日常碎片 · "+nowDay():f.name.replace(/\.[^.]+$/,""));obj.blob=f;obj.filename=f.name;if(kind==="photo"){obj.preview=await imagePreview(f);obj.title="拍立得 · "+nowDay()}else{if(!/\.(png|json)$/i.test(f.name))throw Error("只接受PNG/JSON");Object.assign(obj,decodeCard(new Uint8Array(await f.arrayBuffer())));if(/\.png$/i.test(f.name)){try{obj.preview=await imagePreview(f,600)}catch{}}}await save(obj);n++}catch{skipped++}}
 await refresh();toast("已收进 "+n+" 件"+(skipped?"，"+skipped+" 件未能导入":""))}
function download(blob,name){const a=document.createElement("a"),u=URL.createObjectURL(blob);a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)}
async function polaroid(x){const url=URL.createObjectURL(x.preview);try{const im=new Image();await new Promise((res,rej)=>{im.onload=res;im.onerror=rej;im.src=url});const c=document.createElement("canvas"),w=1080,h=1320; c.width=w;c.height=h;const ctx=c.getContext("2d");ctx.fillStyle="#fffdf5";ctx.fillRect(0,0,w,h);const fit=Math.min(920/im.naturalWidth,1000/im.naturalHeight),iw=im.naturalWidth*fit,ih=im.naturalHeight*fit;ctx.drawImage(im,(w-iw)/2,64+(1000-ih)/2,iw,ih);ctx.fillStyle="#79746d";ctx.font="42px sans-serif";ctx.textAlign="center";ctx.fillText(x.date,w/2,1170);ctx.font="24px sans-serif";ctx.fillText("NEST  ·  little memories",w/2,1220);const blob=await new Promise(res=>c.toBlob(res,"image/jpeg",.93));download(blob,"NEST-polaroid-"+x.date+".jpg")}finally{URL.revokeObjectURL(url)}}
const asData=b=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(b)});
async function exportData(){try{const items=[];for(const x of saved){const y={...x};for(const k of ["blob","preview"])if(x[k])y[k]=await asData(x[k]);items.push(y)}download(new Blob([JSON.stringify({version:"next-preview",items,moods:get("mood",{}),cos:get("cos-check",{})})],{type:"application/json"}),"NEST-next-"+nowDay()+".json");toast("备份已准备好")}catch{toast("导出失败，请逐个下载原文件")}}
$("#photoInput").onchange=e=>{const fs=[...e.target.files];e.target.value="";if(fs.length){navigate("collection");toast("正在整理照片…");addFiles(fs,"photo")}};
$("#cardInput").onchange=e=>{const fs=[...e.target.files];e.target.value="";if(fs.length){navigate("ai");toast("正在识别角色卡…");addFiles(fs,"ai")}};
$("#closeCapture").onclick=()=>$("#capture").close();
$("#captureForm").onsubmit=async e=>{e.preventDefault();const s=$("#captureText").value.trim();if(!s)return;const url=safeURL(s),x=itemBase(url?"link":"note",url?new URL(url).hostname:s.slice(0,45));if(url)x.url=url;else x.description=s;try{await save(x);$("#captureText").value="";$("#capture").close();await refresh();toast("已收进口袋")}catch{toast("未能保存，请重试")}};
document.addEventListener("click",e=>bindCalendarClick(e,render));
document.addEventListener("click",async e=>{const t=e.target.closest("button");if(!t)return;if(t.dataset.view)navigate(t.dataset.view);
 const a=t.dataset.action;if(a==="photo")$("#photoInput").click();else if(a==="card")$("#cardInput").click();else if(a==="text")$("#capture").showModal();else if(views.includes(a))navigate(a);
 else if(a==="pick"){gameResult=gameChoices[Math.floor(Math.random()*gameChoices.length)];$("#gameResult").textContent=gameResult+"！"}
 else if(a==="timer"){timer=timer.end?{end:0,remaining:seconds()||1500}:{end:Date.now()+(timer.remaining||1500)*1000,remaining:timer.remaining};set("timer",timer);render()}
 else if(a==="resetTimer"){timer={end:0,remaining:1500};set("timer",timer);render()}
 else if(a==="resetCos"){if(confirm("重置 COS 清单？")){set("cos-check",{});render()}}
 else if(a==="export")exportData();
 if(t.dataset.mood){set("mood",{...get("mood",{}),[nowDay()]:t.dataset.mood});render();toast("心情已记下")}
 const id=t.dataset.download||t.dataset.polaroid||t.dataset.delete,x=saved.find(v=>v.id===id);
 if(x&&t.dataset.download)download(x.blob,x.filename||x.title);
 if(x&&t.dataset.polaroid){try{await polaroid(x)}catch{toast("照片生成失败")}}
 if(x&&t.dataset.delete&&confirm("移除这件收藏？")){try{await remove(x.id);await refresh();toast("已移除")}catch{toast("删除失败")}}
});
document.addEventListener("change",e=>{const el=e.target;if(el.dataset.cos!==undefined)set("cos-check",{...get("cos-check",{}),[el.dataset.cos]:el.checked})});
window.addEventListener("hashchange",()=>navigate(location.hash.slice(1)));
navigate(location.hash.slice(1));refresh();getNews();
// Refresh an open tab as well as a newly opened page.
setInterval(()=>{if(!document.hidden)getNews()},300000);
setInterval(()=>{if(!document.hidden&&(view==="home"||view==="game"))render()},60000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)getNews()});

