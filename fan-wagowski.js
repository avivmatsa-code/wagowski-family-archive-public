'use strict';

// Roles explicitly stated in these published records, where the structured
// people array uses generic roles. Each entry annotates an existing pair only.
const householdRoles = (father, mother, children) =>
  Object.fromEntries(children.map(child => [child, {[father]: 0, [mother]: 1}]));

const wagowskiFanRoles = {
  // House 90A names Jakub, his wife Dobrys and their children. The marriage
  // record already in the archive also names both parents of Sure Ryfka.
  'WA-9880-R200': householdRoles('j', 'd', ['ey', 'hana', 'ab', 'mb', 'hu', 'sr', 'race']),
  'WA-9893-R353': householdRoles('ey', 'fm', ['mo', 'mw']),
  'WA-78-R664': {
    ...householdRoles('p', 'e', ['rr', 'la', 'cd', 'dr']),
    el: {p: 0, ch: 1},
    e: {rub: 0, s: 1}
  },
  'WA-26-R3': householdRoles('mw', 'eng', ['ed', 'fre', 'gb', 'az']),
  'WA-26-R12': householdRoles('mo', 'pr', ['jf', 'est', 'w8', 'rd', 'g9']),
  'WA-Przedborz-R175-Goldberg-Original': {
    ...householdRoles('michal-goldberg', 'ester-goldberg', [
      'hinda-tauba-goldberg', 'ezriel-goldberg', 'moshe-goldberg-father', 'hana-goldberg-brener'
    ]),
    ...householdRoles('moshe-goldberg-father', 'chana-goldberg-mother', [
      'chaja-goldberg-1882', 'szyia-goldberg-1885', 'zalman-wulf-goldberg-1886',
      'frida-goldberg', 'juchweta-goldberg', 'michal-goldberg-1897'
    ])
  },
  'WA-Przedborz-R179-Bankier': {
    ...householdRoles('szaja-bankier', 'rywka-bankier', [
      'liba-bankier', 'hersz-aba-bankier', 'izka-bankier-1853', 'chana-goldberg-mother', 'frajda-bankier-1863'
    ]),
    ...householdRoles('hersz-aba-bankier', 'frimet-gutman-bankier', [
      'manes-bankier', 'aron-mendel-bankier-1882', 'dwojra-lea-bankier-1882',
      'malka-rywka-bankier-1888', 'bankier-child-1894', 'emanuel-bankier'
    ])
  },
  'WA-1921-M246': {'mojzesz-zajd': {'abram-zajd': 0, 'juchweta-goldberg': 1}},
  'WA-1921-M645': {'pinkus-szumiraj': {'abram-ber-szumiraj': 0, 'szajna-sura-gerkenwald': 1}},
  'WA-YV-Szulmajster-Dvora800743': {'moshe-szulmajster-1927': {'dvora-perel-szulmajster': 1}},
  'WA-GENI-Perel-Children': {'zysla-dvora-eibenschutz': {'zysla-perel-eibenschutz': 1}},
  'WA-Kozieglowy-R170-Perel': {
    ...householdRoles('sp', 'fg', ['dp', 'aron-perel-1867', 'mordka-mendel-perel-1873']),
    ...householdRoles('dp', 'ba', ['bp', 'mp', 'judka-perel-1887']),
    ...householdRoles('aron-perel-1867', 'chana-perel-warszawska', ['aron-perel-dawid-icek', 'aron-perel-josek-lejzor']),
    sp: {'perel-dawid-grandfather': 0, 'perel-hendla-siwek': 1},
    fg: {'goldwasser-icek': 0, 'goldwasser-blima': 1}
  },
  'WA-1907-M-Gostinski-Munich': householdRoles('gostinski-samuel-elias', 'tobiasz-ida-aidla', [
    'gostinski-grete', 'gostinski-sophie'
  ]),
  'WA-1927-M-Tockus-Munich': householdRoles('tockus-walter', 'gostinski-grete', ['tockus-ruth', 'tockus-ernst'])
};

// These references expose conflicts already called out in the public dossier.
const wagowskiFanReviews = {
  j: {
    suppressYears: true,
    text: [
      'מועד הלידה והזיהוי בין הרשומות נותרים פתוחים. בתמצית הנישואין מ־1819 הורי יעקב מתוארים כנפטרים, ואילו ברשומת הפטירה מ־1839 יעקב מדווח על מות אמו צירל. השמות שנמסרו לגבי האב אינם מזוהים זה עם זה בוודאות.',
      'Birth timing and identification across records remain open. The 1819 marriage extract describes Jakub’s parents as deceased, while in the 1839 death record Jakub reports his mother Cyrl’s death. The reported father’s names have not been securely identified with one another.'
    ],
    sources: ['WA-9893-R353', 'WA-1819-M32-Lutomiersk', 'WA-1839-D6', 'WA-1855-B63']
  }
};
