export const SCREEN_CATALOG = [
  {
    word: "home.hero",
    label: "Hero banner",
    type: "One",
    actions: ["view", "edit"],
  },
  {
    word: "about.story",
    label: "About page",
    type: "One",
    actions: ["view", "edit"],
  },
  {
    word: "about.values",
    label: "Core values",
    type: "Many",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "about.testimonials",
    label: "Testimonials",
    type: "Many",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "home.stats",
    label: "Track stats",
    type: "Many",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "news.announcements",
    label: "Announcements",
    type: "Many",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "news.articles",
    label: "News",
    type: "Many",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "events.list",
    label: "Events",
    type: "Many",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "events.subevents",
    label: "Sub events",
    type: "Many",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "gallery.albums",
    label: "Albums",
    type: "Many",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "gallery.photos",
    label: "Photos",
    type: "Many",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "gallery.videos",
    label: "Videos",
    type: "Many",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "achievements.records",
    label: "Achievements",
    type: "Many",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "dojos.list",
    label: "Dojos",
    type: "Many",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "members.list",
    label: "Members",
    type: "Many",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "recognitions.docs",
    label: "Recognitions",
    type: "Many",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "faqs.presets",
    label: "FAQs",
    type: "Many",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "faqs.questions",
    label: "FAQ questions",
    type: "Sent by visitors",
    actions: ["view", "delete"],
  },
  {
    word: "global.partners",
    label: "Sponsors & partners",
    type: "Many",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "contact.channels",
    label: "Contact details",
    type: "One",
    actions: ["view", "edit"],
  },
  {
    word: "contact.messages",
    label: "Contact messages",
    type: "Sent by visitors",
    actions: ["view", "delete"],
  },
  {
    word: "global.navbar",
    label: "Navbar",
    type: "Navbar",
    actions: ["view", "edit"],
  },
  {
    word: "global.look",
    label: "Settings (Platform Admin Only)",
    type: "Settings",
    platformOnly: true,
    actions: ["view", "edit"],
  },
  {
    word: "admin.users",
    label: "Users",
    type: "Account",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "admin.roles",
    label: "Roles",
    type: "Account",
    actions: ["view", "create", "edit", "hide", "delete"],
  },
  {
    word: "admin.account",
    label: "My account",
    type: "Account",
    actions: ["view", "edit"],
  },
  {
    word: "admin.audit",
    label: "Activity & Audit Log",
    type: "Account",
    actions: ["view"],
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
