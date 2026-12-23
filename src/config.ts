// This tool's page config: which tool it is, where both tools live, and its landing copy.
import type { SiteConfig } from './shared/types';

export const site: SiteConfig = {
  self: "stringer",
  links: {
    xray: "https://xray-finder.vercel.app/",
    stringer: "https://boolean-search-stringer.vercel.app/"
  },
  landing: {
    appName: "Boolean Stringer",
    hero: {
      eyebrow: "Free · No sign-in",
      title: "Every search string, in one go.",
      sub: "Describe the role once. Get a ready pack for LinkedIn, Google and GitHub.",
      mark: "in one go"
    },
    stats: [
      ["32", "Ready-made roles"],
      ["1 click", "To copy the whole pack"],
      ["0", "Sign-ups or tracking"]
    ],
    howTitle: "One role in. A whole pack out.",
    howSub: "Pick a role, shape it, copy the pack.",
    steps: [
      [
        "Pick a role",
        "32 ready-made roles, your own titles, or a job description."
      ],
      [
        "Shape the search",
        "Must-haves, exclusions, location and seniority."
      ],
      [
        "Copy or open",
        "The whole pack, or one string at a time."
      ]
    ],
    featTitle: "Built for real sourcing.",
    featSub: "Every string you need, ranked and ready.",
    features: [
      [
        "layers",
        "A full string pack",
        "LinkedIn, Google, GitHub, X and portfolios."
      ],
      [
        "spark",
        "Best fit first",
        "The strongest strings lead."
      ],
      [
        "slider",
        "How wide",
        "Narrow and exact, or broad."
      ],
      [
        "gauge",
        "Live as you type",
        "Every string rewrites instantly."
      ],
      [
        "copy",
        "Copy the whole pack",
        "One click, ready for your notes."
      ],
      [
        "bookmark",
        "Saved packs",
        "Kept in your browser, nowhere else."
      ]
    ],
    ctaTitle: "Your next role, sourced.",
    ctaText: "Free forever. No sign-in, no tracking.",
    other: {
      name: "X-Ray Finder",
      url: "https://xray-finder.vercel.app/"
    },
    by: "Manish Shekhawat",
    byUrl: "https://manish-portfolio-sepia.vercel.app/"
  }
};
