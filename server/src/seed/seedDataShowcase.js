export const ANNOUNCEMENTS = [
  {
    sample: true,
    badge: "Sample Notice",
    text: "Sample announcement placeholder — official district notices will appear here once published by the association.",
    docTitle: "Sample Notice — Championship & Camp Circular Placeholder",
    docCode: "SAMPLE-NOTICE",
    publishedOn: "2026-12-12",
    details:
      "Sample content, to be replaced by the association with official entry dates, eligibility details, and venue instructions.",
    displayOrder: 1,
  },
  {
    sample: true,
    badge: "Sample Update",
    text: "Sample bulletin placeholder — selection updates and coaching camp circulars will be posted after confirmation.",
    docTitle: "Sample Bulletin — Squad Update Placeholder",
    docCode: "SAMPLE-UPDATE",
    publishedOn: "2026-12-08",
    details:
      "Sample content, to be replaced by the association when official squad announcements are issued.",
    displayOrder: 2,
  },
];

export const NEWS_ITEMS = [
  {
    sample: true,
    isRecent: true,
    title: "District Championship Update (Sample Post)",
    publishedOn: "2026-12-10",
    image: "/assets/taolu-action.webp",
    summary:
      "Sample content, to be replaced by the association with confirmed tournament reports and official results.",
    body: "Sample content, to be replaced by the association. Real district championship news, athlete highlights, and official quotes will be added once verified.",
    displayOrder: 1,
  },
  {
    sample: true,
    isRecent: true,
    title: "Training Equipment & Facility Update (Sample Post)",
    publishedOn: "2026-12-05",
    image: "/assets/hero-wushu.webp",
    summary:
      "Sample content, to be replaced by the association with confirmed training hall and mat updates.",
    body: "Sample content, to be replaced by the association with verified infrastructure and training schedule announcements.",
    displayOrder: 2,
  },
];

export const EVENTS_LIST = [
  {
    sample: true,
    type: "Event",
    title: "District Annual Wushu Championship (Sample)",
    startDate: "2026-12-26",
    endDate: "2026-12-28",
    venue: "Venue to be confirmed by the association",
    image: "/assets/hero-wushu.webp",
    summary:
      "Sample content, to be replaced by the association with official Sub-Junior, Junior, and Senior championship details.",
    circularCode: "SAMPLE-CIRCULAR",
    circularNotes:
      "Sample content, to be replaced by the association with verified weigh-in times, eligibility rules, and registration steps.",
    subEvents: [
      {
        id: "sub-champ-1",
        name: "Sub-Junior Taolu Division (Sample)",
        division: "Division TBA",
        schedule: "Schedule TBA",
        mat: "Mat TBA",
      },
    ],
    displayOrder: 1,
  },
  {
    sample: true,
    type: "Camp",
    title: "Winter Taolu & Sanda Coaching Camp (Sample)",
    startDate: "2026-12-05",
    endDate: "2026-12-20",
    venue: "Venue to be confirmed by the association",
    image: "/assets/taolu-action.webp",
    summary:
      "Sample content, to be replaced by the association with verified camp dates and coaching schedule.",
    circularCode: "SAMPLE-CAMP",
    circularNotes:
      "Sample content, to be replaced by the association with confirmed morning and evening session timings.",
    subEvents: [
      {
        id: "sub-camp-1",
        name: "Conditioning & Stance Session (Sample)",
        division: "Squad Batch",
        schedule: "Schedule TBA",
        mat: "Main Hall",
      },
    ],
    displayOrder: 2,
  },
];

export const GALLERY_ALBUMS = [
  {
    sample: true,
    title: "Championship Gallery Album (Sample)",
    subtitle:
      "Sample content, to be replaced by the association with verified tournament photos",
    cover: "/assets/championship-podium.webp",
    displayOrder: 1,
    photos: [
      {
        src: "/assets/taolu-action.webp",
        title: "Taolu Action Frame (Sample)",
        event: "Sample Championship Album",
        date: "Sample Date",
        caption:
          "Sample content — visual placeholder to be updated with confirmed event photography.",
      },
      {
        src: "/assets/championship-podium.webp",
        title: "Championship Podium (Sample)",
        event: "Sample Championship Album",
        date: "Sample Date",
        caption:
          "Sample content — visual placeholder to be updated with confirmed event photography.",
      },
    ],
  },
];

export const HIGHLIGHT_VIDEOS = [
  {
    sample: true,
    title: "District Championship Highlights (Sample)",
    duration: "Coming Soon",
    date: "Pending",
    thumb: "/assets/sanda-leitai.webp",
    videoUrl: "",
    description:
      "Sample video entry — an embedded video will play here once the association provides an official YouTube link.",
    displayOrder: 1,
  },
];

export const ACHIEVEMENTS = [
  {
    sample: true,
    tournament: "State Wushu Championship (Sample)",
    level: "State",
    ageGroup: "Senior",
    category: "Individual",
    athlete: "Athlete Name (Sample)",
    eventClass: "Weight / Event Class (Sample)",
    disciplineType: "Sanda",
    medal: "Sample",
    year: "Sample",
    displayOrder: 1,
  },
];

export const DOJOS = [
  {
    sample: true,
    name: "WAO State Training Centre — Pumas Sports Complex (Sample Entry)",
    area: "Bhubaneswar (Unit 6 · Ganga Nagar)",
    coach: "Coach details to be confirmed by association",
    timings: "Timings to be confirmed by association",
    disciplines: ["Taolu", "Sanda"],
    ageGroup: "Age batches to be confirmed",
    phone: "",
    image: "/assets/hero-wushu.webp",
    address:
      "Pumas Sports Complex, Rd 4, Unit 6, Ganga Nagar, Bhubaneswar, Odisha 751001",
    mapUrl:
      "https://maps.google.com/?q=Pumas+Sports+Complex+Ganga+Nagar+Bhubaneswar",
    displayOrder: 1,
  },
  {
    sample: true,
    name: "Khurda Town Training Unit (Sample)",
    area: "Khurda Town",
    coach: "Coach Name (To be confirmed)",
    timings: "Timings to be confirmed by association",
    disciplines: ["Taolu", "Sanda"],
    ageGroup: "Age batches to be confirmed",
    phone: "",
    image: "/assets/dojo-training.webp",
    address: "Sample content, to be replaced by the association",
    mapUrl: "",
    displayOrder: 2,
  },
];

export const MEMBERS_FLAT = [
  {
    tier: "tier1",
    sample: true,
    initials: "DP",
    name: "District President (To be confirmed)",
    role: "District President",
    tenure: "Tenure TBA",
    location: "Khurda District",
    bio: "Sample content, to be replaced once official Khurda District office bearer roster is confirmed by the association.",
    credentials: "Official name & bio pending confirmation with WAO",
    displayOrder: 1,
  },
  {
    tier: "tier2",
    sample: true,
    initials: "GS",
    name: "District General Secretary (To be confirmed)",
    role: "District General Secretary",
    tenure: "Tenure TBA",
    location: "Khurda District",
    bio: "Sample content, to be replaced once official Khurda District office bearer roster is confirmed.",
    credentials: "Official name & bio pending confirmation with WAO",
    displayOrder: 1,
  },
  {
    tier: "tier3",
    sample: true,
    initials: "TC",
    name: "Chief Technical Official (To be confirmed)",
    role: "Technical Official / Head Coach",
    tenure: "Pending",
    location: "Khurda District",
    bio: "Sample content, to be replaced once official district coaching & technical panel roster is confirmed.",
    credentials: "Credentials pending confirmation with WAO",
    displayOrder: 1,
  },
];
