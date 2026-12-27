export interface Reciter {
  id: string;
  name: string;
  style: string;
  server: string;
  country: string;
  color: string;
  directAudioUrl?: string;
  directAudioLabel?: string;
}

export interface RadioStation {
  id: string;
  name: string;
  description: string;
  url: string;
}

// Live Quran Radio streams (mp3quran.net / Backup radio)
export const QURAN_RADIO_STATIONS: RadioStation[] = [
  {
    id: 'radio-cairo',
    name: 'إذاعة القرآن الكريم من القاهرة',
    description: 'بث مباشر متواصل لكبار قراء مصر',
    url: 'https://stream.radiojar.com/8s5u5tpdtwzuv',
  },
  {
    id: 'radio-makkah',
    name: 'إذاعة القرآن الكريم — بث عام',
    description: 'تلاوات خاشعة على مدار الساعة',
    url: 'https://backup.qurango.net/radio/tarateel',
  },
  {
    id: 'radio-alafasy',
    name: 'إذاعة مشاري العفاسي',
    description: 'تلاوات مرتلة ومتنوعة للشيخ مشاري',
    url: 'https://backup.qurango.net/radio/mishary_alafasi',
  },
  {
    id: 'radio-abdulbasit',
    name: 'إذاعة عبد الباسط عبد الصمد',
    description: 'المصحف المرتل والمجود',
    url: 'https://backup.qurango.net/radio/abdulbasit_abdulsamad_mojawwad',
  },
  {
    id: 'radio-husary',
    name: 'إذاعة محمود خليل الحصري',
    description: 'الترتيل المتقن بصوت الشيخ الحصري',
    url: 'https://backup.qurango.net/radio/mahmoud_khalil_alhussary',
  },
  {
    id: 'radio-minshawi',
    name: 'إذاعة محمد صديق المنشاوي',
    description: 'تلاوات خاشعة مؤثرة',
    url: 'https://backup.qurango.net/radio/mohammed_siddiq_alminshawi',
  },
  {
    id: 'radio-maher',
    name: 'إذاعة ماهر المعيقلي',
    description: 'تلاوات الحرم المكي الشريف',
    url: 'https://backup.qurango.net/radio/maher',
  },
  {
    id: 'radio-ruqyah',
    name: 'إذاعة الرقية الشرعية',
    description: 'آيات السكينة والشفاء',
    url: 'https://backup.qurango.net/radio/roqiah',
  },
];

const PALETTE = [
  '#0F4C3A',
  '#1B5E4B',
  '#234E52',
  '#5C4620',
  '#745526',
  '#264653',
  '#1D3B34',
  '#3A5A40',
];

