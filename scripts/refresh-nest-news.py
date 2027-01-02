"""Refresh small, linked public headlines. No personal data is read."""
import datetime as dt
import hashlib
from html.parser import HTMLParser
import html, json, re, urllib.request, urllib.parse, xml.etree.ElementTree as ET
from pathlib import Path

ROOT=Path(__file__).resolve().parent.parent
DEST=ROOT/"next"/"news.json"
URLS={
 "yy":"https://www.yysls.cn/m/news/",
 "idv":"https://www.sina.cn/media/6140485374",
 "steam":"https://store.steampowered.com/feeds/news.xml",
}
def clean(s):
 return " ".join(html.unescape(re.sub("<[^>]*>","",s)).replace("\u200b","").split())
def get(url):
 req=urllib.request.Request(url,headers={"User-Agent":"NEST public headlines reader/1.0","Accept":"text/html,application/xml"})
 with urllib.request.urlopen(req,timeout=20) as r:
  data=r.read(2_500_000)
  return data.decode(r.headers.get_content_charset() or "utf-8",errors="replace")
def signals(text):
 # These are reading cues, never inferred deadlines. Dates are copied
 # only if an explicit month-day range exists in the source text.
 result={}
 if re.search(r"免费|福利|签到|领取|补偿|登录领",text):result["signal"]="福利线索"
 elif re.search(r"时装|套装|外观|皮肤|返场|联动",text):result["signal"]="外观情报"
 elif re.search(r"限时|活动|赛季|周年",text):result["signal"]="活动情报"
 m=re.search(r"(?:\d{4}年)?\d{1,2}月\d{1,2}日\s*[-—至~～]\s*(?:\d{4}年)?(?:\d{1,2}月)?\d{1,2}日",text)
 if m:result["dateHint"]=m[0]
 return result

def yy(text):
 out=[]
 for url,title in re.findall(r'<a\b[^>]*href="(https://www\.yysls\.cn/news/[^"]+)"[^>]*title="([^"]+)"',text,re.S):
  m=re.search(r"/(\d{8})/",url)
  if m:
   date=f"{m[1][:4]}-{m[1][4:6]}-{m[1][6:8]}"
   out.append({"title":clean(title),"date":date,"url":url,**signals(clean(title))})
 return sorted(out,key=lambda x:x['date'],reverse=True)[:5]
def idv(text):
 out=[]
 for path,article in re.findall(r'<a\s+class="post-link"\s+href="([^"]+)">\s*<article\b[^>]*>(.*?)</article>',text,re.S):
  t=re.search(r'<div class="post-text">(.*?)</div>',article,re.S)
  d=re.search(r'<div class="time">(\d{4}-\d{2}-\d{2} \d{2}:\d{2})',article)
  if not t or not d or not path.startswith("/news/detail/"):continue
  s=clean(re.sub(r"#.*?#|https?://\S+","",t[1])).strip(" #：").replace("第五人格# ","",1)
  if not s:continue
  # Only a short label, not a reproduction of the post. Original linked.
  headline=re.split(r"[。！!~\n]",s,1)[0].strip()
  title=headline[:22]+("…" if len(headline)>22 else "")
  out.append({"title":title,"date":d[1][:10],"url":urllib.parse.urljoin(URLS["idv"],path),"_sort":d[1],**signals(s)})
 out.sort(key=lambda x:x.pop("_sort"),reverse=True)
 return out[:8]
def steam(text):
 root=ET.fromstring(text)
 out=[]
 ns="{http://purl.org/rss/1.0/}"
 for item in root.findall(".//"+ns+"item"):
  title=item.findtext(ns+"title");url=item.findtext(ns+"link")
  date=item.findtext("{http://purl.org/dc/elements/1.1/}date") or item.findtext(ns+"pubDate") or ""
  if title and re.search(r"\bSteam\b.*\b(Sale|Fest|Event|Awards|Update|Holiday|Festival)\b|\b(Sale|Fest|Event|Awards)\b.*\bSteam\b",title,re.I) and url and url.startswith(("https://store.steampowered.com/","http://store.steampowered.com/")):
   out.append({"title":clean(title),"date":date[:10] if re.match(r"\d{4}-\d{2}",date) else "", "url":url.replace("http:","https:",1)})
 return out[:5]

class Paragraphs(HTMLParser):
 """Keep paragraph boundaries; script and style text are never date evidence."""
 def __init__(self):
  super().__init__();self.parts=[];self.skip=0
 def handle_starttag(self,tag,attrs):
  if tag in ('script','style'):self.skip+=1
  if tag in ('p','div','br','li','section'):self.parts.append('\n')
 def handle_endtag(self,tag):
  if tag in ('script','style'):self.skip=max(0,self.skip-1)
  if tag in ('p','div','li','section'):self.parts.append('\n')
 def handle_data(self,data):
  if not self.skip:self.parts.append(data)

