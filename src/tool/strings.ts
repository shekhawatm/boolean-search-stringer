// Pure string-pack building: form values in, ranked search strings out. No React, no DOM,
// so scripts/parity.mjs can run it side by side with the old page's logic.
import {
  BNAME, FAMNAME, IN, LANGS, SEN, SYN, famOf, roleOf,
  type Breadth, type Family, type FormVals,
} from './data';

export const quote = (s: string): string => (/[\s/]/.test(s) && !/^".*"$/.test(s) ? '"' + s + '"' : s);
export const split = (s: string, re: RegExp): string[] => s.split(re).map((x) => x.trim()).filter(Boolean);
export const orTerms = (s: string): string[] => split(s, /\||\bOR\b/);
const grp = (a: string[]): string => (a.length > 1 ? '(' + a.map(quote).join(' OR ') + ')' : a[0] ? quote(a[0]) : '');
const flat = (a: string[]): string[] => a.flatMap(orTerms);

/** The form, cut down to what this breadth uses. */
export interface Brief {
  titles: string[];
  must: string[];
  nice: string[];
  sen: string[];
  exc: string[];
  loc: string[];
  titlesAll: string[];
  mustAll: string[];
  noin: boolean;
  fam: Family;
}

export function brief(f: FormVals, b: Breadth, roleName: string): Brief {
  const titlesAll = split(f.title, /,|\n/);
  const mustAll = split(f.must, /,|\n/);
  const niceAll = split(f.nice, /,|\n/).flatMap(orTerms);
  const loc = orTerms(f.loc.trim());
  const role = roleOf(roleName);
  return {
    titles: b === 'wide' ? titlesAll : b === 'bal' ? titlesAll.slice(0, 4) : titlesAll.slice(0, 2),
    must: b === 'wide' ? mustAll.slice(0, 1) : b === 'bal' ? mustAll.slice(0, 2) : mustAll,
    nice: b === 'wide' ? [] : niceAll,
    sen: b === 'tight' ? (Object.prototype.hasOwnProperty.call(SEN, f.sen) ? SEN[f.sen] : []) : [],
    exc: split(f.exc, /,|\||\bOR\b/),
    loc,
    titlesAll,
    mustAll,
    noin: f.noin && !loc.some((l) => /india/i.test(l)),
    fam: role && role.title === f.title ? role.fam : famOf(titlesAll[0] || ''),
  };
}

