'use strict';
/* v11.0：流派（build）——堆哪一項能力，遊戲就該跟著不一樣
   第一批：
     一、裝備門檻：輕兵器、輕甲、短刃要身法；重兵、重甲要臂力；法器、書卷、扇要悟性；暗器、弩看福緣；
        棍、護手看根骨。一階裝備（職業起始裝備）不設門檻；二階 8～10，三階與傳奇 11～14，有些要兩項。
        舊存檔已經穿在身上的裝備不會被強制卸下，只是卸了之後再穿要夠格。
     二、專屬選項：同一件事，能力夠的人多一條「不用擲骰、必定成功、報酬更好」的路；不夠就灰掉並寫明需求。
        這一批 15 件，力、身法、悟性、根骨、福緣、魅力都有。 */

/* ---------- 一、裝備門檻 ---------- */
const GEAR_REQ = {
  // 身法：輕兵器、輕甲、短刃
  w_sword2: { agi: 9 }, w_sword3: { agi: 11, int: 9 }, w_whip2: { agi: 9 }, w_dag2: { agi: 10 },
  w_bow2: { str: 7, agi: 8 }, w_bow3: { agi: 11, luck: 9 }, lg_sw_long: { agi: 12, int: 10 }, lg_sw_dag: { agi: 13 },
  lg_bw_gift: { agi: 11, luck: 9 }, a_night: { agi: 9 }, tf_mask: { agi: 9 }, acc_boots: { agi: 9 },
  // 臂力：重兵、重甲
  w_blade2: { str: 9 }, w_blade3: { str: 11 }, w_cleaver: { str: 10 }, w_heavy: { str: 11 }, w_axe2: { str: 10 },
  w_spear2: { str: 9 }, w_hammer: { str: 8, con: 8 }, han_blade: { str: 8 }, han_armor: { str: 8 }, muqiang: { str: 8 },
  a_iron: { str: 9, con: 8 }, a_chain: { str: 8, con: 9 }, sun_blade: { str: 10 },
  lg_dr_blade: { str: 12, con: 9 }, lg_sp_snake: { str: 12, agi: 9 }, lg_cr_red: { str: 10, con: 10 },
  // 悟性：法器、扇、道袍、名士
  w_fan2: { int: 9 }, w_scholar: { int: 9 }, hj_staff: { int: 9 }, hj_robe: { int: 8 }, ms_cloak: { int: 9, cha: 8 },
  lg_tp_armor: { int: 10, con: 9 },
  // 福緣：暗器、弩
  w_dart2: { luck: 9 }, off_sleeve: { luck: 8 },
  // 根骨：棍、護手
  w_staff2: { con: 9 }, w_fist2: { con: 8, str: 8 },
};
// 升級畫面用：每項能力在哪個數值解鎖了什麼
const BUILD_UNLOCKS = {};
const addUnlock = (stat, v, t) => { (BUILD_UNLOCKS[stat] = BUILD_UNLOCKS[stat] || []).push({ v, t }); };
for (const id of Object.keys(GEAR_REQ)) {
  if (!ITEMS[id]) continue;
  ITEMS[id].req = GEAR_REQ[id];
  for (const k of Object.keys(GEAR_REQ[id])) addUnlock(k, GEAR_REQ[id][k], '裝備「' + ITEMS[id].n + '」');
}

/* ---------- 二、專屬選項 ---------- */
const bReq = (stat, v) => ({ req: s => s.stats[stat] >= v, reqT: `需 ${STAT_N[stat]} ${v}`, need: `${STAT_N[stat]} ${v}` });
// 給卡片加一個「能力夠才有」的選項。side：g 正派、e 反派、n 無視。ok = [結果文字, 獲得, 額外函式]
const bCard = (cardId, side, stat, v, label, ok) => {
  const c = CARDS.find(x => x.id === cardId);
  if (!c) return;
  const mk = { g: $g, e: $e, n: $n }[side];
  c.opts.push(mk(P(label, ok, bReq(stat, v))));   // 門檻不寫進文字：need／reqT 交給畫面畫成膠囊
  addUnlock(stat, v, '選項「' + label.replace(/，.*$/, '') + '」');
};

// ── 力 ──
bCard('w_beast', 'g', 'str', 14, '單手扳倒撲來的老虎，不傷牠，把牠趕回山裡',
  ['你側身讓過虎爪，一手扣住牠的後頸，硬生生把牠按在地上。老虎喘著粗氣，你鬆手後，牠頭也不回地鑽進了林子。', { fame: 10, moral: 3 }, XPN(120)]);
bCard('c_brawl', 'g', 'str', 12, '一手一個，把兩邊的人都按在桌上',
  ['你兩手同時抓住兩邊領頭人的後頸，往桌上一扣。酒肆裡忽然安靜了。你鬆開手：「喝酒的喝酒，結帳的結帳。」', { fame: 6, moral: 3 }, XPN(60)]);
