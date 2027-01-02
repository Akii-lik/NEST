const $=(s,root=document)=>root.querySelector(s);
const $$=(s,root=document)=>[...root.querySelectorAll(s)];
const pageContent=$("#pageContent"), homeMarkup=pageContent.innerHTML;
const pages={
 home:{name:"Home",icon:"⌂",title:"我的小窝"},
 game:{name:"Game room",icon:"✳",title:"游戏角落",class:"game-card",desc:"收藏游戏，记录进度、配装和游戏里的小事。",fields:[["title","游戏名称","text"],["platform","平台","select",["燕云十六声","第五人格","Nintendo Switch","Steam","其他"]],["status","状态","select",["想玩","在玩","已通关","暂搁"]],["note","进度 / 配装 / 随记","textarea"],["url","攻略链接（可选）","url"]]},
 cosplay:{name:"Cos room",icon:"✿",title:"COS 手帐",class:"cos-card",desc:"从想出的角色，到服装、道具和出片。",fields:[["title","角色 / 企划名称","text"],["series","作品","text"],["status","进度","select",["灵感","准备中","已齐备","已拍摄"]],["date","计划日期","date"],["note","服装、妆造、道具清单","textarea"],["url","参考链接（可选）","url"]]},
 ai:{name:"AI room",icon:"◇",title:"角色档案馆",class:"ai-card",desc:"只归档角色设定、卡片与世界书，不提供 AI 聊天。",fields:[["title","角色 / 资料名称","text"],["platform","平台","select",["酒馆 / SillyTavern","Mufy","其他"]],["status","类型","select",["角色卡","世界书","提示词","其他资料"]],["note","设定、标签或备注","textarea"],["url","来源链接（可选）","url"],["file","角色卡或资料（JSON / PNG / TXT / PDF，最多 1MB）","file"]]},
 collection:{name:"Collection",icon:"▧",title:"碎片收藏夹",class:"collection-card",desc:"接住那些想留住的小东西，也给拍立得留一块位置。",fields:[["title","收藏名称","text"],["status","类别","select",["灵感","链接","图片","拍立得","文章","其他"]],["date","记录日期","date"],["note","为什么想留下它？","textarea"],["url","链接（可选）","url"],["photo","图片（可选，自动缩小保存）","image"]]},
 life:{name:"Life room",icon:"☼",title:"生活小日记",class:"life-card",desc:"愿望、计划、日记与日常琐碎。",fields:[["title","记录名称","text"],["status","类型","select",["日记","计划","愿望","清单","备忘"]],["date","日期","date"],["note","内容","textarea"]]},
 system:{name:"System",icon:"⚙",title:"小窝设置"}
};
const rooms=Object.keys(pages).filter(p=>pages[p].fields);
const key="nest-m2-data";
function read(k,fallback){try{let raw=localStorage.getItem(k);return raw===null?fallback:JSON.parse(raw)}catch{return fallback}}
const blank=()=>Object.fromEntries(rooms.map(r=>[r,[]]));
let records=read(key,blank());
if(!records||typeof records!=="object")records=blank();
for(const p of rooms)if(!Array.isArray(records[p]))records[p]=[];
let todos=read("nest-todos",[]);if(!Array.isArray(todos))todos=[];
let prefs=read("nest-prefs",{name:"My NEST"});if(!prefs||typeof prefs!=="object")prefs={name:"My NEST"};
const id=()=>globalThis.crypto?.randomUUID?.()||Date.now()+"-"+Math.random().toString(36).slice(2);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const matches=(obj,q)=>!q||Object.values(obj).some(v=>typeof v==="string"&&!v.startsWith("data:")&&v.toLocaleLowerCase().includes(q));
const safeURL=s=>{try{const u=new URL(s);return ["http:","https:"].includes(u.protocol)?u.href:""}catch{return ""}};
const photoOK=s=>typeof s==="string"&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s);
const attachmentOK=x=>x&&typeof x.name==="string"&&typeof x.data==="string"&&/^data:[^,;]*;base64,[A-Za-z0-9+/=]+$/.test(x.data)&&x.data.length<1500000;
function notice(s){const toast=$("#nestToast");toast.textContent=s;toast.hidden=false;clearTimeout(notice.timer);notice.timer=setTimeout(()=>toast.hidden=true,4200)}
function persist(next){try{localStorage.setItem(key,JSON.stringify(next));records=next;return true}catch{notice("保存失败：浏览器存储可能已满。先导出备份，或减少图片。");return false}}
function saveTodos(next){try{localStorage.setItem("nest-todos",JSON.stringify(next));todos=next;return true}catch{notice("待办未保存，浏览器存储空间不足。");return false}}
function savePrefs(next){try{localStorage.setItem("nest-prefs",JSON.stringify(next));prefs=next;applyName();return true}catch{notice("设置未保存。");return false}}
function applyName(){const name=String(prefs.name||"My NEST");$(".profile-mini strong").textContent=name;$(".avatar").textContent=Array.from(name)[0]||"N";$(".top-avatar").textContent=Array.from(name)[0]||"N"}
let current="home",filter="",query="";
const search=$("#globalSearch");
function closeMenu(){$("#sidebar").classList.remove("open");$("#sidebarScrim").classList.remove("show");$("#menuToggle").setAttribute("aria-expanded","false")}
function navigate(p,{retain=false}={}){
 current=Object.hasOwn(pages,p)?p:"home"; if(!retain){query="";filter="";search.value=""}
 $$(".nav-item[data-page]").forEach(el=>{const on=el.dataset.page===current;el.classList.toggle("active",on);el.setAttribute("aria-current",on?"page":"false")});
 $("#breadcrumbCurrent").textContent=pages[current].name;document.title=pages[current].name+" — NEST";
 if(current==="home")renderHome();else if(current==="system")renderSystem();else renderRoom();
 if(location.hash!=="#"+current)history.replaceState(null,"","#"+current);closeMenu();window.scrollTo(0,0);
}
const footer='<footer class="page-footer"><span>NEST <i>✳</i> A LITTLE SPACE OF YOUR OWN</span><span>为喜欢的事情留一点位置。</span></footer>';
function renderHome(){
 pageContent.innerHTML=homeMarkup;
 const now=new Date();$("#todayDate").textContent=new Intl.DateTimeFormat("zh-CN",{month:"short",day:"numeric"}).format(now);$("#todayWeekday").textContent=new Intl.DateTimeFormat("zh-CN",{weekday:"long"}).format(now);
 $(".welcome-row h1").textContent=prefs.name&&prefs.name!=="My NEST"?prefs.name+"，欢迎回来":"欢迎回到小窝。";
 $(".welcome-row .subheading").textContent="今天也有很多值得喜欢的小事。";
 $(".hero-text h2").innerHTML="收藏日常碎片。<br><em>Make room for the things you love.</em>";
 $(".hero-text p").textContent="游戏、角色、灵感、生活，在这里慢慢收集。";
 $(".hero-text .text-link").textContent="去看看我的收藏 ↗";
 $$(".module-card").forEach(card=>{const p=card.dataset.page;card.querySelector("small").textContent=pages[p].title+" · "+records[p].length+" 条";card.hidden=!!query&&!matches({...pages[p],title:pages[p].title},query)&&!records[p].some(x=>matches(x,query))});
 $("#todoInput").placeholder="加一件小事…";$(".panel-heading h3").textContent="今天的小待办";
 drawTodos();
 $("#todoForm").addEventListener("submit",e=>{e.preventDefault();const text=$("#todoInput").value.trim();if(text&&saveTodos([{id:id(),text,done:false},...todos])){$("#todoInput").value="";drawTodos()}});
 $("#todoList").addEventListener("change",e=>{if(e.target.matches(".todo-check")&&saveTodos(todos.map(t=>String(t.id)===e.target.closest("li").dataset.id?{...t,done:e.target.checked}:t)))drawTodos()});
 $("#todoList").addEventListener("click",e=>{if(e.target.matches(".todo-delete")&&confirm("删除这条待办？")&&saveTodos(todos.filter(t=>String(t.id)!==e.target.closest("li").dataset.id)))drawTodos()});
 const recent=rooms.flatMap(p=>records[p].map(x=>({...x,room:p}))).sort((a,b)=>(b.updated||0)-(a.updated||0)).slice(0,4);
 const wrap=document.createElement("section");wrap.className="panel recent-panel";wrap.innerHTML='<div class="panel-heading"><div><span class="section-kicker">RECENT FRAGMENTS</span><h3>最近收藏的小事</h3></div><span class="tiny-spark">✦</span></div>';
 const relevant=query?rooms.flatMap(p=>records[p].filter(x=>matches(x,query)).map(x=>({...x,room:p}))):recent;
 if(relevant.length)relevant.forEach(x=>{const b=document.createElement("button");b.className="shortcut-row";b.dataset.page=x.room;b.innerHTML='<span class="shortcut-icon '+pages[x.room].class+'">'+pages[x.room].icon+'</span><span><strong>'+esc(x.title)+'</strong><small>'+pages[x.room].title+'</small></span><b>↗</b>';wrap.append(b)});else wrap.innerHTML+='<p class="nest-muted">'+(query?"没有匹配的记录。":"还没有记录，去任意房间收集第一件小事吧。")+'</p>';
 $(".bottom-grid").after(wrap);
}
function drawTodos(){$("#todoCount").textContent=todos.filter(t=>t.done).length+" / "+todos.length;$("#todoList").innerHTML=todos.length?todos.map(t=>'<li data-id="'+esc(t.id)+'" class="'+(t.done?"done":"")+'"><input class="todo-check" type="checkbox" '+(t.done?"checked":"")+' aria-label="完成待办"><span>'+esc(t.text)+'</span><button class="todo-delete" aria-label="删除待办">×</button></li>').join(""):'<li class="empty-todo">今天还没有待办，慢慢来。</li>'}
function renderRoom(){
 const p=current,m=pages[p],all=records[p],statuses=m.fields.find(f=>f[0]==="status")?.[3]||[];
 pageContent.innerHTML='<div class="room-head '+m.class+'"><div><span class="section-kicker">NEST / '+m.name.toUpperCase()+'</span><h1>'+m.title+' <span>'+m.icon+'</span></h1><p>'+m.desc+'</p></div><button class="nest-primary" id="addRecord">＋ 新记录</button></div><div class="room-toolbar"><div class="filter-row">'+["",...statuses].map(s=>'<button class="filter-pill '+(filter===s?"selected":"")+'" data-filter="'+esc(s)+'">'+esc(s||"全部")+'</button>').join("")+'</div><span class="nest-muted">'+all.length+' 条记录</span></div><div class="record-grid" id="records"></div>'+footer;
 $("#addRecord").onclick=()=>editRecord(p);$$("[data-filter]").forEach(b=>b.onclick=()=>{filter=b.dataset.filter;renderRoom()});
 const items=all.filter(x=>(!filter||x.status===filter)&&matches(x,query)).sort((a,b)=>(b.updated||0)-(a.updated||0));
 $("#records").innerHTML=items.length?items.map(x=>'<article class="record-card '+(p==="collection"&&x.status==="拍立得"?"polaroid":"")+'">'+(photoOK(x.photo)?'<img class="record-photo" alt="'+esc(x.title)+'" src="'+esc(x.photo)+'">':"")+'<div class="record-top"><span class="record-tag">'+esc(x.status||m.name)+'</span><span class="nest-muted">'+esc(x.date||"")+'</span></div><h2>'+esc(x.title)+'</h2><p class="nest-muted">'+esc(x.platform||x.series||"")+'</p>'+(x.note?'<p class="record-note">'+esc(x.note)+'</p>':"")+'<div class="record-links">'+(safeURL(x.url)?'<a href="'+esc(safeURL(x.url))+'" target="_blank" rel="noopener noreferrer">↗ 打开链接</a>':"")+(attachmentOK(x.file)?'<button data-download="'+esc(x.id)+'">↓ '+esc(x.file.name)+'</button>':"")+'</div><div class="record-actions"><button data-edit="'+esc(x.id)+'">编辑</button><button data-delete="'+esc(x.id)+'" class="danger">删除</button></div></article>').join(""):'<div class="empty-room"><span>'+m.icon+'</span><h3>'+(filter||query?"没有符合条件的记录":"这里还是空的")+'</h3><p>喜欢的小事，一件一件存起来。</p><button class="nest-primary" id="emptyAdd">＋ 添加记录</button></div>';
 $("#emptyAdd")?.addEventListener("click",()=>editRecord(p));
 $$("[data-edit]").forEach(b=>b.onclick=()=>editRecord(p,all.find(x=>x.id===b.dataset.edit)));
 $$("[data-delete]").forEach(b=>b.onclick=()=>{if(confirm("确定删除这条记录？")&&persist({...records,[p]:all.filter(x=>x.id!==b.dataset.delete)})){notice("已删除");renderRoom()}});
 $$("[data-download]").forEach(b=>b.onclick=()=>{const a=all.find(x=>x.id===b.dataset.download)?.file;if(attachmentOK(a))download(dataBlob(a.data),a.name)});
}
function fileData(file){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file)})}
async function smallPhoto(file){if(file.size>15000000)throw Error("图片超过 15MB");const src=await fileData(file);const img=new Image();await new Promise((res,rej)=>{img.onload=res;img.onerror=()=>rej(Error("图片格式不支持，请使用 JPG 或 PNG"));img.src=src});const c=document.createElement("canvas"),scale=Math.min(1,900/Math.max(img.width,img.height));c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));const ctx=c.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);return c.toDataURL("image/jpeg",.7)}
function editRecord(p,old={}){
 const dialog=$("#recordDialog"),form=$("#recordForm"),m=pages[p];
 $("#dialogTitle").textContent=old.id?"编辑记录":"收集一件小事";
 $("#recordFields").innerHTML=m.fields.map(([k,label,type,options])=>{
 let control='';const value=old[k]??"";
 if(type==="select")control='<select name="'+k+'">'+options.map(v=>'<option '+(v===value?"selected":"")+'>'+esc(v)+'</option>').join("")+'</select>';
 else if(type==="textarea")control='<textarea rows="4" name="'+k+'" maxlength="12000">'+esc(value)+'</textarea>';
 else if(type==="file"||type==="image")control='<input type="file" name="'+k+'" accept="'+(type==="image"?"image/*":".json,.png,.txt,.pdf,.webp,.jpg,.jpeg")+'">'+(value?'<small>已保存 '+esc(type==="file"?value.name:"图片")+'，不选新文件则保留。</small><label class="remove-file"><input type="checkbox" name="remove-'+k+'"> 移除原附件</label>':"");
 else control='<input name="'+k+'" type="'+type+'" '+(k==="title"?"required maxlength=\"150\"":"")+' value="'+esc(value)+'">';
 return '<label class="nest-field"><span>'+label+'</span>'+control+'</label>'
 }).join("");
 $("#formError").textContent="";dialog.showModal();
 form.onsubmit=async e=>{e.preventDefault();const submit=$("#saveRecord");submit.disabled=true;$("#formError").textContent="";try{
 const newRecord={id:old.id||id(),updated:Date.now()};const fd=new FormData(form);
 for(const [k,,type] of m.fields){if(type==="image"||type==="file"){const file=fd.get(k);if(file?.size){if(type==="file"){if(file.size>1000000)throw Error("附件最大 1MB，请先压缩。");newRecord[k]={name:file.name,data:await fileData(file)};if(!attachmentOK(newRecord[k]))throw Error("无法保存此附件")}else newRecord[k]=await smallPhoto(file)}else if(!fd.has("remove-"+k)&&old[k])newRecord[k]=old[k]}else newRecord[k]=String(fd.get(k)||"").trim()}
 if(!newRecord.title)throw Error("请填写名称");if(newRecord.url&&!safeURL(newRecord.url))throw Error("链接需以 https:// 或 http:// 开头");
 const next={...records,[p]:[newRecord,...records[p].filter(x=>x.id!==newRecord.id)]};if(persist(next)){dialog.close();notice("已经收进小窝啦！");if(current===p)renderRoom()}else $("#formError").textContent="保存失败。请清理存储空间后重试。";
 }catch(err){$("#formError").textContent=err.message||"无法读取文件。"}finally{submit.disabled=false}};
}
function dataBlob(data){const [head,body]=data.split(",");const bytes=Uint8Array.from(atob(body),x=>x.charCodeAt(0));return new Blob([bytes],{type:head.slice(5).split(";")[0]||"application/octet-stream"})}
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
function backup(){download(new Blob([JSON.stringify({version:2,records,todos,prefs,theme:document.documentElement.dataset.theme},null,2)],{type:"application/json"}),"NEST-backup-"+new Date().toISOString().slice(0,10)+".json")}
function validateBackup(data){
 if(!data||data.version!==2||!data.records||!Array.isArray(data.todos))throw Error("不是 NEST 2.0 备份。");
 const clean=blank();for(const p of rooms){if(!Array.isArray(data.records[p]))throw Error("缺少房间数据");const seen=new Set();
 for(const x of data.records[p]){if(!x||typeof x.id!=="string"||seen.has(x.id)||typeof x.title!=="string")throw Error("记录格式无效");seen.add(x.id);const y={id:x.id,title:x.title,updated:Number(x.updated)||0};for(const [k,,type] of pages[p].fields){if(type==="image"){if(photoOK(x[k]))y[k]=x[k];else if(x[k])throw Error("图片无效")}else if(type==="file"){if(attachmentOK(x[k]))y[k]=x[k];else if(x[k])throw Error("附件无效")}else if(typeof x[k]==="string")y[k]=x[k]}clean[p].push(y)}}
 const tasks=data.todos.map(t=>{if(!t||!["number","string"].includes(typeof t.id)||typeof t.text!=="string")throw Error("待办格式无效");return {id:t.id,text:t.text,done:!!t.done}});
 return {records:clean,todos:tasks,prefs:{name:String(data.prefs?.name||"My NEST").slice(0,40)},theme:data.theme==="dark"?"dark":"light"}
}
function renderSystem(){
 pageContent.innerHTML='<div class="room-head life-card"><div><span class="section-kicker">NEST / SYSTEM</span><h1>小窝设置 ⚙</h1><p>你自己的空间，按自己的方式使用。</p></div></div><div class="settings-grid"><section class="panel"><h2>个人偏好</h2><label class="nest-field"><span>小窝昵称</span><input id="nestName" maxlength="40" value="'+esc(prefs.name)+'"></label><button class="nest-primary" id="saveName">保存昵称</button><button class="nest-secondary" id="settingsTheme">切换明暗主题</button></section><section class="panel"><h2>数据与备份</h2><p class="nest-muted">目前所有记录保存在本机浏览器。网站代码可公开访问，但记录不上传、不跨设备同步；不是帐号级的加密保险箱。清理浏览器数据可能丢失记录。定期导出，备份文件请私下保存。</p><button class="nest-primary" id="backup">↓ 导出 JSON 备份</button><label class="import-label nest-secondary">↑ 导入备份<input id="importData" type="file" accept=".json,application/json"></label></section></div>'+footer;
 $("#saveName").onclick=()=>{if(savePrefs({name:$("#nestName").value.trim()||"My NEST"}))notice("昵称已保存")};
 $("#settingsTheme").onclick=toggleTheme;$("#backup").onclick=backup;
 $("#importData").onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>12000000)throw Error("备份太大");const next=validateBackup(JSON.parse(await file.text()));if(!confirm("导入会替换所有现有记录和待办。确认已备份当前数据？"))return;
 const entries=[[key,JSON.stringify(next.records)],["nest-todos",JSON.stringify(next.todos)],["nest-prefs",JSON.stringify(next.prefs)],["nest-theme",next.theme]],old=entries.map(([k])=>[k,localStorage.getItem(k)]);
 try{for(const [k,v] of entries)localStorage.setItem(k,v)}catch(err){for(const [k,v] of old){try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}}throw Error("空间不足，导入未完成")}
 records=next.records;todos=next.todos;prefs=next.prefs;setTheme(next.theme);applyName();renderSystem();notice("备份已导入");
 }catch(err){notice(err.message||"导入失败")}finally{e.target.value=""}};
}
const themeToggle=$("#themeToggle");
function setTheme(theme){document.documentElement.dataset.theme=theme;try{localStorage.setItem("nest-theme",theme)}catch{}themeToggle.textContent=theme==="dark"?"☀":"☾"}
function toggleTheme(){setTheme(document.documentElement.dataset.theme==="dark"?"light":"dark")}
try{setTheme(localStorage.getItem("nest-theme")==="dark"?"dark":"light")}catch{setTheme("light")}
themeToggle.onclick=toggleTheme;$("#menuToggle").onclick=()=>{const open=$("#sidebar").classList.toggle("open");$("#sidebarScrim").classList.toggle("show",open);$("#menuToggle").setAttribute("aria-expanded",String(open))};$("#sidebarScrim").onclick=closeMenu;
document.addEventListener("click",e=>{const target=e.target.closest("[data-page]");if(target){e.preventDefault();navigate(target.dataset.page)}});
window.addEventListener("hashchange",()=>navigate(location.hash.slice(1)));
search.addEventListener("input",()=>{query=search.value.trim().toLowerCase();if(current==="home")renderHome();else if(rooms.includes(current))renderRoom();else navigate("home",{retain:true})});
$("#searchToggle").onclick=()=>{$(".topbar").classList.toggle("search-open");search.focus()};
document.addEventListener("keydown",e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();$(".topbar").classList.add("search-open");search.focus()}if(e.key==="Escape"){closeMenu();$(".topbar").classList.remove("search-open");if(!$("#recordDialog").open){search.value="";search.dispatchEvent(new Event("input"))}}});
$("#cancelRecord").onclick=()=>$("#recordDialog").close();
applyName();navigate(location.hash.slice(1)||"home");
