const pages = {
 home:["Home","⌂","Your personal dashboard, a gentle overview of everything you love."],
 game:["Game room","✳","A home for your game library, play progress, builds and memorable moments."],
 cosplay:["Cos room","✿","Plan characters, outfits, props, makeup references and photoshoots."],
 ai:["AI room","◇","Organize character cards, world books, prompts and files from your AI platforms."],
 collection:["Collection","▧","Keep the links, images, music, articles and little inspirations worth saving."],
 life:["Life room","☼","A quiet corner for your calendar, notes, lists and everyday plans."],
 system:["System","⚙","Your preferences, privacy, local data and future backup settings."]
};
const pageContent=document.querySelector("#pageContent");
const homeMarkup=pageContent.innerHTML;
const sidebar=document.querySelector("#sidebar");
const scrim=document.querySelector("#sidebarScrim");
const breadcrumb=document.querySelector("#breadcrumbCurrent");
function closeMenu(){sidebar.classList.remove("open");scrim.classList.remove("show")}
function navigate(page){
 const meta=pages[page]||pages.home;
 document.querySelectorAll(".nav-item[data-page]").forEach(el=>el.classList.toggle("active",el.dataset.page===page));
 breadcrumb.textContent=meta[0];
 document.title=meta[0]+" — NEST";
 if(page==="home"){pageContent.innerHTML=homeMarkup;setupHome();}else{
  pageContent.innerHTML='<div class="eyebrow"><span></span> YOUR LITTLE UNIVERSE</div><section class="module-placeholder"><div class="placeholder-symbol">'+meta[1]+'</div><span class="section-kicker">NEST / '+meta[0].toUpperCase()+'</span><h1>'+meta[0]+'<span class="title-period">.</span></h1><p>'+meta[2]+'</p><span class="placeholder-tag">M1 · SPACE CREATED</span></section><footer class="page-footer"><span>NEST <i>✳</i> A LITTLE SPACE OF YOUR OWN</span><span>More little things are on their way.</span></footer>';
 }
 if(location.hash!=="#"+page) history.replaceState(null,"","#"+page);
 closeMenu();
}
document.addEventListener("click",e=>{const target=e.target.closest("[data-page]");if(target){e.preventDefault();navigate(target.dataset.page)}});
document.querySelector("#menuToggle").addEventListener("click",()=>{sidebar.classList.toggle("open");scrim.classList.toggle("show")});
scrim.addEventListener("click",closeMenu);
window.addEventListener("hashchange",()=>{const page=location.hash.slice(1)||"home";if(pages[page])navigate(page)});
const themeToggle=document.querySelector("#themeToggle");
function setTheme(theme){document.documentElement.dataset.theme=theme;localStorage.setItem("nest-theme",theme);themeToggle.textContent=theme==="dark"?"☀":"☾"}
setTheme(localStorage.getItem("nest-theme")||"light");
themeToggle.addEventListener("click",()=>setTheme(document.documentElement.dataset.theme==="dark"?"light":"dark"));
function setupHome(){
 const now=new Date();
 const dateEl=document.querySelector("#todayDate"),weekdayEl=document.querySelector("#todayWeekday");
 if(dateEl)dateEl.textContent=new Intl.DateTimeFormat("en",{month:"short",day:"numeric",year:"numeric"}).format(now);
 if(weekdayEl)weekdayEl.textContent=new Intl.DateTimeFormat("en",{weekday:"long"}).format(now);
 const form=document.querySelector("#todoForm"),input=document.querySelector("#todoInput"),list=document.querySelector("#todoList"),count=document.querySelector("#todoCount");
 if(!form)return;
 let todos=JSON.parse(localStorage.getItem("nest-todos")||"[]");
 function draw(){
  count.textContent=todos.length+" ITEM"+(todos.length===1?"":"S");
  if(!todos.length){list.innerHTML='<li class="empty-todo">Nothing on the list yet. Enjoy the breathing room.</li>';return}
  list.innerHTML=todos.map(t=>'<li data-id="'+t.id+'" class="'+(t.done?"done":"")+'"><input class="todo-check" type="checkbox" '+(t.done?"checked":"")+' aria-label="Mark task complete"><span></span><button class="todo-delete" aria-label="Delete task">×</button></li>').join("");
  list.querySelectorAll("li[data-id]").forEach(li=>{const todo=todos.find(t=>String(t.id)===li.dataset.id);li.querySelector("span").textContent=todo.text});
 }
 function save(){localStorage.setItem("nest-todos",JSON.stringify(todos));draw()}
 form.addEventListener("submit",e=>{e.preventDefault();const value=input.value.trim();if(!value)return;todos.unshift({id:Date.now(),text:value,done:false});input.value="";save()});
 list.addEventListener("change",e=>{if(!e.target.matches(".todo-check"))return;const li=e.target.closest("li");const item=todos.find(t=>String(t.id)===li.dataset.id);if(item){item.done=e.target.checked;save()}});
 list.addEventListener("click",e=>{if(!e.target.matches(".todo-delete"))return;const li=e.target.closest("li");todos=todos.filter(t=>String(t.id)!==li.dataset.id);save()});
 draw();
 const search=document.querySelector("#globalSearch");
 search.addEventListener("input",()=>{const q=search.value.trim().toLowerCase();document.querySelectorAll(".module-card").forEach(card=>card.hidden=!!q&&!card.innerText.toLowerCase().includes(q));let empty=document.querySelector(".search-empty");const visible=[...document.querySelectorAll(".module-card")].some(card=>!card.hidden);if(!visible&&q){if(!empty){empty=document.createElement("div");empty.className="search-empty";document.querySelector(".module-grid").append(empty)}empty.textContent="No matching spaces found."}else if(empty)empty.remove()});
}
setupHome();
document.addEventListener("keydown",e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();document.querySelector("#globalSearch").focus()}if(e.key==="Escape"){const search=document.querySelector("#globalSearch");if(search){search.value="";search.dispatchEvent(new Event("input"))}closeMenu()}});
