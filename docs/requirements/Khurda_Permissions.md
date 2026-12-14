# KHURDA DISTRICT WUSHU ASSOCIATION

**WEBSITE ADMIN – PERMISSION TABLE**  
ADMINISTRATOR ACCESS / CONTENT MANAGEMENT · ODISHA STATE HQ HUB


## 1. PERMISSIONS AND ROLES

A permission is one single action a user is allowed to perform in the admin panel — for example, creating a news story (news.articles.create) or deleting an outdated dojo (dojos.list.delete). A role is a named collection of permissions stored as data so future staff roles (such as a media volunteer) can be assigned without changing code.


## 2. PERMISSION ACTIONS AND CLASSIFICATION RULES

| ACTION | MEANING |
| :--- | :--- |
| View | See items in the admin panel. |
| Create | Add a new item. |
| Edit | Change an item that already exists. |
| Hide / Show | Remove an item from the public website without deleting it, or make it visible again. |
| Delete | Permanently remove an item. |

| CLASSIFICATION | PERMISSIONS | RULE |
| :--- | :--- | :--- |
| One | View, Edit | A single content block; there is nothing to add or delete. |
| Many | View, Create, Edit, Hide / Show, Delete | A collection that can contain multiple records. |
| Sent by visitors | View, Delete | Visitors create the content. Admins do not edit what a visitor wrote. |
| Navbar menu | View | Menu pages and labels are fixed; admins can view the navbar menu structure but cannot add, rename, or remove pages. |
| Look and settings | Platform Admin only | Association Admin cannot change theme colours, layout, or White Strip position. |


## 3. PERMISSION-NAMING CONVENTION & PAGE-BY-PAGE TABLES

Naming & Inheritance Rule: All permission codes use lowercase page.section.action (or section.action where shared) with no spaces (e.g., gallery.albums.view, news.articles.create, events.subevents.edit, dojos.list.delete, about.testimonials.hide). A Home Page preview that only retrieves information from another page does not receive separate permissions — it uses the permissions of its original content section. Detail popups open content from their parent record and do not need separate permissions.


### A. HOME PAGE

| PAGE / SECTION | ONE OR MANY | PERMISSIONS | ASSOCIATION ADMIN GETS IT? | WHY (ONLY IF NO) |
| :--- | :--- | :--- | :--- | :--- |
| Hero section | One | home.hero.view · home.hero.edit | Yes | — |
| Revolving live updates ticker & urgent notice bar settings | One | home.ticker.view · home.ticker.edit | Yes | — |
| Athletes number track (shared with B. About Us Page) | Many | stats.view · stats.create · stats.editstats.hide · stats.delete | Yes | — |
| Section preview settings (headings, card counts, Governance/Support shortcuts, visibility, empty states) | One | home.previews.view · home.previews.edit | Yes | — |
| Latest News preview | Many | news.articles.view · news.articles.createnews.articles.edit · news.articles.hidenews.articles.delete(retrieves from C. News Page — no separate Home permission) | Yes | — |
| Upcoming Events preview | Many | events.list.view · events.list.createevents.list.edit · events.list.hideevents.list.delete(retrieves from D. Events Page — no separate Home permission) | Yes | — |
| Gallery spotlight & highlight preview | Many | gallery.albums.view · gallery.albums.creategallery.albums.edit · gallery.albums.hidegallery.albums.delete &gallery.photos.view · gallery.photos.creategallery.photos.edit · gallery.photos.hidegallery.photos.delete &gallery.videos.view · gallery.videos.creategallery.videos.edit · gallery.videos.hidegallery.videos.delete(retrieves from E. Gallery Page — no separate Home permission) | Yes | — |
| Achievements preview | Many | achievements.records.viewachievements.records.createachievements.records.editachievements.records.hideachievements.records.delete(retrieves from F. Achievements Page — no separate Home permission) | Yes | — |
| Explore Dojos preview | Many | dojos.list.view · dojos.list.createdojos.list.edit · dojos.list.hidedojos.list.delete(retrieves from G. Explore Dojos Page — no separate Home permission) | Yes | — |