DATE=r'(?:(\d{4})年)?(\d{1,2})月(\d{1,2})日(?:\s*(\d{1,2})[:：](\d{2}))?'
PERIOD=re.compile(r'(?:活动时间|领取时间|兑换时间|开放时间)[：:\s]*'+DATE+r'\s*(?:至|到|—|–|-|~|～)\s*'+DATE)
def activity_period(document,published):
 """Accept only one unambiguous, labelled full month/day range."""
 parser=Paragraphs();parser.feed(document)
 periods=[]
 for line in ''.join(parser.parts).splitlines():
  for match in PERIOD.finditer(line):
   sy,sm,sd,sh,smin,ey,em,ed,eh,emin=match.groups()
   try:
    pub=dt.date.fromisoformat(published)
    # A missing year is accepted only in the publication month. Across years,
    # require explicit years rather than guessing from an old repost.
    if not sy and int(sm)!=pub.month:continue
    start=dt.date(int(sy or pub.year),int(sm),int(sd))
    if not ey and int(em)<start.month:continue
    end=dt.date(int(ey or start.year),int(em),int(ed))
    if not 0<=(end-start).days<=366:continue
    if abs((start-pub).days)>90:continue
    result={'start':start.isoformat(),'end':end.isoformat()}
    if eh is not None:
     endtime=dt.datetime(end.year,end.month,end.day,int(eh),int(emin),tzinfo=dt.timezone(dt.timedelta(hours=8)))
     result['deadline']=endtime.isoformat()
    periods.append(result)
   except (ValueError,TypeError):continue
 unique={json.dumps(p,sort_keys=True):p for p in periods}
 return next(iter(unique.values())) if len(unique)==1 else {}

def notices(sources,previous_events):
 old={e['url']:e for e in previous_events if e.get('automatic') and e.get('url')}
 result=[]
 today=dt.datetime.now(dt.timezone(dt.timedelta(hours=8))).date()
 for source in sources:
  key=source['key']
  if key not in ('yy','idv'):continue
  for item in source['items']:
   cue=item.get('signal') or signals(item['title']).get('signal')
   if not cue:continue
   try:published=dt.date.fromisoformat(item['date'])
   except (ValueError,KeyError):continue
   if not 0<=(today-published).days<=30:continue
   url=item['url'];period={};detail_ok=False
   try:
    period=activity_period(get(url),item['date']);detail_ok=True
   except Exception as exc:
    print(key,'notice detail unavailable:',type(exc).__name__)
   if not detail_ok and url in old:
    result.append(old[url]);continue
   result.append({'id':'auto-'+hashlib.sha256(url.encode()).hexdigest()[:16],
    'game':'燕云十六声' if key=='yy' else '第五人格',
    'kind':cue,'title':item['title'],'url':url,'published':item['date'],
    'automatic':True,'info':not bool(period),
    'detail':'公告标注的活动时间，具体规则以原文和游戏内为准。' if period else '自动收集的新公告；未识别到唯一明确的活动期限，请查看原文。',
    **period})
 # Keep a known event when it drops off a short headline feed. Its explicit
 # end still controls expiry; undated announcements age out after ten days.
 seen={e['url'] for e in result}
 for url,event in old.items():
  if url in seen:continue
  try:
   until=dt.date.fromisoformat(event.get('end') or event['published'])
   keep=until>=today if event.get('end') else 0<=(today-until).days<=10
   if keep:result.append(event)
  except (ValueError,KeyError):continue
 return result

def main():
 try: old=json.loads(DEST.read_text())
 except (OSError,ValueError): old={"sources":[]}
 previous={s["key"]:s for s in old.get("sources",[])}
 sources=[];good=0
 for key,extract in [("yy",yy),("idv",idv),("steam",steam)]:
  try:
   items=extract(get(URLS[key]))
   if not items and key!="steam":raise ValueError("No headlines")
   good+=1;sources.append({"key":key,"items":items,"checked":dt.datetime.now(dt.timezone.utc).date().isoformat()})
  except Exception as exc:
   print(key,"kept previous:",type(exc).__name__)
   if key in previous:sources.append(previous[key])
 if not good:
  print("No sources refreshed; leaving existing file unchanged")
  return
 # Only update the file when data or its checked day changes.
 stamp=dt.datetime.now(dt.timezone(dt.timedelta(hours=8))).strftime("%Y-%m-%d")
 result={"updated":stamp,"sources":sources,"events":notices(sources,old.get('events',[]))}
 DEST.parent.mkdir(parents=True,exist_ok=True)
 DEST.write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
 print([(s["key"],len(s["items"])) for s in sources])
if __name__=="__main__":main()

