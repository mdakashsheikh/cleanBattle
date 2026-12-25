/** Rules for reading the lead sheet, where the same thing is written in many ways. */

/** First match wins, so a small area comes before the bigger one around it. */
const ZONES: [RegExp, string][] = [
  [/agarg/, 'Agargaon'],
  [/arambag.*mirpur|mirpur.*arambag/, 'Mirpur'],
  [/m[ou]w?chak/, 'Malibagh'],
  [/keranig|kolatiya/, 'Keraniganj'],
  [
    /n[ao]r[ao]y[ao]n?g|narangaon|n\.gon|sig?nbo[ar]+d|sanarpar|fotulla|fatulla|sh?id+h?irg|narayng|narayong|adomzi|kachpur|sh?anarpar|sin[eg]b/,
    'Narayanganj',
  ],
  [/munshig/, 'Munshiganj'],
  [/ga[jz]ipur|konabari/, 'Gazipur'],
  [/sav[ae]r|ashulia|hemayet|asholia/, 'Savar'],
  [/tong+i/, 'Tongi'],
  [
    /d[ho]*k+h?in ?khan|dokhin khan|dhokk?hin khan|askona|ashkona|haji ?camp|kawla|airport/,
    'Dakshinkhan',
  ],
  [/ut+[ao]r ?khan/, 'Uttarkhan'],
  [
    /ut+[ao]ra|utora|azo?mpur|faydabad|diabari|kamarpara|bawniya|azampur|deyabari|rana ?bhola|faidabad|utatra|uttar 14/,
    'Uttara',
  ],
  [
    /khilkh?et|nikun?n?jo|nikonjo|kuril|kuratoli|nikonjjo|joyas?h|joysh/,
    'Khilkhet',
  ],
  [
    /bas[hu]*ndh|boshundh|bashund|basundh|bos[hu]+ndh?ara|bahundh|boshund|jumuna/,
    'Bashundhara',
  ],
  [/mo?h?akhali|moakhali/, 'Mohakhali'],
  [/b[ao]n+ani|bonnani/, 'Banani'],
  [/niket[ao]n/, 'Niketan'],
  [/gul ?shan/, 'Gulshan'],
  [
    /baridh?a?ra|kalachandpur|norda|nodda|nadda|kalachadpur|jo[hw]ar/,
    'Baridhara',
  ],
  [
    /v[ao]tara|bat+ara|n[ou]t[ou]n ?ba[zj][ae]r|nurer ?chala|shah?a?[jz]ad ?pur/,
    'Vatara',
  ],
  [/af+tab ?n|abtab/, 'Aftabnagar'],
  [/bad+a|meru[lr]|satarkul/, 'Badda'],
  [
    /b[ao]n[ao]?s+h?r+e+|bonn?osre|bonsree|bonose|bon[ao]?shree|banasree/,
    'Banasree',
  ],
  [/r[au]mpura|ulon|meradiya/, 'Rampura'],
  [/ha[jz]arib/, 'Hazaribagh'],
  [
    /khil ?g|taltola ?khil|g[uo]ran|nondipara|madert[ea]k|madartek|tilpa|khailg|sipahib|taltola/,
    'Khilgaon',
  ],
  [/b[ao]s+h?ab|mugd|manda|sobujb|man[iu]k ?n[ao]g/, 'Basabo'],
  [
    /mal[iy]+ba|santib|shantib|mirbag|modhub|rajarb|shah?a?[jz]a?ha?n ?pur|shahidb|shohid ?b|gulb|rajerb|shahaj[an]*pur/,
    'Malibagh',
  ],
  [
    /mo?gh?ba[jz]|m[ao]g ?ba|esk[ae]?ton|hatir?j|bangla ?mot|eskart/,
    'Moghbazar',
  ],
  [
    /kak?ra?i?l|s[h]*anti ?n[ao]g|baily|s[eh]*gun ?b|sh?[ie]d+h?[eo]s+h*[eo]*r|minto|ramna|bea?l+y|bail+y|dhaka club|poribag|sh[ao]h?a?bag/,
    'Ramna',
  ],
  [
    /m[ao]th?i[jz]h?[ie]l|p[ao]lton|k[ao]ml?ap|arambag|fo[kc]i?ra?p|motij|gulist|komola|kamala|naya pal/,
    'Motijheel',
  ],
  [
    /w[ao]ri|g[uo]p[iu]b|(?<!ma)tik[ao]?u?t|narinda|doyag|sha?ya?mi ?b|golapb/,
    'Wari',
  ],
  [
    /jat?r[ao]b|jurain|r[ao]yer ?bag|sh?[ou]*ni?r? ?[ai]kh?r|so?hon?ir|doni|dhoni|m[ao]w?tua?i?l|mawt|matuail|chit+agong ?r|postog|dh?olai?p|dhulaip|dholip|ka[jz]la|s[ah]*ya?e?da?bad|shydab|sayed|matow|maotil|mirhaz|chittagaon/,
    'Jatrabari',
  ],
  [/d[r]?emra/, 'Demra'],
  [/ga?nd[ae]r|gen?d[ae]r|faridab|sut+ra/, 'Gendaria'],
  [
    /lalb|azim|chan?kh|ch[ao]w?k|b[ao]n?gs|old ?town|puran|nob+ab|arman|bokshi|midf|kamrang|imamg|islamp|na[jz]ira|chalk|ba[bk]+u ?ba|baks|islamb|l[ao]k[ih]+ ?ba|tati ?ba|bangla ?ba|kotwali|shakh|sadarg|kamrag|kamragi/,
    'Old Dhaka',
  ],
  [
    /m[ao]tikata|manikd|cant+[ou]|cantor|balug|ecb|v[ao]s?ha?n?t|vasant|kochu|kocukh|সেনানিবাস|kalshi/,
    'Cantonment',
  ],
  [/ib?rah?im|kaf?rul/, 'Kafrul'],
  [/sh?[ew]*wrap|shewra|s[eh]*w[ao]?rap|ka[jz]i ?p|monipur ?p/, 'Mirpur'],
  [
    /shah?inb|n[ao]kh?[ao]l|t[ae][jz] ?g|t[ae][jz] ?k|fa?ra?mg|raja? ?ba[jz]|indh?ira|begun ?b|karwan|tejt|k[ao]wran|monipuri/,
    'Tejgaon',
  ],
  [
    /mi+r ?p|mirpur|pol+[ao]b|pal+[ao]b|r[uo]pn|p[ai]+k ?p|pi?rerb|m[ao]nip|tolarb|tu?olar|to?[ul]*erb|darus|darud|ga[bp]to?[ul]|ahamedn|mirour|pollbi|shawrap|ga?bto|60 ?f/,
    'Mirpur',
  ],
  [
    /k[ao]l+[ao]?y?[ao]n ?p|sh?[ao]*y?[ao]m[ao]?l+[iy]|shaym|shamoy|asha?d ?ga|babor/,
    'Shyamoli',
  ],
  [/lalma/, 'Lalmatia'],
  [
    /m[do]\.? ?pur|m[ou]ham+ad ?p|ad[ao]b|b[ao]s+h?ila|jafrab|dhaka ?ud+|sh?[ei]+kh?er ?t|ka?dera|mohammed ?p/,
    'Mohammadpur',
  ],
  [
    /dh?an ?mo?n?d+i|dhanm|[jz]h?iga|sh?ank[ao]r|suk[r]*ab|ra+yer ?ba[jz]|tol+ab|subah?an/,
    'Dhanmondi',
  ],
  [
    /k[ao]l[ao]b|green ?r|kath?[ao]l ?b|elep|hat[ie]r ?p|central|new ?m|p[ao]nth|science|vu?oo?ter|vuter|kthal|kol+ab|k[ao]tab/,
    'Kalabagan',
  ],
];