### B. ABOUT US PAGE

| PAGE / SECTION | ONE OR MANY | PERMISSIONS | ASSOCIATION ADMIN GETS IT? | WHY (ONLY IF NO) |
| :--- | :--- | :--- | :--- | :--- |
| Page hero banner, Our Story & Vision & Mission | One | about.story.view · about.story.edit | Yes | — |
| Athletes number track (beside Our Story) | Many | stats.view · stats.create · stats.editstats.hide · stats.delete(shared with A. Home Page) | Yes | — |
| Our core values | Many | about.values.view · about.values.createabout.values.edit · about.values.hideabout.values.delete | Yes | — |
| Testimonials (with privacy consent recorded) | Many | about.testimonials.viewabout.testimonials.createabout.testimonials.editabout.testimonials.hideabout.testimonials.delete | Yes | — |


### C. NEWS & ANNOUNCEMENTS PAGE

| PAGE / SECTION | ONE OR MANY | PERMISSIONS | ASSOCIATION ADMIN GETS IT? | WHY (ONLY IF NO) |
| :--- | :--- | :--- | :--- | :--- |
| Segment 1: Announcements & circulars (including circular details popup) | Many | news.announcements.viewnews.announcements.createnews.announcements.editnews.announcements.hidenews.announcements.delete | Yes | — |
| Segment 2: District news stories (no News Category field; includes story popup) | Many | news.articles.view · news.articles.createnews.articles.edit · news.articles.hidenews.articles.delete | Yes | — |


### D. EVENTS PAGE

| PAGE / SECTION | ONE OR MANY | PERMISSIONS | ASSOCIATION ADMIN GETS IT? | WHY (ONLY IF NO) |
| :--- | :--- | :--- | :--- | :--- |
| Events, camps & other activities cards (no Trials/Workshops; includes circular popup & upcoming events calendar) | Many | events.list.view · events.list.createevents.list.edit · events.list.hideevents.list.delete | Yes | — |
| Sub-events (schedule & divisions inside an event) | Many per parent event | events.subevents.viewevents.subevents.createevents.subevents.edit · events.subevents.hideevents.subevents.delete | Yes | — |


### E. GALLERY PAGE

| PAGE / SECTION | ONE OR MANY | PERMISSIONS | ASSOCIATION ADMIN GETS IT? | WHY (ONLY IF NO) |
| :--- | :--- | :--- | :--- | :--- |
| Photo albums / sub-galleries | Many | gallery.albums.view · gallery.albums.creategallery.albums.edit · gallery.albums.hidegallery.albums.delete | Yes | — |
| Photos (spotlight carousel & optional album grouping) | Many | gallery.photos.view · gallery.photos.creategallery.photos.edit · gallery.photos.hidegallery.photos.delete | Yes | — |
| Championship videos | Many | gallery.videos.view · gallery.videos.creategallery.videos.edit · gallery.videos.hidegallery.videos.delete | Yes | — |


### F. ACHIEVEMENTS PAGE

| PAGE / SECTION | ONE OR MANY | PERMISSIONS | ASSOCIATION ADMIN GETS IT? | WHY (ONLY IF NO) |
| :--- | :--- | :--- | :--- | :--- |
| Achievement records / Medal Archive table (International, National, State only + Weight Category) | Many | achievements.records.viewachievements.records.createachievements.records.editachievements.records.hideachievements.records.delete | Yes | — |
| Medal archive display settings | One | achievements.settings.viewachievements.settings.edit | Yes | — |


### G. EXPLORE DOJOS PAGE

| PAGE / SECTION | ONE OR MANY | PERMISSIONS | ASSOCIATION ADMIN GETS IT? | WHY (ONLY IF NO) |
| :--- | :--- | :--- | :--- | :--- |
| Affiliated dojos directory list (Bhubaneswar, Khordha Town, Jatni, Balugaon; includes details popup) | Many | dojos.list.view · dojos.list.createdojos.list.edit · dojos.list.hidedojos.list.delete | Yes | — |
| Dojo location / area dropdown options | Many | dojos.locations.view · dojos.locations.createdojos.locations.edit · dojos.locations.hidedojos.locations.delete | Yes | — |


