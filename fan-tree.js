'use strict';

window.ArchiveContinuousTree = (() => {
  const rows = {grandparents: 35, parents: 133, focus: 234, children: 403, grandchildren: 504};

  function model(data, root) {
    const getParents = (id, seen) => (data.parents[id] || [])
      .filter(edge => !seen.includes(edge.id))
      .sort((a, b) => (a.side ?? 2) - (b.side ?? 2) || a.status.localeCompare(b.status));
    const parents = getParents(root, [root]).map(edge => ({
      ...edge, grandparents: getParents(edge.id, [root, edge.id])
    }));
    const familiesByParent = new Map();
    for (const family of data.families) {
      for (const id of family.pair) {
        const groups = familiesByParent.get(id) || [];
        groups.push(family);
        familiesByParent.set(id, groups);
      }
    }
    function descendants(id, seen, remaining) {
      if (!remaining) return [];
      return (familiesByParent.get(id) || []).map(family => ({
        ...family,
        partners: family.pair.filter(partner => partner !== id && !seen.includes(partner)),
        children: family.children.filter(child => !seen.includes(child.id)).map(child => ({
          ...child, groups: descendants(child.id, [...seen, child.id], remaining - 1)
        }))
      }));
    }
    const evidence = new Map();
    for (const parent of parents) {
      for (const family of familiesByParent.get(parent.id) || []) {
        for (const child of family.children) {
          if (child.id === root || parents.some(edge => child.id === edge.id)) continue;
          const sharedLink = child.links?.find(link => link.parent === parent.id) || child;
          const status = parent.status === 'tentative' || sharedLink.status === 'tentative' ? 'tentative' : 'documented';
          const previous = evidence.get(child.id);
          const sources = [...new Set([...parent.sources, ...sharedLink.sources])];
          const support = [...parent.evidence, ...sharedLink.evidence].filter((item, i, all) =>
            all.findIndex(other => other.source === item.source && other.status === item.status) === i);
          if (!previous || (previous.status === 'tentative' && status === 'documented')) {
            evidence.set(child.id, {id: child.id, status, sources, evidence: support});
          } else if (previous.status === status) {
            previous.sources = [...new Set([...previous.sources, ...sources])];
            previous.evidence = [...previous.evidence, ...support].filter((item, i, all) =>
              all.findIndex(other => other.source === item.source && other.status === item.status) === i);
          }
        }
      }
    }
    return {root, parents, groups: descendants(root, [root], 2), siblings: [...evidence.values()]};
  }

  function render(diagram, tree, context) {
    const {svg, names, date, wrap, t, palette, mix, typeface, selectNode, showSiblings, english} = context;
    const compact = diagram.clientWidth < 650;
    const cardWidth = compact ? 145 : 154;
    const cardHeight = compact ? 53 : 48;
    const column = compact ? 154 : 175;
    const gap = compact ? 17 : 26;
    const nodes = [];
    const connectors = [];
    const notes = [];
    const unions = [];
    const ink = palette.ink;
    const paper = palette.stage;
    let left = -cardWidth / 2, right = cardWidth / 2;
    let bottom = rows.focus + cardHeight;
    const mirror = x => english ? x : -x;

    function node(id, x, y, key, title, edge = {}) {
      x = mirror(x);
      nodes.push({...edge, id, x, y, path: key, context: title});
      left = Math.min(left, x - cardWidth / 2);
      right = Math.max(right, x + cardWidth / 2);
      bottom = Math.max(bottom, y + cardHeight);
    }
    function note(text, x, y) {
      x = mirror(x);
      notes.push({text, x, y});
      bottom = Math.max(bottom, y + 12);
    }
    function elbow(fromX, fromY, toX, toY, lane, status, color = palette.connector) {
      fromX = mirror(fromX);
      toX = mirror(toX);
      const dir = Math.sign(toX - fromX);
      const r = Math.min(13, Math.abs(toX - fromX) / 2, Math.abs(fromY - lane) / 2, Math.abs(toY - lane) / 2);
      const down = Math.sign(toY - fromY);
      const d = r > 0
        ? `M${fromX} ${fromY} V${lane - down * r} Q${fromX} ${lane} ${fromX + dir * r} ${lane} H${toX - dir * r} Q${toX} ${lane} ${toX} ${lane + down * r} V${toY}`
        : `M${fromX} ${fromY} V${toY}`;
      connectors.push(svg('path', {
        d, fill: 'none', stroke: status === 'tentative' ? palette.tentative : color,
        'stroke-width': status === 'tentative' ? 1.45 : 1.25,
        opacity: status === 'tentative' ? .93 : .77,
        'stroke-dasharray': status === 'tentative' ? '4 4' : 'none', 'stroke-linecap': 'round',
        'data-status': status, 'pointer-events': 'none'
      }));
    }

    node(tree.root, 0, rows.focus, '', t('האדם במוקד', 'Focused person'), {status: 'root'});
    const ancestorWidths = tree.parents.map(parent => Math.max(1, parent.grandparents.length) * column);
    let upperX = -ancestorWidths.reduce((a, b) => a + b, 0) / 2;
    tree.parents.forEach((parent, i) => {
      const width = ancestorWidths[i], x = upperX + width / 2;
      const y = rows.parents;
      const color = parent.side === 0 ? palette.father : parent.side === 1 ? palette.mother : palette.connector;
      node(parent.id, x, y, 'parent-' + i, t('הורה', 'Parent'), {...parent, color});
      elbow(x, y + cardHeight, 0, rows.focus, rows.focus - 28, parent.status, color);
      parent.grandparents.forEach((grandparent, j) => {
        const gx = upperX + column * (j + .5);
        const status = parent.status === 'tentative' ? 'tentative' : grandparent.status;
        const branch = parent.side != null && grandparent.side != null
          ? palette.branches[parent.side * 2 + grandparent.side] : color;
        node(grandparent.id, gx, rows.grandparents, `parent-${i}-${j}`,
          t('סב או סבתא', 'Grandparent'), {...grandparent, status, edgeStatus: grandparent.status, color: branch});
        elbow(gx, rows.grandparents + cardHeight, x, y, y - 23, status, branch);
      });
      upperX += width;
    });
    if (tree.parents.length < 2) {
      note(tree.parents.length ? t('הורה נוסף אינו רשום', 'One parent is unrecorded')
        : t('אין הורים רשומים', 'No parents are recorded'), 0, rows.focus - 12);
    }

    const groupWidth = group => Math.max(1, group.partners.length,
      group.children.reduce((total, child) => total + Math.max(1,
        child.groups.reduce((sum, subgroup) => sum + subgroup.children.length, 0)), 0)) * column;
    const familyLabel = group => {
      if (!group.partners.length) return t('הורה נוסף אינו רשום', 'Other parent unrecorded');
      if (!group.marriages.length) return t('זוגיות או הורות משותפת', 'Partnership or shared parenting');
      const recorded = group.marriages.filter(marriage => marriage.status === 'documented');
      const years = [...new Set((recorded.length ? recorded : group.marriages).map(m => m.year).filter(Boolean))];
      return [recorded.length ? t('נישואין', 'Marriage') : t('נישואין משוערים', 'Tentative marriage'), ...years].join(' · ');
    };
    const offsets = [column / 2, column / 2];
    tree.groups.forEach((group, index) => {
      const width = groupWidth(group);
      const side = index % 2;
      const dir = side ? -1 : 1;
      const center = dir * (offsets[side] + width / 2 + gap);
      const edgeKey = 'family-' + index;
      const color = palette.branches[(index + 2) % palette.branches.length];
      offsets[side] += width + gap;
      const hubY = rows.focus + 89;
      if (group.partners.length) {
        for (const [p, partner] of group.partners.entries()) {
          const x = center + (p - (group.partners.length - 1) / 2) * column;
          node(partner, x, rows.focus, edgeKey + '-partner-' + p,
            familyLabel(group), {...group, color, sources: [...new Set([...group.marriages.map(m => m.source), ...group.sources])]});
          elbow(x, rows.focus + cardHeight, center, hubY, hubY - 16, group.status, color);
        }
      }
      elbow(0, rows.focus + cardHeight, center, hubY, rows.focus + cardHeight + 15, group.status, color);
      const label = familyLabel(group);
      unions.push({...group, x: mirror(center), y: hubY, color, path: edgeKey, unionTitle: label,
        context: t('קבוצת משפחה', 'Family group'),
        sources: [...new Set([...group.marriages.map(marriage => marriage.source), ...group.sources])]});
      note(label, center, hubY + 20);

      let childX = center - width / 2;
      for (const [i, child] of group.children.entries()) {
        const groups = child.groups.filter(family => family.children.length);
        const count = groups.reduce((total, family) => total + family.children.length, 0);
        const childWidth = Math.max(1, count) * column;
        const x = childX + childWidth / 2;
        node(child.id, x, rows.children, edgeKey + '-' + i, t('ילד או ילדה', 'Child'), {...child, color});
        elbow(center, hubY + 27, x, rows.children, rows.children - 23, child.status, color);
        let nextX = childX;
        for (const [familyIndex, family] of groups.entries()) {
          const gxCenter = nextX + family.children.length * column / 2;
          const partnerNames = family.partners.map(names).join(' · ');
          const needsLabel = groups.length > 1;
          const y = rows.grandchildren + (needsLabel ? 35 : 0);
          const hub = y - 67;
          if (needsLabel) {
            elbow(x, rows.children + cardHeight, gxCenter, hub, hub - 8,
              child.status === 'tentative' ? 'tentative' : family.status, color);
            const label = partnerNames ? wrap(partnerNames, 23, 1)[0] : familyLabel(family);
            note(label, gxCenter, hub + 17);
          }
          for (const [j, grandchild] of family.children.entries()) {
            const gx = nextX + column * (j + .5);
            const status = child.status === 'tentative' ? 'tentative' : grandchild.status;
            node(grandchild.id, gx, y, `${edgeKey}-${i}-${familyIndex}-${j}`,
              [t('נכד או נכדה', 'Grandchild'), partnerNames].filter(Boolean).join(' · '),
              {...grandchild, status, edgeStatus: grandchild.status, color});
            elbow(needsLabel ? gxCenter : x, needsLabel ? hub + 25 : rows.children + cardHeight,
              gx, y, y - 17, status, color);
          }
          nextX += family.children.length * column;
        }
        childX += childWidth;
      }
    });

    if (showSiblings && tree.siblings.length) {
      const side = english ? left : -right;
      const x = side - column;
      note(t('אחים ואחיות לפי הורה משותף', 'Siblings by shared parent'), x, rows.focus - 16);
      tree.siblings.forEach((sibling, i) => node(sibling.id, x, rows.focus + i * 57, 'sibling-' + i,
        t('אח או אחות', 'Sibling'), sibling));
    }

    const top = tree.parents.length ? 5 : rows.focus - 45;
    const bounds = [left - 42, top, Math.max(560, right - left + 84), bottom - top + 34];
    if (bounds[2] === 560) bounds[0] = (left + right - 560) / 2;
    diagram.append(...connectors);
    for (const {text, x, y} of notes) {
      diagram.append(svg('text', {x, y, 'text-anchor': 'middle', fill: palette.soft,
        'font-family': typeface, 'font-size': 12, direction: english ? 'ltr' : 'rtl'}, text));
    }
    function activate(group, subject) {
      group.onclick = () => selectNode(subject);
      group.onkeydown = event => {
        if (!['Enter', ' '].includes(event.key)) return;
        event.preventDefault();
        selectNode(subject);
      };
    }
    for (const union of unions) {
      const {x, y, status, path, unionTitle, color} = union;
      const group = svg('g', {'data-path': path, 'data-union': union.pair.join('/'), 'data-status': status,
        'aria-label': unionTitle, tabindex: 0, role: 'button'});
      const ring = status === 'tentative' ? palette.tentative : color;
      group.append(svg('circle', {cx: x, cy: y, r: 5.25, fill: paper, stroke: ring, 'stroke-width': 1.4,
        class: 'fan-union-shape', 'stroke-dasharray': status === 'tentative' ? '2 2' : 'none'}));
      group.append(svg('circle', {cx: x, cy: y, r: 14, fill: 'transparent'}));
      group.append(svg('title', {}, unionTitle));
      activate(group, union);
      diagram.append(group);
    }
    for (const person of nodes) {
      const {x, y, status, context: title, id, path} = person;
      const focus = status === 'root';
      const tentative = status === 'tentative';
      const color = tentative ? palette.tentative : person.color || palette.connector;
      const group = svg('g', {'data-path': path, 'data-id': id, 'data-status': status,
        'aria-label': names(id) + ' · ' + title, tabindex: 0, role: 'button'});
      group.append(svg('rect', {x: x - cardWidth / 2, y, width: cardWidth, height: cardHeight,
        rx: focus ? 21 : 13, fill: focus ? palette.accent : mix(color, .91, paper),
        stroke: tentative ? palette.tentative : focus ? palette.accent : 'none', 'stroke-width': 1.25,
        'stroke-dasharray': tentative ? '3.5 3' : 'none', class: 'fan-person-shape'}));
      if (!focus) group.append(svg('rect', {x: x + (english ? -1 : 1) * (cardWidth / 2 - 8) - 1.5,
        y: y + 16, width: 3, height: 16, rx: 1.5, fill: color, 'pointer-events': 'none'}));
      const lines = wrap(names(id), compact ? 15 : 17, 2);
      const dates = date(id);
      const name = svg('text', {x, 'pointer-events': 'none', 'text-anchor': 'middle', fill: focus ? paper : ink,
        'font-family': typeface, 'font-size': compact ? 16 : focus ? 14 : 13, 'font-weight': focus ? 750 : 650,
        direction: english ? 'ltr' : 'rtl'});
      const top = lines.length === 1 ? (dates ? 21 : compact ? 32 : 29) : (dates ? 16 : compact ? 22 : 20);
      const leading = compact ? 16 : 13;
      lines.forEach((value, i) => name.append(svg('tspan', {x, y: y + top + i * leading}, value)));
      group.append(svg('title', {}, [names(id), dates, title].filter(Boolean).join(' · ')), name);
      if (dates) group.append(svg('text', {x, y: y + cardHeight - 7, 'pointer-events': 'none', 'text-anchor': 'middle',
        fill: focus ? paper : palette.soft, 'font-family': typeface, 'font-size': compact ? 12 : 10.5,
        direction: /[\u0590-\u05ff]/.test(dates) ? 'rtl' : 'ltr', 'unicode-bidi': 'embed'}, dates));
      activate(group, person);
      diagram.append(group);
    }
    return {nodes: nodes.concat(unions), bounds, focus: [0, rows.focus + cardHeight / 2]};
  }
  return {model, render};
})();
