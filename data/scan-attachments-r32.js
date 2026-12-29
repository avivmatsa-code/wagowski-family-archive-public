(()=>{
const attachments=[
  {
    "id": "WA-press-002",
    "scan": "images/records/WA-press-002.png",
    "scanCredit": [
      "Kalendarz Informator na Województwo Łódzkie na rok 1924, cz.2, s.57 / PDF s.94 — WBP Łódź / Biblioteka Cyfrowa; Domena publiczna. קטע מקורי; רשומות אחרות הושמטו.",
      "Kalendarz Informator na Województwo Łódzkie na rok 1924, cz.2, s.57 / PDF s.94 — WBP Łódź / Biblioteka Cyfrowa; Domena publiczna. Original excerpt; other entries omitted."
    ],
    "scanCreditUrl": "https://bc.wbp.lodz.pl/Content/47364/Kalendarz_informator1924a_cz2.pdf#page=94",
    "scanCreditLabel": [
      "סריקת המקור",
      "Original scan"
    ],
    "written": "1924",
    "notes": [
      "הכתובת תואמת. ראשי התיבות לבדם אינם מספיקים. הרישום המודפס המקורי אומת חזותית: Perel D. i Szulmajster, Północna 5.",
      "Address matches. Initials alone are insufficient. Original printed listing visually verified: Perel D. i Szulmajster, Północna 5."
    ]
  },
  {
    "id": "WA-press-003",
    "scan": "images/records/WA-press-003.png",
    "scanCredit": [
      "Podręczny Rejestr Handlowy 1926 r., cz.1, PDF s.19 — WBP Łódź / Biblioteka Cyfrowa; Domena publiczna. קטע מקורי; רשומות אחרות הושמטו.",
      "Podręczny Rejestr Handlowy 1926 r., cz.1, PDF s.19 — WBP Łódź / Biblioteka Cyfrowa; Domena publiczna. Original excerpt; other entries omitted."
    ],
    "scanCreditUrl": "https://bc.wbp.lodz.pl/Content/52193/Podreczny_Rejestr_Handlowy1926aCz1.pdf#page=19",
    "scanCreditLabel": [
      "סריקת המקור",
      "Original scan"
    ],
    "written": "1926",
    "notes": [
      "התאמה עסקית לפי כתובת ושמות. המדריך המודפס אומת חזותית, אינו תיק רישום מסחרי מקורי.",
      "Firm associated by address and names. Original printed directory visually verified; not the underlying commercial court file."
    ]
  },
  {
    "id": "WA-press-012",
    "scan": "images/records/WA-press-012.png",
    "scanCredit": [
      "Ilustrowana Republika, nr 161, 13.06.1939, PDF s.9 — WBP Łódź / Biblioteka Cyfrowa; Domena publiczna. קטע מקורי; רשומות אחרות הושמטו.",
      "Ilustrowana Republika, nr 161, 13.06.1939, PDF s.9 — WBP Łódź / Biblioteka Cyfrowa; Domena publiczna. Original excerpt; other entries omitted."
    ],
    "scanCreditUrl": "https://bc.wbp.lodz.pl/Content/30937/IlustrowanaRepublika1939kwIINr161.pdf#page=9",
    "scanCreditLabel": [
      "סריקת המקור",
      "Original scan"
    ],
    "written": "1939-06-13",
    "notes": [
      "שם ורחוב תואמים למפעל, מספר הבית שונה. אין הכרעה אם זו כתובת פרטית. צילום המקור אומת חזותית; אין להסיק בעלות או מגורים.",
      "Name and street match the factory, number differs. Residential use unconfirmed. Original printed entry visually verified; no residence or ownership inference."
    ]
  }
];
if(typeof RECORDS==="undefined"||!Array.isArray(RECORDS))return;
for(const {id,...fields} of attachments){const matches=RECORDS.filter(r=>r.id===id);if(matches.length!==1||matches[0].scan||matches[0].withheld)continue;Object.assign(matches[0],fields);}
})();
