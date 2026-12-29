// Public attachment-only overlay, 29 Dec 2026. Original official notices; reuse sources: https://eli.gov.pl/api/acts/DU/2022/2509/text.html#art_4; https://jbc.bj.uj.edu.pl/dlibra/publication/560147.
// Existing public records only; no changes to record, relationship or research content.
(() => {
  const attachments = [
  {
    "id": "WA-1947-A19-Orbach",
    "scan": "scans/WA-1947-A19-Orbach.png",
    "scanCredit": [
      "מקור: Monitor Polski מס׳ 19, 14.2.1947, עמ׳ 4, סעיפים 17, 19–21. המקור הדיגיטלי: ELI / הפרלמנט הפולני. מסמך רשמי, סעיף 4(2) לחוק זכויות היוצרים. הורד ב־29.12.2026. קטעים מאותו עמוד; רשומה סמוכה הושמטה, הטקסט לא שונה.",
      "Monitor Polski, No. 19, 14 February 1947, p. 4, items 17, 19–21. Digital source: ELI / Sejm RP. Official document, Copyright Act Art. 4(2). Downloaded 29 December 2026. Separate excerpts from the same page; adjacent entry omitted, text unchanged."
    ],
    "scanCreditUrl": "https://eli.gov.pl/api/acts/MP/1947/42/text.pdf#page=4",
    "scanCreditLabel": [
      "סריקת המקור",
      "Original scan"
    ]
  },
  {
    "id": "WA-1934-P130-Urysz",
    "scan": "scans/WA-1934-P130-Urysz.png",
    "scanCredit": [
      "מקור: Lubelski Dziennik Wojewódzki מס׳ 15, 22.6.1934, עמ׳ 245, סעיף 130. הספרייה היגיילונית, 101448 III; NDIGCZAS027002. נחלת הכלל. הורד ב־29.12.2026. קטעים מאותו עמוד; רשומות סמוכות הושמטו, הטקסט לא שונה.",
      "Lubelski Dziennik Wojewódzki, No. 15, 22 June 1934, p. 245, item 130. Jagiellonian Library, 101448 III; NDIGCZAS027002. Public domain. Downloaded 29 December 2026. Separate excerpts from the same page; adjacent entries omitted, text unchanged."
    ],
    "scanCreditUrl": "https://jbc.bj.uj.edu.pl/Content/533077/NDIGCZAS027002_81063629.pdf#page=1",
    "scanCreditLabel": [
      "סריקת המקור",
      "Original scan"
    ]
  },
  {
    "id": "WA-1935-P14052-Torner",
    "scan": "scans/WA-1935-P14052-Torner.png",
    "scanCredit": [
      "מקור: Monitor Polski מס׳ 271, 26.11.1935, עמ׳ 3, מס׳ 14052/A. המקור הדיגיטלי: Dziennik Ustaw / RCL. מסמך רשמי, סעיף 4(2) לחוק זכויות היוצרים. הורד ב־29.12.2026. קטע סריקה, הטקסט לא שונה.",
      "Monitor Polski, No. 271, 26 November 1935, p. 3, no. 14052/A. Digital source: Dziennik Ustaw / RCL. Official document, Copyright Act Art. 4(2). Downloaded 29 December 2026. Cropped scan, text unchanged."
    ],
    "scanCreditUrl": "https://dziennikustaw.gov.pl/M1935271000000.pdf#page=3",
    "scanCreditLabel": [
      "סריקת המקור",
      "Original scan"
    ]
  }
];
  if (typeof RECORDS === "undefined" || !Array.isArray(RECORDS)) return;
  for (const {id, ...fields} of attachments) {
    const record = RECORDS.find(item => item.id === id);
    if (!record || record.scan || record.withheld) continue;
    Object.assign(record, fields);
  }
})();
