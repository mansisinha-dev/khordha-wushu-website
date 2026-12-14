# Conflicts & Open Decisions Log

Tracks resolved design questions and remaining confirmations needed from the association:

| Topic | Source & Current State | Pending Confirmation |
| --- | --- | --- |
| **WAO State Contacts & Addresses** | Sourced from `https://wushuodisha.com/contact-wao` (checked `13 Dec 2026`): `wushuodisha@gmail.com`, `+91-9437032264`, `+91-9937009677`, `Pumas Sports Complex, Rd 4, Unit 6, Ganga Nagar`, `B-2/4, Kharvel Nagar, Unit-3`, `AL-117, Phase-1, Bhimatangi` | Confirm with Aditya / association whether Khurda District shares these or has separate district desk numbers/email |
| **District English Spelling** | Repo URL/slug uses `khordha`, page copy uses `Khurda` | Confirm official spelling (`Khordha` vs `Khurda`) with Aditya & WAO/District Association |
| **Affiliated Logos Strip** | Displays only `WAO` & `WAI`; unused federation/ministry logo files removed from `public/assets/` | Confirm permission before adding `OOA`, `OSYS`, `SAI`, `MYAS`, `IOA`, `IOC`, `WFA`, or `IWUF` back from Git history |
| **Registration Docs & Recognitions** | Recognitions page shows WAO/WAI references as pending confirmation with no mock reg numbers | Await official scans/registration details from association |
| **District Dojos, Officials & Stats** | Sample dojos, officials, stats, news, events, achievements & testimonials carry `sample: true` | Replace sample placeholders with verified Khurda unit records |
| **Highlight Videos** | `videoUrl` fields are empty and show `"Video coming soon"` without fake play controls | Add verified `https://youtube.com/...` / `youtu.be/...` links once provided |
| **Visitor Forms** | Contact & FAQ forms show an upfront `"Preview only"` notice without clearing visitor text | Wire `POST /api/enquiries` cleanly in Milestone 2 via `services/enquiryService.js` |
