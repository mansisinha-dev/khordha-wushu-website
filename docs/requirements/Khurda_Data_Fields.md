# Homework: Data Fields â€” Khurda District Wushu Association Website

**District:** Khurda (Odisha State HQ Hub)  
**Target Discussion:** Thursday 10 December 2026, 9:30 PM Â· Google Meet  
**Based on:** Khurda District Wushu Association Design (`index.html`) + Requirements v0.1

---

## Task 1: Learn from Each Other's Designs *(Fill While Reviewing Teammates' Links)*

| Teammate / District | Page & Section | Layout or Idea I Liked | How We Can Use It in Build |
| :--- | :--- | :--- | :--- |
| *[Add teammate name / district]* | *[Page / Section]* | *[What worked well]* | *[Adoption note]* |
| *[Add teammate name / district]* | *[Page / Section]* | *[What worked well]* | *[Adoption note]* |
| *[Add teammate name / district]* | *[Page / Section]* | *[What worked well]* | *[Adoption note]* |

---

## Task 2: Data Fields (Page by Page, Section by Section)

> [!NOTE]
> - **One** = Single block of content (admin only uses **Edit**).  
> - **Many** = Repeatable items with the same structure (admin uses **Add new**, **Edit**, **Delete**).  
> - System-filled values (`createdAt`, `updatedAt`, `createdBy`, auto-IDs) are excluded.  
> - Fields marked with **`?`** are items to confirm together during Thursday's 9:30 PM Google Meet.

---

### 1. Global / Site-Wide Chrome & District Settings *(Appears on Every Page)*

#### Global â†’ Navbar & District Identity â†’ One

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| District Association Name | Text | Yes | Khurda District Wushu Association |
| Short Navbar Title | Text | Yes | KHURDA DISTRICT WUSHU |
| Subtitle / HQ Tag | Text | No | Odisha State HQ Hub |
| Association Logo | Image | Yes | khurda-logo.webp |
| Brand Primary Color (`?`) | Text | Yes | #b91c1c |
| Brand Accent Color (`?`) | Text | Yes | #d4af37 |
| Default Theme Mode (`?`) | Choice: Dark / Light | Yes | Dark |
| Enable Light/Dark Visitor Toggle (`?`) | Yes/No | Yes | Yes |
| Enable Share Website Button (`?`) | Yes/No | Yes | Yes |

#### Global â†’ Official Affiliations & Sponsors ("White Part" Settings) â†’ One

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Strip Kicker Heading | Text | Yes | Official Affiliations & Sponsors |
| Strip Subheading | Text | No | Khurda District Wushu Â· State HQ Hub |
| Strip Position on Site | Choice: Top / Bottom / Hidden | Yes | Top |
| Show Right-Side District Tag on Home (`?`) | Text | No | District Unit #01 Â· Odisha |
| Allow Visitors to Hide/Show Strip on Subpages (`?`) | Yes/No | Yes | Yes |

#### Global â†’ Official Affiliations & Sponsors ("White Part" Logos) â†’ Many

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Organization / Sponsor Name | Text | Yes | Wushu Association of Orissa |
| Role / Relationship | Text | Yes | State Governing Body |
| Logo Image | Image | Yes | logo-wao.webp |
| Website Link (`?`) | Link | No | https://www.wushuodisha.com |

#### Global â†’ Footer â†’ One

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Footer Summary Line | Long text | Yes | Promoting disciplined Taolu & Sanda Wushu across Bhubaneswar, Khordha Town, Jatni, and Balugaon. |
| Footer Office Line | Text | Yes | Pumas Sports Complex, Road 4, Unit 6, Ganga Nagar, Bhubaneswar, Odisha |
| Copyright Text | Text | Yes | Â© 2026 Khurda District Wushu Association |

---

### 2. Home Page *(Summary of Sections; Most Lists Pull Automatically from Dedicated Pages)*

