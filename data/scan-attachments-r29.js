(()=>{
const attachments=[
  {
    "id": "WA-1926-P341",
    "scan": "images/records/WA-1926-P341.png",
    "scanCredit": [
      "Głos Polski, nr 341, 12.12.1926, PDF s. 11 — WBP Łódź / Biblioteka Cyfrowa; Domena publiczna. קטע מהעמוד המקורי, רישומים סמוכים הושמטו.",
      "Głos Polski, nr 341, 12.12.1926, PDF s. 11 — WBP Łódź / Biblioteka Cyfrowa; Domena publiczna. Excerpt of original page, adjacent entries omitted."
    ],
    "scanCreditUrl": "https://bc.wbp.lodz.pl/Content/36225/Glos_Polski1926_nr341a.pdf#page=11",
    "scanCreditLabel": [
      "סריקת המקור",
      "Original scan"
    ]
  },
  {
    "id": "WA-1928-P14052-Torner",
    "scan": "images/records/WA-1928-P14052-Torner.png",
    "scanCredit": [
      "Tygodnik Prawda, nr 44, 28.10.1928, PDF s. 11 — WBP Łódź / Biblioteka Cyfrowa; Domena publiczna. קטע מהעמוד המקורי, רישומים סמוכים הושמטו.",
      "Tygodnik Prawda, nr 44, 28.10.1928, PDF s. 11 — WBP Łódź / Biblioteka Cyfrowa; Domena publiczna. Excerpt of original page, adjacent entries omitted."
    ],
    "scanCreditUrl": "https://bc.wbp.lodz.pl/Content/46445/Tygodnik_Prawda1928_nr44a.pdf#page=11",
    "scanCreditLabel": [
      "סריקת המקור",
      "Original scan"
    ]
  },
  {
    "id": "WA-1939-P114-Cymerman",
    "scan": "images/records/WA-1939-P114-Cymerman.png",
    "scanCredit": [
      "Ilustrowana Republika, nr 114, 26.04.1939, PDF s. 10 — WBP Łódź / Biblioteka Cyfrowa; Domena publiczna. קטע מהעמוד המקורי, רישומים סמוכים הושמטו.",
      "Ilustrowana Republika, nr 114, 26.04.1939, PDF s. 10 — WBP Łódź / Biblioteka Cyfrowa; Domena publiczna. Excerpt of original page, adjacent entries omitted."
    ],
    "scanCreditUrl": "https://bc.wbp.lodz.pl/Content/30890/IlustrowanaRepublika1939kwIINr114.pdf#page=10",
    "scanCreditLabel": [
      "סריקת המקור",
      "Original scan"
    ]
  },
  {
    "id": "WA-1821-R-Lodz-Zolkiewicz-Candidate",
    "scan": "images/records/WA-1821-R-Lodz-Zolkiewicz-Candidate.png",
    "scanCredit": [
      "A. Alperin, Rocznik Łódzki, t. 1 (1928), s. 173 / PDF s. 185 — WBP Łódź / Biblioteka Cyfrowa; Domena publiczna. תעתיק מודפס משנת 1928, לא המפקד המקורי.",
      "A. Alperin, Rocznik Łódzki, t. 1 (1928), s. 173 / PDF s. 185 — WBP Łódź / Biblioteka Cyfrowa; Domena publiczna. Printed 1928 transcription, not original census."
    ],
    "scanCreditUrl": "https://bc.wbp.lodz.pl/Content/73555/Rocznik_Lodzki1928a.pdf#page=185",
    "scanCreditLabel": [
      "צילום התעתיק",
      "Transcription image"
    ]
  }
];
if(typeof RECORDS==="undefined"||!Array.isArray(RECORDS))return;
for(const {id,...fields} of attachments){const matches=RECORDS.filter(r=>r.id===id);if(matches.length!==1||matches[0].scan||matches[0].withheld)continue;Object.assign(matches[0],fields);}
})();