### H. ASSOCIATION MEMBERS PAGE

| PAGE / SECTION | ONE OR MANY | PERMISSIONS | ASSOCIATION ADMIN GETS IT? | WHY (ONLY IF NO) |
| :--- | :--- | :--- | :--- | :--- |
| Leadership hierarchy members (inbuilt 3-tier org format — admin fills name & profile details; includes bio popup) | Many | members.list.view · members.list.createmembers.list.edit · members.list.hidemembers.list.delete | Yes | — |


### I. OFFICIAL RECOGNITIONS PAGE

| PAGE / SECTION | ONE OR MANY | PERMISSIONS | ASSOCIATION ADMIN GETS IT? | WHY (ONLY IF NO) |
| :--- | :--- | :--- | :--- | :--- |
| Recognition cards & official documents (Valid Until auto-calculated; includes certificate popup) | Many | recognitions.docs.viewrecognitions.docs.createrecognitions.docs.editrecognitions.docs.hiderecognitions.docs.delete | Yes | — |


### J. FAQs PAGE

| PAGE / SECTION | ONE OR MANY | PERMISSIONS | ASSOCIATION ADMIN GETS IT? | WHY (ONLY IF NO) |
| :--- | :--- | :--- | :--- | :--- |
| Preset FAQs accordion | Many | faqs.presets.view · faqs.presets.createfaqs.presets.edit · faqs.presets.hidefaqs.presets.delete | Yes | — |
| Any Other Question form settings & privacy notice | One | faqs.askform.view · faqs.askform.edit | Yes | — |
| Visitor-submitted questions | Sent by visitors | faqs.questions.view · faqs.questions.delete | Yes | — |


### K. CONTACT US PAGE

| PAGE / SECTION | ONE OR MANY | PERMISSIONS | ASSOCIATION ADMIN GETS IT? | WHY (ONLY IF NO) |
| :--- | :--- | :--- | :--- | :--- |
| Public HQ details, timings & Google Map (contact information displayed on page) | One | contact.channels.view · contact.channels.edit | Yes | — |
| Contact form labels, privacy notice & receiver settings (how the form works) | One | contact.form.view · contact.form.edit | Yes | — |
| Enquiry form topic options (including 'Get your dojo featured') | Many | contact.topics.view · contact.topics.createcontact.topics.edit · contact.topics.hidecontact.topics.delete | Yes | — |
| Visitor enquiry submissions | Sent by visitors | contact.messages.viewcontact.messages.delete | Yes | — |


### L. GLOBAL WEBSITE ELEMENTS

| PAGE / SECTION | ONE OR MANY | PERMISSIONS | ASSOCIATION ADMIN GETS IT? | WHY (ONLY IF NO) |
| :--- | :--- | :--- | :--- | :--- |
| Association name & official crest logo | One | global.identity.view · global.identity.edit | Yes | — |
| Navbar menu labels & structure | Navbar menu | global.navbar.view | Yes | — |
| Official affiliations & sponsors logos (White Part — 10 real federation emblems) | Many | global.partners.view · global.partners.createglobal.partners.edit · global.partners.hideglobal.partners.delete | Yes | — |
| Footer content | One | global.footer.view · global.footer.edit | Yes | — |
| White Strip position & visitor chrome settings | Settings | global.look.edit | No | Only the Platform Admin sets White Strip placement (Top/Bottom/Hidden) and visitor chrome toggles with the district. |
| Theme settings (Brand Crimson/Gold, Dark & Warm Ivory canvas) | Settings | global.look.edit | No | Theme colours and visual layout are controlled by the Platform Admin. The visitor-facing Dark/Light theme switch is a public website control, not a CMS permission. |


## 4. ROLE-BASED PERMISSION RESTRICTIONS (DISTRICT STAFF EXAMPLES)

