// Fixed data for Boolean Stringer: the ten roles, title synonyms, places, breadth wording and Fred's moves.
// Copied value for value from the single-page version so the strings come out identical.

export type Breadth = 'wide' | 'bal' | 'tight';
export type Family = 'eng' | 'data' | 'design' | 'gtm' | 'people';

/** The form fields, in the order the old page stored them under 'bs-form'. */
export interface FormVals {
  title: string;
  must: string;
  nice: string;
  exc: string;
  loc: string;
  sen: string;
  noin: boolean;
}

export const EMPTY_FORM: FormVals = { title: '', must: '', nice: '', exc: '', loc: '', sen: '', noin: false };

export interface RoleDef {
  fam: Family;
  title: string;
  must: string;
  nice: string;
  exc: string;
}

/** What a saved pack holds (same shape the old page saved). */
export interface StringerPayload {
  name: string;
  v: Partial<FormVals>;
  breadth?: string;
  role?: string;
}

export const IN = ['India', 'Bangalore', 'Bengaluru', 'Mumbai', 'Delhi', 'Hyderabad', 'Pune', 'Chennai', 'Gurgaon', 'Noida'];
export const COUNTRIES = ['Argentina', 'Australia', 'Brazil', 'Canada', 'Chile', 'Colombia', 'Egypt', 'France', 'Germany', 'Ghana', 'Ireland', 'Israel', 'Italy', 'Kenya', 'Mexico', 'Netherlands', 'Nigeria', 'Pakistan', 'Philippines', 'Poland', 'Portugal', 'Romania', 'South Africa', 'Spain', 'Sweden', 'Switzerland', 'Turkey', 'Ukraine', 'United Kingdom', 'United States', 'Uruguay', 'Vietnam', 'Remote'];
export const SEN: Record<string, string[]> = { senior: ['Senior', 'Sr'], lead: ['Lead', 'Staff', 'Principal'], head: ['Head', 'Director', 'VP'] };

export const ROLES: Record<string, RoleDef> = {
  'Software engineer': { fam: 'eng', title: 'Software Engineer, Backend Engineer, Full Stack Engineer, Software Developer, Platform Engineer', must: 'Go | Golang, Kubernetes', nice: 'AWS, PostgreSQL, Kafka', exc: 'intern, student, junior' },
  'Security engineer': { fam: 'eng', title: 'Security Engineer, Application Security Engineer, Cloud Security Engineer, Product Security Engineer', must: 'AWS, threat modeling', nice: 'SOC 2, Kubernetes, AppSec', exc: 'intern, student, helpdesk' },
  'ML engineer': { fam: 'eng', title: 'Machine Learning Engineer, ML Engineer, AI Engineer, Applied Scientist', must: 'PyTorch, LLM', nice: 'Python, MLOps, NLP', exc: 'intern, student' },
  'Data engineer': { fam: 'data', title: 'Data Engineer, Analytics Engineer, Data Platform Engineer', must: 'SQL, dbt', nice: 'Snowflake, Airflow, BigQuery, Spark', exc: 'intern, student' },
  'Product designer': { fam: 'design', title: 'Product Designer, UX Designer, Interaction Designer, Mobile Product Designer', must: 'Figma, design systems', nice: 'prototyping, user research', exc: 'graphic designer, intern, student' },
  'Brand & web designer': { fam: 'design', title: 'Brand Designer, Web Designer, Visual Designer, Art Director', must: 'Framer | Webflow, brand identity', nice: 'motion, typography', exc: 'intern, student' },
  'Performance marketer': { fam: 'gtm', title: 'Performance Marketer, Paid Media Manager, Growth Marketer, Media Buyer', must: 'Meta Ads, Google Ads', nice: 'ROAS, CAC, SaaS', exc: 'intern, student, junior' },
  'Account executive': { fam: 'gtm', title: 'Account Executive, Enterprise Account Executive, Mid-Market Account Executive', must: 'SaaS, quota', nice: 'Salesforce, MEDDICC, outbound', exc: 'intern, SDR, BDR' },
  'Product manager': { fam: 'gtm', title: 'Product Manager, Senior Product Manager, Technical Product Manager', must: 'B2B, SaaS', nice: 'roadmap, discovery, analytics', exc: 'intern, project manager' },
  'Technical recruiter': { fam: 'people', title: 'Technical Recruiter, Sourcer, Talent Acquisition Partner', must: 'engineering hiring', nice: 'startup, full-cycle', exc: 'intern, agency' },
};
export const ROLE_NAMES = Object.keys(ROLES);

/** The role with this name, if it is one of the ten. */
export const roleOf = (name: string): RoleDef | undefined =>
  Object.prototype.hasOwnProperty.call(ROLES, name) ? ROLES[name] : undefined;

