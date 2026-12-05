'use strict';
/* v11.0.1：主線的連續性
   起事分岔選了陣營之後，主線下一段的起點往往就在一兩個月內。舊的流程仍會照常插入
   「動身去某地」的歷史通知、隨機搬家、不相干的歷練牌，把人從主線拉走，甚至跳過整段劇情。
   規則：主線進行中，下一段起點在 120 天內時——
     ‧ 不再插入「動身去某地」的歷史通知，也不隨機搬家（留在原地）
     ‧ 下一段起點在 45 天內時，直接把時間推到起點，不插其他事件
   起點還遠（超過 120 天）時照舊，玩家可以自由遊歷。 */
const LINE_HOLD_DAYS = 120, LINE_JUMP_DAYS = 45;
function lineGap() {
  if (!S || !S.line || !LINE[S.line] || ad() > SEAL_YEAR) return null;
  const n = lineNext();
  return n ? { n, gap: lnFrom(n) - today() } : null;
}
const lineHold = () => { const g = lineGap(); return !!g && g.gap <= LINE_HOLD_DAYS; };
{
  const _bridge = bridgeEvent, _move = maybeMove, _month = adventureMonth;
  bridgeEvent = function () { return lineHold() ? null : _bridge(); };
  maybeMove = function () { return lineHold() ? undefined : _move(); };
  adventureMonth = function () {
    const g = lineGap();
    if (g && g.gap > 0 && g.gap <= LINE_JUMP_DAYS) {
      UI.ov = null;
      advanceSteps(g.gap);        // 途中若碰上親見的歷史事件，仍會停下來
      return pump();
    }
    return _month();
  };
}
