'use strict';

window.ArchiveTreeViewport = (element, onChange) => {
  let bounds, focus, view;
  const pointers = new Map();
  let moved = false;
  let pointerStart = null;
  const midpoint = ([a, b]) => ({x: (a.x + b.x) / 2, y: (a.y + b.y) / 2});
  const distance = ([a, b]) => Math.hypot(a.x - b.x, a.y - b.y);
  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
  const center = () => [view[0] + view[2] / 2, view[1] + view[3] / 2];
  const normalized = (x, y) => {
    const matrix = element.getScreenCTM();
    return matrix ? new DOMPoint(x, y).matrixTransform(matrix.inverse()) : new DOMPoint(x, y);
  };

  function fitBox(box) {
    const aspect = element.clientWidth / (element.clientHeight || 1);
    const [x, y, w, h] = box;
    if (!aspect) return box;
    const width = Math.max(w, h * aspect);
    const height = Math.max(h, w / aspect);
    return [x - (width - w) / 2, y - (height - h) / 2, width, height];
  }

  function draw(next) {
    const [x, y, w, h] = next;
    view = [clamp(x, bounds[0] - w * .8, bounds[0] + bounds[2] - w * .2),
      clamp(y, bounds[1] - h * .8, bounds[1] + bounds[3] - h * .2), w, h];
    element.setAttribute('viewBox', view.join(' '));
    onChange?.(Math.round(fitBox(bounds)[2] / w * 100));
  }

  function fit() { if (bounds) draw(fitBox(bounds)); }
  function reset() {
    if (!bounds) return;
    const fitted = fitBox(bounds);
    if (!focus || element.clientWidth < 650) { draw(fitted); return; }
    const target = Math.min(fitted[2], Math.max(520, element.clientWidth * 1.2));
    const h = fitted[3] * target / fitted[2];
    draw([focus[0] - target / 2, focus[1] - h / 2, target, h]);
  }

  function setup(next, point) {
    bounds = next;
    focus = point;
    reset();
  }

  function pan(dx, dy) {
    draw([view[0] + dx, view[1] + dy, view[2], view[3]]);
  }

  function zoom(factor, anchor = center()) {
    const fitted = fitBox(bounds);
    const scale = clamp(view[2] * factor, Math.min(fitted[2] / 4, 270), fitted[2] * 1.5) / view[2];
    draw([anchor[0] + (view[0] - anchor[0]) * scale,
      anchor[1] + (view[1] - anchor[1]) * scale, view[2] * scale, view[3] * scale]);
  }

  element.addEventListener('keydown', event => {
    if (!view || event.target !== element) return;
    const moves = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]};
    if (event.key in moves) {
      const [x, y] = moves[event.key];
      pan(x * view[2] / 8, y * view[3] / 8);
    } else if (['+', '=', '-'].includes(event.key)) {
      zoom(event.key === '-' ? 1.22 : 1 / 1.22);
    } else if (event.key === 'Home') reset();
    else return;
    event.preventDefault();
  });

  element.addEventListener('focusin', event => {
    if (!view || event.target === element || typeof event.target.getBBox !== 'function') return;
    const {x, y, width, height} = event.target.getBBox();
    const [left, top, w, h] = view;
    if (x < left || y < top || x + width > left + w || y + height > top + h) {
      pan(x + width / 2 - left - w / 2, y + height / 2 - top - h / 2);
    }
  });

  element.addEventListener('pointerdown', event => {
    if (!view || event.button !== 0 || pointers.size >= 2) return;
    if (!pointers.size) {
      moved = false;
      pointerStart = {x: event.clientX, y: event.clientY};
    }
    pointers.set(event.pointerId, {x: event.clientX, y: event.clientY});
  });

  element.addEventListener('pointermove', event => {
    if (!pointers.has(event.pointerId)) return;
    const before = [...pointers.values()];
    const previous = pointers.get(event.pointerId);
    const next = {x: event.clientX, y: event.clientY};
    pointers.set(event.pointerId, next);
    if (!moved && pointers.size === 1) {
      const dx = Math.abs(next.x - pointerStart.x);
      const dy = Math.abs(next.y - pointerStart.y);
      if (Math.hypot(dx, dy) < 5 || (event.pointerType === 'touch' && dy > dx)) return;
    }
    moved = true;
    if (!element.hasPointerCapture(event.pointerId)) element.setPointerCapture(event.pointerId);
    element.classList.add('fan-dragging');
    if (pointers.size === 2) {
      const after = [...pointers.values()];
      const a = midpoint(before), b = midpoint(after);
      const from = normalized(a.x, a.y), to = normalized(b.x, b.y);
      const length = distance(after);
      pan(from.x - to.x, from.y - to.y);
      if (length > 4) zoom(distance(before) / length, [from.x, from.y]);
    } else {
      const from = normalized(previous.x, previous.y), to = normalized(next.x, next.y);
      pan(from.x - to.x, from.y - to.y);
    }
  });

  function end(event) {
    pointers.delete(event.pointerId);
    if (!pointers.size) element.classList.remove('fan-dragging');
  }
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) element.addEventListener(name, end);
  element.addEventListener('pointerleave', event => {
    if (!element.hasPointerCapture(event.pointerId)) end(event);
  });
  element.addEventListener('click', event => {
    if (!moved || !event.detail) return;
    event.stopImmediatePropagation();
    moved = false;
  }, true);
  element.addEventListener('wheel', event => {
    if (!event.ctrlKey || !view) return;
    event.preventDefault();
    const anchor = normalized(event.clientX, event.clientY);
    zoom(event.deltaY > 0 ? 1.13 : 1 / 1.13, [anchor.x, anchor.y]);
  }, {passive: false});

  return {setup, reset, fit, zoom};
};
