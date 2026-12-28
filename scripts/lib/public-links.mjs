// SPDX-License-Identifier: Apache-2.0
// Match a known content route, not a platform suffix or a global parameter name.
const routes=new Map([
  ['www.bilibili.com', [/^\/video\/(?:BV[0-9a-z]+|av\d+)\/?$/i,
    'spm_id_from vd_source buvid from_spmid is_story_h5 mid plat_id share_from share_medium share_plat share_session_id share_source share_tag spmid timestamp unique_k up_id trackid']],
  ['space.bilibili.com', [/^\/\d+(?:\/video)?\/?$/, 'spm_id_from vd_source']],
  ['www.xiaohongshu.com', [/^\/explore\/[0-9a-f]{24}\/?$/i,
    'xsec_token xsec_source app_platform app_version apptime appuid author_share ignoreengage shareredid share_from_user_hidden share_id type xhsshare']],
  ['www.youku.com', [/^\/profile\/[^/]+\/?$/, 'spm']],
  ['v.youku.com', [/^\/v_show\/id_[^/]+\.html$/, 'spm sharefrom']],
  ['m.weibo.cn', [/^\/u\/\d+\/?$/, 'from s_channel s_trans sourcetype wm']],
  ['weibo.com', [/^\/tv\/show\/[^/]+\/?$/, 'from']],
  ['www.douyin.com', [/^\/user\/[^/]+\/?$/, 'from_tab_name']],
  ['www.ixigua.com', [/^\/\d+\/?$/, 'logtag']]
]);

export function cleanPublicLink(value) {
  const url=new URL(value);
  // In the source sheet two identical addresses can be pasted end to end.
  // Resolve this before filtering: otherwise part of the second URL becomes a query value.
  if(url.host==='www.bilibili.com' && url.pathname.startsWith('/video/')) {
    const split=value.indexOf('https://www.bilibili.com/video/',1);
    if(split>0 && value.slice(0,split)===value.slice(split))return cleanPublicLink(value.slice(0,split));
    if(split>0 && (!url.hash || split<value.indexOf('#')))throw new Error('Ambiguous Bilibili video links');
  }
  const route=routes.get(url.host);
  if(!url.search || !route || !route[0].test(url.pathname))return value;
  const remove=new Set(route[1].split(' '));
  // Decode names only. Serializing searchParams would rewrite literal +, %20, ~, etc.
  const start=value.indexOf('?'),end=value.includes('#')?value.indexOf('#'):value.length;
  const fields=value.slice(start+1,end).split('&');
  const names=url.searchParams.keys();
  const kept=fields.filter(field=>!field || !remove.has(names.next().value.toLowerCase()));
  if(kept.length===fields.length)return value;
  const query=kept.join('&');
  return value.slice(0,start)+(query?'?'+query:'')+value.slice(end);
}

// Publication policy only: historic snapshots and exchanged files stay readable.
export function checkPublicLinks(records) {
  function check(value,id) {
    if(!value || typeof value!=='object')return;
    for(const [key,item] of Object.entries(value)) {
      if(/url$/i.test(key) && typeof item==='string' && item!==cleanPublicLink(item))
        throw new Error(`Remove sharing parameters from public URL in ${id}`);
      if(typeof item==='object')check(item,id);
    }
  }
  for(const record of records)check(record,record.id);
}
