const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const canvas=$("#art"),ctx=canvas.getContext("2d");
const themes={
 cream:{bg:"#eeebd6",paper:"#fffdf4",ink:"#3f4b3a",accent:"#a2b383",pink:"#efc6ca",line:"#bfbc9e",label:"CREAM NEST"},
 lavender:{bg:"#e4ddf1",paper:"#fff8ff",ink:"#51475e",accent:"#b5a2d4",pink:"#e9b9d4",line:"#c0b1d1",label:"PURPLE DREAM"},
 ink:{bg:"#34374d",paper:"#474b63",ink:"#fff3dc",accent:"#9cb8ce",pink:"#d8b5cc",line:"#666b84",label:"NIGHT ORBIT"}
};
const modes={
 profile:{theme:"cream",photos:[],name:"",intro:"",tags:"",heading:"",ratio:"portrait",fit:"cover"},
 collage:{theme:"lavender",photos:[],heading:"",caption:"",ratio:"portrait",fit:"cover"},
 polaroid:{theme:"cream",photos:[],heading:"",caption:"",ratio:"portrait",fit:"contain"}
};
let mode="profile",state=modes[mode];
function toast(s){const t=$("#toast");t.textContent=s;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>t.hidden=true,3000)}
function round(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function box(x,y,w,h,r,fill,stroke=null,lw=3){round(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}}
const font=(size,weight=500)=>weight+" "+size+'px "PingFang SC","Noto Sans CJK SC",system-ui,sans-serif';
function text(s,x,y,size,color,weight=500,align="left"){ctx.font=font(size,weight);ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline="alphabetic";ctx.fillText(String(s),x,y)}
function lines(s,maxWidth,size,maxLines,weight=500){
 ctx.font=font(size,weight);let out=[],line="";
 for(const ch of String(s)){if(ch==="\n"){out.push(line);line="";continue}if(ctx.measureText(line+ch).width>maxWidth&&line){out.push(line);line=ch}else line+=ch}
 if(line||!out.length)out.push(line);if(out.length>maxLines){out=out.slice(0,maxLines);let last=out[maxLines-1];while(last&&ctx.measureText(last+"…").width>maxWidth)last=last.slice(0,-1);out[maxLines-1]=last+"…"}return out
}
function wrapped(s,x,y,w,size,color,maxLines=5,weight=500,step=size*1.38){const ls=lines(s,w,size,maxLines,weight);ls.forEach((l,i)=>text(l,x,y+i*step,size,color,weight));return ls.length}
function star(x,y,r,color){ctx.save();ctx.translate(x,y);ctx.fillStyle=color;ctx.beginPath();for(let i=0;i<8;i++){const a=Math.PI*i/4-Math.PI/2;const d=i%2?r*.24:r;ctx[i?"lineTo":"moveTo"](Math.cos(a)*d,Math.sin(a)*d)}ctx.closePath();ctx.fill();ctx.restore()}
function ell(x,y,rx,ry,color){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()}
function critter(x,y,r,t){ell(x-r*.35,y-r*.78,r*.18,r*.48,t.accent);ell(x+r*.35,y-r*.78,r*.18,r*.48,t.accent);ell(x,y,r,r*.74,t.accent);ell(x-r*.27,y-r*.02,r*.065,r*.10,t.ink);ell(x+r*.27,y-r*.02,r*.065,r*.10,t.ink);ell(x-r*.55,y+r*.12,r*.12,r*.055,t.pink);ell(x+r*.55,y+r*.12,r*.12,r*.055,t.pink);ctx.strokeStyle=t.ink;ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,y+r*.03,r*.12,0,Math.PI);ctx.stroke()}
function gridBg(t,w,h){ctx.fillStyle=t.bg;ctx.fillRect(0,0,w,h);ctx.globalAlpha=.32;ctx.strokeStyle=t.line;ctx.lineWidth=1;for(let x=0;x<w;x+=50){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}for(let y=0;y<h;y+=50){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}ctx.globalAlpha=1}
function frame(img,x,y,w,h,t,fit="cover",r=24,placeholder="PHOTO"){
 box(x,y,w,h,r,t.accent,t.line,3);
 ctx.save();round(x,y,w,h,r);ctx.clip();
 if(img){const scale=(fit==="contain"?Math.min:Math.max)(w/img.naturalWidth,h/img.naturalHeight);const iw=img.naturalWidth*scale,ih=img.naturalHeight*scale;if(fit==="contain"){ctx.fillStyle=t.paper;ctx.fillRect(x,y,w,h)}ctx.drawImage(img,x+(w-iw)/2,y+(h-ih)/2,iw,ih)}else{ctx.globalAlpha=.42;ell(x+w*.5,y+h*.51,Math.min(w,h)*.26,Math.min(w,h)*.26,t.paper);ctx.globalAlpha=1;star(x+w*.5,y+h*.48,Math.min(w,h)*.11,t.paper);text(placeholder,x+w*.5,y+h*.75,Math.min(26,w*.11),t.ink,600,"center")}
 ctx.restore();
}
function profile(t,w,h){gridBg(t,w,h);box(55,55,w-110,h-110,56,t.paper,t.line,4);text("NEST / PROFILE LAB",95,128,28,t.ink,700);star(w-122,108,31,t.accent);text("HELLO, NICE TO MEET YOU!",96,188,27,t.ink,500);
 const avatar=state.photos[0]?.img;frame(avatar,98,245,285,285,t,"cover",42,"AVATAR");
 text("MY LITTLE WORLD",422,291,24,t.ink,650);const name=state.name.trim()||"你的昵称";wrapped(name,421,371,535,66,t.ink,2,800,76);star(w-158,480,36,t.pink);
 box(96,590,w-192,300,36,t.bg,t.line,3);text("ABOUT ME  ·  关于我",129,653,29,t.ink,750);const desc=state.intro.trim()||"你好呀！这里写一点自己的兴趣、性格，或者想和朋友说的话。";wrapped(desc,128,715,w-256,40,t.ink,4,500,58);
 text("THINGS I LOVE  ·  兴趣小标签",98,970,28,t.ink,750);
 const tags=state.tags.split(/[,，、\n]/).map(v=>v.trim()).filter(Boolean).slice(0,8);const arr=tags.length?tags:["喜欢的游戏","ACG","日常碎片"];
 let tx=98,ty=1010;ctx.font=font(29,650);for(const raw of arr){const tag=lines(raw,320,29,1,650)[0],ww=Math.min(370,ctx.measureText(tag).width+52);if(tx+ww>w-100){tx=98;ty+=69}if(ty>1190)break;box(tx,ty,ww,51,25,t.accent,null);text(tag,tx+ww/2,ty+35,29,themes.ink===t?"#303348":t.ink,650,"center");tx+=ww+13;ctx.font=font(29,650)}
 critter(w-178,h-190,68,t);text("little things make a universe.",100,h-124,27,t.ink,500);star(104,h-180,19,t.pink);
}
function collage(t,w,h){gridBg(t,w,h);box(45,45,w-90,h-90,42,t.paper,t.line,4);
 text((state.heading.trim()||"COS MEMORIES").slice(0,24),83,125,52,t.ink,800);text("NEST / PHOTO DIARY",85,173,25,t.ink,500);star(w-105,119,37,t.accent);
 const pics=state.photos, n=pics.length||4, gap=20,x=82,y=215,areaW=w-164,areaH=h-420;
 let rects=[];
 if(n===1)rects=[[x,y,areaW,areaH]];
 else if(n===2)rects=[[x,y,(areaW-gap)/2,areaH],[x+(areaW+gap)/2,y,(areaW-gap)/2,areaH]];
 else if(n===3)rects=[[x,y,areaW*.55-gap/2,areaH],[x+areaW*.55+gap/2,y,areaW*.45-gap/2,(areaH-gap)/2],[x+areaW*.55+gap/2,y+(areaH+gap)/2,areaW*.45-gap/2,(areaH-gap)/2]];
 else for(let i=0;i<4;i++)rects.push([x+(i%2)*(areaW+gap)/2,y+Math.floor(i/2)*(areaH+gap)/2,(areaW-gap)/2,(areaH-gap)/2]);
 rects.forEach(([a,b,c,d],i)=>frame(pics[i]?.img,a,b,c,d,t,state.fit,20,"PHOTO "+(i+1)));
 const caption=state.caption.trim();if(caption)wrapped(caption,88,h-147,w-180,35,t.ink,2,500,44);else text("little moments  /  "+new Date().toLocaleDateString("sv-SE"),85,h-120,29,t.ink,500);
 star(w-98,h-110,24,t.pink)
}
function polaroid(t,w,h){gridBg(t,w,h);box(55,55,w-110,h-110,44,t.paper,t.line,4);const pictureW=w-176,pictureH=h-350;
 frame(state.photos[0]?.img,88,88,pictureW,pictureH,t,state.fit,4,"MEMORY");
 const title=state.heading.trim()||"little memory";wrapped(title,91,h-194,w-200,53,t.ink,1,750);const cap=state.caption.trim()||new Date().toLocaleDateString("sv-SE")+" · NEST";wrapped(cap,94,h-120,w-220,33,t.ink,2,500,42);star(w-121,h-128,30,t.accent)
}
function draw(){const t=themes[state.theme],w=1080,h=mode==="profile"?1440:state.ratio==="square"?1080:mode==="polaroid"?1320:1440;canvas.width=w;canvas.height=h;ctx.clearRect(0,0,w,h);$("#dimensions").textContent=w+" × "+h;({profile,collage,polaroid}[mode])(t,w,h)}
const fields={
 profile:[["name","昵称","你的昵称",40,false],["intro","自我介绍","写一点你的兴趣或交友说明",130,true],["tags","兴趣标签","用逗号或换行分隔（可留空）",100,true]],
 collage:[["heading","标题","COS MEMORIES",24,false],["caption","照片说明","可不填，自动显示日期",64,true]],
 polaroid:[["heading","标题","little memory",24,false],["caption","小注释","可不填，自动显示日期",64,true]]
};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function syncUI(){
 $$("[data-mode]").forEach(b=>b.setAttribute("aria-selected",String(b.dataset.mode===mode)));
 $$("[data-theme]").forEach(b=>{b.classList.toggle("selected",b.dataset.theme===state.theme);b.setAttribute("aria-pressed",String(b.dataset.theme===state.theme))});
 $("#pickLabel").textContent=mode==="profile"?"选择头像（可选）":mode==="collage"?"添加 1–4 张照片":"选择一张照片";
 $("#photoHint").textContent=mode==="collage"?"自动排版，最多四张，不需要手动拖动。":"不选图片也可以先预览模板。";
 $("#photos").multiple=mode==="collage";
 $("#fields").innerHTML=fields[mode].map(([key,label,placeholder,max,multi])=>'<label class="studio-field"><span>'+label+'</span>'+(multi?'<textarea rows="3" maxlength="'+max+'" data-field="'+key+'" placeholder="'+placeholder+'">'+esc(state[key])+'</textarea>':'<input data-field="'+key+'" maxlength="'+max+'" placeholder="'+placeholder+'" value="'+esc(state[key])+'">')+'</label>').join("");
 $("#ratioFields").innerHTML=mode==="profile"?"":'<div class="studio-label">画幅和照片显示</div><div class="ratio-row">'+["portrait","square"].map(x=>'<button class="quiet '+(state.ratio===x?"selected":"")+'" data-ratio="'+x+'">'+(x==="portrait"?"竖版":"方版")+'</button>').join("")+["cover","contain"].map(x=>'<button class="quiet '+(state.fit===x?"selected":"")+'" data-fit="'+x+'">'+(x==="cover"?"铺满":"完整照片")+'</button>').join("")+'</div>';
 thumbs();draw()
}
function thumbs(){$("#thumbs").innerHTML=state.photos.map((p,i)=>'<div class="thumb"><img alt="照片 '+(i+1)+'" src="'+esc(p.url)+'"><button aria-label="移除照片 '+(i+1)+'" data-remove="'+i+'">×</button></div>').join("")}
function loadImage(file){return new Promise((res,rej)=>{const url=URL.createObjectURL(file),img=new Image();img.onload=()=>res({img,url,file});img.onerror=()=>{URL.revokeObjectURL(url);rej(Error("无法读图"))};img.src=url})}
$("#pickPhotos").onclick=()=>$("#photos").click();
$("#photos").onchange=async e=>{const fs=[...e.target.files],target=state,selectedMode=mode;e.target.value="";if(!fs.length)return;let pics=[],bad=0;for(const f of fs.slice(0,selectedMode==="collage"?4:1)){try{if(f.size>25*1024*1024)throw Error("too large");pics.push(await loadImage(f))}catch{bad++}}
 if(pics.length){if(selectedMode==="collage"){const merged=[...target.photos,...pics];for(const p of merged.slice(4))URL.revokeObjectURL(p.url);target.photos=merged.slice(0,4)}else{for(const p of target.photos)URL.revokeObjectURL(p.url);target.photos=pics}
 if(state===target)syncUI();toast(bad?"部分图片无法读取，试试 JPG 或 PNG":"已自动排版")}else toast("图片读取失败，可试试 JPG 或 PNG")};
