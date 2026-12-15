export const SCREEN_CATALOG = [
  {
    word: "hero",
    label: "Hero banner",
    type: "One",
    actions: ["view", "edit"],
  },
  {
    word: "about",
    label: "About page",
    type: "One",
    actions: ["view", "edit"],
  },
  {
    word: "values",
    label: "Core values",
    type: "Many",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "testimonials",
    label: "Testimonials",
    type: "Many",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "stats",
    label: "Track stats",
    type: "Many",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "announcements",
    label: "Announcements",
    type: "Many",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "news",
    label: "News",
    type: "Many",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "events",
    label: "Events",
    type: "Many",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "subevents",
    label: "Sub events",
    type: "Many",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "albums",
    label: "Albums",
    type: "Many",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "photos",
    label: "Photos",
    type: "Many",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "videos",
    label: "Videos",
    type: "Many",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "achievements",
    label: "Achievements",
    type: "Many",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "dojos",
    label: "Dojos",
    type: "Many",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "members",
    label: "Members",
    type: "Many",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "recognitions",
    label: "Recognitions",
    type: "Many",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "faqs",
    label: "FAQs",
    type: "Many",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "faqquestions",
    label: "FAQ questions",
    type: "Sent by visitors",
    actions: ["view", "delete"],
  },
  {
    word: "partners",
    label: "Affiliations strip",
    type: "Many",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "contact",
    label: "Contact details",
    type: "One",
    actions: ["view", "edit"],
  },
  {
    word: "messages",
    label: "Contact messages",
    type: "Sent by visitors",
    actions: ["view", "delete"],
  },
  {
    word: "navbar",
    label: "Navbar",
    type: "Navbar",
    actions: ["view", "edit"],
  },
  {
    word: "settings",
    label: "Settings (Platform Admin Only)",
    type: "Settings",
    platformOnly: true,
    actions: ["view", "edit"],
  },
  {
    word: "users",
    label: "Users",
    type: "Account",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "roles",
    label: "Roles",
    type: "Account",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "myaccount",
    label: "My account",
    type: "Account",
    actions: ["view", "edit"],
  },
];

export const ALL_PERMISSION_CODES = SCREEN_CATALOG.flatMap((screen) =>
  screen.actions.map((action) => `${screen.word}.${action}`),
);

export const PLATFORM_ONLY_PERMISSIONS = new Set(
  SCREEN_CATALOG.filter((s) => s.platformOnly).flatMap((s) =>
    s.actions.map((a) => `${s.word}.${a}`),
  ),
);

export const ADMIN_DEFAULT_PERMISSIONS = ALL_PERMISSION_CODES.filter(
  (code) => !PLATFORM_ONLY_PERMISSIONS.has(code),
);
