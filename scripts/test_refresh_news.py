import datetime as dt
import importlib.util
from pathlib import Path
import unittest
from unittest.mock import patch

spec=importlib.util.spec_from_file_location('news',Path(__file__).with_name('refresh-nest-news.py'))
news=importlib.util.module_from_spec(spec)
spec.loader.exec_module(news)

class PeriodTests(unittest.TestCase):
 def period(self,text):return news.activity_period(text,'2027-01-03')
 def test_labelled_range(self):
  self.assertEqual(self.period('<p>活动时间：1月4日—1月9日</p>'),{'start':'2027-01-04','end':'2027-01-09'})
 def test_explicit_time_and_cross_year(self):
  value=news.activity_period('领取时间：2026年12月25日 至 2027年2月8日 05:00','2026-12-25')
  self.assertEqual(value['deadline'],'2027-02-08T05:00:00+08:00')
 def test_never_use_unlabelled_dates(self):
  self.assertEqual(self.period('<p>1月4日—1月9日维护公告</p>'),{})
 def test_reject_ambiguous_or_invalid_ranges(self):
  for text in ['活动时间：1月4日—1月9日\n领取时间：1月5日—1月10日','活动时间：1月32日—2月9日','活动时间：12月25日—1月9日','活动时间：2月4日—2月9日']:
   with self.subTest(text=text):self.assertEqual(self.period(text),{})
 def test_ignore_scripts_and_unrelated_paragraphs(self):
  self.assertEqual(self.period('<script>活动时间：1月4日—1月9日</script><p>活动时间：</p><p>1月4日—1月9日</p>'),{})
 def test_new_notice_and_stable_id(self):
  today=dt.datetime.now(dt.timezone(dt.timedelta(hours=8))).date().isoformat()
  sources=[{'key':'idv','items':[{'title':'新时装上架','url':'https://www.sina.cn/news/detail/1.html','date':today}]}]
  with patch.object(news,'get',return_value='<p>时装上架</p>'):
   a=news.notices(sources,[]);b=news.notices(sources,[])
  self.assertEqual(a[0]['id'],b[0]['id']);self.assertTrue(a[0]['info']);self.assertNotIn('end',a[0])
  with patch.object(news,'get',side_effect=OSError('offline')):
   self.assertEqual(news.notices(sources,a),a)
  self.assertEqual(news.notices([],a),a)

if __name__=='__main__':unittest.main()