export const OTHER_ZONE = 'Other';

export const findZone = (text: string) => {
  const area = text.toLowerCase().replace(/\s+/g, ' ').trim();
  return ZONES.find(([pattern]) => pattern.test(area))?.[1];
};

/** Only the names that say it clearly; the rest are homes. */
export function findCategory(name: string, building: string) {
  const text = `${name} ${building}`.toLowerCase();
  if (/hospital|clinic|diagnostic/.test(text)) return 'Hospital';
  if (/restaurant|resturant|cafe\b/.test(text)) return 'Restaurant';
  if (/\bltd\b|limited|office|\bbank\b|factory|fashion|garment/.test(text)) {
    return 'Office';
  }
  return 'Home';
}

/** Undefined when the remark says something else; the remark itself is always kept. */
export function findLeadStatus(remark: string) {
  const text = remark.toLowerCase();
  if (/soft booking/.test(text)) return 'Soft booking';
  if (/booking conf/.test(text)) return 'Booked';
  if (/wrong n|rong n/.test(text)) return 'Wrong number';
  if (/(number|phone|no) (ta )?(off?\b|bondho)|bondho/.test(text)) {
    return 'Phone off';
  }
  if (/kor[ea] ?f[ea]l(?!b)/.test(text)) return 'Work already done';
  if (/dhore na|dhuke? na|duke ?na|kete d|busy|bussy|call jay na/.test(text)) {
    return 'No answer';
  }
  return undefined;
}

export function findSource(text: string) {
  const source = text.toLowerCase().replace(/\s+/g, ' ');
  const parts = [
    /vi+si?/.test(source) && 'Visit',
    /[o0]n ?c ?a+l|^call|\bcall|onc all/.test(source) && 'On call',
    /evaly/.test(source) && 'Evaly',
    /\bfb\b|facebook/.test(source) && 'Facebook',
    /res+ident/.test(source) && 'Resident',
  ].filter(Boolean);
  return parts.length ? parts.join(', ') : null;
}

/** All mobile numbers in the text, as 01XXXXXXXXX. */
export function findPhones(text: string) {
  const joined = text.replace(/(?<=\d)[\s-](?=\d)/g, '');
  const matches = joined.match(/(?<!\d)(?:\+?88)?0?1[3-9]\d{8}(?!\d)/g) ?? [];
  return [...new Set(matches.map((match) => `0${match.slice(-10)}`))];
}

/** Smaller or bigger numbers in the sheet are typing mistakes. */
export function findPrice(text: string) {
  const price = Number(text.replace(/[,\s]/g, ''));
  return price >= 500 && price <= 1_000_000 ? price : null;
}
