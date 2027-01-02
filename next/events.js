// Confirmed calendar entries: dates are China server dates, not local time zone.
// Source links refer to the official announcements. No end date is inferred.
export const calendar=[
  {
    "id": "yy-jan9",
    "game": "燕云十六声",
    "kind": "福利",
    "title": "周年和鸣道具福利",
    "end": "2027-01-09",
    "detail": "签到、活跃及兑换等多渠道发放，具体领取条件以游戏内为准。",
    "url": "https://www.yysls.cn/news/official/20261205/37780_1322100.html"
  },
  {
    "id": "yy-qinglai",
    "game": "燕云十六声",
    "kind": "限时外观",
    "title": "清籁回响 · 周年限定外观",
    "start": "2026-12-25",
    "end": "2027-02-08",
    "deadline": "2027-02-08T05:00:00+08:00",
    "detail": "活动结束时间：2月8日 05:00（北京时间）；概率获取，非免费领取。",
    "url": "https://www.yysls.cn/news/official/20261225/37780_1324054.html"
  },
  {
    "id": "yy-show",
    "game": "燕云十六声",
    "kind": "活动",
    "title": "二周年特别演出",
    "start": "2027-01-09",
    "oneDay": true,
    "detail": "武汉体育中心体育馆，具体演出及购票信息见官方公告。",
    "url": "https://www.yysls.cn/news/official/20261225/37780_1324054.html"
  },
  {
    "id": "idv-deer",
    "game": "第五人格",
    "kind": "免费福利",
    "title": "鹿头稀世时装免费领取",
    "start": "2027-01-14",
    "end": "2027-02-05",
    "detail": "活动期间累计签到满5天；按游戏内实际规则领取。",
    "url": "https://www.taptap.cn/moment/887819122316936896?group_id=36581"
  },
  {
    "id": "idv-cny",
    "game": "第五人格",
    "kind": "活动",
    "title": "春节活动预热",
    "start": "2027-01-21",
    "oneDay": true,
    "detail": "1月21日开始预热，1月28日正式开启。",
    "url": "https://www.taptap.cn/moment/887819122316936896?group_id=36581"
  },
  {
    "id": "idv-season",
    "game": "第五人格",
    "kind": "福利",
    "title": "第四十七赛季开启",
    "start": "2027-01-28",
    "oneDay": true,
    "detail": "登录领取新赛季精华×10，具体领用时间见游戏内。",
    "url": "https://www.taptap.cn/moment/887819122316936896?group_id=36581"
  },
  {
    "id": "idv-batter",
    "game": "第五人格",
    "kind": "时装情报",
    "title": "击球手 · 深海中的尼摩船长",
    "start": "2026-12-31",
    "info": true,
    "detail": "演绎之星奇珍时装已上架；公告未列下架日期。",
    "url": "https://www.taptap.cn/moment/885468327391005475?group_id=36581"
  },
  {
    "id": "idv-delay",
    "game": "第五人格",
    "kind": "免费福利",
    "title": "三丽鸥联动延期补偿",
    "start": "2026-12-31",
    "info": true,
    "detail": "维护后全服发放1000灵感；领取方式和期限以游戏内为准。",
    "url": "https://www.taptap.cn/moment/887382518976743071?group_id=36581"
  }
];
const MS=86400000;
let automaticEvents=[],lastChecked='';
export function setCalendar(data){
 automaticEvents=Array.isArray(data.events)?data.events.filter(e=>e.automatic&&typeof e.id==='string'&&typeof e.title==='string'&&/^https:\/\/(www\.yysls\.cn|www\.sina\.cn)\//.test(e.url||'')&&/^\d{4}-\d{2}-\d{2}$/.test(e.published||'')):[];
 lastChecked=data.updated||'';
}
const day=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Shanghai",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const chinaDay=()=>{const p=new Intl.DateTimeFormat("en",{timeZone:"Asia/Shanghai",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());const v=Object.fromEntries(p.map(x=>[x.type,x.value]));return v.year+"-"+v.month+"-"+v.day};
const delta=(date,today)=>Math.round((Date.parse(date+"T00:00:00Z")-Date.parse(today+"T00:00:00Z"))/MS);
const md=d=>d?d.slice(5).replace(/^0/,"").replace("-","月").replace(/月0/,"月")+"日":"";
export function eventState(e,today=chinaDay(),now=Date.now()){
 if(e.deadline&&now>=Date.parse(e.deadline))return {label:"已结束",expired:true,rank:1000};
 if(e.end&&delta(e.end,today)<0)return {label:"已结束",expired:true,rank:1000};
 if(e.oneDay&&delta(e.start,today)<0)return {label:"已开始 · 见公告",expired:true,rank:1000};
 if(e.info){const age=delta(today,e.published||e.start);return {label:"期限未公布",expired:age>10,rank:90}}
 if(e.start&&delta(e.start,today)>0){const n=delta(e.start,today);return {label:n+"天后开始",rank:20+n}}
 if(e.end){const n=delta(e.end,today);return {label:n===0?"今天截止":"剩 "+n+" 天",rank:n,urgent:n<=7}}
 return {label:"今天",rank:0,urgent:true};
}
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let filter="all";function getMarked(){try{return JSON.parse(localStorage.getItem("nest-next-events-acted")||"{}")}catch{return {}}}
export function eventPanel(home=false){
 const marked=getMarked();
 const knownURLs=new Set(calendar.map(e=>e.url));
 let items=[...calendar,...automaticEvents.filter(e=>!knownURLs.has(e.url))].map(e=>({...e,status:eventState(e)})).filter(e=>!e.status.expired);
 if(!home){if(filter==="reward")items=items.filter(e=>e.kind.includes("福利"));if(filter==="skin")items=items.filter(e=>e.kind.includes("外观")||e.kind.includes("时装"));if(filter==="marked")items=items.filter(e=>marked[e.id]);}
 items.sort((a,b)=>(!!marked[b.id] - !!marked[a.id])||a.status.rank-b.status.rank);
 if(home)items=items.slice(0,3);
 return '<section class="event-board"><div class="section-head"><div><h2>✦ 不要错过</h2><p>自动收集公告 · 北京时间倒计时</p></div>'+(home?'<button class="quiet compact" data-action="game">全览 ↗</button>':'')+'</div>'+
 (!home?'<div class="event-filters">'+[["all","全部"],["reward","福利"],["skin","时装"],["marked","已关注"]].map(([k,t])=>'<button class="quiet compact '+(k===filter?"chosen-filter":"")+'" data-evfilter="'+k+'">'+t+'</button>').join("")+'</div>':"")+
 '<div class="event-grid">'+(items.length?items.map(e=>'<article class="event-card '+(e.status.urgent?"urgent":"")+'"><div class="event-top"><span class="event-kind">'+esc(e.game)+' · '+esc(e.kind)+'</span><span class="event-state">'+esc(e.status.label)+'</span></div><h3>'+esc(e.title)+'</h3><p>'+esc(e.start&&e.end?md(e.start)+" — "+md(e.end):e.end?"截至 "+md(e.end):e.published?md(e.published)+"发布":md(e.start))+ ' · '+esc(e.detail)+'</p><div class="event-actions"><a href="'+esc(e.url)+'" target="_blank" rel="noopener noreferrer">查看公告 ↗</a><button class="quiet compact" data-evmark="'+esc(e.id)+'" aria-pressed="'+!!marked[e.id]+'">'+(marked[e.id]?"★ 已关注":"☆ 关注")+'</button></div></article>').join(""):'<p class="section-note">暂时没有符合条件的公告。</p>')+'</div><p class="section-note">'+(lastChecked?'最近收集 '+esc(lastChecked)+'。':'正在读取自动公告。')+' 新公告定时收集；仅明确的活动时间显示倒计时，以原文为准。到期自动隐藏，无明确期限的新公告展示10天。</p></section>';
}
export function bindCalendarClick(e,render){const b=e.target.closest("button");if(!b)return;if(b.dataset.evfilter){filter=b.dataset.evfilter;render()}else if(b.dataset.evmark){const m=getMarked();m[b.dataset.evmark]=!m[b.dataset.evmark];try{localStorage.setItem("nest-next-events-acted",JSON.stringify(m));render()}catch{}}}
export function signal(title){if(/免费|福利|签到|领取|补偿|登录领/.test(title))return "福利线索";if(/时装|套装|外观|皮肤|返场|联动/.test(title))return "外观情报";if(/限时|活动|赛季|周年/.test(title))return "活动情报";return ""}