const RAW_RECITERS: Array<[string, string, string, string, string?, string?]> = [
  // [name, style, server, country, directAudioUrl?, directAudioLabel?]
  // القراء المصريون والعرب الكبار (أُضيفوا في المقدمة)
  ['حسن صالح', 'حفص - مرتل', 'https://cdn.mp3quran.net/audio/hassan-saleh/r1/', 'مصر'],
  [
    'السيد سعيد',
    'تلاوات خاشعة نادرة',
    '',
    'مصر',
    'https://archive.org/download/ALKABBAH.COM-SAYED-said/001-43543543531-3-2004.mp3',
    'تلاوة نادرة للشيخ السيد سعيد',
  ],
  [
    'محمود الشحات أنور',
    'مجود - حفلات مميزة',
    '',
    'مصر',
    'https://archive.org/download/009-s-6-sheikh-mahmoud-al-shahat-anwar-franc-reunion-sourate-al-anaam-al-ala-fatihah-baqarah/009%20s%206%20Sheikh%20Mahmoud%20Al%20Shahat%20Anwar%20(franc%20R%C3%A9union)%20Sourate%20Al%20Anaam%20%2C%20Al%20Ala%20%2C%20Fatihah%20%2C%20Baqarah.mp3',
    'حفلة نادرة للشيخ محمود الشحات أنور',
  ],
  [
    'محمود أبو الوفا الصعيدي',
    'تلاوات مجودة ومرتلة',
    '',
    'مصر',
    'https://archive.org/download/mahmoud-abu-al-wafa-al-saidi/002.mp3',
    'تلاوة خاشعة للشيخ أبو الوفا الصعيدي',
  ],
  [
    'الشحات محمد أنور',
    'مجود - حفلات خالدة',
    '',
    'مصر',
    'https://archive.org/download/ShahatMohammedAnwarQuran2/1-002-Shahat-Ensan1-22.mp3',
    'تلاوة نادرة للشيخ الشحات محمد أنور',
  ],
  ['عبد الرحمن الشحات', 'حفص - مرتل', 'https://cdn.mp3quran.net/audio/abdulrahman-shahat/r1/', 'مصر'],
  ['مشاري راشد العفاسي', 'حفص عن عاصم', 'https://server8.mp3quran.net/afs/', 'الكويت'],
  ['عبد الباسط عبد الصمد', 'حفص - مجود', 'https://server7.mp3quran.net/basit/Almusshaf-Al-Mojawwad/', 'مصر'],
  ['عبد الباسط عبد الصمد (مرتل)', 'حفص - مرتل', 'https://server7.mp3quran.net/basit/', 'مصر'],
  ['محمود خليل الحصري', 'حفص - مرتل', 'https://server13.mp3quran.net/husr/', 'مصر'],
  ['محمود خليل الحصري (مجود)', 'حفص - مجود', 'https://server13.mp3quran.net/husr/Almusshaf-Al-Mojawwad/', 'مصر'],
  ['محمد صديق المنشاوي', 'حفص - مرتل', 'https://server10.mp3quran.net/minsh/', 'مصر'],
  ['محمد صديق المنشاوي (مجود)', 'حفص - مجود', 'https://server10.mp3quran.net/minsh/Almusshaf-Al-Mojawwad/', 'مصر'],
  ['مصطفى إسماعيل', 'حفص عن عاصم', 'https://server8.mp3quran.net/mustafa/', 'مصر'],
  ['محمد رفعت', 'تلاوات نادرة', 'https://server14.mp3quran.net/refat/', 'مصر'],
  ['محمود علي البنا', 'حفص - مرتل', 'https://server8.mp3quran.net/bna/', 'مصر'],
  ['محمد محمود الطبلاوي', 'حفص عن عاصم', 'https://server12.mp3quran.net/tblawi/', 'مصر'],
  [
    'كامل يوسف البهتيمي',
    'تلاوات مجودة نادرة',
    '',
    'مصر',
    'https://archive.org/download/KamilYusufAl-Bahtimi/Amazing-%20Qari%20Kamil%20Yusuf%20al%20Bahtimi%2C%20Surah%20Shams.mp3',
    'سورة الشمس — كامل يوسف البهتيمي',
  ],
  [
    'طه الفشني',
    'تلاوات إذاعية نادرة',
    '',
    'مصر',
    'https://archive.org/download/taha-al-fashni/002.mp3',
    'تلاوة للشيخ طه الفشني',
  ],
  [
    'عبد الفتاح الطاروطي',
    'مجود - حفلات خارجية',
    '',
    'مصر',
    'https://archive.org/download/abdul-fattah-al-tarouti/003.mp3',
    'تلاوة للشيخ عبد الفتاح الطاروطي',
  ],
  [
    'راغب مصطفى غلوش',
    'تلاوات مجودة نادرة',
    '',
    'مصر',
    'https://archive.org/download/RaghibMustafaGhalwash/(Beautiful-RARE)Sheikh%20Raghib%20Mustafa%20Ghalwash-_Isra%20Haqqah%20Balad_%D8%B1%D8%A7%D8%BA%D8%A8%20%D9%85%D8%B5%D8%B7%D9%81%D9%8A%20%D8%BA%D9%84%D9%88%D8%B4.mp3',
    'تلاوة نادرة — راغب مصطفى غلوش',
  ],
  [
    'محمد الليثي',
    'مجود - حفلات نادرة',
    '',
    'مصر',
    'https://archive.org/download/muhammad-al-laithi/002.mp3',
    'تلاوة للشيخ محمد الليثي',
  ],
  [
    'عنتر مسلم',
    'تلاوات خاشعة نادرة',
    '',
    'مصر',
    'https://archive.org/download/SourateLuqmanSheikhAntarMuslim/_143.mp3',
    'سورة لقمان — عنتر مسلم',
  ],
  ['ماهر المعيقلي', 'حفص عن عاصم', 'https://server12.mp3quran.net/maher/', 'السعودية'],
  ['عبد الرحمن السديس', 'حفص عن عاصم', 'https://server11.mp3quran.net/sds/', 'السعودية'],
  ['سعود الشريم', 'حفص عن عاصم', 'https://server7.mp3quran.net/shur/', 'السعودية'],
  ['سعد الغامدي', 'حفص عن عاصم', 'https://server7.mp3quran.net/s_gmd/', 'السعودية'],
  ['ياسر الدوسري', 'حفص عن عاصم', 'https://server11.mp3quran.net/yasser/', 'السعودية'],
  ['أحمد بن علي العجمي', 'حفص عن عاصم', 'https://server10.mp3quran.net/ajm/', 'السعودية'],
  ['ناصر القطامي', 'حفص عن عاصم', 'https://server6.mp3quran.net/qtm/', 'السعودية'],
  ['إدريس أبكر', 'حفص عن عاصم', 'https://server6.mp3quran.net/abkr/', 'اليمن'],
  ['خالد الجليل', 'حفص عن عاصم', 'https://server10.mp3quran.net/jleel/', 'السعودية'],
  ['فارس عباد', 'حفص عن عاصم', 'https://server8.mp3quran.net/frs_a/', 'اليمن'],
  ['أبو بكر الشاطري', 'حفص عن عاصم', 'https://server11.mp3quran.net/shatri/', 'السعودية'],
  ['محمد أيوب', 'حفص عن عاصم', 'https://server8.mp3quran.net/ayyub/', 'السعودية'],
  ['علي الحذيفي', 'حفص عن عاصم', 'https://server9.mp3quran.net/hthfi/', 'السعودية'],
  ['عبد الله بصفر', 'حفص عن عاصم', 'https://server6.mp3quran.net/bsfr/', 'السعودية'],
  ['صلاح بو خاطر', 'حفص عن عاصم', 'https://server8.mp3quran.net/bu_khtr/', 'الإمارات'],
  ['محمد جبريل', 'حفص عن عاصم', 'https://server8.mp3quran.net/jbrl/', 'مصر'],
  ['هاني الرفاعي', 'حفص عن عاصم', 'https://server8.mp3quran.net/hani/', 'السعودية'],
  ['إسلام صبحي', 'حفص عن عاصم', 'https://server14.mp3quran.net/islam/Rewayat-Hafs-A-n-Assem/', 'مصر'],
  ['هزاع البلوشي', 'حفص عن عاصم', 'https://server11.mp3quran.net/hazza/', 'عُمان'],
  ['رعد محمد الكردي', 'حفص عن عاصم', 'https://server6.mp3quran.net/kurdi/', 'العراق'],
  ['بندر بليلة', 'حفص عن عاصم', 'https://server6.mp3quran.net/balilah/', 'السعودية'],
  ['عبد الله عواد الجهني', 'حفص عن عاصم', 'https://server13.mp3quran.net/jhn/', 'السعودية'],
  ['صلاح البدير', 'حفص عن عاصم', 'https://server6.mp3quran.net/s_bud/', 'السعودية'],
  ['خالد القحطاني', 'حفص عن عاصم', 'https://server10.mp3quran.net/qht/', 'السعودية'],
  ['علي جابر', 'حفص عن عاصم', 'https://server11.mp3quran.net/a_jbr/', 'السعودية'],
  ['سعود الشريم وعبد الرحمن السديس', 'تلاوات الحرم', 'https://server7.mp3quran.net/shur/', 'السعودية'],
  ['ماجد الزامل', 'حفص عن عاصم', 'https://server9.mp3quran.net/zaml/', 'السعودية'],
  ['أحمد الحذيفي', 'حفص عن عاصم', 'https://server8.mp3quran.net/ahmad_huth/', 'السعودية'],
  ['أحمد نعينع', 'حفص عن عاصم', 'https://server11.mp3quran.net/ahmad_nu/', 'مصر'],
  ['طارق عبد الغني دعوب', 'قالون عن نافع', 'https://server10.mp3quran.net/tareq/', 'ليبيا'],
  ['عمر القزابري', 'ورش عن نافع', 'https://server9.mp3quran.net/omar_warsh/', 'المغرب'],
  ['ياسين الجزائري', 'ورش عن نافع', 'https://server11.mp3quran.net/qari/', 'الجزائر'],
  ['عبد الله خياط', 'حفص عن عاصم', 'https://server12.mp3quran.net/kyat/', 'السعودية'],
  ['محمد اللحيدان', 'حفص عن عاصم', 'https://server8.mp3quran.net/lhdan/', 'السعودية'],
  ['منصور السالمي', 'حفص عن عاصم', 'https://server14.mp3quran.net/mansor/', 'السعودية'],
  ['وديع اليمني', 'حفص عن عاصم', 'https://server6.mp3quran.net/wdee3/', 'اليمن'],
  ['شريف مصطفى', 'حفص عن عاصم', 'https://server16.mp3quran.net/sh_mustafa/Rewayat-Hafs-A-n-Assem/', 'مصر'],
  ['أحمد خضر الطرابلسي', 'حفص عن عاصم', 'https://server10.mp3quran.net/trabulsi/', 'الكويت'],
  ['إبراهيم الأخضر', 'حفص عن عاصم', 'https://server6.mp3quran.net/akdr/', 'السعودية'],
  ['إبراهيم الجبرين', 'حفص عن عاصم', 'https://server6.mp3quran.net/jbreen/', 'السعودية'],
  ['إبراهيم العسيري', 'حفص عن عاصم', 'https://server6.mp3quran.net/3siri/', 'السعودية'],
  ['أكرم العلاقمي', 'حفص عن عاصم', 'https://server9.mp3quran.net/akrm/', 'مصر'],
  ['توفيق الصايغ', 'حفص عن عاصم', 'https://server6.mp3quran.net/twfeeq/', 'إريتريا'],
  ['جمال شاكر عبد الله', 'حفص عن عاصم', 'https://server6.mp3quran.net/jamal/', 'السعودية'],
  ['حاتم فريد الواعر', 'حفص عن عاصم', 'https://server11.mp3quran.net/hatem/', 'مصر'],
  ['خالد المهنا', 'حفص عن عاصم', 'https://server11.mp3quran.net/mohna/', 'السعودية'],
  ['خليفة الطنيجي', 'حفص عن عاصم', 'https://server12.mp3quran.net/tnjy/', 'الإمارات'],
  ['زكريا حمامة', 'حفص عن عاصم', 'https://server9.mp3quran.net/zakariya/', 'مصر'],
  ['سهل ياسين', 'حفص عن عاصم', 'https://server6.mp3quran.net/shl/', 'السعودية'],
  ['شيرزاد عبد الرحمن طاهر', 'حفص عن عاصم', 'https://server12.mp3quran.net/taher/', 'العراق'],
  ['صابر عبد الحكم', 'حفص عن عاصم', 'https://server12.mp3quran.net/hkm/', 'مصر'],
  ['صلاح الهاشم', 'حفص عن عاصم', 'https://server12.mp3quran.net/salah_hashim_m/', 'الكويت'],
  ['عادل الكلباني', 'حفص عن عاصم', 'https://server8.mp3quran.net/a_klb/', 'السعودية'],
  ['عادل ريان', 'حفص عن عاصم', 'https://server8.mp3quran.net/ryan/', 'السعودية'],
  ['عبد الباري الثبيتي', 'حفص عن عاصم', 'https://server6.mp3quran.net/thubti/', 'السعودية'],
  ['عبد الباري محمد', 'حفص عن عاصم', 'https://server12.mp3quran.net/bari/', 'السعودية'],
  ['عبد الرحمن العوسي', 'حفص عن عاصم', 'https://server6.mp3quran.net/aloosi/', 'السعودية'],
  ['عبد الرشيد صوفي', 'السوسي عن أبي عمرو', 'https://server16.mp3quran.net/soufi/Rewayat-Assosi-A-n-Abi-Amr/', 'الصومال'],
  ['عبد الرشيد صوفي (حفص)', 'حفص عن عاصم', 'https://server16.mp3quran.net/soufi/Rewayat-Hafs-A-n-Assem/', 'الصومال'],
  ['عبد العزيز الأحمد', 'حفص عن عاصم', 'https://server11.mp3quran.net/a_ahmed/', 'السعودية'],
  ['عبد الله المطرود', 'حفص عن عاصم', 'https://server8.mp3quran.net/mtrod/', 'السعودية'],
  ['عبد الله الكندري', 'حفص عن عاصم', 'https://server10.mp3quran.net/Abdullahk/', 'الكويت'],
  ['عبد الله الموسى', 'حفص عن عاصم', 'https://server14.mp3quran.net/mousa/Rewayat-Hafs-A-n-Assem/', 'السعودية'],
  ['عبد المحسن الحارثي', 'حفص عن عاصم', 'https://server6.mp3quran.net/mohsin_harthi/', 'السعودية'],
  ['عبد المحسن القاسم', 'حفص عن عاصم', 'https://server8.mp3quran.net/qasm/', 'السعودية'],
  ['عبد المحسن العبيكان', 'حفص عن عاصم', 'https://server12.mp3quran.net/obk/', 'السعودية'],
  ['عبد الهادي كناكري', 'حفص عن عاصم', 'https://server6.mp3quran.net/kanakeri/', 'سوريا'],
  ['عبد الودود حنيف', 'حفص عن عاصم', 'https://server8.mp3quran.net/wdod/', 'السعودية'],
  ['علي عبد الله جابر (حفص)', 'حفص عن عاصم', 'https://server11.mp3quran.net/a_jbr/', 'السعودية'],
  ['عماد زهير حافظ', 'حفص عن عاصم', 'https://server6.mp3quran.net/hafz/', 'السعودية'],
  ['فهد الكندري', 'حفص عن عاصم', 'https://server11.mp3quran.net/kndri/', 'الكويت'],
  ['فيصل الرشود', 'حفص عن عاصم', 'https://server12.mp3quran.net/rashood/', 'السعودية'],
  ['ماهر شخاشيرو', 'حفص عن عاصم', 'https://server10.mp3quran.net/shaksh/', 'لبنان'],
  ['محمد البراك', 'حفص عن عاصم', 'https://server13.mp3quran.net/braak/', 'الكويت'],
  ['محمد المحيسني', 'حفص عن عاصم', 'https://server11.mp3quran.net/mhsny/', 'السعودية'],
  ['محمد رشاد الشريف', 'حفص عن عاصم', 'https://server10.mp3quran.net/rashad/', 'فلسطين'],
  ['محمد صالح عالم شاه', 'حفص عن عاصم', 'https://server12.mp3quran.net/shah/', 'السعودية'],
  ['محمد عبد الكريم', 'حفص عن عاصم', 'https://server12.mp3quran.net/m_krm/', 'السودان'],
  ['محمود الرفاعي', 'حفص عن عاصم', 'https://server11.mp3quran.net/mrifai/', 'مصر'],
  ['محمود الشيمي', 'الدوري عن الكسائي', 'https://server10.mp3quran.net/sheemy/', 'مصر'],
  ['مصطفى رعد العزاوي', 'حفص عن عاصم', 'https://server8.mp3quran.net/ra3ad/', 'العراق'],
  ['مصطفى اللاهوني', 'حفص عن عاصم', 'https://server6.mp3quran.net/lahoni/', 'مصر'],
  ['معمر الإندونيسي', 'حفص عن عاصم', 'https://server6.mp3quran.net/muamr/', 'إندونيسيا'],
  ['مفتاح السلطني', 'قالون عن نافع', 'https://server14.mp3quran.net/muftah_sultany/Rewayat-Qalon-A-n-Nafi/', 'ليبيا'],
  ['موسى بلال', 'حفص عن عاصم', 'https://server11.mp3quran.net/bilal/', 'اليمن'],
  ['نبيل الرفاعي', 'حفص عن عاصم', 'https://server9.mp3quran.net/nabil/', 'السعودية'],
  ['نعمة الحسان', 'حفص عن عاصم', 'https://server8.mp3quran.net/namh/', 'العراق'],
  ['هيثم الجدعاني', 'حفص عن عاصم', 'https://server16.mp3quran.net/hitham/', 'السعودية'],
  ['وليد النائحي', 'قالون عن نافع', 'https://server9.mp3quran.net/waleed/', 'ليبيا'],
  ['ياسر سلامة', 'حفص عن عاصم', 'https://server12.mp3quran.net/salamah/', 'مصر'],
  ['ياسر الفيلكاوي', 'حفص عن عاصم', 'https://server6.mp3quran.net/fyl/', 'الكويت'],
  ['يحيى حوا', 'حفص عن عاصم', 'https://server12.mp3quran.net/yahya/', 'سوريا'],
  ['يوسف الشويعي', 'حفص عن عاصم', 'https://server9.mp3quran.net/yousef/', 'السعودية'],
  ['يوسف بن نوح أحمد', 'حفص عن عاصم', 'https://server8.mp3quran.net/noah/', 'السعودية'],
  ['بدر التركي', 'حفص عن عاصم', 'https://server10.mp3quran.net/bader/Rewayat-Hafs-A-n-Assem/', 'السعودية'],
  ['أحمد ديبان', 'حفص عن عاصم', 'https://server16.mp3quran.net/deban/Rewayat-Hafs-A-n-Assem/', 'مصر'],
  ['أحمد طالب حميد', 'حفص عن عاصم', 'https://server16.mp3quran.net/a_binhameed/Rewayat-Hafs-A-n-Assem/', 'السعودية'],
];