#### Home â†’ Hero Section â†’ One

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| HQ / Affiliation Pill Text | Text | No | Odisha State HQ Hub Â· Affiliated to WAO & WAI |
| Main Tagline / Headline | Text | Yes | Forging Odisha's Champions in Taolu & Sanda |
| Short Association Intro (2â€“3 lines) | Long text | Yes | Affiliated to the Wushu Association of Orissa (WAO) and Wushu Association of India (WAI), Wushu Association of Khurda serves as Odisha's State HQ hub... |
| Hero Background Image | Image | Yes | hero-wushu.webp |

#### Home â†’ Revolving Live Updates Ticker & Urgent Notice Bar â†’ One *(Display Controls)*

> *(Individual notices and news stories come from **News & Announcements Page â†’ Segment 1 & Segment 2** below.)*

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Show Revolving Live Ticker (`?`) | Yes/No | Yes | Yes |
| Ticker Label | Text | Yes | Live Updates |
| Show Urgent Notice Bar (`?`) | Yes/No | Yes | Yes |

#### Home â†’ Athletes Number Track â†’ Many *(Shared with About Us Page)*

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Stat Number / Value | Text | Yes | 640+ |
| Stat Label | Text | Yes | Active District Athletes |
| Auto-Count Affiliated Dojos Instead (`?`) | Yes/No | No | No |

#### Home â†’ Section Summary Headers (News, Events, Gallery, Achievements, Dojos) â†’ One *(Per Section?)*

> *(The Top 3 News, Top 3 Events, Gallery Spotlight, Achievements Counters, and Top 3 Dojos pull automatically from their own pages below. Ask in Thursday's meeting whether admins should also edit each Home section's title/subtitle or keep them fixed.)*

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Section Eyebrow (`?`) | Text | No | District Updates |
| Section Heading (`?`) | Text | Yes | Latest News |
| Section Subtitle (`?`) | Text | No | Verified news and official updates from Khurda District Wushu Association. |
| Section Background Image (`?`) | Image | No | taolu-action.webp |

---

### 3. About Us Page

#### About Us â†’ Page Hero Banner â†’ One

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Page Title | Text | Yes | About Khurda District Wushu Association |
| Page Subtitle | Text | Yes | Odisha's state-capital Wushu headquarters advancing Taolu and Sanda excellence across every block. |
| Banner Background Image | Image | Yes | hero-wushu.webp |

#### About Us â†’ Our Story â†’ One

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Story Heading | Text | Yes | Leading Odisha's Wushu Movement From Khurda HQ |
| Story Paragraph(s) | Long text | Yes | Operating under the Wushu Association of Orissa (WAO) and aligned with WAI, Wushu Association of Khurda coordinates 18 affiliated dojos... |
| Feature Photo | Image | Yes | taolu-action.webp |

> *(Note: **Athletes Number Track** on About Us displays the same metrics defined under Home â†’ Athletes Number Track.)*

#### About Us â†’ Vision & Mission â†’ One

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Vision Heading | Text | Yes | Odisha's Flagship Wushu Hub |
| Vision Statement | Long text | Yes | To establish Khurda as Odisha's benchmark Wushu headquartersâ€”building an inclusive grassroots-to-podium pathway across Bhubaneswar, Khordha Town, Jatni, and Balugaon. |
| Mission Heading | Text | Yes | Athletes, Coaches & Officials |
| Mission Statement | Long text | Yes | Operating under the Wushu Association of Orissa (est. 1992, Reg. No. 3951â€“627 of 1991â€“92), our mission is to nurture athletes, coaches, and accredited referees through safe Taolu & Sanda training. |

#### About Us â†’ Our Core Values â†’ Many

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Value Title | Text | Yes | Wude (Martial Virtue) |
| Value Description | Long text | Yes | Respect for coaches, opponents, and rules comes before every medal or belt. |

#### About Us â†’ Testimonials â†’ Many

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Person Name | Text | Yes | Sujata Nayak |
| Role / Context | Text | Yes | Parent of Junior Taolu Medalist Â· Sahid Nagar |
| Quote | Long text | Yes | Finding a verified, WAO-affiliated dojo with safe mats and disciplined coaches gave us complete confidence. |

---

