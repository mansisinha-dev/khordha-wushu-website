export const ANNOUNCEMENTS = [
  {
    id: "ann-1",
    badge: "Urgent Notice",
    text: "Entries open for 24th Khurda District Annual Wushu Championship & Winter Coaching Camp (Closes Dec 20, 2026).",
    docTitle: "Official Circular — 24th Khurda District Championship & Winter Camp",
    docCode: "KDWA/CIR/2026-14",
    date: "Dec 8, 2026",
    details:
      "All 18 affiliated dojos in Khurda district must submit Sub-Junior, Junior, and Senior athlete entry lists along with Aadhaar and birth certificates at Kalinga Stadium Gate-4 Office before Dec 20, 2026, 5:00 PM.",
  },
  {
    id: "ann-2",
    badge: "HQ Update",
    text: "3 Khurda athletes shortlisted for WAI Eastern Zone National Coaching Camp in January 2027.",
    docTitle: "Squad Announcement — WAI Eastern Zone Camp",
    docCode: "KDWA/BUL/2026-09",
    date: "Dec 4, 2026",
    details:
      "Congratulations to Subham Mohanty (Senior Sanda 65kg), Ananya Nayak (Junior Changquan), and Ritik Panda (Sub-Junior Nanquan) on earning spots at the WAI Eastern Zone preparatory camp.",
  },
];

export const NEWS_ITEMS = [
  {
    id: "news-1",
    isRecent: true,
    title: "Khurda Contingent Clinches 18 Medals at 22nd Odisha State Wushu Championship",
    date: "Dec 6, 2026",
    image: "/assets/taolu-action.webp",
    summary:
      "Competing against 15 districts in Cuttack, Khurda athletes secured 8 Gold, 6 Silver, and 4 Bronze across Taolu and Sanda divisions.",
    body:
      "Khurda District Wushu Association reinforced its position as Odisha's flagship Wushu hub by winning 18 medals at the 22nd Odisha State Championship. Standout performances came in Junior Changquan, Senior Sanda 60kg & 65kg, and Sub-Junior Group Taolu routines. General Secretary Bikramaditya Swain lauded the discipline of all 18 affiliated dojos across Bhubaneswar and Khordha.",
  },
  {
    id: "news-2",
    isRecent: true,
    title: "New Mat & Leitai Equipment Installed at Kalinga Stadium Khurda HQ Hall",
    date: "Nov 28, 2026",
    image: "/assets/hero-wushu.webp",
    summary:
      "Upgraded competition-grade Taolu carpet and Sanda safety gear now available for district squad morning and evening sessions.",
    body:
      "With joint support from district sports well-wishers and WAO technical advisors, Khurda HQ has installed an IWUF-standard red-and-green Taolu carpet along with certified Sanda headguards and chest protectors. Affiliated dojos can schedule squad practice slots through their dojo coordinators.",
  },
  {
    id: "news-3",
    isRecent: false,
    title: "Grassroots Affiliation Drive Expands to Jatni, Khordha Town & Balugaon",
    date: "Nov 15, 2026",
    image: "/assets/athlete-emerald.webp",
    summary:
      "Three new community training centres completed WAO verification, bringing structured Wushu coaching closer to rural blocks.",
    body:
      "To ensure talent outside Bhubaneswar city has equal access to certified coaching, Khurda District Wushu Association completed inspection and affiliation of three centres in Jatni, Khordha Town, and Balugaon. Beginner batches for ages 7–16 run every evening.",
  },
  {
    id: "news-4",
    isRecent: false,
    title: "District Technical Officials Complete WAI Scoring & Referee Refresher Seminar",
    date: "Oct 30, 2026",
    image: "/assets/sanda-leitai.webp",
    summary:
      "Twelve Khurda judges updated on 2026 Taolu deduction standards and Sanda leitai ring-out scoring rules ahead of winter season.",
    body:
      "Twelve accredited district referees and coaches completed a two-day rules alignment session hosted at Sahid Nagar Indoor Hall, ensuring transparent, state-standard officiating at upcoming Khurda events.",
  },
];

