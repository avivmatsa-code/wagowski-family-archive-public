'use strict';

window.ArchiveFanData = (() => {
  const parentRoles = {f: 0, m: 1, motherDeclarant: 1, fBride: 0, mBride: 1, fGroom: 0, mGroom: 1};
  const yearOf = date => /^\d{4}(?:-\d{2}){0,2}\??$/.test(date || '')
    ? (date.endsWith('?') ? '≈' : '') + date.slice(0, 4) : '';

  function addEvidence(evidence, source, tentative) {
    // A qualified reading in one place must not erase another reading of the same relationship.
    const seen = evidence.get(source);
    evidence.set(source, seen === undefined ? tentative : seen || tentative);
  }

  function claim(evidence) {
    const entries = [...evidence].map(([source, tentative]) => ({
      source, status: tentative ? 'tentative' : 'documented'
    }));
    return {
      status: entries.some(entry => entry.status === 'documented') ? 'documented' : 'tentative',
      sources: entries.map(entry => entry.source),
      evidence: entries
    };
  }

  function build(people, records, publishedRoles = {}, reviews = {}) {
    const parents = Object.create(null);
    const years = Object.create(null);
    const families = new Map();
    const sources = Object.fromEntries(records.map(record => [record.id, {
      title: record.title, kind: record.kind || ''
    }]));

    for (const record of records) {
      const mentions = new Map(record.people.map(mention => [mention.person, mention]));
      for (const rel of record.relations || []) {
        const pair = [...new Set(rel.pair)].filter(id => Object.hasOwn(people, id)).sort();
        if (!pair.length) continue;
        const key = JSON.stringify(pair);
        const family = families.get(key) || {pair, evidence: new Map(), marriages: new Map(), children: new Map()};
        families.set(key, family);
        const tentativePair = !!rel.probable || pair.some(id => mentions.get(id)?.probable);
        addEvidence(family.evidence, record.id, tentativePair);
        const roles = pair.map(id => mentions.get(id)?.role);
        if (record.type === 'M' && roles.some(role => ['g', 'groom'].includes(role))
          && roles.some(role => ['b', 'bride'].includes(role))) {
          family.marriages.set(record.id, {source: record.id, year: yearOf(record.event),
            status: tentativePair ? 'tentative' : 'documented'});
        }

        for (const child of new Set(rel.children)) {
          if (!Object.hasOwn(people, child) || pair.includes(child)) continue;
          const familyLinks = family.children.get(child) || new Map();
          family.children.set(child, familyLinks);
          const edges = parents[child] ||= Object.create(null);
          const childMention = mentions.get(child);
          for (const id of pair) {
            const edge = edges[id] ||= {id, evidence: new Map(), roles: new Map()};
            const tentative = !!(rel.probable || mentions.get(id)?.probable || childMention?.probable);
            addEvidence(edge.evidence, record.id, tentative);
            const familyEvidence = familyLinks.get(id) || new Map();
            familyLinks.set(id, familyEvidence);
            addEvidence(familyEvidence, record.id, tentative);
            const verified = publishedRoles[record.id]?.[child]?.[id];
            const role = mentions.get(id)?.role;
            const childRole = childMention?.role;
            const roleApplies = Object.hasOwn(parentRoles, role) && (!/Bride|Groom/.test(role)
              || (/Bride$/.test(role) ? ['b', 'bride'] : ['g', 'groom']).includes(childRole));
            const side = verified ?? (roleApplies ? parentRoles[role] : undefined);
            if (side !== undefined) edge.roles.set(record.id, side);
          }
        }
      }

      const addYear = (id, side, date) => {
        if (!Object.hasOwn(people, id) || !yearOf(date)) return;
        const entry = years[id] ||= [new Set(), new Set()];
        entry[side].add(yearOf(date));
      };
      for (const person of record.people) {
        if (person.probable) continue;
        if (record.type === 'B' && person.role === 'child') addYear(person.person, 0, record.event);
        if (record.type === 'D' && person.role === 'deceased') addYear(person.person, 1, record.event);
      }
      for (const event of record.milestones || []) {
        const label = event.label[1];
        if (/tentative match|possible identification/i.test(label)) continue;
        if (/^Birth\b/.test(label)) addYear(event.person, 0, event.date);
        if (/^Death\b/.test(label)) addYear(event.person, 1, event.date);
      }
    }

    return {
      sources,
      reviews,
      families: [...families.values()].map(family => ({
        pair: family.pair, ...claim(family.evidence), marriages: [...family.marriages.values()],
        children: [...family.children].map(([id, parentLinks]) => {
          const links = [...parentLinks].map(([parent, evidence]) => ({parent, ...claim(evidence)}));
          const evidence = new Map();
          links.forEach(link => link.evidence.forEach(entry => addEvidence(evidence, entry.source, entry.status === 'tentative')));
          return {id, ...claim(evidence), links,
            status: links.some(link => link.status === 'tentative') ? 'tentative' : 'documented'};
        })
      })),
      people: Object.fromEntries(Object.entries(people).map(([id, p]) => {
        const [born, died] = (years[id] || [new Set(), new Set()]).map(values => values.size === 1 ? [...values][0] : '');
        return [id, {name: p.name, aliases: p.aliases || '', years: born || died ? [born, died] : []}];
      })),
      parents: Object.fromEntries(Object.entries(parents).map(([child, entries]) => [child,
        Object.values(entries).map(edge => {
          const result = claim(edge.evidence);
          const sides = new Set(result.evidence.filter(item => item.status === result.status && edge.roles.has(item.source))
            .map(item => edge.roles.get(item.source)));
          return {id: edge.id, side: sides.size === 1 ? [...sides][0] : null, ...result};
        })
      ]))
    };
  }
  return {build};
})();
