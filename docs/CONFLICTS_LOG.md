# Conflicts & Open Decisions Log

Tracks resolved design questions and remaining confirmations needed from the association:

| Topic | Current State | Pending Confirmation |
| --- | --- | --- |
| **District English Spelling** | Repo URL/slug uses `khordha`, page copy uses `Khurda` | Confirm official spelling (`Khordha` vs `Khurda`) with Aditya & WAO/District Association |
| **Affiliated Logos Strip** | Displays only `WAO` & `WAI` (`PARTNERS`) | Confirm permission before adding `OOA`, `OSYS`, `SAI`, `MYAS`, `IOA`, `IOC`, `WFA`, or `IWUF` |
| **Official Registration Docs** | Recognitions page shows confirmed WAO/WAI links without mock reg numbers | Await official scans/registration details from association |
| **District Desk Phone & Dojos** | Only confirmed WAO state numbers appear in `siteConfig.js`; sample dojos marked `sample: true` | Replace sample placeholders with verified Khurda unit addresses, coaches & numbers |
| **Highlight Videos** | `videoUrl` fields are empty and show `"Video coming soon"` without fake play controls | Add verified `https://youtube.com/...` / `youtu.be/...` links once provided |
| **Visitor Forms** | Contact & FAQ forms display a `"Preview only"` notice without clearing visitor text | Wire `POST /api/enquiries` cleanly in Milestone 2 via `services/enquiryService.js` |