### 4. News & Announcements Page *(2 Distinct Segments on Same Page)*

#### News & Announcements â†’ Page Hero Banner â†’ One

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Page Title | Text | Yes | District News & Announcements |
| Page Subtitle | Text | Yes | Official notices, circulars, and tournament news from Khurda Wushu HQ. |
| Banner Background Image | Image | Yes | taolu-action.webp |

#### News & Announcements â†’ Segment 1: Announcements â†’ Many

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Badge Label | Text | Yes | Urgent Notice |
| Reference / Circular Code | Text | No | KDWA/CIR/2026-14 |
| Notice Title | Text | Yes | Official Circular â€” 24th Khurda District Championship & Winter Camp |
| Short Ticker / Summary Line | Text | Yes | Entries open for 24th Khurda District Annual Wushu Championship & Winter Coaching Camp (Closes Dec 20, 2026). |
| Notice Date | Date | Yes | 08 December 2026 |
| Full Notice Details | Long text | Yes | All 18 affiliated dojos in Khurda district must submit Sub-Junior, Junior, and Senior athlete entry lists before Dec 20, 2026... |
| Pin to Top Urgent Notice Bar (`?`) | Yes/No | No | Yes |
| Show in Revolving Live Ticker (`?`) | Yes/No | No | Yes |

#### News & Announcements â†’ Segment 2: District News â†’ Many

> *(Note: Per design rules, there is **no News Category** field.)*

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Headline | Text | Yes | Khurda Contingent Clinches 18 Medals at 22nd Odisha State Wushu Championship |
| Published Date | Date | Yes | 06 December 2026 |
| Cover Image | Image | Yes | taolu-action.webp |
| Short Summary | Long text | Yes | Competing against 15 districts in Cuttack, Khurda athletes secured 8 Gold, 6 Silver, and 4 Bronze across Taolu and Sanda divisions. |
| Full Story | Long text | Yes | Khurda District Wushu Association reinforced its position as Odisha's flagship Wushu hub by winning 18 medals... |
| Mark as Recent (Top Highlight / Ticker) (`?`) | Yes/No | No | Yes |

---

### 5. Events Page *(Events, Camps & Other Activities + Sub Events + Calendar)*

#### Events â†’ Page Hero Banner â†’ One

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Page Title | Text | Yes | Events, Camps & Other Activities |
| Page Subtitle | Text | Yes | Track Past, Current, and Upcoming Khurda Wushu championships, camps, and community displays. |
| Banner Background Image | Image | Yes | taolu-action.webp |

#### Events â†’ Events, Camps & Other Activities Cards â†’ Many

> *(Note: Activity Type excludes Trials and Workshops per agreed scope. Status could be selected by admin or auto-calculated from Start/End Dates â€” marked `?`.)*

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Event Title | Text | Yes | 24th Khurda District Annual Wushu Championship |
| Activity Type | Choice: Event / Camp / Other Activity | Yes | Event |
| Status (`?`) | Choice: Upcoming / Current / Past | Yes | Upcoming |
| Start Date | Date | Yes | 26 December 2026 |
| End Date | Date | No | 28 December 2026 |
| Display Date Label (`?`) | Text | No | Dec 26â€“28, 2026 |
| Venue | Text | Yes | Kalinga Stadium Indoor Hall, Bhubaneswar |
| Cover Image | Image | Yes | hero-wushu.webp |
| Short Summary | Long text | Yes | Flagship district championship featuring Sub-Junior, Junior, and Senior Taolu & Sanda bouts for State selection. |
| Circular Code | Text | No | KDWA/EVT/2026-24 |
| Circular Rules / Notes | Long text | No | Weigh-in for Sanda begins Dec 26 at 7:30 AM. Carry valid age proof, medical fitness certificate, and WAO registration ID. |
| Circular PDF / File (`?`) | Link | No | https://cdn.example.com/circulars/24th-khurda-championship.pdf |

