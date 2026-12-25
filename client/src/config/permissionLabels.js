const GROUP_META = {
  "home.hero": { group: "Home & Header", title: "Home Banner & Headline" },
  "home.stats": {
    group: "Home & Header",
    title: "District Track Record Numbers",
  },
  "global.navbar": {
    group: "Home & Header",
    title: "Basic Website Settings & Logo",
  },
  "global.partners": {
    group: "Home & Header",
    title: "Sponsors & Affiliated Bodies",
  },
  "global.look": {
    group: "Home & Header",
    title: "Full Site Settings (Platform Admin)",
  },
  "about.story": {
    group: "About & Governance",
    title: "Association Story, Vision & Mission",
  },
  "about.values": { group: "About & Governance", title: "Core Values" },
  "about.testimonials": { group: "About & Governance", title: "Testimonials" },
  "members.list": {
    group: "About & Governance",
    title: "Association Members Tree",
  },
  "recognitions.docs": {
    group: "About & Governance",
    title: "Recognitions & Certificates",
  },
  "news.announcements": {
    group: "News & Events",
    title: "Official Circulars & Notices",
  },
  "news.articles": { group: "News & Events", title: "News Articles" },
  "events.list": { group: "News & Events", title: "Events & Coaching Camps" },
  "events.subevents": { group: "News & Events", title: "Sub-Events Schedule" },
  "gallery.albums": { group: "Gallery & Media", title: "Photo Albums" },
  "gallery.photos": { group: "Gallery & Media", title: "Gallery Photos" },
  "gallery.videos": { group: "Gallery & Media", title: "Highlight Videos" },
  "achievements.records": {
    group: "Athletes & Dojos",
    title: "Medal Winners & Achievements",
  },
  "dojos.list": {
    group: "Athletes & Dojos",
    title: "Affiliated Dojos Directory",
  },
  "faqs.presets": {
    group: "Contact & Support",
    title: "Frequently Asked Questions",
  },
  "faqs.questions": {
    group: "Contact & Support",
    title: "Visitor FAQ Submissions",
  },
  "contact.channels": {
    group: "Contact & Support",
    title: "Contact Details & Address",
  },
  "contact.messages": {
    group: "Contact & Support",
    title: "Visitor Contact Inbox",
  },
  "admin.users": {
    group: "Account & Administration",
    title: "Staff & Admin User Accounts",
  },
  "admin.roles": {
    group: "Account & Administration",
    title: "Roles & Access Control",
  },
  "admin.account": {
    group: "Account & Administration",
    title: "Own Profile & Password",
  },
  "admin.audit": {
    group: "Account & Administration",
    title: "Activity & Audit Log",
  },
};

const ACTION_VERBS = {
  view: "View",
  create: "Add new entries",
  edit: "Edit details",
  hide: "Show or hide",
  delete: "Delete entries",
};

export function getModuleDisplay(word, fallbackLabel = "") {
  return (
    GROUP_META[word] || {
      group: "Other Modules",
      title: fallbackLabel || word,
    }
  );
}

export function describeAction(action) {
  return ACTION_VERBS[action] || action;
}

export function groupPermissionsReadable(permissions = []) {
  const sectionsMap = new Map();
  permissions.forEach((code) => {
    const parts = String(code).split(".");
    if (parts.length < 3) return;
    const action = parts.pop();
    const word = parts.join(".");
    const meta = getModuleDisplay(word);
    if (!sectionsMap.has(meta.group)) {
      sectionsMap.set(meta.group, new Map());
    }
    const itemsMap = sectionsMap.get(meta.group);
    if (!itemsMap.has(word)) {
      itemsMap.set(word, { word, title: meta.title, actions: [] });
    }
    itemsMap.get(word).actions.push({
      action,
      label: describeAction(action),
    });
  });

  return Array.from(sectionsMap.entries()).map(([groupName, itemsMap]) => ({
    groupName,
    items: Array.from(itemsMap.values()),
  }));
}
