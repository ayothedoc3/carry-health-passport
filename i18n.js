// Languages and text for Carry. English, Yoruba, Hausa and Igbo.
// The Yoruba, Hausa and Igbo text is a first draft written for this prototype.
// It must be reviewed by native speakers before real use.

export const LANGS = { en: "English", yo: "Yorùbá", ha: "Hausa", ig: "Igbo" };
const LANG_KEY = "carry.lang";

export function getLang() {
  const saved = localStorage.getItem(LANG_KEY);
  if (saved === null) return "en";
  if (!(saved in LANGS)) throw new Error(`Unknown saved language: ${saved}`);
  return saved;
}
export function setLang(code) {
  if (!(code in LANGS)) throw new Error(`Unknown language: ${code}`);
  localStorage.setItem(LANG_KEY, code);
}

export function t(key, params = {}) {
  const entry = STR[key];
  if (!entry) throw new Error(`Missing text key: ${key}`);
  let text = entry[getLang()];
  for (const [k, v] of Object.entries(params)) text = text.replaceAll(`{${k}}`, String(v));
  return text;
}

// Tests Carry knows. "days" is a general guide for "recent enough to reuse". It is a prototype
// assumption and has not been clinically validated.
export const TESTS = {
  malaria: { days: 14, type: "lab", names: { en: "Malaria test", yo: "Ìdánwò ibà", ha: "Gwajin zazzabin cizon sauro", ig: "Nyocha ịba" } },
  typhoid: { days: 14, type: "lab", names: { en: "Typhoid (Widal) test", yo: "Ìdánwò typhoid (Widal)", ha: "Gwajin typhoid (Widal)", ig: "Nyocha typhoid (Widal)" } },
  pregnancy: { days: 14, type: "lab", names: { en: "Pregnancy test", yo: "Ìdánwò oyún", ha: "Gwajin ciki", ig: "Nyocha ime" } },
  fbc: { days: 30, type: "lab", names: { en: "Full blood count", yo: "Ìṣírò ẹ̀jẹ̀ pípé", ha: "Cikakken ƙidayar jini", ig: "Ọnụ ọgụgụ ọbara zuru ezu" } },
  sugar: { days: 30, type: "lab", names: { en: "Fasting blood sugar", yo: "Súgà ẹ̀jẹ̀ (àìjẹun)", ha: "Sikarin jini (kafin cin abinci)", ig: "Shuga ọbara (tupu iri nri)" } },
  urine: { days: 30, type: "lab", names: { en: "Urinalysis", yo: "Àyẹ̀wò ìtọ̀", ha: "Gwajin fitsari", ig: "Nyocha mmamịrị" } },
  kidney: { days: 60, type: "lab", names: { en: "Kidney function (urea, creatinine)", yo: "Iṣẹ́ kíndìnrín (urea, creatinine)", ha: "Aikin ƙoda (urea, creatinine)", ig: "Ọrụ akụrụ (urea, creatinine)" } },
  ultrasound: { days: 60, type: "scan", names: { en: "Abdominal ultrasound", yo: "Ultrasound inú", ha: "Ultrasound na ciki", ig: "Ultrasound afọ" } },
  liver: { days: 90, type: "lab", names: { en: "Liver function", yo: "Iṣẹ́ ẹ̀dọ̀", ha: "Aikin hanta", ig: "Ọrụ imeju" } },
  lipid: { days: 90, type: "lab", names: { en: "Lipid profile", yo: "Ìwọ̀n ọ̀rá ẹ̀jẹ̀", ha: "Matakin kitse a jini", ig: "Ọkwa abụba ọbara" } },
  hba1c: { days: 90, type: "lab", names: { en: "HbA1c", yo: "HbA1c", ha: "HbA1c", ig: "HbA1c" } },
  hiv: { days: 90, type: "lab", names: { en: "HIV screening", yo: "Ìdánwò HIV", ha: "Gwajin HIV", ig: "Nyocha HIV" } },
  cxr: { days: 90, type: "scan", names: { en: "Chest X-ray", yo: "X-ray àyà", ha: "X-ray na ƙirji", ig: "X-ray obi" } },
  hepb: { days: 365, type: "lab", names: { en: "Hepatitis B surface antigen", yo: "Hepatitis B surface antigen", ha: "Hepatitis B surface antigen", ig: "Hepatitis B surface antigen" } },
};
export const DEFAULT_DAYS = 30;
// Tests shown as one-tap buttons.
export const COMMON = ["malaria", "typhoid", "fbc", "sugar", "cxr", "ultrasound", "pregnancy", "hiv"];