| ROLE / DEPARTMENT | SUGGESTED PERMISSION SCOPE | RESTRICTIONS AND REASONS |
| :--- | :--- | :--- |
| Secretary / Association Admin | Full district content access across: home.hero, home.ticker, stats, home.previews, about.story, about.values, about.testimonials, news.announcements, news.articles, events.list, events.subevents, gallery.albums, gallery.photos, gallery.videos, achievements.records, achievements.settings, dojos.list, dojos.locations, members.list, recognitions.docs, faqs.presets, faqs.askform, faqs.questions, contact.channels, contact.form, contact.topics, contact.messages, global.identity, global.navbar.view, global.partners, global.footer. | Do not assign global.look.edit or navbar edit rights. Theme tokens, layout structure, navbar labels, and White Strip settings remain Platform Admin only. Access is restricted strictly to the Khurda District HQ website. |
| Official Information & Records | about.story.view/edit; stats.view/create/edit/hide; members.list.view/create/edit/hide/delete; achievements.records.view/create/edit/hide/delete; recognitions.docs.view/create/edit/hide/delete; achievements.settings.view/edit; contact.channels.view/edit; global.footer.view/edit. | Do not assign global.look.edit or navbar page-creation/removal rights. Navbar pages are fixed; this role maintains verified official records, leadership hierarchy, and WAO recognition documents. |
| Media & Communications | home.ticker.view/edit; news.articles.view/create/edit/hide/delete; news.announcements.view/create/edit/hide/delete; gallery.albums.view/create/edit/hide/delete; gallery.photos.view/create/edit/hide/delete; gallery.videos.view/create/edit/hide/delete; global.partners.view/create/edit/hide/delete. | Do not assign members.list.edit/delete, dojos.list.delete, achievements.records.delete, or global.look.edit. Focuses on publishing match reports, gallery albums, spotlight photos, videos, and sponsor logos without altering governance or medal records. |
| Events & Competition Coordinator | events.list.view/create/edit/hide/delete; events.subevents.view/create/edit/hide/delete; achievements.records.view/create/edit (or view-only if scores verified separately); dojos.list.view; members.list.view. | Do not assign dojos.list.delete, members.list.delete, recognitions.docs.delete, or global.look.edit by default. Tournament operations do not require removing affiliated centres or altering executive committees. |
| Dojo & Training Centre Coordinator | dojos.list.view/create/edit/hide/delete; dojos.locations.view/create/edit/hide/delete; about.values.view/edit; stats.view; members.list.view as needed. | Do not assign members.list.edit/delete, achievements.records.delete, recognitions.docs.delete, or global.look.edit by default. Scope stays limited to maintaining affiliated Khurda dojo directories, location dropdowns, schedules, and Google Map links. |
| Coach | dojos.list.view; dojos.locations.view; members.list.view; achievements.records.view; events.list.view; events.subevents.view; news.announcements.view; news.articles.view (read-only reference across competition and dojo schedules). | Do not assign dojos.list.delete, members.list.edit/delete, recognitions.docs.*, or achievements.records.delete. Coaches consult schedules and athlete medal archives without modifying permanent association records. |
| Office & Enquiry Support | contact.channels.view; contact.topics.view; contact.messages.view; faqs.questions.view; faqs.presets.view/create/edit/hide; news.announcements.view. | Do not assign contact.messages.delete or faqs.questions.delete by default, and do not assign members.list.delete, dojos.list.delete, achievements.records.delete, or global.look.edit. Staff respond to enquiries and publish FAQ answers without editing visitor-written messages or deleting records. |
| Office Helper | Selected view permissions for news.announcements.view, news.articles.view, events.list.view, dojos.list.view, faqs.presets.view, contact.channels.view, with edit/create granted only on specifically assigned routine collections. | Do not assign achievements.records.delete, members.list.delete, dojos.list.delete, recognitions.docs.delete, contact.messages.delete, or global.look.edit. Keeps permanent deletion of official records and site appearance protected. |
