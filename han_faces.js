'use strict';
/* v10.6：替有歷史人物登場的事件指定頭像（圖在 assets/koei/，出處見 CREDITS.md）
   只指定「畫面主角就是那個人」的事件；沒有把握的不指定。已經有 who 的不覆蓋。 */
{
  const EV = { sg_caocao: 'caocao', sg_yuanshao: 'yuanshao', sg_gongsun: 'gongsunzan', sg_lvbu: 'lvbu', sg_dongzhuo: 'dongzhuo', sg_sunjian: 'sunjian', sg_luzhi: 'luzhi', sg_caiyong: 'caiyong', sg_huatuo: 'huatuo', sg_zhangrang: 'zhangrang' };
  for (const e of EVENTS) if (EV[e.id] && !e.who) e.who = EV[e.id];

  const LN = { han3: 'caocao', ch2_b: 'caocao', ch2_meiyang: 'dongzhuo', ch2_zhangchun: 'liubei', ch2_chencang: 'huangfusong', ch2_f: 'wangyun' };
  for (const k of Object.keys(LINE)) for (const n of LINE[k]) if (LN[n.id] && !n.who) n.who = LN[n.id];

  const bh = HIST.find(h => h.id === 'h_bianshi');
  if (bh) { const sc = bh.scene; bh.scene = (...a) => Object.assign({ who: 'bianshi' }, sc(...a)); }
}