export const RECITERS: Reciter[] = RAW_RECITERS.map(
  ([name, style, server, country, directAudioUrl, directAudioLabel], idx) => ({
    id: `reciter-${idx + 1}`,
    name,
    style,
    server,
    country,
    color: PALETTE[idx % PALETTE.length],
    directAudioUrl,
    directAudioLabel,
  })
);

export function getSurahAudioUrl(server: string, surahNumber: number): string {
  const padded = String(surahNumber).padStart(3, '0');
  const cleanServer = server.endsWith('/') ? server : `${server}/`;
  return `${cleanServer}${padded}.mp3`;
}

export function getReciterAudioUrl(reciter: Reciter, surahNumber: number): string {
  if (reciter.directAudioUrl) return reciter.directAudioUrl;
  return getSurahAudioUrl(reciter.server, surahNumber);
}

export function getCleanReciterName(name: string): string {
  return name.replace(/\s*\([^)]*\)\s*/g, '').replace(/^الشيخ\s+/, '').trim();
}

export function getReciterInitials(name: string): string {
  const clean = getCleanReciterName(name);
  const parts = clean
    .split(/\s+/)
    .filter((w) => w && w !== 'عبد' && w !== 'أبو' && w !== 'بن' && w !== 'علي');
  const first = parts[0]?.[0] || clean[0] || 'ق';
  const second = parts[1]?.[0] || '';
  return `${first}${second}`;
}
