export const SITE_SETTINGS = {
  districtName: "Khurda District Wushu Association",
  shortName: "KHURDA DISTRICT WUSHU",
  hqBadge: "Affiliated to WAO & WAI",
  tagline: "Forging Odisha's Champions in Taolu & Sanda",
  heroSummary:
    "Public information portal for Khurda District Wushu Association, affiliated to the Wushu Association of Orissa (WAO) and Wushu Association of India (WAI).",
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
    summary:
      "Promoting disciplined Taolu & Sanda Wushu across Bhubaneswar, Khordha Town, Jatni, and Balugaon.",
    rightNote: "Public Information Portal",
  },
  // WAO contact details sourced from https://wushuodisha.com/contact-wao (checked 13 Dec 2026), pending district confirmation.
  contactInfo: {
    stateTrainingHq:
      "Pumas Sports Complex, Rd 4, Unit 6, Ganga Nagar, Bhubaneswar, Odisha 751001",
    stateOffice: "B-2/4, Kharvel Nagar, Unit-3, Bhubaneswar, Odisha 751001",
    correspondence: "AL-117, Phase-1, Bhimatangi, Bhubaneswar, Odisha, 751002",
    statePhones: ["+91-9437032264", "+91-9937009677"],
    email: "wushuodisha@gmail.com",
    districtPhone: "",
    mapQueryUrl:
      "https://maps.google.com/?q=Pumas+Sports+Complex+Ganga+Nagar+Bhubaneswar",
    mapEmbedUrl:
      "https://maps.google.com/maps?q=Pumas%20Sports%20Complex%20Unit%206%20Ganga%20Nagar%20Bhubaneswar&t=&z=14&ie=UTF8&iwloc=&output=embed",
    footerLocation:
      "WAO State Office: B-2/4, Kharvel Nagar, Unit-3, Bhubaneswar, Odisha 751001",
  },
  contactTopics: [
    "General Inquiry",
    "Join a Dojo / Beginner Batch",
    "Get your dojo featured",
    "Championship & Camp Information",
    "Sponsorship & Partners",
    "Other",
  ],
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

export const PARTNERS = [
  {
    id: "partner-wao",
    code: "WAO",
    name: "Wushu Association of Orissa",
    role: "State Governing Body",
    logo: "/assets/logo-wao.webp",
    visible: true,
    displayOrder: 1,
  },
  {
    id: "partner-wai",
    code: "WAI",
    name: "Wushu Association of India",
    role: "National Federation",
    logo: "/assets/logo-wai.webp",
    visible: true,
    displayOrder: 2,
  },
  {
    id: "sponsor-championship",
    sample: true,
    code: "SPONSOR",
    name: "District Championship Sponsor (Sample)",
    role: "Event Sponsor · Sample Slot",
    logo: "/assets/khurda-logo.webp",
    visible: true,
    displayOrder: 3,
  },
  {
    id: "sponsor-kit",
    sample: true,
    code: "KIT PARTNER",
    name: "Training Kit & Gear Partner (Sample)",
    role: "Gear Sponsor · Sample Slot",
    logo: "/assets/khurda-logo.webp",
    visible: true,
    displayOrder: 4,
  },
];

export const STATS = [
  {
    id: "stat-athletes",
    sample: true,
    num: "—",
    label: "Active District Athletes (Pending)",
    visible: true,
    displayOrder: 1,
  },
  {
    id: "stat-dojos",
    sample: true,
    num: "—",
    label: "Affiliated Dojos (Pending)",
    visible: true,
    displayOrder: 2,
  },
  {
    id: "stat-coaches",
    sample: true,
    num: "—",
    label: "Certified Coaches (Pending)",
    visible: true,
    displayOrder: 3,
  },
  {
    id: "stat-medals",
    sample: true,
    num: "—",
    label: "Recorded Medals (Pending)",
    visible: true,
    displayOrder: 4,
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
