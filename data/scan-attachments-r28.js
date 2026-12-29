// Public attachment-only overlay, 29 Dec 2026. Exact edition public-domain metadata: https://jbc.bj.uj.edu.pl/dlibra/publication/edition/430624; https://jbc.bj.uj.edu.pl/dlibra/publication/edition/430492; https://bc.wbp.lodz.pl/dlibra/publication/edition/85885; https://bc.wbp.lodz.pl/dlibra/publication/edition/85886.
// Existing approved record IDs only. No changes to record, relation or research content.
(() => {
  const attachments = [
  {
    "id": "WA-press-006",
    "scan": "scans/WA-press-006.png",
    "scanCredit": [
      "Obwieszczenia Publiczne מס׳ 80a, 6.10.1926, עמ׳ 18, רישום 3511/A. הספרייה היגיילונית/JBC, NDIGCZAS019313. נחלת הכלל לפי מטא־נתוני המהדורה. הורד ב־29.12.2026. קטע מקורי, רשומות סמוכות הושמטו.",
      "Obwieszczenia Publiczne No. 80a, 6 October 1926, p. 18, entry 3511/A. Jagiellonian Library/JBC, NDIGCZAS019313. Public Domain per edition metadata. Downloaded 29 December 2026. Original excerpt; adjacent entries omitted."
    ],
    "scanCreditUrl": "https://jbc.bj.uj.edu.pl/Content/430624/PDF/NDIGCZAS019313_67776878.pdf#page=18",
    "scanCreditLabel": [
      "סריקת המקור",
      "Original scan"
    ]
  },
  {
    "id": "WA-1923-P-Torner-Szmul",
    "scan": "scans/WA-1923-P-Torner-Szmul.png",
    "scanCredit": [
      "Obwieszczenia Publiczne מס׳ 92a, 17.11.1923, עמ׳ 25, רישום 6112. הספרייה היגיילונית/JBC, NDIGCZAS019313. נחלת הכלל לפי מטא־נתוני המהדורה. הורד ב־29.12.2026. הקטע יושר ונחתך; רשומות סמוכות הושמטו.",
      "Obwieszczenia Publiczne No. 92a, 17 November 1923, p. 25, entry 6112. Jagiellonian Library/JBC, NDIGCZAS019313. Public Domain per edition metadata. Downloaded 29 December 2026. Deskewed and cropped; adjacent entries omitted."
    ],
    "scanCreditUrl": "https://jbc.bj.uj.edu.pl/Content/430492/PDF/NDIGCZAS019313_67776357.pdf#page=25",
    "scanCreditLabel": [
      "סריקת המקור",
      "Original scan"
    ]
  },
  {
    "id": "WA-1926-P230",
    "scan": "scans/WA-1926-P230.png",
    "scanCredit": [
      "Kurjer Łódzki מס׳ 304, 5.11.1926, עמ׳ 11, רישום 3580/A. הספרייה הציבורית המחוזית בלודז׳ ע״ש יוזף פילסודסקי / הספרייה הדיגיטלית. נחלת הכלל לפי מטא־נתוני המהדורה. הורד ב־29.12.2026. השוליים השמאליים מוסתרים בסריקת המקור.",
      "Kurjer Łódzki No. 304, 5 November 1926, p. 11, entry 3580/A. Józef Piłsudski Provincial Public Library, Łódź / Digital Library. Public Domain per edition metadata. Downloaded 29 December 2026. Left margin obscured in the source scan."
    ],
    "scanCreditUrl": "https://bc.wbp.lodz.pl/Content/85885/Kurjer_Lodzki_1926_11_05_nr304a.pdf#page=11",
    "scanCreditLabel": [
      "סריקת המקור",
      "Original scan"
    ]
  },
  {
    "id": "WA-1926-P231",
    "scan": "scans/WA-1926-P231.png",
    "scanCredit": [
      "Kurjer Łódzki מס׳ 305, 6.11.1926, עמ׳ 11, רישום 10484/A. הספרייה הציבורית המחוזית בלודז׳ ע״ש יוזף פילסודסקי / הספרייה הדיגיטלית. נחלת הכלל לפי מטא־נתוני המהדורה. הורד ב־29.12.2026. קטע מקורי; רשומות סמוכות הושמטו.",
      "Kurjer Łódzki No. 305, 6 November 1926, p. 11, entry 10484/A. Józef Piłsudski Provincial Public Library, Łódź / Digital Library. Public Domain per edition metadata. Downloaded 29 December 2026. Original excerpt; adjacent entries omitted."
    ],
    "scanCreditUrl": "https://bc.wbp.lodz.pl/Content/85886/Kurjer_Lodzki_1926_11_06_nr305a.pdf#page=11",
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
    const row=matches[0];
    if (row.scan || row.withheld) continue;
    Object.assign(row, fields);
  }
})();
