export const ANNOUNCEMENTS = [
  {
    id: "ann-1",
    sample: true,
    badge: "Sample Notice",
    text: "Sample announcement placeholder — official district notices will appear here once published by the association.",
    docTitle: "Sample Notice — Championship & Camp Circular Placeholder",
    docCode: "SAMPLE-NOTICE",
    date: "Pending",
    details:
      "Sample content, to be replaced by the association with official entry dates, eligibility details, and venue instructions.",
  },
  {
    id: "ann-2",
    sample: true,
    badge: "Sample Update",
    text: "Sample bulletin placeholder — selection updates and coaching camp circulars will be posted after confirmation.",
    docTitle: "Sample Bulletin — Squad Update Placeholder",
    docCode: "SAMPLE-UPDATE",
    date: "Pending",
    details:
      "Sample content, to be replaced by the association when official squad announcements are issued.",
  },
];

export const NEWS_ITEMS = [
  {
    id: "news-1",
    sample: true,
    isRecent: true,
    title: "District Championship Update (Sample Post)",
    date: "Sample Date",
    image: "/assets/taolu-action.webp",
    summary:
      "Sample content, to be replaced by the association with confirmed tournament reports and official results.",
    body: "Sample content, to be replaced by the association. Real district championship news, athlete highlights, and official quotes will be added once verified.",
  },
  {
    id: "news-2",
    sample: true,
    isRecent: true,
    title: "Training Equipment & Facility Update (Sample Post)",
    date: "Sample Date",
    image: "/assets/hero-wushu.webp",
    summary:
      "Sample content, to be replaced by the association with confirmed training hall and mat updates.",
    body: "Sample content, to be replaced by the association with verified infrastructure and training schedule announcements.",
  },
  {
    id: "news-3",
    sample: true,
    isRecent: false,
    title: "Grassroots Dojo Outreach Update (Sample Post)",
    date: "Sample Date",
    image: "/assets/athlete-emerald.webp",
    summary:
      "Sample content, to be replaced by the association with verified outreach and affiliation news.",
    body: "Sample content, to be replaced by the association as affiliated community centres across Khurda confirm their updates.",
  },
  {
    id: "news-4",
    sample: true,
    isRecent: false,
    title: "Referee & Coaching Seminar Update (Sample Post)",
    date: "Sample Date",
    image: "/assets/sanda-leitai.webp",
    summary:
      "Sample content, to be replaced by the association with official technical seminar summaries.",
    body: "Sample content, to be replaced by the association once technical official updates are approved.",
  },
];

export const EVENTS_LIST = [
  {
    id: "evt-sample-championship",
    sample: true,
    type: "Event",
    status: "upcoming",
    title: "District Annual Wushu Championship (Sample)",
    date: "Date TBA",
    calendarDay: 26,
    calendarMonth: "December 2026",
    venue: "Venue to be confirmed by the association",
    image: "/assets/hero-wushu.webp",
    summary:
      "Sample content, to be replaced by the association with official Sub-Junior, Junior, and Senior championship details.",
    circularCode: "SAMPLE-CIRCULAR",
    circularNotes:
      "Sample content, to be replaced by the association with verified weigh-in times, eligibility rules, and registration steps.",
    subEvents: [
      {
        name: "Sub-Junior Taolu Division (Sample)",
        division: "Division TBA",
        schedule: "Schedule TBA",
        mat: "Mat TBA",
      },
      {
        name: "Junior Taolu Division (Sample)",
        division: "Division TBA",
        schedule: "Schedule TBA",
        mat: "Mat TBA",
      },
      {
        name: "Senior Sanda Leitai Division (Sample)",
        division: "Division TBA",
        schedule: "Schedule TBA",
        mat: "Ring TBA",
      },
    ],
  },
  {
    id: "evt-sample-camp",
    sample: true,
    type: "Camp",
    status: "current",
    title: "Winter Taolu & Sanda Coaching Camp (Sample)",
    date: "Date TBA",
    calendarDay: 5,
    calendarMonth: "December 2026",
    venue: "Venue to be confirmed by the association",
    image: "/assets/taolu-action.webp",
    summary:
      "Sample content, to be replaced by the association with verified camp dates and coaching schedule.",
    circularCode: "SAMPLE-CAMP",
    circularNotes:
      "Sample content, to be replaced by the association with confirmed morning and evening session timings.",
    subEvents: [
      {
        name: "Conditioning & Stance Session (Sample)",
        division: "Squad Batch",
        schedule: "Schedule TBA",
        mat: "Main Hall",
      },
      {
        name: "Sanda Drills Session (Sample)",
        division: "Sanda Batch",
        schedule: "Schedule TBA",
        mat: "Training Mat",
      },
    ],
  },
  {
    id: "evt-sample-outreach",
    sample: true,
    type: "Other Activity",
    status: "upcoming",
    title: "School Wushu Demonstration & Orientation (Sample)",
    date: "Date TBA",
    calendarDay: 10,
    calendarMonth: "January 2027",
    venue: "Venue to be confirmed by the association",
    image: "/assets/athlete-crimson.webp",
    summary:
      "Sample content, to be replaced by the association with confirmed community demonstration details.",
    circularCode: "SAMPLE-ACTIVITY",
    circularNotes:
      "Sample content, to be replaced by the association when school outreach dates are finalized.",
    subEvents: [
      {
        name: "Group Taolu Showcase (Sample)",
        division: "Demo Team",
        schedule: "Schedule TBA",
        mat: "Arena",
      },
    ],
  },
  {
    id: "evt-sample-past-camp",
    sample: true,
    type: "Camp",
    status: "past",
    title: "Preparatory Conditioning Camp (Sample)",
    date: "Date TBA",
    calendarDay: 10,
    calendarMonth: "November 2026",
    venue: "Venue to be confirmed by the association",
    image: "/assets/sanda-leitai.webp",
    summary:
      "Sample content, to be replaced by the association with verified past camp summaries.",
    circularCode: "SAMPLE-ARCHIVE",
    circularNotes: "Sample content, to be replaced by the association.",
    subEvents: [
      {
        name: "Taolu Dress Rehearsal (Sample)",
        division: "Taolu Batch",
        schedule: "Schedule TBA",
        mat: "Hall",
      },
    ],
  },
];
