'use strict';

window.ArchiveFanChart = (() => {
  const ns = 'http://www.w3.org/2000/svg';
  const center = 69, start = -200, sweep = 220;
  const typeface = 'system-ui, Arial, sans-serif';
  const paint = {
    document: '#fdfcf8', ink: '#153b33', father: '#4d7b62', mother: '#a87837',
    line: '#d9ded2', unknown: '#efeee8', tentative: '#8c4829',
    branches: ['#407451', '#327775', '#a37736', '#a76550'], connector: '#668379',
    soft: '#476359', cardLine: '#b6c4b9', stage: '#fcfbf6', accent: '#285a44'
  };
  const mix = (color, amount, paper) => '#' + [1, 3, 5].map(i => {
    const from = parseInt(color.slice(i, i + 2), 16);
    const to = parseInt(paper.slice(i, i + 2), 16);
    return Math.round(from + (to - from) * amount).toString(16).padStart(2, '0');
  }).join('');
  const polar = (cx, cy, r, degrees) => {
    const a = degrees * Math.PI / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)].map(n => n.toFixed(2)).join(' ');
  };
  const wedge = (cx, cy, inner, outer, a, b) =>
    `M ${polar(cx, cy, outer, a)} A ${outer} ${outer} 0 0 1 ${polar(cx, cy, outer, b)} L ${polar(cx, cy, inner, b)} A ${inner} ${inner} 0 0 0 ${polar(cx, cy, inner, a)} Z`;

  function model(data, root, depth) {
    const levels = [[{id: root, status: 'root', path: ''}]];
    const outside = new Map();
    let deepest = 0;
    const parentEdges = child => data.parents[child] || [];
    const at = (edge, child, generation, inherited) => ({
      ...edge, child, generation, edgeStatus: edge.status, status: inherited ? 'tentative' : edge.status
    });

    function followOutside(child, edge, generation, seen, inherited, reason) {
      if (seen.has(edge.id)) return;
      const item = {...at(edge, child, generation, inherited), reason};
      const key = JSON.stringify([generation, child, edge.id]);
      const previous = outside.get(key);
      if (!previous || (previous.reason === 'branch' && reason !== 'branch')
        || (previous.reason === reason && previous.status === 'tentative' && item.status === 'documented')) {
        outside.set(key, item);
      }
      deepest = Math.max(deepest, generation);
      if (generation === depth) return;
      const nextSeen = new Set([...seen, edge.id]);
      for (const parent of parentEdges(edge.id)) {
        followOutside(edge.id, parent, generation + 1, nextSeen, item.status === 'tentative',
          parent.side === null ? 'side' : 'branch');
      }
    }

    function descend(child, path, seen, inherited) {
      if (path.length === depth) return;
      const generation = path.length + 1;
      const edges = parentEdges(child);
      const unplaced = edges.filter(edge => edge.side === null);
      for (const side of [0, 1]) {
        const nextPath = path + side;
        const candidates = edges.filter(edge => edge.side === side);
        const documented = candidates.filter(edge => edge.status === 'documented');
        const preferred = documented.length ? documented : candidates;
        const edge = preferred.length === 1 ? preferred[0] : null;
        const cycle = edge && seen.has(edge.id);
        const node = edge && !cycle
          ? {...at(edge, child, generation, inherited), path: nextPath}
          : {child, path: nextPath, status: cycle ? 'cycle' : preferred.length > 1 ? 'conflict' : unplaced.length ? 'unplaced' : child ? 'missing' : 'blank'};
        (levels[generation] ||= []).push(node);
        for (const candidate of candidates) {
          if (candidate !== edge) followOutside(child, candidate, generation, seen, inherited, edge ? 'alternative' : 'conflict');
        }
        if (node.id) deepest = Math.max(deepest, generation);
        const nextSeen = node.id ? new Set([...seen, node.id]) : seen;
        descend(node.id, nextPath, nextSeen, node.status === 'tentative');
      }
      for (const edge of unplaced) followOutside(child, edge, generation, seen, inherited, 'side');
    }

    descend(root, '', new Set([root]), false);
    return {levels, outside: [...outside.values()].sort((a, b) => a.generation - b.generation), deepest};
  }

  function svg(tag, attributes = {}, contents) {
    const element = document.createElementNS(ns, tag);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
    if (contents !== undefined) element.textContent = contents;
    return element;
  }

  function wrap(name, max, limit) {
    const lines = [];
    for (const word of name.split(/\s+/)) {
      const last = lines.at(-1);
      if (last && last.length + word.length + 1 <= max) lines[lines.length - 1] += ' ' + word;
      else lines.push(word);
    }
    return lines.slice(0, limit).map((line, i) => line.length > max || (i === limit - 1 && lines.length > limit)
      ? line.slice(0, max - 1).trimEnd() + '…' : line);
  }

  function mount(host, options) {
    const {data, english, personHref, recordHref, treeHref, selectRoot} = options;
    const t = (he, en) => english ? en : he;
    const palette = {...paint, ...options.colors};
    let root = options.root;
    let depth = options.depth || 3;
    let mode = ['fan', 'continuous', 'generations'].includes(options.mode) ? options.mode : 'continuous';
    let showSiblings = !!options.showSiblings;
    let bounds;
    let printable;
    const branchLabels = [
      t('אבי האב', 'Father’s father'), t('אם האב', 'Father’s mother'),
      t('אבי האם', 'Mother’s father'), t('אם האם', 'Mother’s mother')
    ];
    let selectedPath = '';
    const names = id => data.people[id]?.name[english ? 1 : 0];
    const date = id => {
      if (data.reviews[id]?.suppressYears) return '';
      const [born, died] = data.people[id]?.years || [];
      return born && died ? '\u2066' + born + '–' + died + '\u2069' : born ? t('נ׳ ', 'b. ') + born : died ? t('נפ׳ ', 'd. ') + died : '';
    };
    const status = {
      documented: t('קשר רשום', 'Catalogued link'), tentative: t('קשר משוער', 'Tentative link'),
      missing: t('הורה לא רשום', 'Parent unrecorded'), cycle: t('הקשר חוזר לאדם שכבר בענף', 'Link repeats a person in this branch'),
      conflict: t('כמה קשרים אפשריים', 'Multiple possible links'),
      unplaced: t('הצד אינו מזוהה', 'Parent side unassigned'), blank: '', root: t('האדם במוקד', 'Focused person')
    };
    const sourceTypes = {
      primary: t('מקור ראשוני', 'Primary source'), testimony: t('עדות', 'Testimony'),
      secondary: t('מקור משני', 'Secondary source'), excerpt: t('תמצית או העתק', 'Extract or copy'),
      book: t('ספר', 'Book'), index: t('אינדקס', 'Index'), ocr: t('זיהוי טקסט', 'OCR'),
      pressSummary: t('סיכום עיתונות', 'Press summary')
    };
    const side = index => index === '0' ? t('צד האב', 'Paternal side') : t('צד האם', 'Maternal side');
    const generations = [t('מוקד', 'Focus'), t('הורים', 'Parents'), t('סבים וסבתות', 'Grandparents')];
    const generation = n => generations[n] || t('דור ', 'Generation ') + n;
    function html(tag, text, className, parent) {
      const el = document.createElement(tag);
      if (text) el.textContent = text;
      if (className) el.className = className;
      if (parent) parent.append(el);
      return el;
    }
    const button = (text, parent, action) => {
      const el = html('button', text, '', parent);
      el.type = 'button';
      el.onclick = action;
      return el;
    };
    const link = (text, url, parent, className) => {
      const el = html('a', text, className, parent);
      el.href = url;
      return el;
    };

    const panel = html('section', '', 'ancestor-fan');
    host.replaceChildren(panel);
    panel.style.setProperty('--fan-father', palette.father);
    panel.style.setProperty('--fan-mother', palette.mother);
    panel.style.setProperty('--fan-unknown', palette.unknown);
    panel.style.setProperty('--fan-doubt', palette.tentative);
    panel.style.setProperty('--fan-ink', palette.ink);
    panel.style.setProperty('--fan-stage', palette.stage);
    panel.style.setProperty('--fan-accent', palette.accent);
    panel.style.setProperty('--fan-panel', palette.document);
    const heading = html('div', '', 'fan-heading', panel);
    const copy = html('div', '', '', heading);
    const back = link(t('עץ המשפחה', 'Family tree'), treeHref(root), copy, 'fan-back');
    const title = html('h1', names(root), '', copy);
    const titleDate = html('p', date(root), 'fan-title-date', copy);
    titleDate.hidden = !date(root);
    const headingActions = html('div', '', 'fan-heading-actions', heading);
    if (options.switchLanguage) button(t('English', 'עברית'), headingActions, options.switchLanguage);
    const tabs = html('div', '', 'fan-views', headingActions);
    tabs.setAttribute('role', 'group');
    tabs.setAttribute('aria-label', t('תצוגת העץ', 'Tree view'));
    const views = {
      continuous: t('עץ רציף', 'Continuous tree'),
      fan: t('מניפה', 'Fan chart'),
      generations: t('לפי דורות', 'By generation')
    };
    for (const [value, label] of Object.entries(views)) {
      const control = button(label, tabs, () => {
        if (mode === value) return;
        if (options.selectMode) { options.selectMode(value, root); return; }
        mode = value;
        selectedPath = '';
        draw();
      });
      control.dataset.view = value;
    }
    const toolbar = html('div', '', 'fan-toolbar', panel);
    const search = html('div', '', 'fan-search', toolbar);
    html('label', t('חיפוש אדם', 'Find a person'), 'fan-field-label', search).htmlFor = 'fan-search-input';
    const input = html('input', '', '', search);
    input.type = 'search';
    input.id = 'fan-search-input';
    input.placeholder = t('שם בעברית או באנגלית', 'Name or alternate spelling');
    const results = html('div', '', 'fan-results', search);
    results.setAttribute('aria-label', t('תוצאות חיפוש', 'Search results'));
    results.hidden = true;
    const depthControl = html('div', '', '', toolbar);
    html('label', t('דורות אחורה', 'Generations back'), '', depthControl).htmlFor = 'fan-depth';
    const select = html('select', '', '', depthControl);
    select.id = 'fan-depth';
    select.setAttribute('data-native-select', '');
    const siblingControl = html('label', '', 'fan-siblings', toolbar);
    const siblingInput = html('input', '', '', siblingControl);
    siblingInput.type = 'checkbox';
    siblingInput.checked = showSiblings;
    html('span', t('הצגת אחאים', 'Show siblings'), '', siblingControl);
    siblingInput.onchange = () => {
      showSiblings = siblingInput.checked;
      options.changeSiblings?.(showSiblings);
      draw();
    };
    select.onchange = () => { depth = Number(select.value); selectedPath = ''; options.changeDepth?.(depth); draw(); };
    const output = html('div', '', 'fan-output', toolbar);
    button(t('שמירת SVG', 'Save SVG'), output, exportSvg);
    button(t('הדפסה / PDF', 'Print / PDF'), output, () => window.print());

    const layout = html('div', '', 'fan-layout', panel);
    const stage = html('div', '', 'fan-stage', layout);
    const zoomBar = html('div', '', 'fan-zoom', stage);
    const zoomIn = button('+', zoomBar, () => viewport.zoom(1 / 1.28));
    zoomIn.setAttribute('aria-label', t('הגדלה', 'Zoom in'));
    const zoomOut = button('−', zoomBar, () => viewport.zoom(1.28));
    zoomOut.setAttribute('aria-label', t('הקטנה', 'Zoom out'));
    button(t('למרכז', 'Center'), zoomBar, () => viewport.reset());
    button(t('התאמה למסך', 'Fit to view'), zoomBar, () => viewport.fit());
    const zoomValue = html('span', '', 'fan-zoom-value', zoomBar);
    zoomValue.dir = 'ltr';
    const diagram = svg('svg', {tabindex: 0, class: 'fan-live-svg', role: 'group',
      'aria-label': t('תרשים משפחה. אפשר לגרור, להשתמש בחצים או להגדיל.', 'Family diagram. Drag, use arrow keys, or zoom.')});
    stage.append(diagram);
    const viewport = ArchiveTreeViewport(diagram, value => { zoomValue.textContent = value + '%'; });
    const info = html('div', '', 'fan-info', layout);
    const outsidePanel = html('section', '', 'fan-outside', info);
    const details = html('section', '', 'fan-details', info);
    details.setAttribute('aria-live', 'polite');
    const legend = html('ul', '', 'fan-legend', info);
    const statusLegend = [
      ['tentative', status.tentative], ['missing', t('הורה חסר או צד לא מזוהה', 'Unrecorded parent or unassigned role')]
    ];
    function legendItem(key, label, color) {
      const item = html('li', '', '', legend);
      const swatch = html('i', '', key, item);
      if (color) swatch.style.backgroundColor = color;
      swatch.setAttribute('aria-hidden', 'true');
      html('span', label, '', item);
    }
    const roster = html('div', '', 'fan-roster', panel);

    const normalize = text => text.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '')
      .replaceAll('ł', 'l').replace(/[׳״'’".,־-]/g, ' ');
    const index = Object.keys(data.people).sort((a, b) => names(a).localeCompare(names(b), english ? 'en' : 'he'))
      .map(id => [id, normalize(data.people[id].name.join(' ') + ' ' + data.people[id].aliases)]);
    function changeRoot(id) {
      results.hidden = true;
      if (selectRoot) { selectRoot(id, mode); return; }
      root = id;
      back.href = treeHref(root);
      title.textContent = names(root);
      titleDate.textContent = date(root);
      titleDate.hidden = !date(root);
      input.value = '';
      selectedPath = '';
      draw();
    }
    function searchPeople() {
      results.replaceChildren();
      const terms = normalize(input.value).trim().split(/\s+/);
      results.hidden = !terms[0];
      if (results.hidden) return;
      const matches = index.filter(([, haystack]) => terms.every(term => haystack.includes(term))).slice(0, 12);
      for (const [id] of matches) button(names(id), results, () => changeRoot(id));
      if (!matches.length) html('p', t('לא נמצאו אנשים', 'No matching people'), '', results);
    }
    input.oninput = searchPeople;
    input.onfocus = searchPeople;
    search.onfocusout = event => { if (!search.contains(event.relatedTarget)) results.hidden = true; };
    search.onkeydown = event => {
      if (event.key === 'Escape') { input.focus(); results.hidden = true; }
      const buttons = [...results.querySelectorAll('button')];
      if (results.hidden || !buttons.length) return;
      const current = buttons.indexOf(document.activeElement);
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const next = event.key === 'ArrowDown' ? Math.min(current + 1, buttons.length - 1) : current - 1;
        (buttons[next] || input).focus();
      }
      if (event.key === 'Enter' && event.target === input) { event.preventDefault(); buttons[0].click(); }
    };

    function evidenceList(evidence, target) {
      const list = html('ul', '', 'fan-evidence-list', target);
      const style = entry => entry.status === 'tentative' ? 'tentative' : 'recorded';
      for (const entry of [...evidence].sort((a, b) => style(a).localeCompare(style(b)))) {
        if (!recordHref) continue;
        const row = html('li', '', 'fan-evidence-item', list);
        row.dataset.evidence = style(entry);
        const source = data.sources[entry.source];
        const sourceLink = link(source?.title?.[english ? 1 : 0] || entry.source, recordHref(entry.source), row);
        sourceLink.title = entry.source;
        const label = sourceTypes[source?.kind] || t('רשומת ארכיון', 'Archive record');
        html('small', [label, entry.status === 'tentative' && t('קשר או זיהוי מסויג', 'Qualified link or identification')]
          .filter(Boolean).join(' · '), '', row);
      }
    }

    function selectNode(node) {
      selectedPath = node.path;
      for (const group of diagram.querySelectorAll('[data-path]')) {
        group.setAttribute('aria-pressed', String(group.dataset.path === selectedPath));
      }
      details.replaceChildren();
      const context = node.context || (node.path.length
        ? [side(node.path[0]), node.path.length >= 2 && branchLabels[parseInt(node.path.slice(0, 2), 2)],
          generation(node.path.length)].filter(Boolean).join(' · ') : status.root);
      html('div', context, 'fan-context', details);
      html('h2', names(node.id) || node.unionTitle || status[node.status], '', details);
      const dates = date(node.id);
      if (dates) html('p', dates, 'fan-dates', details).dir = 'auto';
      if (node.id && node.path) {
        const certainty = node.edgeStatus && node.status !== node.edgeStatus
          ? t('קשר רשום בענף משוער', 'Catalogued link on a tentative branch') : status[node.status];
        html('p', certainty, 'fan-status', details);
      }
      if (node.child && !node.id) html('p', t('בתיק המשפחה של ', 'In the family records for ') + names(node.child), '', details);
      if (node.id) {
        const links = html('div', '', 'fan-detail-links', details);
        link(t('לתיק האדם', 'View dossier'), personHref(node.id), links);
        if (node.id !== root) button(t('להציב במוקד', 'Set as focus'), links, () => changeRoot(node.id));
      }
      const review = data.reviews[node.id];
      if (review) {
        const note = html('details', '', 'fan-review', details);
        html('summary', t('סתירות פתוחות ברשומות', 'Open conflicts in the records'), '', note);
        html('p', review.text[english ? 1 : 0], '', note);
        evidenceList(review.sources.map(source => ({source})), note);
      }
      if (node.sources?.length && recordHref) {
        const sources = html('details', '', 'fan-source-box', details);
        html('summary', t('ראיות לקשר', 'Relationship evidence'), '', sources);
        sources.open = true;
        const body = html('div', '', 'fan-sources', sources);
        if (node.links?.length) {
          for (const parent of node.links) {
            html('h3', names(parent.parent) + ' · ' + status[parent.status], '', body);
            evidenceList(parent.evidence, body);
          }
        } else {
          evidenceList(node.evidence || node.sources.map(source => ({source, status: node.edgeStatus || node.status})), body);
        }
      }
    }

    function renderFan(levels, activeDepth) {
      const radius = Math.max(279, center + activeDepth * 80);
      const cx = radius + 42, cy = radius + 35;
      const fanWidth = cx * 2, fanHeight = cy + radius * .35 + 36;
      diagram.append(svg('title', {}, t('מניפת אבות קדמונים של ', 'Ancestor fan chart for ') + names(root)));
      const step = (radius - center) / activeDepth;
      const paper = palette.stage;
      const rules = svg('defs');
      const pattern = svg('pattern', {id: 'fan-hatch', width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)'});
      pattern.append(svg('rect', {width: 8, height: 8, fill: palette.unknown}),
        svg('path', {d: 'M0 0 V8', stroke: palette.line, 'stroke-width': 1}));
      rules.append(pattern);
      diagram.append(rules);
      const shapes = svg('g');
      const labels = svg('g', {'aria-hidden': 'true', 'pointer-events': 'none'});
      diagram.append(shapes, labels);
      for (const [n, nodes] of levels.entries()) {
        for (const node of nodes) {
          const counter = Number.parseInt(node.path, 2) || 0;
          const angle = sweep / nodes.length, a = start + counter * angle, b = a + angle;
          const inner = center + (n - 1) * step;
          const outer = inner + step;
          const branch = parseInt(node.path.slice(0, 2), 2);
          const base = n > 1 ? palette.branches[branch] : node.path[0] === '0' ? palette.father : palette.mother;
          const fill = !n ? palette.ink : node.id ? mix(base, .30 + .078 * (n - 1), paper)
            : node.status === 'blank' ? mix(palette.unknown, 0.55, paper) : 'url(#fan-hatch)';
          const group = svg('g', {'data-path': node.path, 'data-status': node.status});
          if (node.id) group.setAttribute('data-id', node.id);
          if (n > 1) group.setAttribute('data-branch', branch);
          const inset = Math.min(.25, angle * .07);
          const label = names(node.id) || status[node.status];
          group.append(svg(n ? 'path' : 'circle', {
            ...(n ? {d: wedge(cx, cy, inner, outer, a + inset, b - inset)} : {cx, cy, r: center - 3}),
            fill, stroke: node.status === 'tentative' ? palette.tentative : paper,
            class: 'fan-sector-shape',
            'stroke-width': node.status === 'tentative' ? 1.7 : 2.1,
            'stroke-linejoin': 'round',
            'stroke-dasharray': node.status === 'tentative' ? '4 3' : 'none'
          }));
          if (node.status !== 'blank') {
            group.append(svg('title', {}, [label, date(node.id), status[node.status]].filter(Boolean).join(' · ')));
            group.setAttribute('tabindex', '0');
            group.setAttribute('role', 'button');
            group.setAttribute('aria-label', label + (node.path ? ' · ' + side(node.path[0]) + ' · ' + generation(n) : ''));
            group.onclick = () => selectNode(node);
            group.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectNode(node); } };
          }
          if (label) {
            const mid = (a + b) / 2;
            const point = n ? polar(cx, cy, (inner + outer) / 2, mid) : `${cx} ${cy}`;
            const tangent = mid + 90;
            const rotation = !n ? 0 : tangent < -90 ? tangent + 180 : tangent > 90 ? tangent - 180 : tangent;
            const font = !n ? 17 : activeDepth <= 2 ? 17 : n >= 4 ? 12 : n === 3 ? 13 : 14;
            const chars = [16, 16, 16, 15, 12][n];
            const lines = n > 4
              ? [node.id ? '•' : '']
              : node.id ? wrap(label, chars, 2) : [node.status === 'missing' ? '–' : '?'];
            if (n <= 4 && node.id && date(node.id)) lines.push(date(node.id));
            const text = svg('text', {
              transform: `translate(${point}) rotate(${rotation})`, 'pointer-events': 'none',
              'text-anchor': 'middle', fill: n ? palette.ink : paper,
              'font-family': typeface, 'font-size': font, 'font-weight': 700
            });
            for (const [i, str] of lines.entries()) {
              const isDate = i === lines.length - 1 && str === date(node.id);
              text.append(svg('tspan', {x: 0, y: (i - (lines.length - 1) / 2) * (font + 3) + font / 3,
                'font-size': isDate ? font - 2 : font, 'font-weight': isDate ? 400 : 700,
                direction: /[\u0590-\u05ff]/.test(str) ? 'rtl' : 'ltr', 'unicode-bidi': 'embed'}, str));
            }
            labels.append(text);
          }
          shapes.append(group);
        }
      }
      for (const [i, x] of [cx - radius * .77, cx + radius * .77].entries()) {
        diagram.append(svg('text', {x, y: fanHeight - 12, fill: palette.ink, 'font-size': 17, 'font-weight': 700,
          'text-anchor': 'middle', 'font-family': typeface}, side(String(i))));
      }

      return [0, 0, fanWidth, fanHeight];
    }

    function renderOutside(target, parents) {
      html('h2', t('קשרים המוצגים לצד המניפה', 'Relationships shown beside the fan'), '', target);
      const reasons = {
        side: t('צד ההורה אינו מזוהה', 'Parent side unassigned'),
        branch: t('מיקום הענף אינו מזוהה', 'Branch position unassigned'),
        alternative: t('קשר חלופי', 'Alternative link'),
        conflict: t('כמה מועמדים לאותו צד', 'Multiple candidates for this side')
      };
      const content = html('div', '', 'fan-outside-rows', target);
      let lastGeneration;
      for (const parent of parents) {
        if (parent.generation !== lastGeneration) {
          html('h3', generation(parent.generation), '', content);
          lastGeneration = parent.generation;
        }
        const row = html('div', '', 'fan-outside-link', content);
        row.dataset.child = parent.child;
        row.dataset.parent = parent.id;
        link(names(parent.id), personHref(parent.id), row);
        const certainty = parent.status === parent.edgeStatus ? status[parent.status]
          : t('קשר רשום בענף משוער', 'Catalogued link on a tentative branch');
        html('small', [t('הורה של ', 'Parent of ') + names(parent.child), reasons[parent.reason], certainty].join(' · '), '', row);
        if (recordHref) evidenceList(parent.evidence, row);
      }
    }

    function draw() {
      const fullModel = model(data, root, 7);
      const maxDepth = Math.max(1, fullModel.deepest);
      const activeDepth = Math.min(depth, maxDepth);
      select.replaceChildren();
      for (let n = 1; n <= maxDepth; n++) html('option', String(n), '', select).value = n;
      select.value = activeDepth;
      const {levels, outside} = activeDepth === 7 ? fullModel : model(data, root, activeDepth);
      panel.dataset.mode = mode;
      for (const choice of tabs.children) choice.setAttribute('aria-pressed', String(choice.dataset.view === mode));
      depthControl.hidden = mode === 'continuous';
      siblingControl.hidden = mode === 'fan';
      layout.hidden = mode === 'generations';
      output.hidden = mode === 'generations';
      roster.replaceChildren();
      outsidePanel.replaceChildren();
      outsidePanel.hidden = mode !== 'fan' || !outside.length;
      diagram.replaceChildren();
      printable?.remove();
      if (mode === 'continuous') {
        const tree = ArchiveContinuousTree.model(data, root);
        const chart = ArchiveContinuousTree.render(diagram, tree, {
          svg, names, date, wrap, t, palette, mix, typeface, selectNode, showSiblings, english
        });
        bounds = chart.bounds;
        viewport.setup(bounds, chart.focus);
        legend.replaceChildren();
        legendItem('documented', status.documented);
        legendItem(...statusLegend[0]);
        attachPrint();
        selectNode(chart.nodes.find(node => node.path === selectedPath) || chart.nodes[0]);
        return;
      }
      if (mode === 'fan') {
        if (outside.length) renderOutside(outsidePanel, outside);
        bounds = renderFan(levels, activeDepth);
        viewport.setup(bounds);
        legend.replaceChildren();
        if (activeDepth === 1) {
          legendItem('branch', side('0'), palette.father);
          legendItem('branch', side('1'), palette.mother);
        } else {
          branchLabels.forEach((label, n) => legendItem('branch', label, palette.branches[n]));
        }
        statusLegend.forEach(item => legendItem(...item));
        attachPrint();
      }

      const list = html('details', '', 'fan-disclosure', roster);
      html('summary', t('שמות לפי דור', 'Names by generation'), '', list);
      list.open = mode === 'generations';
      for (const [n, nodes] of levels.entries()) {
        if (!n && mode !== 'generations') continue;
        html('h3', generation(n), '', list);
        const rows = html('ul', '', '', list);
        for (const node of nodes.filter(node => node.status !== 'blank')) {
          const row = html('li', '', '', rows);
          if (node.id) link(names(node.id), personHref(node.id), row);
          else html('span', status[node.status], '', row);
          html('small', [node.path && side(node.path[0]), date(node.id), node.id && status[node.status]].filter(Boolean).join(' · '), '', row);
        }
      }
      if (mode === 'generations' && outside.length) {
        const others = html('section', '', 'fan-disclosure fan-outside', roster);
        renderOutside(others, outside);
      }
      if (mode === 'generations') {
        const tree = ArchiveContinuousTree.model(data, root);
        const relatives = html('details', '', 'fan-disclosure', roster);
        relatives.open = true;
        html('summary', t('משפחה קרובה וצאצאים', 'Immediate family and descendants'), '', relatives);
        const rows = html('ul', '', '', relatives);
        const renderRelative = (person, role) => {
          const row = html('li', '', '', rows);
          link(names(person.id), personHref(person.id), row);
          html('small', [role, date(person.id), status[person.status]].filter(Boolean).join(' · '), '', row);
        };
        for (const family of tree.groups) {
          family.partners.forEach(id => renderRelative({...family, id}, t('בן או בת זוג', 'Partner or co-parent')));
          for (const child of family.children) {
            renderRelative(child, t('ילד או ילדה', 'Child'));
            for (const group of child.groups) for (const grandchild of group.children) {
              renderRelative(grandchild, t('נכד או נכדה', 'Grandchild'));
            }
          }
        }
        if (showSiblings) tree.siblings.forEach(person => renderRelative(person, t('אח או אחות', 'Sibling')));
      } else {
        selectNode(levels.flat().find(node => node.path === selectedPath) || levels[0][0]);
      }
    }

    function completeSvg() {
      const copy = diagram.cloneNode(true);
      copy.setAttribute('viewBox', bounds.join(' '));
      copy.setAttribute('width', bounds[2]);
      copy.setAttribute('height', bounds[3]);
      copy.removeAttribute('tabindex');
      copy.removeAttribute('class');
      copy.prepend(svg('rect', {x: bounds[0], y: bounds[1], width: bounds[2], height: bounds[3], fill: palette.stage}));
      copy.querySelectorAll('[tabindex]').forEach(el => {
        el.removeAttribute('tabindex');
        el.removeAttribute('role');
        el.removeAttribute('aria-pressed');
      });
      return copy;
    }

    function attachPrint() {
      printable = completeSvg();
      printable.setAttribute('class', 'fan-print-svg');
      printable.setAttribute('aria-hidden', 'true');
      printable.querySelector('pattern')?.setAttribute('id', 'fan-print-hatch');
      for (const shape of printable.querySelectorAll('[fill="url(#fan-hatch)"]')) shape.setAttribute('fill', 'url(#fan-print-hatch)');
      stage.append(printable);
    }

    function exportSvg() {
      const copy = completeSvg();
      const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], {type: 'image/svg+xml;charset=utf-8'}));
      const download = document.createElement('a');
      download.href = url;
      download.download = mode + '-' + root + '.svg';
      download.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    draw();
  }
  return {mount, model};
})();
