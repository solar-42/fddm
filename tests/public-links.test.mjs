// SPDX-License-Identifier: Apache-2.0
import test from 'node:test';
import assert from 'node:assert/strict';
import {cleanPublicLink,checkPublicLinks} from '../scripts/lib/public-links.mjs';

test('filter only recognized hosts and paths, preserving raw functional query and fragment',()=>{
 const examples=[
  ['www.bilibili.com/video/BV1234567890/', 'p=1&%76d_source=a&p=3&VD_SOURCE=b&t=9&share_session_id=c#x?y', 'p=1&p=3&t=9#x?y'],
  ['space.bilibili.com/123/video','pn=2&spm_id_from=a&keyword=a%20b+%2f~&tid=4&order=pubdate','pn=2&keyword=a%20b+%2f~&tid=4&order=pubdate'],
  ['www.xiaohongshu.com/explore/111111111111111111111111','appuid=a&shareRedId=b&share_id=c&xhsshare=d&xsec_token=e&xsec_source=f#note','#note'],
  ['www.youku.com/profile/abc/','uid=abc&spm=x','uid=abc'],
  ['v.youku.com/v_show/id_demo.html','sharefrom=x&playMode=2&x=demo','playMode=2&x=demo'],
  ['m.weibo.cn/u/123','wm=a&s_channel=b&sourceType=c&s_trans=d&from=e',''],
  ['weibo.com/tv/show/123:456','from=a',''],
  ['www.douyin.com/user/demo','modal_id=1&from_tab_name=home&vid=2','modal_id=1&vid=2'],
  ['www.ixigua.com/123','logTag=x','']
 ];
 for(const [path,query,expected] of examples){
  const value=cleanPublicLink(`https://${path}?${query}`);
  assert.equal(value,`https://${path}${expected&&!expected.startsWith('#')?'?':''}${expected}`);
  assert.equal(cleanPublicLink(value),value);
 }
 for(const path of ['www.bilibili.com.example.com/video/BVdemo','www.bilibili.com/search','www.xiaohongshu.com/other','s.weibo.com/weibo']){
  const value=`https://${path}?q=demo&mid=1&vd_source=2&appuid=3#part`;
  assert.equal(cleanPublicLink(value),value);
 }
});
test('publication checks include direct sources and mapping baselines',()=>{
 const url='https://www.bilibili.com/video/BV1234567890?buvid=sample';
 assert.throws(()=>checkPublicLinks([{id:'record',data:{url}}]),/record/);
 assert.throws(()=>checkPublicLinks([{id:'mapped',lastSource:{data:{links:[{url}]}}}]),/mapped/);
});
test('an exact doubled Bilibili URL is one link, not two page parameters',()=>{
 const path='https://www.bilibili.com/video/BV1234567890';
 const link=path+'?spm_id_from=demo&p=3&vd_source=sample';
 assert.equal(cleanPublicLink(link+link),path+'?p=3');
 assert.equal(cleanPublicLink(path+'?p=3&p=2'),path+'?p=3&p=2');
 assert.throws(()=>cleanPublicLink(link+path+'?p=4'),/ambiguous/i);
});