#### Events â†’ Sub Events (Inside an Event) â†’ Many

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Parent Event | Choice: *(Pick from Events list)* | Yes | 24th Khurda District Annual Wushu Championship |
| Sub Event Name | Text | Yes | Sub-Junior Taolu (Barehand & Short Weapon) |
| Division / Eligibility | Text | Yes | Boys & Girls Â· Under 14 |
| Schedule Time | Text | Yes | Dec 26 Â· 9:30 AM â€“ 1:00 PM |
| Mat / Ring Location | Text | No | Mat A & B |

> *(Note: **Upcoming Events Calendar** automatically plots Events on their **Start Date** â€” no separate form needed.)*

---

### 6. Gallery Page *(Spotlight Carousel + Sub Galleries + Photos + Videos)*

#### Gallery â†’ Page Hero Banner â†’ One

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Page Title | Text | Yes | Championship Gallery & Videos |
| Page Subtitle | Text | Yes | Explore tournament photo albums, event highlights, and official Khurda Wushu videos. |
| Banner Background Image | Image | Yes | taolu-action.webp |

#### Gallery â†’ Photo Albums (Sub Galleries) â†’ Many

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Album Title | Text | Yes | 22nd Odisha State Championship 2026 |
| Album Subtitle | Text | No | 18-Medal Triumph by Team Khurda |
| Cover Image | Image | Yes | taolu-action.webp |

#### Gallery â†’ Photos (Inside a Sub Gallery & Spotlight Carousel) â†’ Many

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Parent Album (Sub Gallery) | Choice: *(Pick from Albums list)* | Yes | 22nd Odisha State Championship 2026 |
| Photo Files | Multiple images | Yes | taolu-action.webp, hero-wushu.webp |
| Photo Title | Text | Yes | Jian Straight-Sword Aerial Kick |
| Event Name | Text | No | 22nd Odisha State Championship |
| Photo Date | Date | No | 05 December 2026 |
| Caption / Details | Long text | No | Khurda Junior Taolu gold medalist executing an aerial straight-sword sequence. |
| Show in Rotating Spotlight (`?`) | Yes/No | No | Yes |

#### Gallery â†’ Championship Videos â†’ Many

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Video Title | Text | Yes | Khurda Taolu Highlights â€” 22nd Odisha State Wushu Championship |
| Video Link (YouTube Embed) | Link | Yes | https://www.youtube.com/watch?v=example123 |
| Thumbnail Image | Image | Yes | taolu-action.webp |
| Duration | Text | No | 03:42 |
| Video Date | Date | Yes | 06 December 2026 |
| Description | Long text | No | Compiled highlight reel of Khurda's Gold medal Changquan, Jian Shu, and Nanquan routines. |
| Highlight Timestamps (`?`) | Long text | No | 0:18 â€” Junior Men's Jian Shu Aerial Sequence; 1:45 â€” Women's Changquan Finish |

---

### 7. Achievements Page *(Auto-Hiding State / National / International Levels)*

#### Achievements â†’ Page Hero Banner â†’ One

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Page Title | Text | Yes | Khurda District Achievements |
| Page Subtitle | Text | Yes | State, National, and International honours earned by Khurda athletes and squads. |
| Banner Background Image | Image | Yes | taolu-action.webp |

#### Achievements â†’ Achievement Records â†’ Many

> *(Note: The **State / National / International** summary counters and zero-count hiding calculate automatically from this list â€” no separate counter form is needed.)*

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Tournament Name | Text | Yes | 33rd Senior & Junior National Wushu Championship |
| Level | Choice: International / National / State | Yes | National |
| Age Group | Choice: Junior / Sub-Junior / Senior | Yes | Senior |
| Category | Choice: Individual / Team | Yes | Individual |
| Athlete or Team Name | Text | Yes | Payal Pattnaik |
| Event / Weight Class | Text | Yes | Senior Wingchun & Traditional Forms |
| Discipline | Choice: Taolu / Sanda / Taolu & Sanda | Yes | Taolu |
| Medal / Result | Choice: Gold / Silver / Bronze | Yes | Silver |
| Year | Number | Yes | 2026 |

---

### 8. Explore Dojos Page *(All Locations in List)*