const mustGroups = (b: Brief): string[] => b.must.map((m) => grp(orTerms(m)));
const minus = (list: string[]): string[] => {
  const seen = new Set<string>();
  return list
    .filter((t) => {
      const k = t.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .map((t) => '-' + quote(t));
};
const googleEx = (b: Brief, extra: string[] = []): string[] => minus([...b.exc, ...extra, ...(b.noin ? IN : [])]);
const G = (q: string): string => 'https://www.google.com/search?q=' + encodeURIComponent(q);

/** What each string's builder returns. */
export interface Built {
  q: string;
  url?: string;
  label?: string;
  url2?: string;
  label2?: string;
  note?: string;
}

export interface StringDef {
  id: string;
  name: string;
  where: string;
  google?: boolean;
  /** How useful this string is for each role family, 0 to 3. */
  rel: Record<Family, number>;
  why: string;
  build: (b: Brief) => Built;
}

export const STRINGS: StringDef[] = [
  {
    id: 'lir', name: 'LinkedIn Recruiter', where: 'Paste into Recruiter keywords', rel: { eng: 3, design: 3, data: 3, gtm: 3, people: 3 },
    why: 'Full Boolean with AND, OR and NOT. Set location with Recruiter’s own filter.',
    build: (b) => {
      let q = [grp(b.titles), grp(b.sen), ...mustGroups(b), grp(b.nice)].filter(Boolean).join(' AND ');
      if (b.exc.length) q += (q ? ' ' : '') + 'NOT ' + grp(b.exc);
      return { q };
    },
  },
  {
    id: 'lis', name: 'LinkedIn search', where: 'Opens LinkedIn people search', rel: { eng: 2, design: 2, data: 2, gtm: 3, people: 3 },
    why: 'The free LinkedIn search takes the same Boolean. Fewer operators keep it reliable.',
    build: (b) => {
      let q = [grp(b.titles.slice(0, 3)), ...mustGroups(b).slice(0, 2)].filter(Boolean).join(' AND ');
      if (b.exc.length) q += (q ? ' ' : '') + 'NOT ' + grp(b.exc.slice(0, 3));
      return { q, url: 'https://www.linkedin.com/search/results/people/?keywords=' + encodeURIComponent(q), label: 'Open in LinkedIn' };
    },
  },
  {
    id: 'xli', name: 'Google X-ray: LinkedIn', where: 'Google', google: true, rel: { eng: 3, design: 3, data: 3, gtm: 3, people: 3 },
    why: 'Public LinkedIn profiles without a Recruiter seat. Location goes in the string here.',
    build: (b) => {
      const q = ['site:linkedin.com/in', grp(b.titles), grp(b.sen), ...mustGroups(b), grp(b.nice.slice(0, 4)), grp(b.loc), ...googleEx(b, ['jobs'])].filter(Boolean).join(' ');
      return { q, url: G(q), label: 'Open in Google' };
    },
  },
  {
    id: 'ghn', name: 'GitHub user search', where: 'Opens GitHub', rel: { eng: 3, design: 0, data: 2, gtm: 0, people: 0 },
    why: 'GitHub’s own search by main language and location. The most accurate way to find engineers.',
    build: (b) => {
      const lang = flat(b.mustAll.concat(b.nice)).map((s) => LANGS[s.toLowerCase()]).filter(Boolean)[0];
      const kw = flat(b.must)[0];
      const q = [lang ? 'language:' + lang : '', b.loc[0] ? 'location:' + quote(b.loc[0]) : '', lang ? '' : kw ? quote(kw) : '', 'followers:>5'].filter(Boolean).join(' ');
      return {
        q, url: 'https://github.com/search?type=users&q=' + encodeURIComponent(q), label: 'Open on GitHub',
        note: lang ? '' : 'No programming language in the skills, so this uses a keyword instead.',
      };
    },
  },
  {
    id: 'xgh', name: 'Google X-ray: GitHub', where: 'Google', google: true, rel: { eng: 2, design: 0, data: 2, gtm: 0, people: 0 },
    why: 'GitHub profiles that mention your stack. Titles are left out because bios rarely use them.',
    build: (b) => {
      const q = ['site:github.com', ...mustGroups(b), grp(b.nice.slice(0, 3)), grp(b.loc), '-inurl:tab -inurl:repositories -intitle:topics', ...googleEx(b)].filter(Boolean).join(' ');
      return { q, url: G(q), label: 'Open in Google' };
    },
  },
  {
    id: 'xso', name: 'Google X-ray: Stack Overflow', where: 'Google', google: true, rel: { eng: 2, design: 0, data: 1, gtm: 0, people: 0 },
    why: 'People with proven answers in the tech you need.',
    build: (b) => {
      const q = ['site:stackoverflow.com/users', ...mustGroups(b).slice(0, 2), grp(b.loc), ...googleEx(b)].filter(Boolean).join(' ');
      return { q, url: G(q), label: 'Open in Google' };
    },
  },
  {
    id: 'xpf', name: 'Portfolios: Dribbble and Behance', where: 'Google', google: true, rel: { eng: 0, design: 3, data: 0, gtm: 1, people: 0 },
    why: 'Profile pages only, with shot and gallery pages filtered out.',
    build: (b) => {
      const q = ['(site:dribbble.com OR site:behance.net)', '-inurl:shots -inurl:gallery', grp(b.titles.slice(0, 3)), ...mustGroups(b).slice(0, 2), grp(b.loc), ...googleEx(b)].filter(Boolean).join(' ');
      return { q, url: G(q), label: 'Open in Google' };
    },
  },
  {
    id: 'xx', name: 'X bios', where: 'Google, or X’s People tab', google: true, rel: { eng: 1, design: 2, data: 1, gtm: 2, people: 2 },
    why: 'Bios are short, so this keeps one title group and one skill. Hiring words are excluded.',
    build: (b) => {
      const q = ['(site:x.com OR site:twitter.com) -inurl:status', grp(b.titles.slice(0, 3)), mustGroups(b)[0] || '', grp(b.loc), ...googleEx(b, ['job', 'jobs', 'hiring', 'recruiter'])].filter(Boolean).join(' ');
      const kw = flat(b.must)[0];
      const nq = [b.titles[0] ? quote(b.titles[0]) : '', kw ? quote(kw) : ''].filter(Boolean).join(' ');
      return { q, url: G(q), label: 'Open in Google', url2: 'https://x.com/search?f=user&q=' + encodeURIComponent(nq), label2: 'Open in X' };
    },
  },
  {
    id: 'xcv', name: 'Public CVs (PDF)', where: 'Google', google: true, rel: { eng: 2, design: 1, data: 2, gtm: 2, people: 1 },
    why: 'Resumes people have posted publicly. Templates and job ads are filtered out.',
    build: (b) => {
      const q = ['(intitle:resume OR intitle:cv OR inurl:resume OR inurl:cv) filetype:pdf', grp(b.titles.slice(0, 3)), ...mustGroups(b).slice(0, 2), grp(b.loc), '-template -sample -example', ...googleEx(b, ['job'])].filter(Boolean).join(' ');
      return { q, url: G(q), label: 'Open in Google' };
    },
  },
  {
    id: 'ats', name: 'ATS and job boards', where: 'Greenhouse, Lever, Indeed and most ATS boxes', rel: { eng: 1, design: 1, data: 1, gtm: 1, people: 1 },
    why: 'Plain Boolean with location as a keyword, for tools that have no location filter.',
    build: (b) => {
      let q = [grp(b.titles), ...mustGroups(b), grp(b.nice), grp(b.loc)].filter(Boolean).join(' AND ');
      if (b.exc.length) q += (q ? ' ' : '') + 'NOT ' + grp(b.exc);
      return { q };
    },
  },
];

/** One string in the pack, built and ranked. */
export type PackItem = Omit<StringDef, 'build'> & Built & { r: number };

/** Every string for this brief, best fit first. Empty until there is a title or a must-have. */
export function buildPack(b: Brief): PackItem[] {
  if (!b.titles.length && !b.must.length) return [];
  return STRINGS.map(({ build, ...s }) => ({ ...s, r: s.rel[b.fam] || 0, ...build(b) }))
    .filter((s) => s.q)
    .sort((x, y) => y.r - x.r);
}

export const isBest = (s: PackItem): boolean => s.r >= 2;

/** Words Google counts towards its 32-word limit. */
export const words = (s: string): number => s.replace(/\b(OR|AND)\b|[()"|]/g, ' ').split(/\s+/).filter(Boolean).length;

export const whyText = (s: PackItem): string => {
  const w = words(s.q);
  return s.why + (s.note ? ' ' + s.note : '') + (s.google && w > 32 ? ' Over Google’s limit, so the last exclusions may be ignored. Try Balanced or Wider.' : '');
};

export const packTitle = (b: Brief): string => (b.titlesAll[0] || 'Your') + ' pack';
export const packMeta = (b: Brief, pack: PackItem[], breadth: Breadth): string =>
  `${pack.length} strings · ${pack.filter(isBest).length} best for ${FAMNAME[b.fam]} roles · ${BNAME[breadth]}`;

/** The text "Copy the whole pack" puts on the clipboard. `loc` is the raw location field. */
export const packText = (title: string, breadth: Breadth, loc: string, pack: PackItem[]): string => {
  const head = `${title} (${BNAME[breadth]})${loc ? ' · ' + loc : ''}`;
  return head + '\n\n' + pack.map((s) => `## ${s.name}\n${s.q}${s.url ? '\n' + s.url : ''}`).join('\n\n');
};

/** Up to six more titles like the first one, leaving out ones already typed. */
export function suggestions(title: string): string[] {
  const ts = split(title, /,|\n/);
  const have = new Set(ts.map((x) => x.toLowerCase()));
  const first = ts[0] || '';
  let list: string[] = [];
  if (first) SYN.forEach(([re, a]) => { if (re.test(first)) list = list.concat(a); });
  return [...new Set(list)].filter((x) => !have.has(x.toLowerCase())).slice(0, 6);
}

/** Title field after adding a suggested title. */
export const addTitle = (title: string, sug: string): string => {
  const v = title.trim();
  return v ? v.replace(/,\s*$/, '') + ', ' + sug : sug;
};

/** Default name for a saved pack. */
export const defaultSaveName = (f: FormVals): string =>
  [split(f.title, /,/)[0], f.loc].filter(Boolean).join(' · ') || 'Pack';

/* ---------- syntax highlighting with a live diff ---------- */

/** Highlight class: t = operator, n = exclusion, s = quoted phrase, o = AND/OR/NOT or bracket. */
export type SegClass = '' | 't' | 'n' | 's' | 'o';
export interface Seg {
  text: string;
  cls: SegClass;
  /** New since the previous version of the string. */
  mark: boolean;
}

const TOK = /(-?(?:site|intitle|inurl|filetype|language|location|followers):(?:"[^"]*"|\S+))|((?:^|(?<=\s))-(?:"[^"]*"|\S+))|("[^"]*")|(\b(?:AND|OR|NOT)(?=\s|$))|([()])|([^"()\s]+)|(\s+)/g;

const tokens = (str: string): string[] => [...str.matchAll(TOK)].map((m) => m[0]).filter((t) => t.trim());

/** Split a string into highlighted pieces; with `prev`, pieces that weren't there before are marked. */
export function highlight(str: string, prev: string | null): Seg[] {
  const old = new Map<string, number>();
  if (prev != null) tokens(prev).forEach((t) => old.set(t, (old.get(t) || 0) + 1));
  const out: Seg[] = [];
  let pos = 0;
  for (const m of str.matchAll(TOK)) {
    const at = m.index ?? 0;
    if (at > pos) out.push({ text: str.slice(pos, at), cls: '', mark: false }); // a stray quote the pattern skips
    pos = at + m[0].length;
    const [tok, op, neg, qs, bo, par, , sp] = m;
    if (sp) {
      out.push({ text: sp, cls: '', mark: false });
      continue;
    }
    const cls: SegClass = op ? (op[0] === '-' ? 'n' : 't') : neg ? 'n' : qs ? 's' : bo || par ? 'o' : '';
    let mark = false;
    if (prev != null && !par) {
      const c = old.get(tok) || 0;
      if (c > 0) old.set(tok, c - 1);
      else mark = true;
    }
    out.push({ text: tok, cls, mark });
  }
  if (pos < str.length) out.push({ text: str.slice(pos), cls: '', mark: false });
  return out;
}
