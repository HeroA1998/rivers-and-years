'use strict';
/* v10.5：人脈改成關係圖——主角在中間，認識的人圍在四周，線的顏色代表好感高低；
   可以推進心結的人，頭像右上角顯示「!」。點一下頭像看他的來歷。
   保留「列表」，按上方的切換即可回到原本的人脈列表（含親近之人）。 */

const _peopleList = TABS.people;
const REL_TIER = v => (v >= 60 ? 'hi' : v >= 30 ? 'mid' : 'lo');
const REL_COL = { hi: '#c9962e', mid: '#5f9a6c', lo: '#9a8f7e' };

// 節點位置：人少時一圈；人多時內外兩圈交錯，避免擠在一起
function relPos(i, n) {
  const inner = n > 6 ? Math.ceil(n / 2) : n;
  const isIn = i < inner;
  const r = isIn ? (n > 6 ? 22 : 36) : 40;
  const idx = isIn ? i : i - inner, cnt = isIn ? inner : n - inner;
  const a = -Math.PI / 2 + (idx / cnt) * Math.PI * 2 + (isIn ? 0 : Math.PI / cnt);
  return { x: +(50 + r * Math.cos(a)).toFixed(2), y: +(50 + r * Math.sin(a)).toFixed(2) };
}

function relHero() {
  const file = S.gender === '女' ? 'hero_female.webp' : 'hero_male.webp';
  return (window.HERO_INLINE || {})[file] || 'assets/ui/v12/' + file;
}

function relGraph(ids) {
  const n = ids.length, pick = UI.relPick && ids.includes(UI.relPick) ? UI.relPick : null;
  const pos = ids.map((_, i) => relPos(i, n));
  const lines = ids.map((id, i) => `<line x1="50" y1="50" x2="${pos[i].x}" y2="${pos[i].y}" stroke="${REL_COL[REL_TIER(S.npcs[id].fav)]}" stroke-width="${pick === id ? 1.1 : 0.6}" stroke-linecap="round"/>`).join('');
  const nodes = ids.map((id, i) => {
    const k = NPCS[id], t = REL_TIER(S.npcs[id].fav);
    const pic = face(id, 'rg-img') || `<span class="rg-init">${esc(k.n.slice(0, 1))}</span>`;
    const bang = k.friend && figReady(id) ? '<i class="rg-bang">!</i>' : '';
    return `<button type="button" class="rg-node ${t}${pick === id ? ' on' : ''}" style="left:${pos[i].x}%;top:${pos[i].y}%" aria-label="${esc(k.n)}"${h(() => { UI.relPick = UI.relPick === id ? null : id; render(); })}><span class="rg-pic">${pic}</span><small>${esc(k.n)}</small>${bang}</button>`;
  }).join('');
  return `<div class="rg" role="img" aria-label="人脈關係圖"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg><div class="rg-center"><img src="${relHero()}" alt=""></div>${nodes}</div>`;
}

function relDetail(id) {
  if (!id || !NPCS[id]) return '<p class="desc rg-hint">點一下頭像，看他的來歷與近況。線越金，交情越深。</p>';
  const k = NPCS[id], n = S.npcs[id];
  const st = S.spouse === id ? '結髮' : k.friend ? k.rel[n.stage] : ['相識', '初識', '相知', '定情'][n.stage];
  return `<article class="card${FACES.includes(id) ? ' has-face' : ''}">${face(id)}<div class="card-h"><b>${esc(k.n)}</b><span class="tag ${k.friend ? 'jade' : 'rose'}">${st}</span><span class="tag grey">${LOCS[k.loc].n}</span></div><div class="lvrow">好感 ${bar(n.fav, 100, 'fav')}<em>${n.fav}/100</em></div><p>${esc(k.title)}。${esc(k.d)}</p></article>`;
}

TABS.people = function () {
  const view = UI.peopleView || 'graph';
  const toggle = `<div class="seg two rg-seg">${[['graph', '關係圖'], ['list', '列表']].map(x => `<button type="button" class="${view === x[0] ? 'on' : ''}"${h(() => { UI.peopleView = x[0]; render(); })}>${x[1]}</button>`).join('')}</div>`;
  if (view === 'list') return toggle + _peopleList();
  const met = Object.keys(NPCS).filter(id => S.npcs[id] && S.npcs[id].met);
  const left = Object.keys(NPCS).length - met.length;
  const body = met.length ? relGraph(met) + relDetail(UI.relPick) : '<p class="empty">還沒有認識的人。歷練時走到不同的地方，自然會遇上。</p>';
  const tail = left > 0 ? `<p class="empty">江湖上還有 ${left} 位有緣人尚未相遇。</p>` : '';
  return toggle + `<section class="group rel-wrap"><h3>人脈</h3>${body}${tail}</section>`;
};