#### Explore Dojos â†’ Page Hero Banner â†’ One

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Page Title | Text | Yes | Affiliated Training Centres & Dojos |
| Page Subtitle | Text | Yes | All Khurda district locations listed cleanly with coach, timings, disciplines, and direct map links. |
| Banner Background Image | Image | Yes | athlete-emerald.webp |

#### Explore Dojos â†’ Affiliated Dojos List â†’ Many

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Dojo / Centre Name | Text | Yes | Pumas Sports Complex â€” WAO & Khurda HQ Centre |
| Area / Block | Choice: Bhubaneswar / Khordha Town / Jatni / Balugaon / Other (`?`) | Yes | Bhubaneswar (Unit 6 Â· Ganga Nagar) |
| Head Coach Name | Text | Yes | Pradyumna Behera (SAI Diploma Topper & IWUF Judge) |
| Batch Timings | Text | Yes | Monâ€“Sat Â· 6:00â€“8:00 AM & 4:30â€“6:30 PM |
| Disciplines Offered | Choice: Taolu / Sanda / Both | Yes | Both |
| Age Group | Text | No | Ages 7â€“25 (Beginner to National Squad) |
| Contact Phone | Text | Yes | <District Phone Placeholder> |
| Full Address | Long text | Yes | Pumas Sports Complex, Road 4, Unit 6, Ganga Nagar, Bhubaneswar 751001 |
| Google Maps Link | Link | No | https://maps.google.com/?q=Pumas+Sports+Complex+Ganga+Nagar+Bhubaneswar |
| Dojo Photo | Image | No | hero-wushu.webp |

---

### 9. Association Members Page *(3-Tier Leadership Hierarchy Tree)*

#### Association Members â†’ Page Hero Banner â†’ One

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Page Title | Text | Yes | Association Leadership Hierarchy |
| Page Subtitle | Text | Yes | Executive committee, technical officials, and head coaches leading Khurda District Wushu. |
| Banner Background Image | Image | Yes | taolu-action.webp |

#### Association Members â†’ Leadership Hierarchy Members â†’ Many

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Full Name | Text | Yes | Mr. Manoj Shukla |
| Role / Designation | Text | Yes | District President (Wushu Association of Khurda) |
| Hierarchy Tier | Choice: Tier 1 Executive Head / Tier 2 Core Office Bearers / Tier 3 Technical & District Coordinators | Yes | Tier 1 Executive Head |
| Tenure / Roster Label | Text | No | Official WAO Roster |
| Location | Text | Yes | Unit 6, Ganga Nagar, Bhubaneswar |
| Credentials Summary | Text | No | Listed Official Â· Wushu Association of Orissa (wushuodisha.com) |
| Full Bio (Shown in Popup) | Long text | No | Serves as President of Wushu Association of Khurda under WAO, guiding district governance and championship infrastructure. |
| Portrait Photo (`?`) | Image | No | *(Optional; falls back to initials badge if empty)* |

---

### 10. Official Recognitions Page *(With Official Document Popup)*

#### Official Recognitions â†’ Page Hero Banner â†’ One

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Page Title | Text | Yes | Recognitions & Affiliation Documents |
| Page Subtitle | Text | Yes | Official state, national, and district sports recognitions. Click any card to inspect the official certificate document. |
| Banner Background Image | Image | Yes | athlete-crimson.webp |

#### Official Recognitions â†’ Recognition Cards & Documents â†’ Many

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Issuing Body / Organization | Text | Yes | Wushu Association of Orissa (WAO) |
| Recognition Status | Text | Yes | Official Affiliated District Unit |
| Registration / Reference No. | Text | Yes | WAO/DIST/KHD-01/2018 |
| Issued Date | Date | Yes | 12 April 2024 |
| Valid Until | Text | Yes | March 31, 2028 |
| Summary | Long text | Yes | Recognized as the sole official district Wushu governing body for Khurda District under WAO. |
| Authorized Signatory | Text | Yes | Secretary General, Wushu Association of Orissa |
| Scanned Certificate Image / PDF (`?`) | Image | No | wao-affiliation-certificate.webp |