export const SYN: [RegExp, string[]][] = [
  [/design/i, ['Product Designer', 'UX Designer', 'UI Designer', 'Visual Designer', 'Brand Designer', 'Interaction Designer']],
  [/market|growth|paid/i, ['Performance Marketer', 'Growth Marketer', 'Paid Media Manager', 'Media Buyer', 'Demand Generation Manager']],
  [/secur/i, ['Security Engineer', 'AppSec Engineer', 'Cloud Security Engineer', 'DevSecOps Engineer']],
  [/machine|\bml\b|\bai\b|data scien/i, ['Machine Learning Engineer', 'ML Engineer', 'AI Engineer', 'Applied Scientist', 'Data Scientist']],
  [/data eng|analytics eng/i, ['Data Engineer', 'Analytics Engineer', 'Data Platform Engineer', 'ETL Developer']],
  [/engineer|develop|software|full ?stack|backend|frontend/i, ['Software Engineer', 'Backend Engineer', 'Full Stack Engineer', 'Software Developer', 'Platform Engineer']],
  [/recruit|talent|sourc/i, ['Technical Recruiter', 'Talent Acquisition Partner', 'Sourcer', 'Recruiting Manager']],
  [/sales|account exec|\bae\b/i, ['Account Executive', 'Enterprise Account Executive', 'Mid-Market Account Executive', 'Sales Executive']],
  [/product manag|\bpm\b/i, ['Product Manager', 'Senior Product Manager', 'Technical Product Manager', 'Product Owner']],
];

export const famOf = (t: string): Family =>
  /design|art director/i.test(t) ? 'design'
    : /data|analytics/i.test(t) ? 'data'
      : /engineer|develop|software|scientist|sre|devops/i.test(t) ? 'eng'
        : /recruit|talent|sourc|people|hr\b/i.test(t) ? 'people'
          : 'gtm';

export const FAMNAME: Record<Family, string> = { eng: 'engineering', design: 'design', data: 'data', gtm: 'go-to-market', people: 'people' };
export const BNAME: Record<Breadth, string> = { wide: 'wider', bal: 'balanced', tight: 'tighter' };
export const isBreadth = (x: unknown): x is Breadth => x === 'wide' || x === 'bal' || x === 'tight';

/** The three "How wide" buttons, left to right. */
export const BREADTHS: { id: Breadth; label: string; small: string }[] = [
  { id: 'wide', label: 'Wider', small: 'more people' },
  { id: 'bal', label: 'Balanced', small: 'a good start' },
  { id: 'tight', label: 'Tighter', small: 'closer fits' },
];
export const BREADTH_HINT: Record<Breadth, string> = {
  wide: 'All title variations, only the top skill, no nice-to-haves.',
  bal: 'First four titles, top two skills, any one nice-to-have.',
  tight: 'First two titles, every skill, a nice-to-have and seniority words.',
};

export const LANGS: Record<string, string> = { go: 'go', golang: 'go', python: 'python', java: 'java', javascript: 'javascript', typescript: 'typescript', rust: 'rust', ruby: 'ruby', kotlin: 'kotlin', swift: 'swift', scala: 'scala', php: 'php', 'c++': 'cpp', 'c#': 'csharp', elixir: 'elixir' };

/* ---------- Fred ---------- */
export const POSES = ['hips', 'bounce', 'email', 'notes', 'tasks', 'laptop', 'brief', 'talk', 'call', 'cal', 'capture', 'callb', 'rec', 'phone'] as const;
export type PoseName = (typeof POSES)[number];
export const CLIPS: Record<string, number> = { arms: 5000, calendar: 4000, heart: 5000, joy: 5000, juggle: 4000, magnify: 5000, notes: 5000, typing: 5000, upside: 5000, wave: 5000 };
export const ROLE_FRED: Record<Family, [PoseName, string]> = { eng: ['laptop', 'typing'], data: ['laptop', 'magnify'], design: ['rec', 'joy'], gtm: ['talk', 'heart'], people: ['callb', 'wave'] };
export const TIPS: [string, PoseName][] = [
  ['Wider when results run thin. Tighter when there are too many.', 'talk'],
  ['Only uppercase AND, OR and NOT work in LinkedIn.', 'notes'],
  ['Quote multi-word skills, like "design systems".', 'brief'],
  ['Set location with LinkedIn’s own filter, not the string.', 'call'],
  ['Copy the whole pack into your role notes.', 'tasks'],
];
export const IDLE = ['wave', 'heart', 'typing', 'arms', 'juggle'];
export const BREADTH_SAY: Record<Breadth, [string, PoseName, string | null]> = {
  wide: ['Wider. More people, looser fits.', 'bounce', 'arms'],
  bal: ['Balanced. A good place to start.', 'hips', null],
  tight: ['Tighter. Fewer people, closer fits.', 'brief', 'magnify'],
};
export const FIRST_SAY = 'Pick a role and I’ll write every string for it.';
export const FIRST_LIVE = 'Live. Strings update as you type.';