export const EVENTS_LIST = [
  {
    id: "evt-24-championship",
    type: "Event",
    status: "upcoming",
    title: "24th Khurda District Annual Wushu Championship",
    date: "Dec 26–28, 2026",
    calendarDay: 26,
    calendarMonth: "December 2026",
    venue: "Kalinga Stadium Indoor Hall, Bhubaneswar",
    image: "/assets/hero-wushu.webp",
    summary:
      "Flagship district championship featuring Sub-Junior, Junior, and Senior Taolu & Sanda bouts for State selection.",
    circularCode: "KDWA/EVT/2026-24",
    circularNotes:
      "Weigh-in for Sanda begins Dec 26 at 7:30 AM. All participants must carry valid age proof, medical fitness certificate, and WAO registration ID.",
    subEvents: [
      { name: "Sub-Junior Taolu (Barehand & Short Weapon)", division: "Boys & Girls · Under 14", schedule: "Dec 26 · 9:30 AM – 1:00 PM", mat: "Mat A & B" },
      { name: "Junior Taolu (Changquan, Nanquan, Taijiquan)", division: "Boys & Girls · 15–18 Yrs", schedule: "Dec 27 · 9:00 AM – 2:30 PM", mat: "Mat A" },
      { name: "Senior Sanda Leitai Weight Bouts (48kg–80kg)", division: "Men & Women · 18+ Yrs", schedule: "Dec 27–28 · 3:00 PM – 7:00 PM", mat: "Leitai Ring 1" },
    ],
  },
  {
    id: "evt-winter-camp",
    type: "Camp",
    status: "current",
    title: "Khurda Winter High-Performance Taolu & Sanda Camp",
    date: "Dec 5–19, 2026",
    calendarDay: 5,
    calendarMonth: "December 2026",
    venue: "Sahid Nagar District Training Centre, Bhubaneswar",
    image: "/assets/taolu-action.webp",
    summary:
      "15-day intensive conditioning, flexibility, and tactical sparring camp for Khurda's 2026 state squad contenders.",
    circularCode: "KDWA/CMP/2026-11",
    circularNotes:
      "Morning session 6:00–8:00 AM; evening session 4:30–6:30 PM. Mandatory attendance for district medalists.",
    subEvents: [
      { name: "Morning Conditioning & Stance Precision", division: "All Squad Athletes", schedule: "Daily · 6:00 AM – 8:00 AM", mat: "Main Hall" },
      { name: "Sanda Clinch, Throw & Counter Drills", division: "Junior & Senior Sanda", schedule: "Mon/Wed/Fri · 4:30 PM – 6:30 PM", mat: "Leitai Mat" },
      { name: "Taolu Nandu (Difficulty) Jumps Clinic", division: "Selected Taolu Squad", schedule: "Tue/Thu/Sat · 4:30 PM – 6:30 PM", mat: "Carpet Area" },
    ],
  },
  {
    id: "evt-other-demo",
    type: "Other Activity",
    status: "upcoming",
    title: "Kalinga School Wushu Outreach & Self-Defence Display",
    date: "Jan 10, 2027",
    calendarDay: 10,
    calendarMonth: "January 2027",
    venue: "Khordha Town Municipal Ground, Khordha",
    image: "/assets/athlete-crimson.webp",
    summary:
      "Public martial demonstration, Wushu awareness session, and beginner dojo orientation for Khordha school students.",
    circularCode: "KDWA/ACT/2027-01",
    circularNotes:
      "Open to parents, school sports teachers, and prospective students ages 6–18. Free entry and dojo enrollment desk on site.",
    subEvents: [
      { name: "Opening Traditional Dragon & Group Taolu Showcase", division: "Khurda Demo Team", schedule: "Jan 10 · 8:30 AM – 9:30 AM", mat: "Centre Arena" },
      { name: "Girls Self-Defence & Basic Sanda Footwork Session", division: "School Students", schedule: "Jan 10 · 9:45 AM – 11:00 AM", mat: "Zone B" },
    ],
  },
  {
    id: "evt-autumn-camp",
    type: "Camp",
    status: "past",
    title: "Pre-State Joint Conditioning & Scoring Camp",
    date: "Nov 10–20, 2026",
    calendarDay: 10,
    calendarMonth: "November 2026",
    venue: "Patia Dragon Wushu Academy, Bhubaneswar",
    image: "/assets/sanda-leitai.webp",
    summary:
      "10-day preparatory camp that prepared 42 Khurda athletes ahead of the 22nd Odisha State Wushu Championship.",
    circularCode: "KDWA/CMP/2026-08",
    circularNotes:
      "Successfully concluded with mock bouts and full Taolu dress rehearsals judged by WAO panel referees.",
    subEvents: [
      { name: "Mock Taolu Dress Rehearsal & Deduction Review", division: "24 Taolu Athletes", schedule: "Nov 16 · 9:00 AM", mat: "Academy Hall" },
      { name: "Full-Contact Sanda Practice Bouts", division: "18 Sanda Athletes", schedule: "Nov 18 · 4:00 PM", mat: "Portable Leitai" },
    ],
  },
];