---

### 11. FAQs Page

#### FAQs â†’ Page Hero Banner â†’ One

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Page Title | Text | Yes | Frequently Asked Questions |
| Page Subtitle | Text | Yes | Quick answers for parents, students, and coachesâ€”plus an option to submit any other question. |
| Banner Background Image | Image | Yes | athlete-emerald.webp |

#### FAQs â†’ Preset FAQs Accordion â†’ Many

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Question | Text | Yes | What is the minimum age to join a Wushu dojo in Khurda? |
| Answer | Long text | Yes | Most affiliated dojos in Bhubaneswar, Khordha Town, Jatni, and Balugaon accept beginners starting at age 6â€“7 in the Sub-Junior foundation batch. |
| Display Order (`?`) | Number | No | 1 |

#### FAQs â†’ Any Other Question Box â†’ One

> *(Visitor types their own question; no admin-edited Q&A rows here except optional heading/receiver email.)*

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Box Heading | Text | Yes | Didn't find what you were looking for? |
| Helper Text | Text | No | Type your question below and our Khurda HQ desk will respond or add it to our district FAQ. |
| Receiver Notification Email (`?`) | Text | Yes | wushuodisha@gmail.com |

---

### 12. Contact Us Page

#### Contact Us â†’ Page Hero Banner â†’ One

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Page Title | Text | Yes | Contact Khurda District Wushu HQ |
| Page Subtitle | Text | Yes | Reach association officials, ask to get your dojo featured, or locate our headquarters. |
| Banner Background Image | Image | Yes | taolu-action.webp |

#### Contact Us â†’ Inquiry Form & Topic Options â†’ Many *(Topics List)*

> *(Visitor fills Name, Phone/WhatsApp, Message, and picks a Topic. Admin configures the allowed Topic options below.)*

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Topic Option Label | Text | Yes | Get your dojo featured |
| Inquiry Receiver Email (`?`) | Text | Yes | wushuodisha@gmail.com |

#### Contact Us â†’ HQ Contact Channels & Google Map â†’ One

| Field | Type | Required | Example |
| :--- | :--- | :--- | :--- |
| Khurda HQ / Training Address | Long text | Yes | Pumas Sports Complex, Road 4, Unit 6, Ganga Nagar, Bhubaneswar, Odisha 751001 |
| State Office Address | Long text | No | B-2/4, Kharvel Nagar, Unit-3, Bhubaneswar, Odisha 751001 |
| Contact Phone | Text | No | <District Phone Placeholder> |
| WhatsApp Number | Text | No | <District Phone Placeholder> |
| Official Email | Text | No | wushuodisha@gmail.com |
| Office Hours | Text | No | Monâ€“Sat, 9 AM â€“ 6 PM |
| Google Maps Pin Label | Text | No | Pumas Sports Complex, Unit 6, Ganga Nagar, Bhubaneswar |
| Google Maps Embed / Share Link | Link | No | https://maps.google.com/?q=Ganga+Nagar+Unit+6+Bhubaneswar |
| Show Office Address | Yes/No | Yes | Yes |
| Show Phone | Yes/No | Yes | Yes |
| Show WhatsApp | Yes/No | Yes | Yes |
| Show Email | Yes/No | Yes | Yes |
| Show Google Map | Yes/No | Yes | Yes |

---

## Pre-Submission Checklist (From Homework Sheet)

- [x] Every page and every section from your design is covered (Global Chrome + all 11 routes, in exact visual order)
- [x] Each section clearly says **One** or **Many**
- [x] Every field has a **Type** (using exact sheet types), **Required** (`Yes`/`No`), and a realistic **Khurda example**
- [x] No system-filled fields (`createdAt`, `updatedAt`, `createdBy`, `id`, etc.)
- [x] Uncertain fields marked with **`?`** to finalize in Thursday's 9:30 PM Google Meet
- [ ] Complete **Task 1** after reviewing teammates' designs and share the link in the group before **Thursday 10 Dec, 9:30 PM**