document.addEventListener("input",e=>{if(e.target.dataset.field){state[e.target.dataset.field]=e.target.value;draw()}});
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.mode&&modes[b.dataset.mode]){mode=b.dataset.mode;state=modes[mode];syncUI()}
 if(b.dataset.theme){state.theme=b.dataset.theme;syncUI()}if(b.dataset.ratio){state.ratio=b.dataset.ratio;syncUI()}if(b.dataset.fit){state.fit=b.dataset.fit;syncUI()}
 if(b.dataset.remove!==undefined){const p=state.photos.splice(Number(b.dataset.remove),1)[0];if(p)URL.revokeObjectURL(p.url);thumbs();draw()}
});
$("#reset").onclick=()=>{for(const p of state.photos)URL.revokeObjectURL(p.url);state.photos=[];for(const [key] of fields[mode])state[key]="";state.theme=mode==="collage"?"lavender":"cream";state.ratio="portrait";state.fit=mode==="polaroid"?"contain":"cover";syncUI();toast("已重置")};
const asBlob=()=>new Promise((res,rej)=>canvas.toBlob(b=>b?res(b):rej(Error("无法生成")),"image/png"));
const name=()=>("NEST-"+mode+"-"+new Date().toISOString().slice(0,10)+".png");
function dl(b){const u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download=name();document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
$("#download").onclick=async()=>{try{dl(await asBlob());toast("图片已生成，查看浏览器下载。")}catch{toast("导出失败，请重试")}};
$("#share").onclick=async()=>{try{const blob=await asBlob(),file=new File([blob],name(),{type:"image/png"});if(navigator.share&&navigator.canShare?.({files:[file]})){await navigator.share({files:[file]})}else{dl(blob);toast("当前浏览器不支持直接分享，已生成下载文件")}}catch(e){if(e.name!=="AbortError")toast("分享未完成，可以用导出图片。")}};
syncUI();
