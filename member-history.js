/* Per-tab preview only. Only catalog choices survive page changes. */
(() => {
  'use strict';
  const admin = location.pathname.includes('/admin/');
  const language = () => window.SYMarket?.current || 'ko';
  const month = () => window.SYEvents?.simulated || '';
  const key = () => {
    const id = window.SYMember?.current()?.id;
    if (!id) return null;
    const suffix = admin ? '.admin.' + language() + '.' + month() : '';
    return 'sy.memberData.' + encodeURIComponent(id) + '.basket' + suffix;
  };

  // Use the same catalog values to construct event options in the cart and My Page.
  function offerProduct(plan, group, item) {
    const stamp = JSON.stringify([plan.month, plan.start, plan.end, group.name, item.name, item.price, item.keys]);
    const id = 'offer-' + group.id + '-' + encodeURIComponent(item.id).replace(/'/g, '%27');
    return {id, name:group.name, offer:{group:group.id, id:item.id, stamp}, options:[{name:item.name, price:item.price}]};
  }

  function save(cart, liked) {
    try {
      const storageKey = key();
      if (!storageKey) return;
      if (!cart.size && !liked.size) {
        sessionStorage.removeItem(storageKey);
        return;
      }
      const rows = [...cart.values()].map(({p, i, qty}) => ({
        id:p.id, option:p.options[i].name, price:p.options[i].price, qty,
        offer:p.offer?.stamp
      }));
      sessionStorage.setItem(storageKey, JSON.stringify({liked:[...liked], rows}));
    } catch { /* The current booking still works when storage is unavailable. */ }
  }

  // Never trust saved labels, markup or amounts. Rebuild from the current offer list.
  function read(products) {
    const result = {liked:[], rows:[], changed:false};
    try {
      const storageKey = key();
      if (!storageKey) return result;
      const data = JSON.parse(sessionStorage.getItem(storageKey));
      if (!Array.isArray(data?.rows) || !Array.isArray(data.liked)) return result;
      const byId = new Map(products.map(p => [p.id, p]));
      result.liked = [...new Set(data.liked)].filter(id => byId.has(id));
      if (data.rows.some(r => r?.offer)) {
        const plan = window.SYEvents?.current();
        for (const group of plan?.groups || []) for (const item of group.items) {
          const product = offerProduct(plan, group, item);
          byId.set(product.id, product);
        }
      }
      const keys = new Set(), groups = new Set();
      for (const row of data.rows) {
        const p = byId.get(row?.id);
        if (!p || p.offer?.stamp !== row.offer) continue;
        const i = p.options.findIndex(o => o.name === row.option && o.price === row.price);
        if (i < 0 || !Number.isInteger(row.qty) || row.qty < (p.minimum || 1) || row.qty > 99) continue;
        const key = p.id + ':' + i;
        if (keys.has(key)) continue;
        if (p.offer) {
          if (groups.has({first:'return',return:'first'}[p.offer.group])) continue;
          groups.add(p.offer.group);
        }
        keys.add(key);
        result.rows.push({p, i, qty:row.qty, key});
      }
      result.changed = result.rows.length !== data.rows.length;
    } catch { /* Invalid or unavailable preview storage. */ }
    return result;
  }

  function summary() {
    try {
      let products = window.SY_PROCEDURES || [];
      if (admin && window.demoEventQuote) {
        const date = month() || new Date(Date.now() + 32400000).toISOString().slice(0, 7);
        const quote = window.demoEventQuote(date, language());
        const prices = new Map(quote.rows.map(r => [r.id, r.price]));
        products = products.filter(p => !p.sites || p.sites.includes(language())).map(p => ({
          ...p, options:p.options.map((o,i) => ({...o, price:prices.get(p.id + ':' + i)}))
        }));
      }
      const {liked, rows, changed} = read(products);
      const favorites = products.filter(p => liked.includes(p.id)).map(({id,name}) => ({id,name}));
      const cart = rows.map(({p,i,qty}) => ({
        name:p.name, option:p.options[i].name, qty, amount:p.options[i].price * qty
      }));
      return {liked:favorites, cart, total:cart.reduce((sum, item) => sum + item.amount, 0), changed};
    } catch { return {liked:[], cart:[], total:0, changed:true}; }
  }

  window.SYMemberBasket = Object.freeze({read, save, summary, offerProduct});
})();
