export const SITE_SHELL = {
  districtName: "Khurda District Wushu Association",
  shortName: "KHURDA DISTRICT WUSHU",
  hqBadge: "",
  tagline: "",
  heroSummary: "",
  logo: "/assets/khurda-logo.webp",
  heroImage: "/assets/hero-wushu.webp",
  seo: {
    baseTitle: "Khurda District Wushu Association",
    homeTitle: "Khurda District Wushu Association — Odisha",
    description:
      "Public information portal of Khurda District Wushu Association (Odisha). Explore dojos, Taolu & Sanda events, camps, news, gallery, achievements, and recognitions.",
    pageTitles: {
      "/": "Home",
      "/about": "About Us",
      "/news": "News & Announcements",
      "/events": "Events & Calendar",
      "/gallery": "Gallery & Videos",
      "/achievements": "Achievements",
      "/dojos": "Explore Dojos",
      "/members": "Association Members",
      "/recognitions": "Affiliations & Recognitions",
      "/faqs": "FAQs",
      "/contact": "Contact Us",
      "/admin": "Admin Portal",
    },
  },
  partnerStripPosition: "top",
  newsLimit: "all",
  hideInternational: false,
  showSection: {
    trackRecord: true,
    news: true,
    events: true,
    gallery: true,
    achievements: true,
    dojos: true,
    governance: true,
  },
  footer: {
    brandTitle: "KHURDA DISTRICT WUSHU ASSOCIATION",
    brandSub: "WAO & WAI Affiliated District Unit",
    summary: "",
    rightNote: "Public Information Portal",
  },
  contactInfo: {},
  contactTopics: [],
  contactOptions: {
    phone: true,
    whatsapp: false,
    email: true,
    office: true,
    maps: true,
  },
};

export const NAV_PRIMARY = [
  { id: "nav-home", label: "Home", route: "/", visible: true, displayOrder: 1 },
  {
    id: "nav-about",
    label: "About Us",
    route: "/about",
    visible: true,
    displayOrder: 2,
  },
  {
    id: "nav-news",
    label: "News",
    route: "/news",
    visible: true,
    displayOrder: 3,
  },
  {
    id: "nav-events",
    label: "Events",
    route: "/events",
    visible: true,
    displayOrder: 4,
  },
  {
    id: "nav-gallery",
    label: "Gallery",
    route: "/gallery",
    visible: true,
    displayOrder: 5,
  },
  {
    id: "nav-achievements",
    label: "Achievements",
    route: "/achievements",
    visible: true,
    displayOrder: 6,
  },
  {
    id: "nav-dojos",
    label: "Explore Dojos",
    route: "/dojos",
    visible: true,
    displayOrder: 7,
  },
];

export const NAV_MORE = [
  {
    id: "nav-members",
    label: "Association Members",
    route: "/members",
    visible: true,
    displayOrder: 1,
  },
  {
    id: "nav-recognitions",
    label: "Affiliations & Recognitions",
    route: "/recognitions",
    visible: true,
    displayOrder: 2,
  },
  {
    id: "nav-faqs",
    label: "FAQs",
    route: "/faqs",
    visible: true,
    displayOrder: 3,
  },
];

export const GOVERNANCE_CARDS = [
  {
    id: "gov-members",
    visible: true,
    displayOrder: 1,
    eyebrow: "Governance",
    title: "Association Members",
    description: "View Khurda's 3-tier leadership & coaching hierarchy tree.",
    ctaLabel: "View Hierarchy →",
    route: "/members",
    primary: false,
  },
  {
    id: "gov-recognitions",
    visible: true,
    displayOrder: 2,
    eyebrow: "Affiliations",
    title: "Affiliations & Recognitions",
    description:
      "View WAO and WAI governing body links listed for Khurda District (pending confirmation).",
    ctaLabel: "View Affiliations →",
    route: "/recognitions",
    primary: false,
  },
  {
    id: "gov-contact",
    visible: true,
    displayOrder: 3,
    eyebrow: "Questions & Dojos",
    title: "FAQs & Contact Desk",
    description:
      "Get your dojo featured, view maps, or ask any Wushu question.",
    ctaLabel: "Contact Us →",
    route: "/contact",
    primary: true,
  },
];

export const LANDING_SECTIONS = [
  { id: "sec-home", label: "Home", visible: true, displayOrder: 1 },
  { id: "sec-track", label: "Track Record", visible: true, displayOrder: 2 },
  { id: "sec-news", label: "News", visible: true, displayOrder: 3 },
  { id: "sec-events", label: "Events", visible: true, displayOrder: 4 },
  { id: "sec-gallery", label: "Gallery", visible: true, displayOrder: 5 },
  {
    id: "sec-achievements",
    label: "Achievements",
    visible: true,
    displayOrder: 6,
  },
  { id: "sec-dojos", label: "Dojos", visible: true, displayOrder: 7 },
  { id: "sec-governance", label: "Governance", visible: true, displayOrder: 8 },
];

export const PAGE_SECTIONS = {
  "/": LANDING_SECTIONS,
  "/about": [
    { id: "sec-about-top", label: "About Us" },
    { id: "sec-about-story", label: "Our Story" },
    { id: "sec-about-vision", label: "Vision & Mission" },
    { id: "sec-about-values", label: "Core Values" },
    { id: "sec-about-testimonials", label: "Testimonials" },
  ],
  "/news": [
    { id: "sec-news-top", label: "News & Notices" },
    { id: "sec-news-announcements", label: "Announcements" },
    { id: "sec-news-list", label: "District News" },
  ],
  "/events": [
    { id: "sec-events-top", label: "Events & Camps" },
    { id: "sec-events-list", label: "Event Cards" },
    { id: "sec-events-calendar", label: "Calendar" },
  ],
  "/gallery": [
    { id: "sec-gallery-top", label: "Gallery" },
    { id: "sec-gallery-list", label: "Albums & Videos" },
  ],
  "/achievements": [
    { id: "sec-achievements-top", label: "Achievements" },
    { id: "sec-achievements-filters", label: "Filters" },
    { id: "sec-achievements-table", label: "Medal Archive" },
  ],
  "/dojos": [
    { id: "sec-dojos-top", label: "Dojos" },
    { id: "sec-dojos-list", label: "Centres Directory" },
  ],
  "/members": [
    { id: "sec-members-top", label: "Members" },
    { id: "sec-members-tree", label: "Hierarchy Tree" },
  ],
  "/recognitions": [
    { id: "sec-recognitions-top", label: "Affiliations" },
    { id: "sec-recognitions-list", label: "Status Cards" },
  ],
  "/faqs": [
    { id: "sec-faqs-top", label: "FAQs" },
    { id: "sec-faqs-list", label: "Questions" },
    { id: "sec-faqs-ask", label: "Ask a Question" },
  ],
  "/contact": [
    { id: "sec-contact-top", label: "Contact" },
    { id: "sec-contact-form", label: "Inquiry Form" },
    { id: "sec-contact-info", label: "Office & Map" },
  ],
};