export function testName(id) { return TESTS[id].names[getLang()]; }
export function testIdFor(name) {
  const q = name.trim().toLowerCase();
  return Object.keys(TESTS).find((id) => Object.values(TESTS[id].names).some((n) => n.toLowerCase() === q)) ?? null;
}

const STR = {
  title: { en: "Carry: your health records, in your pocket", yo: "Carry: àkọsílẹ̀ ìlera rẹ, ní àpò rẹ", ha: "Carry: bayanan lafiyarka, a aljihunka", ig: "Carry: ndekọ ahụike gị, n'akpa gị" },
  tagline: { en: "Your health records, in your pocket", yo: "Àkọsílẹ̀ ìlera rẹ, ní àpò rẹ", ha: "Bayanan lafiyarka, a aljihunka", ig: "Ndekọ ahụike gị, n'akpa gị" },
  lang_label: { en: "Language", yo: "Èdè", ha: "Harshe", ig: "Asụsụ" },
  tab_records: { en: "My records", yo: "Àkọsílẹ̀ mi", ha: "Rikodina", ig: "Ndekọ m" },
  tab_check: { en: "Before you pay", yo: "Kí o tó sanwó", ha: "Kafin ka biya", ig: "Tupu ị kwụọ" },
  tab_share: { en: "Share", yo: "Pín", ha: "Raba", ig: "Kesaa" },

  private_note: { en: "Your records stay on this phone. Nothing is uploaded to any server.", yo: "Àwọn àkọsílẹ̀ rẹ wà lórí fóònù yìí. A kò gbé nǹkan kan sórí ẹ̀rọ olùpèsè kankan.", ha: "Rikodinka yana nan a wannan wayar. Ba a tura komai zuwa wani sabar ba.", ig: "Ndekọ gị nọ n'ekwentị a. E bunyeghị ihe ọ bụla n'ime sava ọ bụla." },
  demo_title: { en: "Sample patient.", yo: "Aláìsàn àpẹẹrẹ.", ha: "Majinyacin misali.", ig: "Onye ọrịa ihe atụ." },
  demo_body: { en: "These are made-up records so you can try Carry. Nothing here is real.", yo: "Àwọn àkọsílẹ̀ yìí jẹ́ èyí tí a ṣe sílẹ̀ kí o lè gbìyànjú Carry. Kò sí èyí tó jẹ́ òótọ́ níbí.", ha: "Waɗannan rikodi ne na kirkira domin ka gwada Carry. Babu abin da yake na gaske a nan.", ig: "Ndekọ ndị a bụ nke e mere iji nwaa Carry. Ọ dịghị ihe bụ eziokwu ebe a." },
  demo_start: { en: "Start with my own records", yo: "Bẹ̀rẹ̀ pẹ̀lú àkọsílẹ̀ tèmi", ha: "Fara da rikodina na kaina", ig: "Malite site n'ndekọ nke m" },
  passport_of: { en: "{name}'s passport", yo: "Ìwé ìlera {name}", ha: "Fasfo na lafiyar {name}", ig: "Pasipọtụ ahụike {name}" },
  my_passport: { en: "My passport", yo: "Ìwé ìlera mi", ha: "Fasfo na lafiyata", ig: "Pasipọtụ ahụike m" },

  tile_records: { en: "records saved", yo: "àkọsílẹ̀ tí a fi pamọ́", ha: "rikodi da aka ajiye", ig: "ndekọ echekwara" },
  tile_fresh: { en: "results still fresh", yo: "èsì tó ṣì jẹ́ tuntun", ha: "sakamakon da bai tsufa ba", ig: "nsonaazụ ka dị ọhụrụ" },
  tile_last: { en: "last record", yo: "àkọsílẹ̀ tó gbẹ̀yìn", ha: "rikodi na ƙarshe", ig: "ndekọ ikpeazụ" },
  dash_hold: { en: "Do not pay again yet", yo: "Má ṣe sanwó lẹ́ẹ̀kan sí i báyìí", ha: "Kada ka sake biya tukuna", ig: "Ekwula ụgwọ ọzọ ugbu a" },
  dash_hold_sub: { en: "You already have a recent result for these. Show it to the doctor first.", yo: "O ti ní èsì tuntun fún wọn. Fi hàn dókítà ná kọ́kọ́.", ha: "Kana da sabon sakamako na waɗannan. Fara nuna wa likita.", ig: "Ị nwere nsonaazụ ọhụrụ maka ha. Buru ụzọ gosi dọkịta." },
  dash_none: { en: "No recent test results. Add one after you test.", yo: "Kò sí èsì ìdánwò tuntun. Fi kún un lẹ́yìn tí o bá ṣe ìdánwò.", ha: "Babu sabon sakamakon gwaji. Ƙara ɗaya bayan ka yi gwaji.", ig: "Enweghị nsonaazụ nyocha ọhụrụ. Tinye otu mgbe ị nyochara." },
  days_left: { en: "{n} days left", yo: "ọjọ́ {n} ló kù", ha: "saura kwana {n}", ig: "ụbọchị {n} fọdụrụ" },
  last_day: { en: "last day", yo: "ọjọ́ ìkẹyìn", ha: "rana ta ƙarshe", ig: "ụbọchị ikpeazụ" },

  add_record: { en: "Add a record", yo: "Fi àkọsílẹ̀ kún un", ha: "Ƙara rikodi", ig: "Tinye ndekọ" },
  quick_add: { en: "Quick add:", yo: "Fi kún un kíákíá:", ha: "Ƙara da sauri:", ig: "Tinye ngwa ngwa:" },
  f_what: { en: "What is it?", yo: "Kí ni?", ha: "Mene ne?", ig: "Gịnị bụ ya?" },
  f_name: { en: "Name", yo: "Orúkọ", ha: "Suna", ig: "Aha" },
  f_date: { en: "Date", yo: "Ọjọ́", ha: "Kwanan wata", ig: "Ụbọchị" },
  f_where: { en: "Where", yo: "Ibo", ha: "Wuri", ig: "Ebe" },
  f_result: { en: "Result or notes (optional)", yo: "Èsì tàbí àkíyèsí (kò pọn dandan)", ha: "Sakamako ko bayanin kula (ba dole ba)", ig: "Nsonaazụ ma ọ bụ ndetu (ọ bụghị ihe a ga-eme)" },
  f_photo: { en: "Photo of the paper (optional, stays on this phone)", yo: "Fọ́tò bébà náà (kò pọn dandan, ó wà lórí fóònù yìí)", ha: "Hoton takardar (ba dole ba, yana nan a wannan wayar)", ig: "Foto akwụkwọ ahụ (ọ bụghị ihe a ga-eme, ọ na-anọ n'ekwentị a)" },
  f_save: { en: "Save record", yo: "Fi àkọsílẹ̀ pamọ́", ha: "Ajiye rikodi", ig: "Chekwa ndekọ" },
  ph_name: { en: "e.g. Malaria test", yo: "bí àpẹẹrẹ: Ìdánwò ibà", ha: "misali: Gwajin zazzabin cizon sauro", ig: "dịka: Nyocha ịba" },
  ph_where: { en: "e.g. Lagos General Hospital", yo: "bí àpẹẹrẹ: Ilé ìwòsàn Gbogbogbò Èkó", ha: "misali: Babban Asibitin Legas", ig: "dịka: Ụlọ ọgwụ Gọọmentị Eko" },
  ph_result: { en: "e.g. Positive. Treated with ACT.", yo: "bí àpẹẹrẹ: Ó fi hàn pé ibà wà. A fi ACT tọ́jú rẹ̀.", ha: "misali: An samu zazzabi. An yi magani da ACT.", ig: "dịka: Ọ gosiri na ịba dị. E jiri ACT gwọọ ya." },
  type_lab: { en: "Lab test", yo: "Ìdánwò ilé-ìwádìí", ha: "Gwajin dakin gwaje-gwaje", ig: "Nyocha ụlọ nyocha" },
  type_scan: { en: "Scan", yo: "Àyẹ̀wò àwòrán", ha: "Gwajin hoto (scan)", ig: "Nyocha foto (scan)" },
  type_rx: { en: "Prescription", yo: "Ìwé oògùn", ha: "Takardar magani", ig: "Akwụkwọ ọgwụ" },
  type_vacc: { en: "Vaccine", yo: "Abẹ́rẹ́ àjẹsára", ha: "Allurar rigakafi", ig: "Ọgwụ mgbochi" },
  type_visit: { en: "Clinic visit", yo: "Ìbẹ̀wò ilé ìwòsàn", ha: "Ziyarar asibiti", ig: "Ọbịbịa ụlọ ọgwụ" },
  type_item: { en: "Item", yo: "Nǹkan", ha: "Abu", ig: "Ihe" },

  empty_title: { en: "No records yet", yo: "Kò sí àkọsílẹ̀ kankan síbẹ̀", ha: "Babu rikodi tukuna", ig: "Enweghị ndekọ ọ bụla ugbu a" },
  empty_body: { en: "Add your last lab result, scan or prescription above. Or try Carry with a made-up patient.", yo: "Fi èsì ìdánwò rẹ tó kẹ́yìn, àyẹ̀wò, tàbí ìwé oògùn kún un lókè. Tàbí gbìyànjú Carry pẹ̀lú aláìsàn àpẹẹrẹ.", ha: "Ƙara sakamakon gwajinka na ƙarshe, scan ko takardar magani a sama. Ko ka gwada Carry da majinyacin kirkira.", ig: "Tinye nsonaazụ nyocha gị nke ikpeazụ, scan ma ọ bụ akwụkwọ ọgwụ n'elu. Ma ọ bụ nwaa Carry site n'onye ọrịa ihe atụ." },
  empty_try: { en: "Try with sample patient", yo: "Gbìyànjú pẹ̀lú aláìsàn àpẹẹrẹ", ha: "Gwada da majinyacin misali", ig: "Nwaa site n'onye ọrịa ihe atụ" },
  delete: { en: "Delete", yo: "Pa rẹ́", ha: "Share", ig: "Hichapụ" },
  delete_named: { en: "Delete {name}", yo: "Pa {name} rẹ́", ha: "Share {name}", ig: "Hichapụ {name}" },
  photo_of: { en: "Photo of {name}", yo: "Fọ́tò {name}", ha: "Hoton {name}", ig: "Foto {name}" },
  remove_all: { en: "Remove all records from this phone", yo: "Yọ gbogbo àkọsílẹ̀ kúrò lórí fóònù yìí", ha: "Cire dukkan rikodi daga wannan wayar", ig: "Wepụ ndekọ niile n'ekwentị a" },
  confirm_remove_all: { en: "Remove every record from this phone? This cannot be undone.", yo: "Yọ gbogbo àkọsílẹ̀ kúrò lórí fóònù yìí? A kò lè dá a padà.", ha: "Cire kowane rikodi daga wannan wayar? Ba za a iya dawo da shi ba.", ig: "Wepụ ndekọ niile n'ekwentị a? Enweghị ike ịlaghachi." },
  confirm_fresh: { en: "Clear the sample patient and start your own passport?", yo: "Pa aláìsàn àpẹẹrẹ rẹ́ kí o sì bẹ̀rẹ̀ ìwé ìlera tìrẹ?", ha: "Share majinyacin misali ka fara fasfo naka?", ig: "Hichapụ onye ọrịa ihe atụ malite pasipọtụ nke gị?" },
  sample_loaded: { en: "Sample patient loaded. Synthetic data.", yo: "A ti gbé aláìsàn àpẹẹrẹ jáde. Dátà àpẹẹrẹ ni.", ha: "An kawo majinyacin misali. Bayanan kirkira ne.", ig: "E butere onye ọrịa ihe atụ. Ọ bụ data e mere." },
  saved_toast: { en: "Saved on this phone", yo: "A ti fi pamọ́ sórí fóònù yìí", ha: "An ajiye a wannan wayar", ig: "Echekwara n'ekwentị a" },
  err_fill: { en: "Please fill in the name, date and where.", yo: "Jọ̀wọ́ kọ orúkọ, ọjọ́ àti ibi.", ha: "Da fatan ka cika suna, kwanan wata da wuri.", ig: "Biko dejupụta aha, ụbọchị na ebe." },
  err_quota: { en: "This phone has no space left for photos. Remove a photo and try again.", yo: "Fóònù yìí kò ní àyè mọ́ fún fọ́tò. Yọ fọ́tò kan kúrò kí o tún gbìyànjú.", ha: "Wannan wayar ba ta da sarari don hotuna. Cire hoto ka sake gwadawa.", ig: "Ekwentị a enweghị ohere maka foto. Wepụ otu foto ma nwaa ọzọ." },
  err_image: { en: "That file is not a readable image.", yo: "Fáìlì yẹn kì í ṣe àwòrán tí a lè kà.", ha: "Wannan fayil ba hoto ne da za a iya karantawa ba.", ig: "Faịlụ ahụ abụghị foto enwere ike ịhụ." },

  check_title: { en: "Before you pay for a test", yo: "Kí o tó sanwó fún ìdánwò", ha: "Kafin ka biya kuɗin gwaji", ig: "Tupu ị kwụọ ụgwọ maka nyocha" },
  check_sub: { en: "Many people pay twice because an old result cannot be found. Check here first.", yo: "Ọ̀pọ̀ èèyàn ń sanwó lẹ́ẹ̀mejì nítorí pé wọn kò rí èsì àtijọ́. Wò ó níbí ná kọ́kọ́.", ha: "Mutane da yawa suna biya sau biyu saboda ba a samun tsohon sakamako. Duba a nan tukuna.", ig: "Ọtụtụ mmadụ na-akwụ ụgwọ ugboro abụọ n'ihi na achọtaghị nsonaazụ ochie. Buru ụzọ lelee ebe a." },
  check_label: { en: "Which test did the clinic ask for?", yo: "Ìdánwò wo ni ilé ìwòsàn béèrè fún?", ha: "Wane gwaji asibiti ta nema?", ig: "Nyocha ọ bụla ụlọ ọgwụ chọrọ?" },
  check_ph: { en: "Type or choose the test", yo: "Tẹ̀ ẹ́ tàbí yan ìdánwò náà", ha: "Rubuta ko zaɓi gwajin", ig: "Dee ma ọ bụ họrọ nyocha ahụ" },
  check_common: { en: "Common tests, tap one:", yo: "Àwọn ìdánwò tó wọ́pọ̀, tẹ ọ̀kan:", ha: "Gwaje-gwajen da aka fi yi, taɓa ɗaya:", ig: "Nyocha ndị a na-ahụkarị, pịa otu:" },
  no_result_title: { en: "No result on this phone", yo: "Kò sí èsì lórí fóònù yìí", ha: "Babu sakamako a wannan wayar", ig: "Enweghị nsonaazụ n'ekwentị a" },
  no_result_body: { en: "Carry has no record of this test. If you did it before, ask the place that did it for the paper or a photo, then add it here.", yo: "Carry kò ní àkọsílẹ̀ ìdánwò yìí. Tí o bá ti ṣe é rí, béèrè bébà tàbí fọ́tò rẹ̀ ní ibi tí o ti ṣe é, lẹ́yìn náà fi kún un níbí.", ha: "Carry ba shi da rikodin wannan gwajin. Idan ka taɓa yin sa, ka nemi takarda ko hoto daga wurin da aka yi, sannan ka ƙara a nan.", ig: "Carry enweghị ndekọ nyocha a. Ọ bụrụ na ị mere ya na mbụ, rịọ akwụkwọ ma ọ bụ foto n'ebe e mere ya, mgbe ahụ tinye ya ebe a." },
  stop_title: { en: "Stop. You already have a recent result.", yo: "Dúró. O ti ní èsì tuntun.", ha: "Tsaya. Kana da sabon sakamako tuni.", ig: "Kwụsị. Ị nwereelarị nsonaazụ ọhụrụ." },
  older_title: { en: "Your last result is older.", yo: "Èsì rẹ tó kẹ́yìn ti dàgbà.", ha: "Sakamakonka na ƙarshe ya tsufa.", ig: "Nsonaazụ gị nke ikpeazụ ochie." },
  line_found: { en: "{name}: {date} ({ago}) at {where}.", yo: "{name}: {date} ({ago}) ní {where}.", ha: "{name}: {date} ({ago}) a {where}.", ig: "{name}: {date} ({ago}) na {where}." },
  result_prefix: { en: "Result: {r}", yo: "Èsì: {r}", ha: "Sakamako: {r}", ig: "Nsonaazụ: {r}" },
  advice_recent: { en: "Tests like this are often not repeated within about {n} days. Show this result to the doctor and ask if a repeat is really needed before you pay.", yo: "A kì í sábà tún irú ìdánwò yìí ṣe láàárín nǹkan bí ọjọ́ {n}. Fi èsì yìí han dókítà kí o sì béèrè bóyá ó pọn dandan láti tún un ṣe kí o tó sanwó.", ha: "Ba a cika maimaita irin wannan gwajin cikin kusan kwana {n} ba. Nuna wa likita wannan sakamakon ka tambaya ko da gaske ana buƙatar maimaitawa kafin ka biya.", ig: "A naghị emekarị nyocha dị ka nke a ọzọ n'ime ihe dị ka ụbọchị {n}. Gosi dọkịta nsonaazụ a ma jụọ ma ọ dị mkpa ime ya ọzọ tupu ị kwụọ ụgwọ." },
  advice_old: { en: "It is more than about {n} days old, so a new test may be reasonable. Ask the doctor.", yo: "Ó ti ju nǹkan bí ọjọ́ {n} lọ, nítorí náà ìdánwò tuntun lè bọ́gbọ́n mu. Béèrè dókítà.", ha: "Ya fi kusan kwana {n}, saboda haka sabon gwaji zai iya dacewa. Tambayi likita.", ig: "O gafeela ihe dị ka ụbọchị {n}, ya mere nyocha ọhụrụ nwere ike ịdị mma. Jụọ dọkịta." },
  guide_only: { en: "General guide only. Your doctor decides.", yo: "Ìtọ́sọ́nà gbogbogbò nìkan ni. Dókítà rẹ ló máa pinnu.", ha: "Jagora ne kawai. Likitanka ne ke yanke shawara.", ig: "Ntụziaka n'ozuzu naanị. Dọkịta gị bụ onye na-ekpebi." },

  share_title: { en: "Share with a clinic", yo: "Pín pẹ̀lú ilé ìwòsàn", ha: "Raba da asibiti", ig: "Kesaa na ụlọ ọgwụ" },
  share_sub: { en: "Make a one-page summary the next doctor can open with a phone camera. Photos are never included.", yo: "Ṣe àkópọ̀ ojú ìwé kan tí dókítà tó kàn lè ṣí pẹ̀lú kámẹ́rà fóònù. A kì í fi fọ́tò kún un.", ha: "Yi taƙaitaccen shafi ɗaya da likita na gaba zai buɗe da kyamarar waya. Ba a haɗa hotuna.", ig: "Mee nchịkọta otu peeji dọkịta na-esote nwere ike imeghe site na igwefoto ekwentị. A naghị agụnye foto." },
  share_need: { en: "Add at least one record first.", yo: "Fi àkọsílẹ̀ kan kún un ná kọ́kọ́.", ha: "Ƙara rikodi ɗaya aƙalla tukuna.", ig: "Buru ụzọ tinye ọ dịkarịa ala otu ndekọ." },
  share_choose: { en: "Choose what to share", yo: "Yan ohun tí o fẹ́ pín", ha: "Zaɓi abin da za ka raba", ig: "Họrọ ihe ị ga-ekesa" },
  share_name_label: { en: "Name on the summary", yo: "Orúkọ lórí àkópọ̀", ha: "Suna a kan taƙaitaccen bayanin", ig: "Aha dị na nchịkọta" },
  share_name_ph: { en: "Your name", yo: "Orúkọ rẹ", ha: "Sunanka", ig: "Aha gị" },
  share_make: { en: "Make summary", yo: "Ṣe àkópọ̀", ha: "Yi taƙaitawa", ig: "Mee nchịkọta" },
  err_name: { en: "Please type your name.", yo: "Jọ̀wọ́ tẹ orúkọ rẹ.", ha: "Da fatan ka rubuta sunanka.", ig: "Biko dee aha gị." },
  err_choose: { en: "Choose at least one record.", yo: "Yan àkọsílẹ̀ kan ó kéré tán.", ha: "Zaɓi rikodi ɗaya aƙalla.", ig: "Họrọ ọ dịkarịa ala otu ndekọ." },
  err_toomany: { en: "Too many records for one QR code. Untick a few and try again.", yo: "Àkọsílẹ̀ pọ̀ jù fún QR kan. Yọ àmì díẹ̀ kúrò kí o tún gbìyànjú.", ha: "Rikodi sun yi yawa don QR ɗaya. Cire alamar wasu ka sake gwadawa.", ig: "Ndekọ dị ukwuu maka otu QR. Wepụ akara ole na ole ma nwaa ọzọ." },
  ready_title: { en: "Ready. Let the doctor scan this.", yo: "Ó ti ṣetán. Jẹ́ kí dókítà ṣe scan èyí.", ha: "A shirye. Bari likita ya duba wannan (scan).", ig: "Ọ dị njikere. Hapụ dọkịta nyochaa nke a (scan)." },
  wa_btn: { en: "Send on WhatsApp", yo: "Fi ránṣẹ́ lórí WhatsApp", ha: "Aika ta WhatsApp", ig: "Zipu na WhatsApp" },
  wa_text: { en: "Health summary for {name} (shared with Carry): {url}", yo: "Àkópọ̀ ìlera {name} (tí a pín pẹ̀lú Carry): {url}", ha: "Taƙaitaccen lafiyar {name} (an raba ta Carry): {url}", ig: "Nchịkọta ahụike {name} (e kesara site na Carry): {url}" },
  copy_btn: { en: "Copy link", yo: "Ṣe ẹ̀dà ìjápọ̀", ha: "Kwafi hanyar haɗin", ig: "Detuo njikọ" },
  copied: { en: "Link copied", yo: "A ti ṣe ẹ̀dà ìjápọ̀", ha: "An kwafi hanyar haɗin", ig: "E detuola njikọ" },
  preview_btn: { en: "Preview what the doctor sees", yo: "Wo ohun tí dókítà yóò rí", ha: "Duba abin da likita zai gani", ig: "Lelee ihe dọkịta ga-ahụ" },
  share_warn: { en: "Anyone with this link or code can read the summary. Share it only with people you trust.", yo: "Ẹnikẹ́ni tó bá ní ìjápọ̀ tàbí kóòdù yìí lè ka àkópọ̀ náà. Pín in pẹ̀lú àwọn tí o gbẹ́kẹ̀lé nìkan.", ha: "Duk wanda ke da wannan hanyar haɗin ko lamba zai iya karanta taƙaitawar. Ka raba ta da waɗanda ka amince da su kawai.", ig: "Onye ọ bụla nwere njikọ ma ọ bụ koodu a nwere ike ịgụ nchịkọta ahụ. Kesaa ya naanị ndị ị tụkwasịrị obi." },

  sum_note: { en: "Shared by the patient using Carry. This is the patient's own copy. It has not been verified by a facility.", yo: "Aláìsàn ló pín èyí nípasẹ̀ Carry. Ẹ̀dà aláìsàn fúnra rẹ̀ ni. Ilé ìwòsàn kankan kò tíì jẹ́rìí sí i.", ha: "Majinyacin ne ya raba wannan ta Carry. Kwafin majinyacin ne da kansa. Babu asibitin da ya tabbatar da shi.", ig: "Onye ọrịa kesara nke a site na Carry. Ọ bụ nkọwa onye ọrịa n'onwe ya. Ụlọ ọgwụ ọ bụla ekwenyebeghị ya." },
  sum_title: { en: "Health summary: {name}", yo: "Àkópọ̀ ìlera: {name}", ha: "Taƙaitaccen lafiya: {name}", ig: "Nchịkọta ahụike: {name}" },
  th_date: { en: "Date", yo: "Ọjọ́", ha: "Kwanan wata", ig: "Ụbọchị" },
  th_item: { en: "Item", yo: "Nǹkan", ha: "Abu", ig: "Ihe" },
  th_where: { en: "Where", yo: "Ibo", ha: "Wuri", ig: "Ebe" },
  th_result: { en: "Result", yo: "Èsì", ha: "Sakamako", ig: "Nsonaazụ" },
  print_btn: { en: "Print or save as PDF", yo: "Tẹ̀ jáde tàbí fi pamọ́ gẹ́gẹ́ bí PDF", ha: "Buga ko ajiye a matsayin PDF", ig: "Bipụta ma ọ bụ chekwaa dị ka PDF" },
  open_carry: { en: "Open Carry", yo: "Ṣí Carry", ha: "Buɗe Carry", ig: "Mepee Carry" },
  sum_damaged: { en: "This summary link is damaged or incomplete. Ask the patient to share it again.", yo: "Ìjápọ̀ àkópọ̀ yìí ti bàjẹ́ tàbí kò pé. Bẹ́ aláìsàn kí ó tún pín in.", ha: "Wannan hanyar haɗin taƙaitawar ta lalace ko ba ta cika ba. Ka roƙi majinyacin ya sake raba ta.", ig: "Njikọ nchịkọta a emebiela ma ọ bụ ezughị oke. Rịọ onye ọrịa ka o kesaa ya ọzọ." },

  ago_today: { en: "today", yo: "lónìí", ha: "yau", ig: "taa" },
  ago_1: { en: "1 day ago", yo: "ọjọ́ kan sẹ́yìn", ha: "kwana 1 da ya wuce", ig: "ụbọchị 1 gara aga" },
  ago_days: { en: "{n} days ago", yo: "ọjọ́ {n} sẹ́yìn", ha: "kwana {n} da suka wuce", ig: "ụbọchị {n} gara aga" },
  ago_months: { en: "{n} months ago", yo: "oṣù {n} sẹ́yìn", ha: "watanni {n} da suka wuce", ig: "ọnwa {n} gara aga" },
};
