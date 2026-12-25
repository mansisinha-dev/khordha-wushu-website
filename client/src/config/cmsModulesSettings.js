export const CMS_CONTACT_AND_SETTINGS_MODULES = {
  contact: {
    label: "Contact Details",
    permPrefix: "contact.channels",
    kind: "one",
    fields: [
      {
        name: "stateTrainingHq",
        label: "WAO State Training Centre",
        type: "textarea",
        maxLength: 240,
      },
      {
        name: "stateOffice",
        label: "WAO State Office",
        type: "textarea",
        maxLength: 240,
      },
      {
        name: "correspondence",
        label: "Correspondence Office",
        type: "textarea",
        maxLength: 240,
      },
      {
        name: "statePhones",
        label: "State Phones (comma-separated)",
        type: "csv",
      },
      {
        name: "districtPhone",
        label: "District Phone (Optional)",
        type: "text",
        maxLength: 16,
      },
      {
        name: "email",
        label: "Official Email",
        type: "text",
        required: true,
        maxLength: 120,
      },
      {
        name: "mapQueryUrl",
        label: "Google Maps Link",
        type: "text",
        maxLength: 300,
      },
      {
        name: "mapEmbedUrl",
        label: "Google Maps Embed URL",
        type: "text",
        maxLength: 400,
      },
      {
        name: "footerLocation",
        label: "Footer Address Line",
        type: "text",
        maxLength: 180,
      },
      {
        name: "contactTopics",
        label: "Inquiry Topics (comma-separated)",
        type: "csv",
      },
    ],
  },
  look: {
    label: "Platform Display Settings",
    permPrefix: "global.look",
    kind: "one",
    platformOnly: true,
    fields: [
      {
        name: "hideInternational",
        label: "Hide International Medals",
        type: "checkbox",
      },
      {
        name: "rightNote",
        label: "Footer Right Note",
        type: "text",
        maxLength: 80,
      },
    ],
  },
  appearance: {
    label: "Site Settings",
    permPrefix: "global.navbar",
    kind: "one",
    fields: [
      {
        name: "districtName",
        label: "Association Full Name",
        type: "text",
        maxLength: 80,
      },
      {
        name: "shortName",
        label: "Website Header Title",
        type: "text",
        maxLength: 40,
      },
      {
        name: "logo",
        label: "Website Emblem / Logo",
        type: "image",
        defaultValue: "/assets/khurda-logo.webp",
      },
      {
        name: "partnerStripPosition",
        label: "Partner Strip Position",
        type: "select",
        options: ["top", "bottom"],
      },
      {
        name: "newsLimit",
        label: "Home News Card Count (default 3, or type 'all' / number)",
        type: "text",
        defaultValue: "3",
        maxLength: 4,
      },
      {
        name: "footerSummary",
        label: "Footer Description",
        type: "textarea",
        maxLength: 240,
      },
    ],
  },
};
