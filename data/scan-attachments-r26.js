// Public attachment-only overlay, 29 Dec 2026. Official source rights: https://eli.gov.pl/api/acts/DU/2022/2509/text.html#art_4; JBC public-domain edition: https://jbc.bj.uj.edu.pl/dlibra/publication/edition/431116; https://jbc.bj.uj.edu.pl/dlibra/publication/edition/430211.
// Existing approved public records only. No replacement of record, relationship or research content.
(() => {
  const attachments = [
  {
    "id": "WA-press-007",
    "scan": "scans/WA-press-007.png",
    "scanCredit": [
      "Monitor Polski מס׳ 116, 20.5.1930, עמ׳ 4, סעיף 9226-k. מקור דיגיטלי: Dziennik Ustaw / RCL. מסמך רשמי, סעיף 4(2) לחוק זכויות היוצרים. הורד ב־29.12.2026. חלקים משתי עמודות באותו עמוד חוברו; הטקסט לא שונה.",
      "Monitor Polski, No. 116, 20 May 1930, p. 4, notice 9226-k. Digital source: Dziennik Ustaw / RCL. Official document, Copyright Act Article 4(2). Downloaded 29 December 2026. Two adjoining text-column excerpts combined; text unchanged."
    ],
    "scanCreditUrl": "https://www.dziennikustaw.gov.pl/M1930116000000.pdf#page=4",
    "scanCreditLabel": [
      "סריקת המקור",
      "Original scan"
    ]
  },
  {
    "id": "WA-press-010",
    "scan": "scans/WA-press-010.png",
    "scanCredit": [
      "Monitor Polski מס׳ 122, 30.5.1938, עמ׳ 5, רישום I.161. מקור דיגיטלי: Dziennik Ustaw / RCL. מסמך רשמי, סעיף 4(2) לחוק זכויות היוצרים. הורד ב־29.12.2026. קטע סריקה; רשומות סמוכות הושמטו.",
      "Monitor Polski, No. 122, 30 May 1938, p. 5, entry I.161. Digital source: Dziennik Ustaw / RCL. Official document, Copyright Act Article 4(2). Downloaded 29 December 2026. Cropped excerpt; adjacent entries omitted."
    ],
    "scanCreditUrl": "https://dziennikustaw.gov.pl/M1938122000000.pdf#page=5",
    "scanCreditLabel": [
      "סריקת המקור",
      "Original scan"
    ]
  },
  {
    "id": "WA-press-011",
    "scan": "scans/WA-press-011.png",
    "scanCredit": [
      "Monitor Polski מס׳ 147, 30.6.1939, עמ׳ 6, רישום 25965/A. מקור דיגיטלי: Dziennik Ustaw / RCL. מסמך רשמי, סעיף 4(2) לחוק זכויות היוצרים. הורד ב־29.12.2026. קטע סריקה; רשומות סמוכות הושמטו.",
      "Monitor Polski, No. 147, 30 June 1939, p. 6, entry 25965/A. Digital source: Dziennik Ustaw / RCL. Official document, Copyright Act Article 4(2). Downloaded 29 December 2026. Cropped excerpt; adjacent entries omitted."
    ],
    "scanCreditUrl": "https://dziennikustaw.gov.pl/M1939147000000.pdf#page=6",
    "scanCreditLabel": [
      "סריקת המקור",
      "Original scan"
    ]
  },
  {
    "id": "WA-1927-P4330-Orbach",
    "scan": "scans/WA-1927-P4330-Orbach.png",
    "scanCredit": [
      "Obwieszczenia Publiczne מס׳ 35a, 30.4.1927, עמ׳ 5, רישום 4330. מקור דיגיטלי: הספרייה היגיילונית/JBC (NDIGCZAS019313), נחלת הכלל. הורד ב־29.12.2026. הקטע יושר ונחתך; רשומות סמוכות הושמטו.",
      "Obwieszczenia Publiczne, No. 35a, 30 April 1927, p. 5, entry 4330. Digital source: Jagiellonian Library/JBC (NDIGCZAS019313), Public Domain. Downloaded 29 December 2026. Deskewed and cropped; adjacent entries omitted."
    ],
    "scanCreditUrl": "https://jbc.bj.uj.edu.pl/Content/431116/PDF/NDIGCZAS019313_67785327.pdf#page=5",
    "scanCreditLabel": [
      "סריקת המקור",
      "Original scan"
    ]
  },
  {
    "id": "WA-1929-P15970A-Poznerson-Candidate",
    "scan": "scans/WA-1929-P15970A-Poznerson-Candidate.png",
    "scanCredit": [
      "Obwieszczenia Publiczne מס׳ 17a, 21.2.1929, עמ׳ 15, רישום 15970/A. מקור דיגיטלי: הספרייה היגיילונית/JBC (NDIGCZAS019313), נחלת הכלל. הורד ב־29.12.2026. קטע סריקה; רשומות סמוכות הושמטו. הזיהוי המשפחתי עדיין מסויג.",
      "Obwieszczenia Publiczne, No. 17a, 21 February 1929, p. 15, entry 15970/A. Digital source: Jagiellonian Library/JBC (NDIGCZAS019313), Public Domain. Downloaded 29 December 2026. Cropped excerpt; adjacent entries omitted. Family identification remains tentative."
    ],
    "scanCreditUrl": "https://jbc.bj.uj.edu.pl/Content/430211/PDF/NDIGCZAS019313_67775836.pdf#page=15",
    "scanCreditLabel": [
      "סריקת המקור",
      "Original scan"
    ]
  }
];
  if (typeof RECORDS === "undefined" || !Array.isArray(RECORDS)) return;
  for (const {id, ...fields} of attachments) {
    const matches = RECORDS.filter(item => item.id === id);
    if (matches.length !== 1) continue;
    const record=matches[0];
    if (record.scan || record.withheld) continue;
    Object.assign(record, fields);
  }
})();
