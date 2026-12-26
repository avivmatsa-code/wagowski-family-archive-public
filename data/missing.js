const MISSING = [
  [
    "לודז׳, הנוטריון יז׳בסקי 1921 (39/162/0): ההסכמים המלאים 422 ו־423 וצוואת דוד יוסף פרל 813 (מספר מסויג). מפתח מקורי יחידה 59 סריקות 004, 028, 033 אותר.",
    "Łódź, notary Jeżewski 1921 (39/162/0): full agreements 422, 423 and Dawid Józef Perel's will 813 (tentative). Original index unit 59 scans 004, 028, 033 found."
  ],
  [
    "פטירת משה ברנר/ברויאר · טומשוב 1883 לפי נישואין 247/1921; JRI מפתח סרטי LDS מס׳ 1733563, ספר פטירות 1866–1885",
    "Death of Moszek Brener/Breuer · Tomaszów 1883 per marriage 247/1921; JRI LDS film 1733563, death register 1866–1885"
  ],
  [
    "פטירת ביילה אורבך · טומשוב 1915 לפי תעודה 247",
    "Death of Bajla Auerbach · Tomaszów 1915 per act 247"
  ],
  [
    "לידת ארלה מריה וייסמן · 1852 · 21/563/0/-/26",
    "Birth of Erlya Maria Wajsman · 1852 · 21/563/0/-/26"
  ],
  [
    "לידת לאה (שרה לאה) וגובסקי, בת פנחס וארלה מריה",
    "Birth of Laja (Sara Lea) Wagowska, daughter of Pinkus and Erlya Maria"
  ],
  [
    "לידת יצחק אייזיק טוביאש",
    "Birth of Icek Ajzyk Tobiasz"
  ],
  [
    "שרה לאה פרל ויונאס טורנר · לידות, ילדים, פטירה ומרשם קבע 6208118 (1903–1931); תעודת 887/1919 נמצאה",
    "Sara Laja Perel and Jonas Torner · births, children, deaths, register 6208118 (1903–1931); marriage 887/1919 found"
  ],
  [
    "שרה לאה פרל · פער 1900 בכרטיס המפקד (סביב 1916, משוער) מול 1903 ב־GENI",
    "Sara Laja Perel · 1900 census-card birth (circa 1916, estimated) vs 1903 on GENI"
  ],
  [
    "לידת פרידה גולדברג בפשדבוז׳ 1888/1889 והמקור של נישואי הוריה מס׳ 12/1881",
    "Frajda Goldberg birth in Przedbórz circa 1888/1889 and original parents’ marriage #12/1881"
  ],
  [
    "הרש אבא בנקר · מקור לידה 99/1850 ונישואין לפרימט (גוטמן?) · האם רבקה והכרעת שם נעורים",
    "Hersz Aba Bankier · original 1850/99 birth and marriage to Frimet (Gutman?) · mother Rywka and maiden-name conflict"
  ],
  [
    "הקשר המדויק בנקר–צמיר · נישואי הרש אבא ופרימט ומקור לידה 99/1850; מקור נישואי 12/1881. שלוש לידות בני עמנואל אותרו.",
    "Exact Bankier–Zamir kinship · Hersz Aba/Frimet marriage, original 99/1850 birth and original 12/1881 marriage; all three sons’ births found."
  ],
  [
    "לידת רחל שומיראי באוזורקוב או גלובנו, 1883 · סתירה בין מקור נישואין לעץ Ancestry",
    "Rachla Szumiraj birth Ozorków or Głowno, 1883 · marriage act vs Ancestry tree discrepancy"
  ],
  [
    "לידות דוד יוסק פרל 54/1858, אהרן 57/1867 ומרדכי מנדל 32/1873 · סריקות מקור ז׳ארקי",
    "Original Żarki birth acts: Dawid Josek 54/1858, Aron 57/1867 and Mordka Mendel 32/1873"
  ],
  [
    "רישום פטירת פרידה צימרמן 7.8.1942 ומוטל 15.5.1943 (מועמד) · פנקסי פטירה ובתי חולים בגטו לודז׳, RG-05.008M",
    "Frajda Cymerman death 7 Aug 1942 and Motel 15 May 1943 (candidate) · Łódź ghetto death/hospital records RG-05.008M"
  ],
  [
    "ביילה פרל לבית הופמן · תעודת הפטירה 7305/1942 נמצאה; בירור כתובת הגטו וכרטיס מקורי",
    "Bajla Perl née Hofman · death act 7305/1942 found; reconcile ghetto address and locate original card"
  ],
  [
    "דבורה מרים פוזנרסון · תעודת הפטירה 3306/1942 נמצאה; כרטיס גטו Dworska 25/16, תעודות לידה ונישואין",
    "Dwojra Mariem Poznerson · death act 3306/1942 found; original ghetto card, birth and marriage acts"
  ],
  [
    "משפחות שולמייסטר, טורנר, הלפרן וורשביאק · כרטיסי גטו, אשפוזים, פטירה ושילוח; תשומת לב לוורשה ולודז׳",
    "Szulmajster, Turner, Halpern, Warszawiak · ghetto cards, hospital, death and deportation registers; Warsaw and Łódź"
  ],
  [
    "תעודת הנישואין של אברהם איצק ודבורה שולמייסטר · בירור Brener/Berner/Perel; מרשם קבע בטומשוב",
    "Marriage of Abram Icek and Dwora Szulmajster · resolve Brener/Berner/Perel; Tomaszów permanent residence"
  ],
  [
    "ברוך ומוטל פרל, זיסלה אייבנשוץ · תיעוד השואה; טובה שולמייסטר – דף עד 1498953 נמצא, נדרשת תעודת נישואין",
    "Boruch and Motel Perel, Zysla Eibenschutz · Holocaust records; Tova Szulmajster – testimony 1498953 located, marriage still needed"
  ],
  [
    "הסכם קדם־הנישואין המלא של לאה וגובסקי ויצחק אייזיק טוביאש, 29.5.1911 · נוטריון ריברסקי 3638 (המפתח המקורי אותר, ההסכם טרם נמצא)",
    "Full prenuptial agreement of Laja Wagowska and Icek Ajzyk Tobiasz, 29 May 1911 · Rybarski 3638 (original index found, deed not yet located)"
  ],
  [
    "הסכם קדם־הנישואין מס׳ 1600 של עזריאל וגיטלה וגובסקי, 23.6.1926 אצל יז׳בסקי; תעודת נישואין 469 ומודעה 3511/A נמצאו.",
    "Full prenuptial agreement 1600 of Ezriel and Gitla Wagowski, 23 Jun 1926, Jeżewski; marriage act 469 and notice 3511/A found."
  ],
  [
    "שנת לידת יעקב וגובסקי: תעודות 1824 תומכות בסביבות 1794–1795, מול 1786 במרשם; חיפוש נישואיו לדובריש בטרם 1822.",
    "Jakub Wagowski birth year: 1824 acts support circa 1794–95 vs 1786 in register; seek marriage to Dobrys before 1822."
  ],
  [
    "שמות הורי פייגה מחלה ופרימטה ליברמן ושמות הנעורים הסותרים בתעודת מרדכי יוסף 598/1921.",
    "Fajga Machla and Frymeta Liberman parents; maiden-name discrepancies in Mordka Josef death act 598/1921."
  ],
  [
    "טורנר · תיק מסחרי 14052/A (1928–1935), מפעל שמואל יצחק, זהות הילדים וגורלם",
    "Torner · business file 14052/A (1928–1935), Szmul Icek's factory, children’s identities and fates"
  ],
  [
    "יוכבד גולדברג־זייד · לידתה בפשדבוז׳ (סביב 1890–1891), לידת ילדיה וגורל אברהם; תעודת פטירת משה 4777/1941 נמצאה.",
    "Juchweta Goldberg-Zajd · birth Przedbórz circa 1890–91, children's births and Abram's fate; Mojżesz death act 4777/1941 located."
  ],
  [
    "רבקה חנה זייד · לברר שילוח ומועד פטירה 1943/1944; אסתר לאה ושרה זייד · תיעוד שילוח ופטירה.",
    "Rebeka Hena Zajd · resolve deportation and death year 1943/1944; Estera Lea and Sara Zajd · transport and death evidence."
  ],
  [
    "אברהם איצק שולמייסטר · לידה 392/1882 נמצאה, נדרשים נישואין עם שמות ההורים; פטירה 16.7.1942 לפי מרשם הגטו, מקור טרם אותר",
    "Abram Icek Szulmajster · birth 392/1882 found; seek marriage naming parents; death 16 July 1942 in ghetto register, original not located"
  ],
  [
    "פוזנרסון · תעודת נישואין יוסף נפתלי ודבורה, לידות חיים מרדכי/גננדל/טובה; סתירת דף עד 385866 מול פטירה 3306, אין למזג",
    "Poznerson · marriage Josef Naftali/Dwojra, births Chaim Mordchai/Genendel/Tauba; testimony 385866 conflicts with death act 3306; do not merge"
  ],
  [
    "אידה טוביאש ושלמה אליהו גוסטינסקי · נספחי נישואין ראווה 1907 ותעודת נישואין מקורית; רות טוקוס · לידה מינכן 1931, תאריך סותר",
    "Ida Tobiasz and Samuel Elias Gostinski · Rawa 1907 marriage supplements and original marriage act; Ruth Tockus · Munich birth 1931, conflicting dates"
  ],
  [
    "שיינדל בלימה טוביאש · נישואין לזיידל בסטריקוב וראיות לגורל בשואה; לידה 81/1884 נמצאה",
    "Scheindel Blima Tobiasz · marriage to Zeidel at Stryków and wartime fate; birth act 81/1884 located"
  ]
];
