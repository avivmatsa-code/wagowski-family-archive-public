(()=>{
const attachments=[
  {
    "id": "WA-1935-A147",
    "scan": "images/records/WA-1935-A147.png",
    "scanCredit": [
      "Chambre des représentants / Kamer der Volksvertegenwoordigers, n°147, 17 avril 1935, p.51 — Official report; freely reproducible under Belgian Code of Economic Law, Art. XI.172 §2 (Chamber FAQ). קטע מהודעה רשמית; פריטים סמוכים הושמטו.",
      "Chambre des représentants / Kamer der Volksvertegenwoordigers, n°147, 17 avril 1935, p.51 — Official report; freely reproducible under Belgian Code of Economic Law, Art. XI.172 §2 (Chamber FAQ). Excerpt of official notice; adjacent entries omitted."
    ],
    "scanCreditUrl": "https://www.lachambre.be/doc/flwb/pdf/digidoc/DPS/K3111/K31111167/K31111167.pdf#page=51",
    "scanCreditLabel": [
      "סריקת המקור",
      "Original scan"
    ],
    "text": [
      "וולף וגובסקי, יליד לודז׳ 1/13.9.1898, מבקש אזרחות. מתגורר בבלגיה מאז 9.7.1919, סוכן מכירות נוסע בבריסל, נשוי, מילא חובת שירות צבאי בארץ מוצאו.",
      "Wolf Wagowski, born in Łódź on 1/13 September 1898, applied for citizenship. Resident in Belgium since 9 July 1919, travelling salesman in Brussels, married, military service completed in his country of origin."
    ],
    "notes": [
      "התאריך והעיר תואמים לפנקס. הדוח מתעד בקשה לאזרחות. הוא אינו מאשר את קבלתה, אף שבפנקס יש הערה על רכישתה. הדוח הדו־לשוני הרשמי נקרא חזותית, כולל תאריך כפול 1/13 בספטמבר; המדווח E. Jacques.",
      "Birth date and city match the register. This report describes an application. It cannot confirm acquisition despite the register annotation. The official bilingual report was visually verified, including dual date1/13 September; rapporteur E. Jacques."
    ]
  },
  {
    "id": "WA-press-008",
    "scan": "images/records/WA-press-008.png",
    "scanCredit": [
      "Monitor Polski, nr 73, 30.03.1931, s.6, ogłoszenie 4899-k, Sąd Grodzki 2-a — Dokument urzędowy — art. 4 pkt 2 ustawy o prawie autorskim. Źródło: Monitor Polski (oficjalny serwis). קטע מהודעה רשמית; פריטים סמוכים הושמטו.",
      "Monitor Polski, nr 73, 30.03.1931, s.6, ogłoszenie 4899-k, Sąd Grodzki 2-a — Dokument urzędowy — art. 4 pkt 2 ustawy o prawie autorskim. Źródło: Monitor Polski (oficjalny serwis). Excerpt of official notice; adjacent entries omitted."
    ],
    "scanCreditUrl": "https://monitorpolski.gov.pl/M1931073000000.pdf#page=6",
    "scanCreditLabel": [
      "סריקת המקור",
      "Original scan"
    ],
    "written": "1931-03-30",
    "notes": [
      "הזיהוי לפי שם העסק והעיר בלבד. ההודעה הרשמית המודפסת נבדקה חזותית, חתומה בתאריך 16.3.1931; שם העסק והעיר בלבד אינם מזהים קרוב משפחה.",
      "Association by firm and city only. Original printed official notice visually verified, dated16 Mar1931; firm name and city alone do not identify a relative."
    ]
  }
];
if(typeof RECORDS==="undefined"||!Array.isArray(RECORDS))return;
for(const {id,...fields} of attachments){const matches=RECORDS.filter(r=>r.id===id);if(matches.length!==1||matches[0].scan||matches[0].withheld)continue;Object.assign(matches[0],fields);}
})();
