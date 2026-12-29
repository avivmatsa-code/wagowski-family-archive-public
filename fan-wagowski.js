'use strict';

// Roles explicitly stated in these published records, where the structured
// people array uses generic roles. Each entry annotates an existing pair only.
const wagowskiFanRoles = {
  'WA-78-R664': {
    cd: {p: 0, e: 1},
    e: {rub: 0, s: 1}
  },
  'WA-Kozieglowy-R170-Perel': {
    dp: {sp: 0, fg: 1},
    sp: {'perel-dawid-grandfather': 0, 'perel-hendla-siwek': 1},
    fg: {'goldwasser-icek': 0, 'goldwasser-blima': 1}
  }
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
