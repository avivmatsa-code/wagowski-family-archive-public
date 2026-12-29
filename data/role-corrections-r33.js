(()=>{
const fixes=[
  {
    "id": "WA-1915-D207",
    "person": "cd",
    "from": "v",
    "to": "spouse"
  },
  {
    "id": "WA-1947-A19-Orbach",
    "person": "orbach-szajndla",
    "from": "v",
    "to": "spouse"
  },
  {
    "id": "WA-2017-L-Poznerson-Ghetto",
    "person": "cd",
    "from": "v",
    "to": "spouse"
  },
  {
    "id": "WA-1928-D1826-Perel",
    "person": "bh",
    "from": "v",
    "to": "spouse"
  },
  {
    "id": "WA-Przedborz-R179-Bankier",
    "person": "frimet-gutman-bankier",
    "from": "v",
    "to": "spouse"
  },
  {
    "id": "WA-1940-D8199-Szumiraj",
    "person": "szajna-sura-gerkenwald",
    "from": "v",
    "to": "spouse"
  },
  {
    "id": "WA-1942-D3198-Szulmajster",
    "person": "sc",
    "from": "v",
    "to": "spouse"
  },
  {
    "id": "WA-Przedborz-R175-Goldberg-Original",
    "person": "ester-goldberg",
    "from": "v",
    "to": "spouse"
  },
  {
    "id": "WA-Przedborz-R175-Goldberg-Original",
    "person": "chana-goldberg-mother",
    "from": "v",
    "to": "spouse"
  },
  {
    "id": "WA-YV-Bankier-Szyja-Camp",
    "person": "ita-raca-skrobek-bankier",
    "from": "v",
    "to": "spouse"
  },
  {
    "id": "WA-YV-Cymerman-Motel",
    "person": "frida-goldberg",
    "from": "v",
    "to": "spouse"
  },
  {
    "id": "WA-YV-Cymerman-Frajda",
    "person": "motel-cymerman",
    "from": "v",
    "to": "spouse"
  },
  {
    "id": "WA-YV-Cymerman-Cyrla",
    "person": "urish-cymerman",
    "from": "v",
    "to": "spouse"
  },
  {
    "id": "WA-YV-BajlaPerel-1020699",
    "person": "dp",
    "from": "v",
    "to": "spouse"
  },
  {
    "id": "WA-YV-Szulmajster-Dvora800743",
    "person": "sc",
    "from": "v",
    "to": "spouse"
  },
  {
    "id": "WA-YV-Szulmajster-Abraham471424",
    "person": "dvora-perel-szulmajster",
    "from": "v",
    "to": "spouse"
  },
  {
    "id": "WA-YV-Turner-Sara840116",
    "person": "jonas-turner",
    "from": "v",
    "to": "spouse"
  },
  {
    "id": "WA-YV-Turner-Jonas1506332",
    "person": "sara-turner",
    "from": "v",
    "to": "spouse"
  },
  {
    "id": "WA-YV-Halpern-Mala647128",
    "person": "henoch-halpern",
    "from": "v",
    "to": "spouse"
  },
  {
    "id": "WA-YV-Halpern-Henoch647049",
    "person": "mala-szulmajster-halpern",
    "from": "v",
    "to": "spouse"
  },
  {
    "id": "WA-YV-Warszawiak-Fela878433",
    "person": "nahum-warszawiak",
    "from": "v",
    "to": "spouse"
  },
  {
    "id": "WA-YV-Warszawiak-Nahum878206",
    "person": "fela-szulmajster-warszawiak",
    "from": "v",
    "to": "spouse"
  },
  {
    "id": "WA-YV-Orbach-Jacob1845890",
    "person": "orbach-szajndla",
    "from": "v",
    "to": "spouse"
  },
  {
    "id": "WA-YV-Orbach-Malka1845785",
    "person": "orbach-jakub-aron",
    "from": "v",
    "to": "spouse"
  },
  {
    "id": "WA-YV-JakubFiszel1458381",
    "person": "wagowski-reizel-jf",
    "from": "v",
    "to": "spouse"
  },
  {
    "id": "WA-YV-Wolf1888-815293",
    "person": "mal",
    "from": "v",
    "to": "spouse"
  },
  {
    "id": "WA-YV-Rywka448696",
    "person": "malinberg-szlama-majer",
    "from": "v",
    "to": "spouse"
  },
  {
    "id": "WA-YV-Zajd-Juchweta1986677",
    "person": "abram-zajd",
    "from": "v",
    "to": "spouse"
  }
];
if(typeof RECORDS==="undefined"||!Array.isArray(RECORDS))return;
for(const {id,person,from,to} of fixes){const m=RECORDS.filter(r=>r.id===id);if(m.length!==1)continue;const p=(m[0].people||[]).filter(v=>v.person===person&&v.role===from);if(p.length===1)p[0].role=to;}
})();
