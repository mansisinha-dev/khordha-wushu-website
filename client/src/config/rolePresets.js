export const ROLE_PRESETS = [
  {
    id: "news",
    label: "News & Notices",
    prefixes: ["news.announcements", "news.articles"],
  },
  {
    id: "events",
    label: "Events & Dojos",
    prefixes: ["events.list", "events.subevents", "dojos.list"],
  },
  {
    id: "media",
    label: "Gallery & Sponsors",
    prefixes: [
      "gallery.albums",
      "gallery.photos",
      "gallery.videos",
      "global.partners",
    ],
  },
  {
    id: "athletes",
    label: "Medals & Members",
    prefixes: [
      "achievements.records",
      "members.list",
      "recognitions.docs",
      "faqs.presets",
    ],
  },
  {
    id: "inbox",
    label: "Visitor Inbox",
    prefixes: ["contact.messages", "faqs.questions"],
  },
  {
    id: "viewer",
    label: "View-Only Staff",
    actionsOnly: ["view"],
  },
];

export function buildPresetPermissions(preset, catalog, canAssign) {
  const codes = [];
  (catalog || []).forEach((screen) => {
    if (screen.platformOnly) return;
    if (preset.prefixes && !preset.prefixes.includes(screen.word)) return;
    const allowedActs = preset.actionsOnly || screen.actions || [];
    allowedActs.forEach((act) => {
      if (!(screen.actions || []).includes(act)) return;
      const code = `${screen.word}.${act}`;
      if (canAssign(code)) codes.push(code);
    });
  });
  return codes;
}
