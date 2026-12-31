// The menu button on a small window.
const menu = document.querySelector('.menu'), nav = document.querySelector('.bar nav');
menu?.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', nav.classList.toggle('open'));
});
nav?.addEventListener('click', () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', false); });

// The list of real screens.
const tabs = [...document.querySelectorAll('[role=tab]')];
function show(tab) {
  for (const one of tabs) {
    const on = one === tab;
    one.setAttribute('aria-selected', on);
    one.tabIndex = on ? 0 : -1;
    document.getElementById(one.getAttribute('aria-controls')).hidden = !on;
  }
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => show(tab));
  tab.addEventListener('keydown', (event) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = tabs[(i + step + tabs.length) % tabs.length];
    show(next); next.focus();
  });
});

// The small shop: what is sold on the left stands in the book at once.
const shop = document.querySelector('.try');
if (shop) {
  const w = JSON.parse(shop.dataset.words), at = (s) => shop.querySelector(s);
  const money = (n) => n.toLocaleString('en-US');
  const goods = [...shop.querySelectorAll('.goods button')].map((el) => ({
    el, name: el.dataset.name, rate: +el.dataset.rate, cost: +el.dataset.cost, left: +el.dataset.left, on: 0,
  }));
  const day = { sold: 8420, cash: 12900, udhaar: 2300, profit: 790 };
  const sum = () => goods.reduce((all, g) => all + g.on * g.rate, 0);
  function draw() {
    const on = goods.filter((g) => g.on);
    at('.bill ul').replaceChildren(...on.map((g) => {
      const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('span');
      a.textContent = `${g.on} × ${g.name}`; b.textContent = money(g.on * g.rate); b.className = 'num';
      li.append(a, b); return li;
    }));
    at('.sum span').textContent = money(sum());
    for (const b of shop.querySelectorAll('.pay button')) b.disabled = !on.length;
    for (const g of goods) {
      g.el.querySelector('.left').textContent = w.left.replace('#', g.left - g.on);
      g.el.disabled = g.left - g.on < 1;
    }
    for (const key in day) at(`[data-fig=${key}]`).textContent = money(day[key]);
  }
  function save(udhaar) {
    const total = sum();
    if (!total) return;
    const what = goods.filter((g) => g.on).map((g) => `${g.on} ${g.name}`).join(w.and);
    const now = new Date(), li = document.createElement('li');
    const time = document.createElement('time'), text = document.createElement('span'), paid = document.createElement('b');
    time.textContent = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;
    text.textContent = `${udhaar ? w.ali : w.cash}: ${what}`;
    paid.textContent = udhaar ? `${money(total)} ${w.udhaar}` : money(total);
    paid.className = udhaar ? 'num u' : 'num';
    li.append(time, text, paid); li.className = 'new';
    at('.rows').prepend(li);
    while (at('.rows').children.length > 8) at('.rows').lastChild.remove();
    day.sold += total; day[udhaar ? 'udhaar' : 'cash'] += total;
    for (const g of goods) { day.profit += g.on * (g.rate - g.cost); g.left -= g.on; g.on = 0; }
    document.querySelector('.hint').textContent = w.saved.replace('#', money(total));
    draw();
  }
  for (const g of goods) g.el.addEventListener('click', () => { g.on++; draw(); });
  at('[data-pay=cash]').addEventListener('click', () => save(false));
  at('[data-pay=udhaar]').addEventListener('click', () => save(true));
  goods[0].on = 2; goods[1].on = 1;
  draw();
}

// The search on the guide page.
const find = document.querySelector('.head input');
if (find) {
  const all = [...document.querySelectorAll('.asks details')], none = document.getElementById('none');
  find.addEventListener('input', () => {
    const words = find.value.trim().toLowerCase().split(/\s+/);
    let n = 0;
    for (const one of all) {
      const ok = words.every((word) => one.textContent.toLowerCase().includes(word));
      one.hidden = !ok; n += ok;
    }
    for (const part of document.querySelectorAll('section[data-part]')) part.hidden = !part.querySelector('details:not([hidden])');
    none.hidden = n > 0;
  });
}
