export const CMS_CONTACT_AND_SETTINGS_MODULES = {
  contact: {
    label: "Contact Details",
    permPrefix: "contact.channels",
    kind: "one",
    fieldMeta: {
      stateTrainingHq: {
        label: "WAO State Training Centre",
        widget: "textarea",
      },
      stateOffice: { label: "WAO State Office", widget: "textarea" },
      correspondence: {
        label: "Correspondence Office",
        widget: "textarea",
      },
      statePhones: {
        label: "State Phones",
        helpText: "Comma-separated phone numbers",
      },
      districtPhone: { label: "District Phone (Optional)" },
      email: { label: "Official Email" },
      mapQueryUrl: { label: "Google Maps Link" },
      mapEmbedUrl: { label: "Google Maps Embed URL" },
      footerLocation: { label: "Footer Address Line" },
      contactTopics: {
        label: "Inquiry Topics",
        helpText: "Comma-separated dropdown options",
      },
    },
  },
  look: {
    label: "Platform Display Settings",
    permPrefix: "global.look",
    kind: "one",
    platformOnly: true,
    fieldMeta: {
      hideInternational: { label: "Hide International Medals" },
      rightNote: { label: "Footer Right Note" },
    },
  },
  appearance: {
    label: "Site Settings",
    permPrefix: "global.navbar",
    kind: "one",
    fieldMeta: {
      districtName: { label: "Association Full Name" },
      shortName: { label: "Website Header Title" },
      logo: { label: "Website Emblem / Logo" },
      partnerStripPosition: { label: "Partner Strip Position" },
      newsLimit: {
        label: "Home News Card Count",
        helpText: "Enter 'all' or a number such as 3",
      },
      footerSummary: { label: "Footer Description", widget: "textarea" },
    },
  },
};
