'use strict';
/* v12.1：回城只能選一項；野外商人
   一、回城：商人、客舍、離開三選一。選了任何一項，這次回城就結束，不會回到選項畫面再選別的。
      逛完商店離開也算結束，不能接著住宿。
   二、野外商人：趕路途中碰到的行商，賣的是路上用得到的東西（乾糧、火把、麻繩、金創藥…）和兩件兵器，
      買賣規則與回城的商人相同（買：每件限一次；賣：原價一半）。 */

// 野外行商的貨：趕路用的東西，每次遇到隨機三到四樣
const WILD_STOCK = ['ration', 'torch', 'rope', 'jinchuang', 'huiqi', 'pickaxe', 'menghan'];
// 野外行商也賣兵器：價錢在 20～150 之間、行囊裡還沒有的，每次隨機兩件
const WILD_WEAPON = id => ITEMS[id] && ITEMS[id].kind === 'weapon' && ITEMS[id].price >= 20 && ITEMS[id].price <= 150 && !has(id);
function wildStock() {
  const goods = shuf(WILD_STOCK.filter(id => ITEMS[id] && ITEMS[id].price)).slice(0, 3 + (chance(40) ? 1 : 0))
    .map(id => ({ id, sold: false, qty: id === 'ration' || id === 'torch' ? 2 : 1 }));
  const weapons = shuf(Object.keys(ITEMS).filter(WILD_WEAPON)).slice(0, 2).map(id => ({ id, sold: false, qty: 1 }));
  return [...goods, ...weapons];
}
CARDS.push({
  id: 'w_peddler', ctx: ['wild'], w: 14, art: 'road',
  make: s => {
    s.town = { stock: wildStock() };          // 行商的貨架：和回城共用同一個商店選單
    return {
      title: '野外行商', art: 'road',
      text: '路邊一副貨擔放在石頭上，行商坐在旁邊啃著乾餅。他見你走近，把擔子上的東西一樣樣指給你看：「趕路的人，缺什麼？」',
      opts: [
        $p({ t: '跟他買東西、賣東西', shop: true }),
        $p(P('不買，謝過走開', ['你擺擺手，繼續上路。行商也不在意，又低頭啃起他的乾餅。'])),
      ],
    };
  },
});
