export const SITE_SETTINGS = {
  districtName: "Khurda District Wushu Association",
  shortName: "KHURDA DISTRICT WUSHU",
  hqBadge: "Affiliated to WAO & WAI",
  tagline: "Disciplined Training in Taolu & Sanda",
  heroSummary:
    "Public information portal for Khurda District Wushu Association, affiliated to the Wushu Association of Orissa (WAO) and Wushu Association of India (WAI).",
  logo: "/assets/khurda-logo.webp",
  heroImage: "/assets/hero-wushu.webp",
  partnerStripPosition: "top",
  newsLimit: "all",
  hideInternational: false,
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
  { label: "Home", route: "/" },
  { label: "About Us", route: "/about" },
  { label: "News", route: "/news" },
  { label: "Events", route: "/events" },
  { label: "Gallery", route: "/gallery" },
  { label: "Achievements", route: "/achievements" },
  { label: "Explore Dojos", route: "/dojos" },
];

export const NAV_MORE = [
  { label: "Association Members", route: "/members" },
  { label: "Official Recognitions", route: "/recognitions" },
  { label: "FAQs", route: "/faqs" },
];

export const PARTNERS = [
  {
    code: "WAO",
    name: "Wushu Association of Orissa",
    role: "State Governing Body",
    logo: "/assets/logo-wao.webp",
  },
  {
    code: "WAI",
    name: "Wushu Association of India",
    role: "National Federation",
    logo: "/assets/logo-wai.webp",
  },
];

export const STATS = [
  { sample: true, num: "—", label: "Active District Athletes (Pending)" },
  { sample: true, num: "—", label: "Affiliated Dojos (Pending)" },
  { sample: true, num: "—", label: "Certified Coaches (Pending)" },
  { sample: true, num: "—", label: "Recorded Medals (Pending)" },
];

export const LANDING_SECTIONS = [
  { id: "sec-home", label: "Home" },
  { id: "sec-track", label: "Track Record" },
  { id: "sec-news", label: "News" },
  { id: "sec-events", label: "Events" },
  { id: "sec-gallery", label: "Gallery" },
  { id: "sec-achievements", label: "Achievements" },
  { id: "sec-dojos", label: "Dojos" },
  { id: "sec-governance", label: "Governance" },
];
