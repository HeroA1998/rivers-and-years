'use strict';
/* v10.7：主角頭像可從「新武將」圖裡挑（建立角色時選），原創角色也改用同一批圖。
   不選就維持原本的主角肖像。選擇存在 S.avatar（舊存檔沒有這個欄位，照舊顯示原本的）。
   男女各自一份清單；編號是 assets/koei/nw<編號>.webp。 */
const AV_FEMALE = [];
[[1181, 1210], [1221, 1230], [1242, 1248], [1260, 1266]].forEach(([a, b]) => { for (let i = a; i <= b; i++) AV_FEMALE.push('nw' + i); });
const AV_MALE = [];
[[1131, 1180], [1211, 1220], [1231, 1241], [1249, 1259]].forEach(([a, b]) => { for (let i = a; i <= b; i++) AV_MALE.push('nw' + i); });
const avList = g => (g === '女' ? AV_FEMALE : AV_MALE);
const avSrc = id => `assets/koei/${id}.webp`;
// 點選後畫面會重繪，先記住格子捲到哪裡，重繪完再捲回去
const avPick = (c, id) => () => { const g = document.querySelector('.av-grid'), t = g ? g.scrollTop : 0; c.avatar = id; render(); requestAnimationFrame(() => { const g2 = document.querySelector('.av-grid'); if (g2) g2.scrollTop = t; }); };

// 建立角色畫面：在「職業」前插入頭像格
{
  const _create = SCREENS.create;
  SCREENS.create = function () {
    const c = UI.create;
    if (c.avatar && !avList(c.gender).includes(c.avatar)) c.avatar = '';   // 換了性別，原本選的頭像作廢
    const female = c.gender === '女', heroFile = female ? 'hero_female.webp' : 'hero_male.webp';
    const defSrc = (window.HERO_INLINE || {})[heroFile] || 'assets/ui/v12/' + heroFile;
    const cells = [`<button type="button" class="av-cell${!c.avatar ? ' on' : ''}" aria-label="預設肖像"${h(avPick(c, ''))}><img src="${defSrc}" alt=""><small>預設</small></button>`]
      .concat(avList(c.gender).map(id => `<button type="button" class="av-cell${c.avatar === id ? ' on' : ''}" aria-label="頭像 ${id.slice(2)}"${h(avPick(c, id))}><img src="${avSrc(id)}" loading="lazy" decoding="async" alt=""></button>`));
    const sec = `<div class="field">頭像</div><div class="av-grid" role="group" aria-label="主角頭像">${cells.join('')}</div><p class="note">頭像只影響畫面上的樣子，不影響能力。</p>`;
    const html = _create();
    const mark = '<label class="field" for="sel-cls">';
    return html.includes(mark) ? html.replace(mark, sec + mark) : html;
  };
}
// 開新局時記下選擇
{
  const _new = newGame;
  newGame = function (c, legacy) { const r = _new(c, legacy); if (S) S.avatar = (c && c.avatar) || null; return r; };
}
// 畫面上的主角肖像：HUD 與人脈關係圖
{
  const _pa = playerAvatar;
  playerAvatar = function (dim) {
    const html = _pa(dim);
    if (!S || !S.avatar) return html;
    return html.replace(/(<img class="hero-portrait" src=")[^"]*(")/, `$1${avSrc(S.avatar)}$2`);
  };
  const _rh = relHero;
  relHero = function () { return S && S.avatar ? avSrc(S.avatar) : _rh(); };
}
