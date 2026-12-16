(() => {
  'use strict';
  const list = document.getElementById('app-list');
  const key = 'my-apps-tile-order-v1';
  const tiles = () => [...list.querySelectorAll(':scope > .tile')];
  try {
    const order = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(order)) {
      const byHref = new Map(tiles().map(tile => [tile.getAttribute('href'), tile]));
      order.forEach(href => { const tile = byHref.get(href); if (tile) { list.appendChild(tile); byHref.delete(href); } });
      byHref.forEach(tile => list.appendChild(tile));
    }
  } catch (_) {}
  function save() { try { localStorage.setItem(key, JSON.stringify(tiles().map(tile => tile.getAttribute('href')))); } catch (_) {} }
  let dragged = null, touch = null, timer = null, suppressClick = false;
  function moveTo(target) {
    if (!dragged || !target || target === dragged || !list.contains(target)) return;
    const items = tiles();
    if (items.indexOf(dragged) < items.indexOf(target)) target.after(dragged);
    else target.before(dragged);
  }
  tiles().forEach(tile => {
    tile.draggable = true;
    tile.addEventListener('dragstart', e => { if (touch) { e.preventDefault(); return; } dragged = tile; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', tile.getAttribute('href')); });
    tile.addEventListener('dragend', () => { if (dragged) save(); dragged = null; });
    tile.addEventListener('touchstart', e => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      touch = {id: t.identifier, x: t.clientX, y: t.clientY, active: false};
      timer = setTimeout(() => { if (touch) { touch.active = true; dragged = tile; } }, 450);
    }, {passive: true});
    tile.addEventListener('touchmove', e => {
      if (!touch) return;
      const t = [...e.changedTouches].find(t => t.identifier === touch.id);
      if (!t) return;
      if (!touch.active && Math.hypot(t.clientX-touch.x, t.clientY-touch.y) > 10) { clearTimeout(timer); touch = null; return; }
      if (touch.active) { e.preventDefault(); const hit = document.elementFromPoint(t.clientX, t.clientY); moveTo(hit && hit.closest('.tile')); }
    }, {passive: false});
    function finish() {
      clearTimeout(timer);
      if (touch && touch.active) { save(); suppressClick = true; setTimeout(() => { suppressClick = false; }, 700); }
      touch = null; dragged = null;
    }
    tile.addEventListener('touchend', finish);
    tile.addEventListener('touchcancel', finish);
    tile.addEventListener('click', e => { if (suppressClick) { e.preventDefault(); e.stopImmediatePropagation(); suppressClick = false; } }, true);
    tile.addEventListener('contextmenu', e => { if (touch) e.preventDefault(); });
  });
  list.addEventListener('dragover', e => { if (dragged) { e.preventDefault(); moveTo(e.target.closest('.tile')); } });
  list.addEventListener('drop', e => { if (dragged) { e.preventDefault(); save(); } });
})();
