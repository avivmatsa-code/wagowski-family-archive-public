// Public attachment-only overlay, 29 Dec 2026. Source: PTG/Skanoteka; AP Warsaw archive regulations §10 (https://warszawa.ap.gov.pl/wp-content/uploads/2026/04/CENNIK-APW.pdf#page=8).
// No record, relationship, or research content is added or replaced.
(() => {
  const attachments = [
  {
    "id": "WA-1884-B81-Tobiasz",
    "scan": "scans/WA-1884-B81-Tobiasz.jpg",
    "scanCredit": [
      "מקור: הארכיון הממלכתי בוורשה, שלוחת גרודז׳יסק מזובייצקי; מרשם הקהילה היהודית בראווה, 73/1031/0, 1884, תעודה 81. PTG/Skanoteka, הורדה 29.12.2026. חיתוך והסתרה זעירה של שולי תעודה סמוכה; התעודה עצמה לא שונתה. היתר שימוש: תקנון AP Warsaw §10.",
      "Original: Archiwum Państwowe w Warszawie, Oddział w Grodzisku Mazowieckim; Akta stanu cywilnego Okręgu Bożniczego w Rawie, 73/1031/0, 1884 UMZ, act 81. PTG/Skanoteka; downloaded 29 Dec 2026. Cropped and minute adjacent-act edge masked; target act unchanged. Reuse: AP Warsaw regulations §10."
    ],
    "scanCreditUrl": "https://skanoteka.genealodzy.pl/index.php?op=pg&id=324&sy=1884&kt=1&plik=79-82.jpg",
    "scanCreditLabel": [
      "סריקת המקור ב־Skanoteka",
      "Original Skanoteka scan"
    ]
  },
  {
    "id": "WA-1884-B82-Tobiasz",
    "scan": "scans/WA-1884-B82-Tobiasz.jpg",
    "scanCredit": [
      "מקור: הארכיון הממלכתי בוורשה, שלוחת גרודז׳יסק מזובייצקי; מרשם הקהילה היהודית בראווה, 73/1031/0, 1884, תעודה 82. PTG/Skanoteka, הורדה 29.12.2026. חיתוך והסתרה זעירה של שולי תעודה סמוכה; התעודה עצמה לא שונתה. היתר שימוש: תקנון AP Warsaw §10.",
      "Original: Archiwum Państwowe w Warszawie, Oddział w Grodzisku Mazowieckim; Akta stanu cywilnego Okręgu Bożniczego w Rawie, 73/1031/0, 1884 UMZ, act 82. PTG/Skanoteka; downloaded 29 Dec 2026. Cropped and minute adjacent-act edge masked; target act unchanged. Reuse: AP Warsaw regulations §10."
    ],
    "scanCreditUrl": "https://skanoteka.genealodzy.pl/index.php?op=pg&id=324&sy=1884&kt=1&plik=79-82.jpg",
    "scanCreditLabel": [
      "סריקת המקור ב־Skanoteka",
      "Original Skanoteka scan"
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