bCard('e_corvee', 'g', 'str', 13, '一把扯斷捆少年的麻繩，把領頭官差拎開',
  ['麻繩在你手裡像棉線一樣斷了。領頭官差被你拎得雙腳離地，臉漲得通紅，卻一個字也不敢說。少年和他娘抱在一起，朝你磕了三個頭。', { moral: 6, fame: 6 }, XPN(80)]);

// ── 身法 ──
bCard('w_bandit', 'g', 'agi', 14, '從樹梢無聲繞到頭目身後，把刀架上他的脖子',
  ['你踩著橫枝繞了半圈，落地時一點聲響也沒有。頭目感覺到頸後一涼，僵在原地：「好漢……有話好說。」嘍囉們一個也不敢動，你拿了他們的酒囊，轉身離開。', { fame: 8, silver: 40 }, XPN(100)]);
bCard('c_dojo', 'g', 'agi', 13, '當眾一劍削斷教頭腰間的繩結，點到為止',
  ['劍光一閃，教頭腰間的繩結齊齊斷開，衣襟散了開來。全場一片寂靜。教頭低頭看了一眼，苦笑著抱拳：「好快的劍。」', { fame: 10 }, XPN(120)]);
bCard('a_caravan', 'g', 'agi', 13, '夜裡獨自繞到隊伍前頭，替他們探路',
  ['你摸黑往前走了五里，在山坳裡撞見一夥正在埋伏的盜匪。你悄悄退回去，商隊連夜改了道。領頭的塞給你一袋錢，什麼話也沒說。', { silver: 80, fame: 5 }, XPN(60)]);

// ── 悟性 ──
bCard('c_bounty', 'g', 'int', 13, '看出榜文筆跡出自同一人，順藤摸瓜',
  ['你把三張木牘並排比對，發現「盜首」的畫像和「受害人」的口供出自同一支筆。你找上門，一個戴著里正印的人面如土色，當場認了。縣寺賞了你一百錢。', { silver: 100, fame: 10 }, XPN(100)]);
bCard('a_enemy', 'g', 'int', 13, '三言兩語點破兩邊的誤會，在酒桌上和解',
  ['你把兩邊的話一條條擺開，指出那封信是被第三個人掉了包。兩邊對視了一會兒，有人先放下了刀。酒碗碰在一起，聲音很響。', { fame: 8, moral: 4, qi: 1 }, XPN(100)]);
bCard('c_omen', 'g', 'int', 14, '報出這顆星的名字與來歷，穩住人心',
  ['你抬手指向天邊：「那是客星，三年前也出現過，不是什麼凶兆。」你說得條理分明，人群漸漸安靜了。一個老人拉著你的手，說他幾十年沒聽過這麼清楚的話。', { fame: 10, moral: 2, int: 1 }, XPN(80)]);

// ── 根骨 ──
bCard('w_fall', 'g', 'con', 14, '在瀑下站到日落，把一整套功夫打完',
  ['冰冷的水柱砸在肩上，你一口氣站了三個時辰。日落時你收了勢，渾身通透，連呼吸都慢了下來。', { con: 1, qi: 2 }, XPN(160)]);
bCard('w_wolves', 'g', 'con', 14, '赤手空拳守住火堆，不讓狼群近前一步',
  ['你拾起一截燃著的木柴，站在父子倆前頭。頭狼繞了三圈，沒有找到破綻，終於低吼著退入黑暗。父子倆守著你坐到天亮。', { fame: 6, moral: 3 }, XPN(100)]);

// ── 福緣 ──
bCard('c_book', 'n', 'luck', 13, '隨手翻開最舊的一冊',
  ['書頁間夾著一片薄薄的金葉，是前一個主人藏在裡面的。攤主睡得正香，你把書放回去，只把金葉揣進了懷裡。', { silver: 90 }, () => '']);
bCard('w_herb', 'n', 'luck', 13, '撥開蘆葦，往沒人去過的那一側走',
  ['蘆葦後面是一小塊濕地。一株根鬚粗壯的人參，正靜靜地立在泥裡。', { qi: 1 }, () => addItem('renshen')]);

// ── 魅力 ──
bCard('c_story', 'g', 'cha', 13, '接過驚堂木，和老者聯手說一段',
  ['你接著他停下的地方往下說，老者拈鬚笑著替你搭腔。一場說完，賞錢落滿了破碗。老者把一半推給你：「後生，往後你替我說。」', { silver: 50, fame: 4 }, XPN(60)]);
bCard('e_taiping', 'n', 'cha', 13, '走到人群前頭，與道人當眾辯一辯',
  ['你問的每一句都沒有帶刺，卻句句落在要害。道人最後沉默了。流民們你看我、我看你，三三兩兩地散了。道人看了你很久，什麼也沒說。', { moral: 4, fame: 8 }, XPN(100)]);
