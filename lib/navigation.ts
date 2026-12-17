export type NavLink = {
  label: string;
  href: string;
  description?: string;
};

export type NavItem = {
  label: string;
  href?: string;
  items?: NavLink[];
};

export const primaryNav: NavItem[] = [
  {
    label: "Our Firm",
    items: [
      { label: "About Us", href: "/about", description: "Info about our firm and what drives us" },
      { label: "Track Record", href: "/track-record", description: "Our Impact and what makes us special to investors" },
    ],
  },
  {
    label: "Strategies",
    items: [
      { label: "Our Funds", href: "/our-fund", description: "Analytical framework guiding our capital decisions" },
      { label: "Investment Strategy", href: "/strategy", description: "Institutional-grade vehicles built for strategic growth" },
    ],
  },
  {
    label: "Insights",
    items: [
      { label: "Market Insight", href: "/market-insights", description: "Macroeconomic analysis and proprietary research" },
      { label: "Stock Update", href: "/stock-update", description: "Prices and daily movement on the Nigerian Exchange" },
      { label: "Investor Relation", href: "/investor-relation", description: "Portfolio reporting, resources, and onboarding portals" },
    ],
  },
  {
    label: "Contact",
    href: "/contact",
  },
];

export const footerLinks: NavLink[] = [
  { label: "About Us", href: "/about" },
  { label: "Investment Strategy", href: "/strategy" },
  { label: "Stock Update", href: "/stock-update" },
  { label: "Newsletter Archive", href: "/newsletters" },
  { label: "Contact Us", href: "/contact" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Whistleblowing Policy", href: "/whistleblowing" },
];

export const companyInfo = {
  name: "Flamestar Capital Ltd",
  addressLines: ["9A Oki Lane, Mende,", "Maryland, Lagos State"],
  phone: "08122220683",
};

export const socialLinks = [
  { label: "X", href: "https://x.com/flamestarcapital" },
  { label: "Instagram", href: "https://instagram.com/flamestarcapital" },
  { label: "LinkedIn", href: "https://linkedin.com/company/flamestarcapital" },
  { label: "YouTube", href: "https://youtube.com/@flamestarcapital" },
] as const;
