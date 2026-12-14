# Flanr — Software Requirements Specification

| Field | Value |
|---|---|
| Document | Software Requirements Specification (SRS) |
| Product | Flanr |
| Version | 0.53 |
| Status | Draft |
| Author | Andrii Malyshkin |
| Date | 2026-12-14 |
| Source documents | CONCEPT.md |

## Revision history

| Version | Date | Author | Changes |
|---|---|---|---|
| 0.1 | 2026-11-09 | A. Malyshkin | Initial template |
| 0.2 | 2026-11-09 | A. Malyshkin | First full draft based on the concept document |
| 0.3 | 2026-11-10 | A. Malyshkin | Lived-in cities, rating colour scale, monthly city data import, staged rollout, product renamed to Flanr |
| 0.4 | 2026-11-10 | A. Malyshkin | Resolved OI-002 (Geoapify localities extract) and OI-003 (settlements without a boundary are imported as points) |
| 0.5 | 2026-11-10 | A. Malyshkin | OI-002 revised: Geofabrik OSM extracts instead of Geoapify localities |
| 0.6 | 2026-11-11 | A. Malyshkin | Cities that are part of a municipality (BR-001, BR-017, Municipality entity), population made optional, external map links (FR-CITY-009), city districts for later (FR-CITY-010), OI-020 and OI-021 |
| 0.7 | 2026-11-11 | A. Malyshkin | First-level region made optional for countries without regions (Monaco, Vatican City); the capital of a country is always a city (BR-001) |
| 0.8 | 2026-11-12 | A. Malyshkin | Resolved OI-005 (a rating is deleted with the last visit, BR-005), OI-007 (suggested rating rounds halves up, BR-007), OI-010 (username rules, FR-PROF-001) and OI-019 (lived-in periods, BR-016) |
| 0.9 | 2026-11-13 | A. Malyshkin | FR-LIST-001 brought in line with BR-004: the Visited list also has the lived-in cities |
| 0.10 | 2026-11-13 | A. Malyshkin | Visibility of the two default lists stored as two user settings (FR-LIST-005, User entity); username and display name are managed in Flanr, the avatar comes from the Clerk account (FR-PROF-001, FR-PROF-002) |
| 0.11 | 2026-11-13 | A. Malyshkin | Resolved OI-011: the user sets the minimum number of ratings when sorting or filtering by community rating, 10 by default (FR-SRCH-003) |
| 0.12 | 2026-11-14 | A. Malyshkin | Public custom lists stay visible and findable when the profile is private (FR-PRIV-001, FR-PRIV-003, FR-LIST-005, FR-LIST-006) |
| 0.13 | 2026-11-16 | A. Malyshkin | One privacy setting: the profile's visibility also decides the visibility of the default lists and of everything that follows from visits; the two list settings of 0.10 are removed (FR-PRIV-001, FR-LIST-005, FR-PROF-004, FR-MAP-007, User entity). A private profile shows its avatar and bio. Following instead of friendship for R2, with requests for private profiles (FR-SOC, OI-001, OI-012). Text reviews show their author (FR-RATE-008) |
| 0.14 | 2026-11-16 | A. Malyshkin | Search engine optimisation (NFR-SEO), OI-022 for the population threshold of indexed cities |
| 0.15 | 2026-11-17 | A. Malyshkin | Tentative decision on OI-008: the trip calendar covers only the period in which every visit has a day (FR-STAT-003). Resolved OI-022: cities from 50,000 people are indexed, plus a hand-picked list (NFR-SEO-006). OI-017 leans towards a Hetzner VPS. Resolved OI-021: OpenStreetMap settlement points are kept as they are |
| 0.16 | 2026-11-17 | A. Malyshkin | Lived-in cities and the number of visits are part of the travel record that a public profile shows; which lived-in city is the current one is shown only as the home location, when the user shows it (BR-016, FR-PROF-003, FR-PROF-004) |
| 0.17 | 2026-11-18 | A. Malyshkin | Map-first interface: a landing page leads to the map as the main screen, a city opens in a side panel that can expand to the full city page, and a left panel holds the user's lists and statistics (§6.1, FR-MAP-008). Cities are selected by their names drawn by Flanr; markers for all cities are optional (FR-MAP-003). Selecting a city opens the city panel (FR-MAP-004). In the population mode larger markers cover smaller ones; the value of the mode can be shown inside the markers (FR-MAP-005) |
| 0.18 | 2026-11-21 | A. Malyshkin | Adding cities to a custom list by rules: country, regions, settlement types, population range and sorting, with a preview (FR-LIST-008, R2). Suggested rules from the cities of a list or from the Visited and Planned lists (FR-LIST-009, Later). OI-023 and OI-024 |
| 0.19 | 2026-11-24 | A. Malyshkin | Lived-in cities are marked with a house; the population mode has a class below 5,000 people (FR-MAP-005). The map settings are a button at the top right that opens a popup, with an option to show the boundaries of all visited cities (§6.1). Satellite imagery from Sentinel-2 cloudless until Mapbox's is available (§6.3, NFR-LIC-001) |
| 0.20 | 2026-11-26 | A. Malyshkin | The user can switch the map between the globe and a flat view (FR-MAP-002, §6.1). The criteria of the community rating are folded in the city panel (§6.1). Zoomed out, only capitals and large cities have names, sized by population and capital status, each with a dot (FR-MAP-003). The trip calendar left the left panel; its place is OI-025 (FR-MAP-008, §6.1) |
| 0.21 | 2026-11-29 | A. Malyshkin | Notes of list entries and of planned cities in plain text or Markdown, with links that open in Flanr or in the map service (FR-LIST-010, R2). Connecting the user's own AI assistant instead of a built-in chat (FR-AI-001…002, Later). OI-026 and OI-027 |
| 0.22 | 2026-12-01 | A. Malyshkin | On small screens the map has a search bar across the top and an account screen with the lists and the theme instead of the left panel, and the city panel takes at most half of the screen (FR-MAP-008); a compass turns the map back to north up; a selected city is moved into the part of the map that the city panel leaves free (§6.1) |
| 0.23 | 2026-12-02 | A. Malyshkin | Rated markers have a white ring and a white value whatever their colour (FR-MAP-005) |
| 0.24 | 2026-12-04 | A. Malyshkin | Small markers in the map settings: every marker one small dot of the same size, without a value (FR-MAP-005, §6.1) |
| 0.25 | 2026-12-05 | A. Malyshkin | The base map shows the boundaries of first-level regions and, closer in, thin pale outlines of municipalities; zoomed out to countries its roads are thinner (FR-MAP-001) |
| 0.26 | 2026-12-06 | A. Malyshkin | The rating legend no longer has a line for unrated cities; they keep their neutral colour (FR-MAP-005). On small screens the city panel is a sheet that can be dragged up and down and fills the screen in place from 90% of it; the city page has a back button to the map (FR-MAP-004, §6.1). An icon opens the links of a city to copy (FR-CITY-011) |
| 0.27 | 2026-12-07 | A. Malyshkin | On wide screens the map has the search bar at the top left after the button for the left panel; the account menu moved to the top right above the map settings, and the theme to the bottom of the left panel (§6.1) |
| 0.28 | 2026-12-07 | A. Malyshkin | The population mode has nine classes, from near white below 5,000 people to near black from 10 million (FR-MAP-005). The search results on the map keep the link to all results in view |
| 0.29 | 2026-12-07 | A. Malyshkin | A right click on a city shows a short card with its type, place, name and capital status (§6.1) |
| 0.30 | 2026-12-07 | A. Malyshkin | A selected city is fitted clear of the search bar and the other bars and buttons over the map, not only of the city panel (§6.1) |
| 0.31 | 2026-12-07 | A. Malyshkin | The map settings have a main switch for the visited cities and switches instead of checkboxes; the planned cities left the map workspace for a view of their own (§6.1) |
| 0.32 | 2026-12-07 | A. Malyshkin | A city's boundary can be outlined from the zoom at which it is larger than a marker on the screen (FR-MAP-003) |
| 0.33 | 2026-12-07 | A. Malyshkin | The legend in the map settings folds, remembered in the browser (§6.1) |
| 0.34 | 2026-12-07 | A. Malyshkin | A city's boundary can be outlined from the zoom at which it is larger than the smallest marker, not than a usual one (FR-MAP-003) |
| 0.35 | 2026-12-07 | A. Malyshkin | The left panel leads to everything in Flanr, with what is not built yet marked as coming; the custom lists open inside it; the account is at its bottom; the account screen of phones has the same navigation (FR-MAP-008, §6.1). Separate themes for the interface and the map are an open issue (OI-028) |
| 0.36 | 2026-12-07 | A. Malyshkin | The planned cities are back on the map, shown with the eye beside the Planned list (FR-MAP-006, §6.1) |
| 0.37 | 2026-12-07 | A. Malyshkin | The map has a theme of its own in the map settings, apart from the interface's theme, with an info note beside the theme in the left panel; resolves OI-028 (§6.1) |
| 0.38 | 2026-12-07 | A. Malyshkin | On wide screens the account menu opens beside the left panel from the account at its bottom, and the map has no account button at the top any more; each option of the map settings has an info note (§6.1) |
| 0.39 | 2026-12-07 | A. Malyshkin | The map's own theme becomes its light (dawn, day, dusk, night) and its colours (default, faded, monochrome), all that the base map's Standard style offers; the theme as the system is goes. The left panel gets a cross that closes it (§6.1) |
| 0.40 | 2026-12-07 | A. Malyshkin | FR-MAP-009 added: a custom look of the map beyond its light and colours, for later (Concept §Map and statistics) |
| 0.41 | 2026-12-07 | A. Malyshkin | The map settings are two buttons: the cities on the map, and the map's look, which stays the same whatever the map shows (§6.1) |
| 0.42 | 2026-12-07 | A. Malyshkin | Flags and coats of arms of cities from Wikidata with their files on Wikimedia Commons, with placeholders where there is none or no right to show it (FR-CITY-012). Which Commons licences Flanr shows, and how (BR-018) |
| 0.43 | 2026-12-08 | A. Malyshkin | A new city panel: the coat of arms, the flag and the community rating beside the name, the facts as tiles, the user's own city with tiles for their rating, lived-in mark and lists, the links as chips, and the sources of the flag and coat of arms at the bottom (§6.1) |
| 0.44 | 2026-12-08 | A. Malyshkin | A third default list, the Wishlist, for cities the user dreams of rather than plans: a city is in at most one of Visited, Planned and Wishlist, and moves between Planned and the Wishlist in one action (BR-004, FR-LIST-001, FR-LIST-011). Wishlist cities are on the map with a heart, shown with the eye beside the Wishlist; adding a city to a hidden list on the map shows the list (FR-MAP-006, §6.1) |
| 0.45 | 2026-12-08 | A. Malyshkin | Mapbox's own satellite imagery replaces Sentinel-2 cloudless (§6.3, NFR-LIC-001). A guest who tries something that needs an account goes straight to the sign-in page, without a dialog (FR-AUTH-002) |
| 0.46 | 2026-12-08 | A. Malyshkin | A lived-in city takes no new visits; the city page does not offer logging one (BR-016, FR-VIS-001) |
| 0.47 | 2026-12-11 | A. Malyshkin | The card of a city on the map also shows when the pointer rests on the city for about a second, and has the city's coat of arms and flag where there are pictures of them (§6.1) |
| 0.48 | 2026-12-11 | A. Malyshkin | On small screens a bottom bar with three tabs, as on common map services: Map, Saved and Profile. For now Saved and Profile do nothing for a signed-in user, and a guest's go to the sign-in page; the account stays in the search bar's account button. OI-029 (FR-MAP-008, §6.1) |
| 0.49 | 2026-12-11 | A. Malyshkin | The map settings lose their main switch for the visited cities: the eye beside the Visited list shows and hides them (§6.1). The theme button in the header of the landing page switches to the other theme in one click (§6.1) |
| 0.50 | 2026-12-11 | A. Malyshkin | In the city panel the actions and the community rating share their row in halves (§6.1) |
| 0.51 | 2026-12-11 | A. Malyshkin | Open issues on following in the MVP (OI-030) and on what the countries and regions screen shows (OI-031); OI-025 also asks where the summary statistics are shown |
| 0.52 | 2026-12-12 | A. Malyshkin | The interface gets a dark grey theme, and the dark theme becomes pure black, for OLED screens. The theme in the left panel is one button that switches between light and dark, as on the landing page, and a second that opens every theme: in a dialog on wide screens, as a page of the account screen on phones. The account screen is larger, for a finger (§6.1) |
| 0.53 | 2026-12-14 | A. Malyshkin | A statistics page of each profile, opened from the left panel, shows the statistics over a period the user chooses: all time or any run of months, picked on a ruler of the dated visits and stepped by its own length (FR-STAT-007, §6.1). A visit counts in a period only when its whole date lies in it. Resolves OI-025: the summary and the trip calendar are on that page, and the calendar ends on the user's own today (FR-STAT-003). Pointing at a day of the calendar shows its date and the number of its cities (FR-STAT-003). The page has tabs for an overview and for tables of all the period's cities and countries; the city table is searched, filtered and sorted, and the journal's months fold open (FR-STAT-007). The statistics by region come later (OI-031) |

---

## 0. Document conventions

### 0.1 Structure

This document follows the structure of ISO/IEC/IEEE 29148 (Software Requirements Specification), the successor of IEEE 830. Functional requirements are grouped by feature area.

### 0.2 Requirement keywords

The keywords **MUST**, **MUST NOT**, **SHOULD**, **SHOULD NOT** and **MAY** are to be interpreted as described in RFC 2119.

### 0.3 Requirement identifiers

| Type | Format | Example |
|---|---|---|
| Functional requirement | `FR-<AREA>-<NNN>` | `FR-VIS-001` |
| Non-functional requirement | `NFR-<AREA>-<NNN>` | `NFR-SEC-001` |
| Business rule | `BR-<NNN>` | `BR-003` |
| Constraint | `CON-<NNN>` | `CON-001` |
| Open issue | `OI-<NNN>` | `OI-007` |

IDs are never reused. A removed requirement keeps its ID with status `Deprecated`.

### 0.4 Priority

| Priority | Meaning |
|---|---|
| Must | Required for the release it is assigned to |
| Should | Important, may be moved to the next release |
| Could | Nice to have |
| Won't (now) | Explicitly out of scope for now, kept for reference |

### 0.5 Release

| Release | Meaning |
|---|---|
| MVP | First usable web version |
| R2 | Next release after MVP: social features, photos, moderation |
| Later | Not scheduled |

### 0.6 Status

`Draft` → `Agreed` → `Implemented` → `Verified`, or `Deprecated`.

### 0.7 Requirement template

Every requirement is written in the following form:

> #### FR-XXX-000 — Short title
> **Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Section
>
> **Description.** One requirement per item, written with an RFC 2119 keyword.
>
> **Rationale.** Why the requirement exists. *(optional)*
>
> **Acceptance criteria.**
> 1. Given …, when …, then ….
>
> **Related.** IDs of related requirements, business rules or open issues. *(optional)*

Acceptance criteria are mandatory for requirements assigned to the MVP. Requirements for R2 and Later receive acceptance criteria when they are scheduled.

---

## 1. Introduction

### 1.1 Purpose

This document specifies the requirements for Flanr. It is the reference for design, implementation and testing, and the basis for the diploma documentation, which is written separately in the university's required format.

### 1.2 Scope

Flanr is a web application, with a mobile application planned later, for tracking and rating visited settlements. Users log visits to cities, rate cities by several criteria, organise cities into lists, explore their travel history on a world map and in statistics, and see the ratings and activity of other users.

Flanr does not sell or book travel itself. It may show affiliate offers from third-party travel services.

This version covers the web application and the backend API. The mobile application is out of scope for this version except where the API must support it.

### 1.3 Definitions, acronyms and abbreviations

| Term | Definition |
|---|---|
| City | Any settlement known to Flanr, regardless of size or legal status: a city, town, village or hamlet. A part of another settlement (a district, suburb or borough) is not a city. See BR-001. |
| Settlement type | Classification of a city as city, town, village or hamlet, as provided by the data source. |
| Visit | A record that a user has been to a city once. What counts as a visit is decided by the user. See BR-011. |
| Visit date | The date of a visit, with a precision of day, month or year. |
| Approximate date | A visit date with month or year precision. |
| Lived-in city | A city the user marks as one they live in now or lived in before. What counts as having lived somewhere is decided by the user. See BR-016. |
| Undated visit | A visit without a date. Allowed only for visits that took place before the user's registration date. See BR-002. |
| Registration date | The date on which the user created their account. |
| Criterion | An aspect of a city that can be rated separately, for example architecture or public transport. |
| Subjective rating | The user's overall rating of a city, set directly by the user. It is the user's main rating of the city. |
| Criteria average | The arithmetic mean of the criteria a user has rated for a city. |
| Community rating | The arithmetic mean of all users' subjective ratings of a city. |
| Default list | One of the three lists every user has: Visited, Planned and the Wishlist. |
| Custom list | A list of cities created by a user. |
| Place | A point of interest inside a city, for example a landmark or a venue. |
| Feed | The stream of activity of the users one follows and of news from Flanr. |
| Travel record | Everything that follows from a user's visits and lived-in cities: the Visited list, the ratings, the map of visited and lived-in cities, the home city and the statistics of visits. |
| Map mode | A way of visualising cities on the map, for example by number of visits. |
| Moderator | A user with permission to approve or reject user-contributed content. |
| MVP | Minimum viable product, the first usable release. |
| OSM | OpenStreetMap. |
| SSR | Server-side rendering. |
| GDPR | General Data Protection Regulation (EU) 2016/679. |

### 1.4 References

| ID | Reference |
|---|---|
| REF-1 | CONCEPT.md, Flanr concept document |
| REF-2 | ISO/IEC/IEEE 29148:2018, Systems and software engineering — Requirements engineering |
| REF-3 | RFC 2119, Key words for use in RFCs to Indicate Requirement Levels |
| REF-4 | RFC 9457, Problem Details for HTTP APIs |
| REF-5 | OpenAPI Specification 3.1 |
| REF-6 | Regulation (EU) 2016/679 (GDPR) |
| REF-7 | Open Database License (ODbL) 1.0, OpenStreetMap data licence |
| REF-8 | WCAG 2.2 |
| REF-9 | OWASP Application Security Verification Standard (ASVS) |

### 1.5 Document overview

Section 2 describes the product as a whole. Section 3 lists business rules that several requirements depend on. Section 4 contains the functional requirements by feature area. Section 5 describes the data, section 6 the external interfaces and section 7 the non-functional requirements. Section 8 lists what is out of scope, and section 9 the open issues.

---

## 2. Overall description

### 2.1 Product perspective

Flanr is a new, standalone product. It consists of:

- a web client built with Next.js and server-side rendering;
- a standalone backend API that serves the web client and, later, the mobile client;
- a PostgreSQL database with PostGIS;
- external services for authentication (Clerk) and the base map (Mapbox);
- city data imported from OpenStreetMap and Wikidata.

The web client does not access the database directly. All data access goes through the API.

### 2.2 Product functions

- Browsing cities, city pages, community ratings and public profiles, also without an account.
- Registration and sign-in.
- Logging visits to cities, with exact, approximate or no dates.
- Rating cities by criteria and with a subjective overall rating.
- Default and custom lists of cities, also filled by rules such as country and population (R2).
- A world map with several visualisation modes and clickable city boundaries.
- Personal statistics and a trip calendar.
- City search with filters and sorting.
- Following, feed, likes, comments and notifications (R2).
- User photos of cities with moderation (R2).
- Places within cities (Later).
- Affiliate travel offers (Later).
- Connecting the user's own AI assistant (Later).

### 2.3 User classes and characteristics

| User class | Description |
|---|---|
| Guest | Not signed in. Can view all public content. Cannot create or change any data. |
| Registered user | Signed in. Manages their own visits, ratings, lists and profile, and interacts with other users. |
| Moderator | Registered user who can review user-contributed content (R2). |
| Administrator | Registered user who can manage users, roles, criteria and city data. |

The expected number of users at launch is one to five.

### 2.4 Operating environment

- The web client runs in current versions of Chrome, Firefox, Safari and Edge on desktop and mobile.
- The API and database run on a hosted server environment.
- An Android client is planned later. An iOS client is only planned if the project shows real commercial potential.

### 2.5 Constraints

| ID | Constraint |
|---|---|
| CON-001 | The whole codebase MUST be written in TypeScript. |
| CON-002 | The web client MUST be built with Next.js using server-side rendering. |
| CON-003 | The backend MUST be a standalone API built with Hono, separate from the web client. |
| CON-004 | The database MUST be PostgreSQL with PostGIS, accessed through Drizzle. |
| CON-005 | Authentication MUST be handled by Clerk. |
| CON-006 | The base map MUST be provided by Mapbox. |
| CON-007 | City data MUST be imported from OpenStreetMap and Wikidata. |
| CON-008 | The code MUST be organised as a monorepo with packages for the web client, the API and shared types and schemas. |
| CON-009 | The API contract MUST be described with OpenAPI 3.1, so that the backend can be reimplemented in another language without changes to the clients. |
| CON-010 | Running costs for external services SHOULD stay within the free tiers at the expected scale and MUST NOT exceed about 25 € per month. |
| CON-011 | The project starts as non-commercial. |
| CON-012 | City data is rolled out in stages: Germany first, then continental Europe for the MVP, and the whole world after the MVP is complete. |

### 2.6 Assumptions and dependencies

- The free tiers of Clerk and Mapbox remain available on similar terms.
- OpenStreetMap and Wikidata remain available under their current licences.
- Some small settlements in OpenStreetMap have no mapped boundaries. Flanr depends on OSM for boundaries and cannot provide them where OSM does not.
- Wikidata does not contain every desirable field for every city. Missing desirable fields are left empty.

---

## 3. Business rules

#### BR-001 — Definition of a city
A city is any settlement of type city, town, village or hamlet. There is no minimum population.

A settlement is a city even when it is administratively part of a municipality, for example Worringen in the municipality of Cologne, Körbecke in Möhnesee or Ostia in Rome. Such a city can be visited and rated on its own, and a visit to it is not a visit to the main city of its municipality.

A part of the continuous built-up area of another settlement, such as a district, suburb or borough (for example Wuppertal-Elberfeld), is not a city. A municipality that is not itself a settlement (for example Oldambt, which consists of Winschoten, Bad Nieuweschans and other settlements) is not a city either.

The line between a separate settlement and a district follows the OpenStreetMap place classification: city, town, village and hamlet are settlements; suburb, quarter, neighbourhood and borough are districts. The one exception is the capital of a country, which is always a city: OpenStreetMap maps Vatican City as a suburb of Rome.

#### BR-002 — Dates of visits
A visit that took place after the user's registration date MUST have a date. A visit that took place before the registration date MAY have no date. A visit MAY be added at any time, including long after registration.

#### BR-003 — Date precision
A visit date has one of three precisions: day, month or year. A visit date MUST NOT be in the future.

#### BR-004 — Default lists are exclusive
A city can be in at most one of the three default lists, Visited, Planned and the Wishlist. A city is in the Visited list if and only if the user has at least one visit to it or has marked it as a lived-in city. Logging a visit to a city in the Planned list or the Wishlist, or marking it as a lived-in city, removes it from that list. A city that is already visited cannot be added to the Planned list or the Wishlist. Adding a planned city to the Wishlist moves it there from the Planned list in one action, and adding a city of the Wishlist to the Planned list moves it back. To plan a repeat visit, the user can use a custom list.

#### BR-005 — Rating requires a visit
A user can rate a city only if they have at least one visit to it or have marked it as a lived-in city. When this stops being true, because the user deletes their last visit to a city that is not a lived-in city or removes the lived-in mark from a city without visits, the user's rating of the city is deleted together with its criteria ratings. The user is warned and has to confirm.

#### BR-006 — Rating scale
City ratings use a scale from 1 to 10 in steps of 0.5. The subjective rating is required for a rating to exist. Criteria ratings are optional.

#### BR-007 — Criteria average
The criteria average is the arithmetic mean of the criteria the user has rated for a city. Criteria that are not rated are not counted. When the user sets the subjective rating, the criteria average, if it exists, is suggested as its initial value, rounded to the nearest 0.5. An average exactly between two steps is rounded up: 7.25 becomes 7.5.

#### BR-008 — One rating per user and city
Each user has at most one rating per city. Changing it replaces the previous value.

#### BR-009 — Community rating
The community rating of a city is the arithmetic mean of all users' subjective ratings of that city, including ratings from private profiles. It is displayed rounded to two decimal places, together with the number of ratings.

#### BR-010 — Place rating
Place ratings use a scale from 1 to 5. A place has only one rating per user, with no criteria. A user does not need to have visited the city to rate a place in it.

#### BR-011 — What counts as a visit
The user decides what counts as a visit. Flanr MAY recommend the following model: a visit is either about 24 hours in a city or a shorter stay, depending on the size of the city, during which the user saw something of the city. A stay of several days counts each day as a separate visit.

#### BR-012 — Time-based statistics
Statistics that depend on time use only dated visits. Undated visits count towards the number of visits and visited cities, but not towards time-based statistics.

#### BR-013 — Default visibility
All user content is public by default.

#### BR-014 — Imports never create visits
Importing external location history MUST NOT create, change or delete visits.

#### BR-015 — Free core functionality
Core functionality, including logging visits, rating cities, lists, the map and basic statistics, MUST always be free and MUST NOT be limited, for example by the number of visited cities.

#### BR-016 — Lived-in cities
A user can mark any number of cities as lived-in cities: at most one as the current city and any number as past cities. The user decides what counts as having lived somewhere. A lived-in city counts as a visited city and takes no new visits: the city page does not offer logging a visit to it. Visits the user logged before keep their place and can still be changed or deleted. The current lived-in city is the user's home location (FR-PROF-003). A lived-in city can have an optional period (from, to) with the same precision rules as visit dates (BR-003). The period is shown with the city but is not part of time-based statistics, which count dated visits only.

Having lived in a city stands above any number of visits to it. Lived-in cities are part of the travel record, so a public profile shows them like visits (FR-PROF-004); it does not tell which of them is the current one. That is the home location, which the user decides to show or not (FR-PROF-003).

#### BR-017 — Cities and municipalities
A city MAY belong to one municipality. The municipality is reference data, like a region: it cannot be visited or rated.

When a city and its municipality are the same thing (for example Cologne), the city represents the municipality. Its boundary, population and area are those of the whole municipality and include the other cities inside it. Because of this, populations MUST NOT be added up across cities without excluding the cities that are part of another city's municipality.

Whether a city and its municipality are the same thing is taken from the source data, not assumed. In Germany the town of Herbstein is the municipality of Herbstein, so the city represents it. In the Netherlands Winschoten is the seat of the municipality of Oldambt but is not that municipality: it keeps its own boundary and population and is part of Oldambt, like every other settlement in it.

#### BR-018 — Files from Wikimedia Commons
Flanr shows a file from Wikimedia Commons only under one of these licences: public domain, CC0, CC BY or CC BY-SA, in any version or national port. A file under any other licence, GFDL alone included, is not shown. A shown file carries its author where Commons names one, its licence with a link to the licence where Commons gives one, and a link to its page on Commons. A file that Commons marks as an official insignia is shown with a note that its use may be restricted by law. The files stay on Commons: Flanr stores their names, licences and authors, not the files.

---

## 4. Functional requirements

### 4.1 Authentication and accounts (`FR-AUTH`)

#### FR-AUTH-001 — Guest access
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Accounts and guests

**Description.** The system MUST allow guests to view all public content without an account, including city pages, community ratings, global statistics, public profiles and public lists.

**Acceptance criteria.**
1. Given a guest, when they open a city page, then the page is shown with its public data and community rating.
2. Given a guest, when they open a public profile, then the profile and its public lists are shown.

#### FR-AUTH-002 — Registration prompt on write actions
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Accounts and guests

**Description.** When a guest triggers an action that needs an account, such as saving a city, logging a visit, rating a city or opening their lists or settings, the system MUST take them straight to the sign-in page, which also leads to signing up. After successful sign-in, the system SHOULD return the user to the page they were on.

**Acceptance criteria.**
1. Given a guest on a city page, when they press the button to save the city, then the sign-in page opens.
2. Given a guest who signs in from there, when sign-in succeeds, then they are returned to the same city page.

#### FR-AUTH-003 — Email and password
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Accounts and guests

**Description.** The system MUST allow users to sign up and sign in with an email address and a password. The email address MUST be verified before the account can create content.

**Acceptance criteria.**
1. Given a new user, when they sign up with an email and a password and verify the email, then they can sign in and create content.

#### FR-AUTH-004 — Email and one-time code
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Accounts and guests

**Description.** The system MUST allow users to sign in with an email address and a one-time code sent to that address.

**Acceptance criteria.**
1. Given a registered user, when they request a code and enter it within its validity period, then they are signed in.
2. Given an expired or wrong code, when the user enters it, then sign-in fails with an explanation.

#### FR-AUTH-005 — Google sign-in
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Accounts and guests

**Description.** The system MUST allow users to sign up and sign in with a Google account.

**Acceptance criteria.**
1. Given a user with a Google account, when they choose Google sign-in and confirm, then an account is created or the existing account is signed in.

#### FR-AUTH-006 — Apple sign-in
**Priority:** Won't (now) · **Release:** Later · **Status:** Draft · **Source:** Concept §Accounts and guests

**Description.** The system SHOULD support Sign in with Apple once development of a mobile application starts.

#### FR-AUTH-007 — Sign out
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Accounts and guests

**Description.** The system MUST allow users to sign out on the current device.

**Acceptance criteria.**
1. Given a signed-in user, when they sign out, then protected actions require signing in again.

#### FR-AUTH-008 — Change email address
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Accounts and guests

**Description.** The system MUST allow users to change their email address. The new address MUST be verified before it replaces the old one.

**Acceptance criteria.**
1. Given a signed-in user, when they enter a new email and verify it, then the new email is used for sign-in.

#### FR-AUTH-009 — Delete account
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** NFR-GDPR-002

**Description.** The system MUST allow users to delete their account. Deletion MUST remove the user's personal data as described in section 5.4.

**Acceptance criteria.**
1. Given a signed-in user, when they confirm account deletion, then they can no longer sign in, their profile is no longer reachable and their ratings no longer count towards community ratings.

#### FR-AUTH-010 — Roles
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Accounts and guests

**Description.** The system MUST support the roles registered user, moderator and administrator. Every new account MUST get the role registered user. Only administrators MUST be able to assign and remove the moderator and administrator roles.

**Acceptance criteria.**
1. Given a new account, then it has the role registered user only.
2. Given a registered user without the administrator role, when they try to assign a role, then the action is rejected.

**Related.** OI-009.

### 4.2 User profile (`FR-PROF`)

#### FR-PROF-001 — Username
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Accounts and guests

**Description.** Every user MUST have a unique username, which is part of their profile URL. A username has 3 to 30 characters: Latin letters, digits and underscores. Uniqueness does not depend on letter case, and names on the reserved list (such as `admin` or `settings`) cannot be chosen. Users MUST be able to change their username at any time if the new one is not taken. The old profile URL does not redirect, and the old username is free for others at once. The username is managed in Flanr: the authentication provider only supplies the first one when the account is created, and an account without a usable one gets a generated username.

**Acceptance criteria.**
1. Given a username that is already taken, when a user tries to choose it, then the system rejects it.
2. Given a user who changes their username, then their profile is available under the new username and the old URL returns Not Found.
3. Given the username `Ada_1`, when another user tries to choose `ada_1`, then the system rejects it.
4. Given the names `ab`, `ada lovelace` and `admin`, when a user tries to choose one of them, then the system rejects it.

#### FR-PROF-002 — Profile information
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Accounts and guests

**Description.** A profile MUST contain a display name and MAY contain an avatar and a short bio. The exact set of fields will be refined in a later version. The display name and the bio are managed in Flanr. In the MVP the avatar is the picture of the user's account at the authentication provider and is changed there; Flanr stores only its URL.

**Acceptance criteria.**
1. Given a user, when they set a display name, avatar and bio, then these are shown on their profile.

#### FR-PROF-003 — Home location
**Priority:** Should · **Release:** MVP · **Status:** Draft · **Source:** Concept §Accounts and guests

**Description.** A user MAY specify where they live. This field MUST be optional and MUST be hideable from other users. The lived-in cities shown on a public profile do not give away which one is the home location (BR-016).

**Acceptance criteria.**
1. Given a user who set a home location and hid it, when another user views the profile, then the home location is not shown.

#### FR-PROF-004 — Public profile page
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Social features

**Description.** A public profile MUST show the user's profile information, their travel record (the Visited list with the number of visits, the lived-in cities and the user's ratings, the map of visited and lived-in cities and the basic statistics), their Planned list, their Wishlist and their public custom lists. A private profile shows less, see FR-PRIV-001.

**Acceptance criteria.**
1. Given a public profile, when any visitor opens it, then the listed content is shown.

### 4.3 City data (`FR-CITY`)

#### FR-CITY-001 — City page with required data
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Cities

**Description.** Every city MUST have a city page that shows its name, English name, country, first-level region (where the country has regions), settlement type, capital status, a map with its boundary, and, where they are known, its population with the reference year, its municipality (when the city is part of one, see BR-017) and a link to Wikipedia.

**Acceptance criteria.**
1. Given a city with all required fields, when its page is opened, then all of them are shown.
2. Given a city without a mapped boundary, when its page is opened, then the map shows the city as a point and no error is shown.
3. Given a city without a known population, when its page is opened, then no population field is shown.
4. Given Worringen, when its page is opened, then it is shown as part of Cologne.

**Related.** BR-017, OI-003.

#### FR-CITY-002 — City page with optional data
**Priority:** Should · **Release:** MVP · **Status:** Draft · **Source:** Concept §Cities

**Description.** The city page SHOULD show the desirable fields listed in section 5.2 when they are available. Missing fields MUST be hidden rather than shown as empty.

**Acceptance criteria.**
1. Given a city without an elevation value, when its page is opened, then no elevation field is shown.

#### FR-CITY-003 — Community rating on the city page
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Rating cities

**Description.** The city page MUST show the community rating according to BR-009 and the number of ratings. Ratings SHOULD be coloured with the rating colour scale in Appendix C wherever they are shown. If there are no ratings, the page MUST say so instead of showing a value.

**Acceptance criteria.**
1. Given a city with ratings 7, 8 and 8.5, when its page is opened, then the community rating is shown as 7.83 with 3 ratings.

#### FR-CITY-004 — Personal data on the city page
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Cities

**Description.** For a signed-in user, the city page MUST show their own data for that city: number of visits, list of visits, their rating, and which of their lists contain the city.

**Acceptance criteria.**
1. Given a user with two visits and a rating of 8 for a city, when they open the city page, then two visits and the rating 8 are shown.

#### FR-CITY-005 — Import of city data
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Technology

**Description.** The system MUST import cities from OpenStreetMap, using settlements of type city, town, village and hamlet and their administrative boundaries, and MUST enrich them with data from Wikidata through the Wikidata ID. Each city MUST store the IDs of its source objects.

**Acceptance criteria.**
1. Given an import run, when it completes, then every imported city has an internal ID, an OSM ID and, where available, a Wikidata ID.
2. Given an OSM object tagged as a suburb or borough, then it is not imported as a city.

**Related.** BR-001, OI-002.

#### FR-CITY-006 — Own copy and monthly updates of city data
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Cities

**Description.** Flanr MUST keep its own copy of all city data and MUST NOT query OpenStreetMap or Wikidata while serving user requests. The import SHOULD run automatically once a month and MUST update existing cities by their source IDs without changing their internal IDs or losing user data linked to them. The import MUST load data into staging tables, validate it and only then apply it in one transaction. If the import fails or validation fails, for example because the number of cities drops sharply, the existing data MUST stay unchanged. A city that disappears from the source MUST NOT be deleted if users have data linked to it; it MUST be marked as no longer in the source instead.

**Rationale.** The external services are not built for per-request production traffic, and city data changes slowly. In the worst case, users see data that is a month old.

**Acceptance criteria.**
1. Given a city with user visits, when a new import changes its population, then the population is updated and the visits remain linked to the city.
2. Given an import that fails halfway, then the city data is the same as before the import.
3. Given a city with user visits that is missing in a new import, then it remains available and is marked as no longer in the source.

#### FR-CITY-007 — Suggest a new city
**Priority:** Could · **Release:** R2 · **Status:** Draft · **Source:** Concept §Cities

**Description.** Registered users MAY suggest a city that is missing from Flanr. A suggestion MUST go through moderation before the city is created.

#### FR-CITY-008 — Suggest a correction
**Priority:** Could · **Release:** R2 · **Status:** Draft · **Source:** Concept §Cities

**Description.** Registered users MAY suggest corrections to a city's data. A correction MUST go through moderation before it is applied.

#### FR-CITY-009 — Links to external maps
**Priority:** Should · **Release:** MVP · **Status:** Draft · **Source:** Owner, 2026-11-11

**Description.** The city page SHOULD offer links that open the city in external map services: at least OpenStreetMap, Google Maps and Apple Maps. The links MUST be built from the city's name, coordinates and OpenStreetMap ID through a list of link templates, and MUST NOT be stored per city, so that a service can be added or changed in one place.

**Acceptance criteria.**
1. Given the page of Cologne, when the user follows the OpenStreetMap link, then OpenStreetMap opens the object that Flanr imported the city from.
2. Given a new map service added to the list of templates, then its link appears on every city page without changes to city data.

#### FR-CITY-011 — Copying the links of a city
**Priority:** Should · **Release:** MVP · **Status:** Draft · **Source:** Owner, 2026-12-06

**Description.** The city page and the city panel SHOULD offer an icon at the top that opens a dialog with the links of the city, each with a button that copies it to the clipboard, so that the user can share the city: the address of the full city page, also in the city panel, and the links of FR-CITY-009. The list of links at the bottom of the page and the panel stays.

**Acceptance criteria.**
1. Given the city panel of Cologne, when the user opens the links and copies the page in Flanr, then the address of the city page of Cologne is copied and its button says so.

#### FR-CITY-010 — City districts
**Priority:** Could · **Release:** Later · **Status:** Draft · **Source:** Owner, 2026-11-11

**Description.** The system MAY import the districts of cities (suburbs, quarters, neighbourhoods and boroughs) and show them on the city page and on the map as additional information. Districts are not cities (BR-001): they cannot be visited, rated or added to lists.

#### FR-CITY-012 — Flag and coat of arms
**Priority:** Should · **Release:** MVP · **Status:** Draft · **Source:** Owner, 2026-12-07

**Description.** The city page and the city panel SHOULD show the flag and the coat of arms of the city. They come from the city's Wikidata item (the flag image, P41, and the coat of arms image, P94) with the files on Wikimedia Commons, and are shown according to BR-018. Where the source has no flag or no coat of arms, a placeholder says that the source has none. Where the file exists but its licence does not allow Flanr to show it, a placeholder says that Flanr has no rights to show it, with a link to the file on Commons. The import fetches the licence and author of the files with the Wikidata items, and as often (FR-CITY-006).

**Acceptance criteria.**
1. Given Cologne, whose flag on Commons is in the public domain, then its city panel shows the flag with its author, its licence and a link to Commons.
2. Given a city without a coat of arms in Wikidata, then its city panel shows a placeholder saying that the source has no coat of arms of the city.
3. Given a city whose coat of arms on Commons is under the GFDL only, then its city panel shows a placeholder saying that Flanr has no rights to show it.

### 4.4 Visits and dates (`FR-VIS`)

#### FR-VIS-001 — Log a visit
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Visits and dates

**Description.** A registered user MUST be able to log a visit to a city.

**Acceptance criteria.**
1. Given a user on a city page, when they log a visit with a date, then the visit is saved and the number of visits to the city increases by one.
2. Given a user on the page of a city they lived in, then logging a visit is not offered (BR-016).

**Related.** BR-004, BR-016.

#### FR-VIS-002 — Date precision
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Visits and dates

**Description.** When logging or editing a visit, the user MUST be able to enter the date with day, month or year precision, according to BR-003.

**Acceptance criteria.**
1. Given a user, when they enter only a month and a year, then the visit is saved with month precision.
2. Given a user, when they enter a date in the future, then the system rejects it.

#### FR-VIS-003 — Undated visits before registration
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Visits and dates

**Description.** When adding a visit without a date, the user MUST confirm that the visit took place before their registration date. Without this confirmation, the system MUST NOT save an undated visit.

**Acceptance criteria.**
1. Given a user who adds an undated visit and confirms it was before registration, then the visit is saved.
2. Given a user who adds an undated visit without confirming, then the system asks for a date.

**Related.** BR-002, FR-VIS-004.

#### FR-VIS-004 — Date required for visits after registration
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Visits and dates

**Description.** The system MUST require a date (with any allowed precision) for every visit that took place after the user's registration date.

**Rationale.** Time-based statistics only work with dated visits, but users cannot be expected to remember the dates of trips made before they started using Flanr.

**Acceptance criteria.**
1. Given a user registered on 2026-03-01, when they add a visit dated 2026-05 with month precision, then the visit is saved.
2. Given the same user, when they try to add a visit dated 2026-05-10 and later remove the date, then the system rejects the change.

**Related.** BR-002, BR-012.

#### FR-VIS-005 — Add several undated visits at once
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Visits and dates

**Description.** The user MUST be able to set the number of their undated visits to a city directly, for example "5 times", instead of adding each visit separately. Increasing or decreasing this number MUST add or remove undated visits accordingly.

**Acceptance criteria.**
1. Given a user with 5 undated visits to Düsseldorf, when they change the number to 6, then the city has 6 undated visits.
2. Given the same user, when they change the number to 4, then one undated visit is removed and dated visits are not affected.

#### FR-VIS-006 — Edit and delete visits
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Visits and dates

**Description.** The user MUST be able to edit and delete their own visits, subject to BR-002 and BR-003.

**Acceptance criteria.**
1. Given a user's visit, when they change its date, then the new date is saved.
2. Given a user's only visit to a city, when they delete it, then the city is removed from their Visited list.
3. Given a user's only visit to a rated city that is not a lived-in city, when they confirm deleting it, then the rating is deleted too (BR-005).

**Related.** BR-005.

#### FR-VIS-007 — Onboarding of past visits
**Priority:** Should · **Release:** MVP · **Status:** Draft · **Source:** Concept §Visits and dates

**Description.** After registration, the system SHOULD offer a flow for quickly adding cities the user has already visited, with an optional number of visits and optional dates.

**Acceptance criteria.**
1. Given a newly registered user, when they complete the onboarding flow with three cities, then the three cities are in their Visited list with the entered numbers of visits.

#### FR-VIS-008 — Recommended visit definition
**Priority:** Could · **Release:** MVP · **Status:** Draft · **Source:** Concept §Visits and dates

**Description.** The system MAY show the recommended visit model from BR-011 as guidance when the user logs a visit or during onboarding.

**Acceptance criteria.**
1. Given a user logging a visit, when they open the help hint, then the recommended model is shown.

#### FR-VIS-009 — Visit details
**Priority:** Should · **Release:** R2 · **Status:** Draft · **Source:** Concept §Visits and dates

**Description.** A visit SHOULD be able to have a title, a description and photos, and other users SHOULD be able to comment on it, similar to an activity on Strava.

**Related.** FR-SOC-005, OI-006.

#### FR-VIS-010 — Lived-in cities
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Cities the user has lived in

**Description.** The user MUST be able to mark a city as a lived-in city, either current or past, and remove the mark, according to BR-016. Marking a city as the current lived-in city MUST replace the previous current one, which becomes a past lived-in city.

**Acceptance criteria.**
1. Given a user without visits to Wuppertal, when they mark it as current lived-in city, then Wuppertal is in their Visited list, can be rated and is their home location.
2. Given Wuppertal as the current city, when the user marks Aachen as current, then Wuppertal becomes a past lived-in city.
3. Given a lived-in city, when the user logs a dated visit to it, then the visit is saved and counted in the statistics.

**Related.** BR-004, BR-005, BR-016.

### 4.5 City ratings (`FR-RATE`)

#### FR-RATE-001 — Subjective rating
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Rating cities

**Description.** A registered user who has visited a city MUST be able to give it a subjective rating according to BR-005 and BR-006.

**Acceptance criteria.**
1. Given a user with a visit to a city, when they set a rating of 7.5, then the rating is saved.
2. Given a user without a visit to a city, then the rating control is not available.
3. Given a user, when they try to set a rating of 7.3, then the system rejects it.

#### FR-RATE-002 — Criteria ratings
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Rating cities

**Description.** Together with the subjective rating, the user MUST be able to rate any subset of the criteria on the same scale. The initial criteria are architecture, urbanism, greenery, public transport, safety and cleanliness.

**Acceptance criteria.**
1. Given a user, when they rate only architecture and safety, then only these two criteria are saved.

#### FR-RATE-003 — Suggested subjective rating
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Rating cities

**Description.** When the user has rated at least one criterion and sets the subjective rating, the system MUST suggest the criteria average according to BR-007, rounded to the nearest 0.5, as the initial value. The user MUST be able to accept or change it.

**Acceptance criteria.**
1. Given criteria ratings of 7, 8 and 9, when the user opens the subjective rating, then 8 is suggested.
2. Given the suggested value, when the user changes it to 9.5, then 9.5 is saved as the subjective rating.
3. Given criteria ratings of 7 and 7.5, when the user opens the subjective rating, then 7.5 is suggested.

**Related.** BR-007.

#### FR-RATE-004 — Change and delete a rating
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Rating cities

**Description.** The user MUST be able to change or delete their rating of a city at any time. Each user has one rating per city, according to BR-008.

**Acceptance criteria.**
1. Given a user with a rating of 7, when they change it to 8, then 8 replaces 7 and the community rating is updated.

#### FR-RATE-005 — Per-criterion community averages
**Priority:** Should · **Release:** MVP · **Status:** Draft · **Source:** Concept §Rating cities

**Description.** The city page SHOULD show the community average of each criterion and the number of ratings for it.

**Acceptance criteria.**
1. Given a city where three users rated public transport, when its page is opened, then the average public transport rating and the count 3 are shown.

#### FR-RATE-006 — Managing criteria
**Priority:** Should · **Release:** MVP · **Status:** Draft · **Source:** Concept §Rating cities

**Description.** Administrators SHOULD be able to add new criteria without code changes. Removing a criterion MUST NOT delete existing ratings of it.

**Acceptance criteria.**
1. Given an administrator, when they add the criterion "nightlife", then users can rate it for any city.

#### FR-RATE-007 — Community rating by period
**Priority:** Could · **Release:** Later · **Status:** Draft · **Source:** Concept §Rating cities

**Description.** Users MAY filter the community rating of a city by the period in which ratings were given or last changed, to see how the city has changed over time.

**Related.** OI-004.

#### FR-RATE-008 — Text reviews
**Priority:** Should · **Release:** R2 · **Status:** Draft · **Source:** Concept §Rating cities

**Description.** Users SHOULD be able to write text reviews of cities. A text review is public and shows its author and the author's rating of the city, also when the author's profile is private: writing a review is a public act.

**Related.** OI-006.

### 4.6 Lists (`FR-LIST`)

#### FR-LIST-001 — Default lists
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Lists

**Description.** Every user MUST have the default lists Visited, Planned and the Wishlist, which cannot be deleted or renamed. The Visited list MUST consist exactly of the cities the user has at least one visit to or has marked as a lived-in city (BR-004).

**Acceptance criteria.**
1. Given a new user, then all three default lists exist and are empty.
2. Given a user who logs the first visit to a city, then the city appears in the Visited list.

**Related.** BR-004.

#### FR-LIST-002 — Planned list
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Lists

**Description.** The user MUST be able to add cities they have not visited to the Planned list and remove them from it. When the user logs a visit to a city in the Planned list, the system MUST move it to the Visited list automatically.

**Acceptance criteria.**
1. Given a city in the Planned list, when the user logs a visit to it, then the city is in the Visited list and no longer in the Planned list.
2. Given a visited city, then the option to add it to the Planned list is not available.

#### FR-LIST-003 — Custom lists
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Lists

**Description.** The user MUST be able to create, rename and delete custom lists. A custom list MUST have a title and MAY have a description. There is no limit on the number of custom lists.

**Acceptance criteria.**
1. Given a user, when they create a list "Cities with the best tram networks", then the list appears on their profile.

#### FR-LIST-004 — List entries
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Lists

**Description.** The user MUST be able to add any city to a custom list, remove it and reorder the entries. Each entry MAY have a note, in plain text in the MVP and also in Markdown from R2 (FR-LIST-010). A city MUST NOT appear twice in the same list.

**Acceptance criteria.**
1. Given a list with three cities, when the user moves the third to the top, then the new order is saved.
2. Given a city already in a list, when the user adds it again, then the system rejects it.

#### FR-LIST-005 — List visibility
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Lists

**Description.** Every custom list MUST be either public or private, and MUST be public by default. Private custom lists MUST be visible only to their owner. A public custom list stays public when the profile is private.

The two default lists have no visibility of their own: they are public when the profile is public and private when it is private (FR-PRIV-001). The Visited list carries the user's travel record with it, so its ratings, map and statistics are shown and hidden together with it.

**Acceptance criteria.**
1. Given a new custom list, then it is public.
2. Given a private custom list, when another user opens the owner's profile, then the list is not shown.
3. Given a public custom list of a private profile, when a guest opens the list, then it is shown.
4. Given a private profile, when a guest opens it, then none of the Visited list, the Planned list and the Wishlist is shown, and neither are the user's ratings.

**Related.** BR-013, FR-PRIV-001.

#### FR-LIST-006 — List discovery
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Lists

**Description.** The default lists of a public profile MUST be visible on the profile. Public custom lists MUST be visible on the owner's profile and MUST be findable through search, also when the profile is private (FR-PRIV-001).

**Acceptance criteria.**
1. Given a public custom list titled "Half-timbered towns", when a guest searches lists for "half-timbered", then the list is found.
2. Given the same list of a private profile, when a guest searches lists for "half-timbered", then the list is found.

#### FR-LIST-007 — Like and save lists
**Priority:** Should · **Release:** R2 · **Status:** Draft · **Source:** Concept §Lists

**Description.** Registered users SHOULD be able to like other users' public lists and save them for later. The number of likes SHOULD be shown on the list.

#### FR-LIST-008 — Add cities by rules
**Priority:** Should · **Release:** R2 · **Status:** Draft · **Source:** Concept §Lists

**Description.** Besides adding cities one by one (FR-LIST-004), the owner of a custom list SHOULD be able to add a set of cities at once by rules, for example every city in Germany with more than 100,000 people. The rules work like the city filters and sorting of the search (FR-SRCH-003):

- a country, which is required;
- one or more first-level regions of that country, or all of them, which is the default;
- one or more settlement types (city, town, village, hamlet, see BR-001), or all of them, which is the default;
- a population range: any population, which is the default, at least a minimum, at most a maximum, or between the two;
- a sorting by population, name or community rating, which sets the order in which the cities are added.

Before anything is added, the system MUST show how many cities match the rules and which ones, so that the owner can check them. The matching cities are then added after the existing entries, in the chosen order. Cities that are already in the list keep their place and are not added again (FR-LIST-004). When the rules have a population bound, cities without a known population do not match.

Adding by rules is a one-time action. The list does not stay linked to the rules and does not change when the city data is updated (FR-CITY-006). The added entries are ordinary entries: they can be removed, reordered and given notes. The number of cities one addition can add is limited, see OI-023.

**Rationale.** A list such as "every German city over 100,000 people" is a natural goal to work through, and adding dozens of cities one by one is tedious.

**Acceptance criteria.**
1. Given an empty list and the rules country = Germany, all regions, all settlement types, population at least 100,000, sorted by population, when the owner adds the cities, then the list has every German city with at least 100,000 people, Berlin first.
2. Given rules that match 80 cities, when the owner opens the preview, then it shows 80 cities and nothing has been added yet.
3. Given a list that already has Hamburg, when the owner adds the cities of the same rules, then Hamburg keeps its place and appears once.
4. Given rules with a population minimum, then a city without a known population is not added.

**Related.** FR-LIST-004, FR-LIST-009, FR-SRCH-003, OI-023.

#### FR-LIST-009 — Suggested rules
**Priority:** Could · **Release:** Later · **Status:** Draft · **Source:** Concept §Lists

**Description.** The system MAY suggest rules for adding cities (FR-LIST-008) from the cities the user already has:

- In a custom list: when the cities of the list have something in common that rules can describe, the system MAY suggest the set they belong to. For example, when the user has added two German cities from different regions with more than 200,000 people each, it MAY suggest adding the cities in Germany with more than 200,000 people.
- Before a list exists: from the Visited and Planned lists, the system MAY suggest creating a new list from rules, for example the large cities of a country in which the user has already visited or planned several.

Accepting a suggestion MUST open the form of FR-LIST-008 filled in with the suggested rules, and for a new list with a suggested title, so that the user can change them. Nothing MUST be added or created without the user's confirmation. A suggestion the user dismisses SHOULD NOT be shown again. Suggestions are made only from the user's own data and are shown only to the user. How suggestions are found is still open, see OI-024.

**Related.** FR-LIST-008, OI-024.

#### FR-LIST-010 — Notes in Markdown
**Priority:** Should · **Release:** R2 · **Status:** Draft · **Source:** Owner, 2026-11-29

**Description.** The note of a list entry (FR-LIST-004) SHOULD be either plain text or Markdown, as the user chooses for each note. A Markdown note is a small guide to the city, for example a plan of what to see with a link to each place. Cities in the Planned list SHOULD be able to have a note of the same kind, since that is where a guide for an upcoming trip belongs.

A Markdown note MUST be shown formatted, with headings, lists, emphasis and links. Raw HTML in a note MUST NOT be rendered, and the formatted note MUST be sanitised, because public lists show notes to other people. Links open as follows:

- a link to a city or a place in Flanr opens it in Flanr, for example in the city panel (FR-MAP-004);
- a link to Google Maps or another map service opens there, in a new tab; when the link points to a place that Flanr knows (FR-PLACE-001), it SHOULD open that place in Flanr instead (OI-027);
- any other link opens in a new tab.

A note keeps the visibility of its list: notes in a public list are public, notes in the Planned list follow the profile (FR-LIST-005). What happens to the note of a planned city when the user logs a visit to it and it moves to the Visited list is still open, see OI-026.

**Rationale.** Users already write or generate travel guides for the cities they plan to visit, often in Markdown. Keeping the guide with the city in Flanr puts the plan and the map in one place.

**Acceptance criteria.**
1. Given a Markdown note with a heading and a bulleted list of links, when the list page is opened, then the note is shown formatted.
2. Given a note with a `<script>` tag, when the list page is opened, then no script runs and the tag is not rendered.
3. Given a plain-text note with `*` characters, then they are shown as they are.
4. Given a note with a link to a Flanr city page, when the user clicks it, then the city opens in Flanr.

**Related.** FR-LIST-004, FR-LIST-002, FR-AI-002, OI-026, OI-027.


#### FR-LIST-011 — Wishlist
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Owner decision 2026-12-08

**Description.** The user MUST be able to add cities they have not visited to the Wishlist, for places they dream of rather than plan, and remove them from it. A planned city added to the Wishlist MUST leave the Planned list in the same action, and a city of the Wishlist added to the Planned list MUST leave the Wishlist (BR-004). When the user logs a visit to a city of the Wishlist or marks it as a lived-in city, the system MUST move it to the Visited list automatically. The Wishlist follows the visibility of the profile, as the Planned list does (FR-LIST-005).

**Acceptance criteria.**
1. Given a city in the Wishlist, when the user logs a visit to it, then the city is in the Visited list and no longer in the Wishlist.
2. Given a visited city, then the option to add it to the Wishlist is not available.
3. Given a planned city, when the user adds it to the Wishlist, then it is in the Wishlist and no longer in the Planned list.
4. Given a city in the Wishlist, when the user plans it, then it is in the Planned list and no longer in the Wishlist.

**Related.** BR-004, FR-LIST-002.
### 4.7 Map (`FR-MAP`)

#### FR-MAP-001 — Base map
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Technology

**Description.** The system MUST show an interactive world map with country borders and place labels, in a standard style and a satellite style that the user can switch between. The map MUST also show the boundaries of first-level regions (for example the German states) and, from the zoom at which single towns can be told apart, thin pale outlines of municipalities (BR-017), which do not compete with the cities drawn on top. Zoomed out to whole countries, roads are drawn thin, so that they do not cover the map.

**Acceptance criteria.**
1. Given the map, when the user switches to the satellite style, then satellite imagery with labels is shown.
2. Given the map zoomed out to a group of countries, then the boundaries of their first-level regions are visible and no municipality outlines are shown.
3. Given the map zoomed in to a few towns, then the outlines of their municipalities are visible.

#### FR-MAP-002 — Globe and flat view
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Technology

**Description.** The map MUST support a globe view at low zoom levels and a flat view at high zoom levels. The globe is the default; the user MAY switch the map to a flat view at all zoom levels in the map settings.

**Acceptance criteria.**
1. Given the map zoomed out to the whole world, then the Earth is shown as a globe.
2. Given the flat view chosen in the map settings, when the user zooms out to the whole world, then the world is shown as a flat map.

#### FR-MAP-003 — City layer
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Technology

**Description.** Cities MUST be drawn as Flanr's own layer on top of the base map, based on Flanr's own data, and not taken from the base map's labels. The layer shows the names of the cities, each to the right of a dot where the city is, or of the user's marker where the city has one, and the user selects a city by clicking its name, as on common map services. Zoomed out, only capitals of countries and large cities have names; closer in, capitals of regions and ever smaller places follow, and names keep a distance from each other so that the map stays readable. A name is larger for more people and for capitals. The base map's own labels of settlements MUST be hidden, so that no name appears twice; its labels of countries and regions stay. The user MAY turn on a marker for every city, which shows where each city is; it is off by default. The boundary of a city MUST be available for outlining from the zoom at which it is wider or taller on the screen than the smallest marker, so that outlined boundaries do not vanish when the map is zoomed out while they still show around a marker; only a boundary that any marker would hide is left out, and comes later by the size of its settlement type.

**Rationale.** Clicks must resolve to Flanr's own city IDs, and the base map must remain replaceable.

**Acceptance criteria.**
1. Given the city layer, when the user clicks the name of a city, then the system identifies the city by its Flanr ID.
2. Given the markers for all cities turned on, when the user clicks a city marker, then the system identifies the city by its Flanr ID.

#### FR-MAP-004 — Selecting a city on the map
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Map and statistics

**Description.** When the user selects a city on the map, the system MUST highlight its boundary and open the city panel at the side of the map. The panel shows what the city page shows (FR-CITY-001…004), with the user's own data and the actions for logging a visit, rating and planning. The panel MUST be able to expand to the full city page, which replaces the map and shows a small map with the city's boundary. On small screens the panel is a sheet that the user drags up and down: dragged to 90% of the screen or flicked up, or with the expand button, it fills the screen in place, showing what the city page shows without loading it; let go lower, it moves back. A full sheet goes back to its height with a back button or a drag down. On small screens the city page itself, opened from a link, has a back button at the top right that leads to the map with the city selected; when the user came from the map, the map is where it was, without moving to the city again.

**Acceptance criteria.**
1. Given the map, when the user clicks Cologne, then its boundary is highlighted and the city panel of Cologne is shown.
2. Given the city panel, when the user expands it, then the full city page of the city is shown.
3. Given a guest in the city panel, when they choose to log a visit, then they are offered to sign in or to sign up.
4. Given the city panel on a small screen, when the user drags it up to 90% of the screen, then it fills the screen without a new page loading; when they tap its back button, then it goes back to its height.

#### FR-MAP-005 — Map modes
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Map and statistics

**Description.** The personal map MUST offer at least three modes for the user's cities:
1. By number of visits: marker size and colour depend on the number of visits.
2. By rating: marker colour depends on the user's subjective rating, using the rating colour scale in Appendix C. Rated markers have a white ring and a white value whatever their colour.
3. By population: marker size and colour depend on the city's population in nine classes, with bounds at 5,000, 10,000, 50,000, 100,000, 500,000, 1 million, 3 million and 10 million people. The colour goes from near white for places under 5,000 people through yellow, orange and red to near black for 10 million people or more. Larger markers are drawn above smaller ones and cover them completely, value included, and the sizes are chosen so that the smaller markers stay visible.

Each mode MUST have a legend. The user MAY choose to show the value of the mode inside the markers: the number of visits, the rating or the population. A marker has the same size with and without its value. The user MAY also choose small markers: in every mode, every marker, planned cities included, is then one small dot of the same size in its colour, without a value or a sign, so that nearby cities stay apart when a whole country is in view.

**Acceptance criteria.**
1. Given a user with one city visited once and another visited ten times, when the visits mode is selected, then the second marker is larger and has a different colour.
2. Given the rating mode, then cities without a rating are shown in a neutral colour; the legend shows the rating scale only.
3. Given the visits mode, then lived-in cities are shown with a distinct marker with a house that is explained in the legend.
4. Given the rating mode with values shown, then each rated city's marker shows its rating.

#### FR-MAP-006 — Planned and Wishlist cities on the map
**Priority:** Should · **Release:** MVP · **Status:** Draft · **Source:** Concept §Lists

**Description.** The personal map SHOULD be able to show cities from the Planned list and the Wishlist, visually distinct from visited cities and from each other: a Wishlist city has a heart in its marker. Each list is shown or hidden on its own.

**Acceptance criteria.**
1. Given a user with planned cities, when they enable planned cities on the map, then these are shown with a distinct marker style.
2. Given a user with cities in the Wishlist, when they enable the Wishlist on the map, then these are shown with a heart in their markers.
3. Given the Planned list or the Wishlist hidden on the map, when the user adds a city to it on the map, then the list is shown on the map, so that the city just added can be seen.

#### FR-MAP-007 — Map on other users' profiles
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Social features

**Description.** A public profile MUST show the user's map with the same modes as the personal map. A private profile does not show it (FR-PRIV-001).

**Acceptance criteria.**
1. Given a public profile, when a guest opens its map, then the owner's visited cities are shown.

#### FR-MAP-008 — Map as the main screen
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Owner, 2026-11-18

**Description.** The map MUST be the main screen of the web client, the user's workspace (§6.1). A guest sees the world map with Flanr's cities and can select any of them. A signed-in user sees their own map with their visited cities in the modes of FR-MAP-005. A panel at the left side of the map, on small screens the account screen (§6.1), MUST lead to the rest of Flanr and offer the user's Visited and Planned lists and custom lists; selecting a city in a list moves the map to it and opens its city panel (FR-MAP-004).

**Acceptance criteria.**
1. Given a guest, when they open the map, then the world map is shown without personal data.
2. Given a signed-in user, when they open the map, then their visited cities are shown.
3. Given the Visited list in the left panel, when the user selects Cologne there, then the city panel of Cologne is shown.

#### FR-MAP-009 — Custom look of the map
**Priority:** Could · **Release:** Later · **Status:** Draft · **Source:** Owner, 2026-12-07; Concept §Map and statistics

**Description.** The map settings COULD let the user shape the base map beyond its light and colour theme (§6.1), with what the base map's Standard style offers: showing or hiding its road, transit and place labels, points of interest, administrative boundaries, 3D buildings, trees and landmarks; its own colours for land, water, green spaces, roads and buildings; the brightness of roads; and a colour theme of Flanr's own. The choices are kept as the other map settings are.

**Rationale.** Some users find every built-in look too bright or too dark beside the interface; a map tuned to their taste makes the workspace their own.

**Acceptance criteria.**
1. Given the map settings, when the user hides the road labels, then the map shows no road labels and keeps them hidden after a reload.
2. Given the map settings, when the user picks a colour for water, then water on the map has that colour.

### 4.8 Statistics (`FR-STAT`)

#### FR-STAT-001 — Summary statistics
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Map and statistics

**Description.** The system MUST show each user the number of visited cities, visited countries and visits, including undated visits. Lived-in cities count as visited cities and are also shown as a separate number. Marking a city as lived-in does not add visits.

**Acceptance criteria.**
1. Given a user with 3 visits to Paris and 1 to Lyon, then they have 2 cities, 1 country and 4 visits.

#### FR-STAT-002 — Statistics by country and region
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Map and statistics

**Description.** The system MUST show visual statistics per country and per first-level region, at least the number of visited cities and visits in each.

**Acceptance criteria.**
1. Given a user with visits in Germany and France, then each country is shown with its numbers of cities and visits.

#### FR-STAT-003 — Trip calendar
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Map and statistics

**Description.** The system MUST show a calendar of dated visits similar to the GitHub contribution graph, where each day is coloured by the number of visits on that day. Visits with month or year precision MUST NOT be placed on specific days.

The calendar covers only a period in which every visit has day precision, so that an empty day really means no visit. The period ends on the user's own today, in their time zone, and starts on the latest of these days:
- the earliest visit of the user;
- the registration date, if the user has undated visits (they can lie anywhere before it, BR-002);
- the day after the month or year of the user's latest visit with month or year precision.

If the period would start after today, the calendar is not shown. Visits before the period are not placed on the calendar; a note next to it says how many there are.

The calendar shows the period of the statistics page (FR-STAT-007): a period of up to 62 days as the grids of its months, a longer period as a row of weeks per year, the latest year first. Each year keeps its whole shape, so that the months of the years line up; its days before the calendar's period are hatched, since visits without a day may lie on them, and its days outside the chosen period are faint. Pointing at a day, or reaching it with the keyboard, shows its date and the number of its cities, without their names; choosing a day lists them.

This is a tentative decision for the MVP and will be revisited after the MVP, see OI-008.

**Acceptance criteria.**
1. Given two visits on 2026-05-10, then that day has a stronger colour than a day with one visit.
2. Given a visit with month precision, then it does not appear on any day of the calendar.
3. Given a user registered on 2026-03-01 with 50 undated visits and day-precision visits after that, then the calendar starts on 2026-03-01 and its note says that 50 earlier visits are not shown.
4. Given a user whose latest visit with month precision is in May 2026, then the calendar starts on 2026-06-01 and does not show the day-precision visits before it, which are counted in the note.
5. Given a user with a visit with year precision in the current year, then the calendar is not shown.

**Related.** BR-012, OI-008.

#### FR-STAT-004 — Time-based statistics use dated visits only
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Visits and dates

**Description.** All time-based statistics MUST follow BR-012, and the system SHOULD show the period they cover.

**Acceptance criteria.**
1. Given a user whose earliest dated visit is in January 2026, then the time-based statistics state that they cover the period from January 2026.

#### FR-STAT-005 — Global statistics
**Priority:** Should · **Release:** MVP · **Status:** Draft · **Source:** Concept §Accounts and guests

**Description.** The system SHOULD show statistics across all users, such as the most visited and best rated cities, also to guests.

**Acceptance criteria.**
1. Given a guest, when they open the global statistics page, then the most visited cities are shown.

#### FR-STAT-006 — Monthly visual statistics
**Priority:** Could · **Release:** Later · **Status:** Draft · **Source:** Concept §Map and statistics

**Description.** The system MAY show which cities were visited in a year month by month, either by switching between months or by gradually filling in the map. Details will be defined closer to implementation.

#### FR-STAT-007 — Statistics over a chosen period
**Priority:** Should · **Release:** MVP · **Status:** Draft · **Source:** Owner, 2026-12-14

**Description.** The statistics page (§6.1) MUST let the user choose the period its statistics cover: all time, or any run of whole months, from one month to many years. The page SHOULD offer the period on a ruler of the user's dated visits month by month, where a click chooses a month or a year and dragging chooses a run of months, and MUST step from a period to the one of the same length before or after it. The period is part of the page's URL, so that it can be shared; a run of days, such as the busiest day, opens from the records.

A visit counts in a period only when its whole date lies in it: a visit in May 2026 counts for May and for 2026, but not for the first half of May. Undated visits and lived-in cities count only for all time (BR-012, BR-016). The page says how many visits may lie in the period without being counted: the undated ones when the period starts before the registration, before which they lie (BR-002), and those whose month or year reaches beyond the period.

For the period the page shows the numbers of FR-STAT-001; the days with visits; the first-level regions; the cities and countries visited for the first time, where a city is new when it is not a lived-in city and no visit to it may lie before the period, and a country is new when none of the user's cities in it is known from before the period; the trip calendar (FR-STAT-003); the records: the day with the most cities, the longest run of days in a row with visits and the month with the most visits, each of which opens as the period; the countries with their cities and visits and the most visited cities; the user's ratings of the period's cities on the rating scale; and the dated visits month by month, the latest first, each month folding open to its days and their cities.

The page shows the period in three tabs, each at a path of its own, and choosing another period keeps the tab: the overview, with the calendar, the records, the most visited countries and cities, the ratings and the dated visits; the cities, a table of all the period's cities; and the countries, a table of all its countries. The city table MUST list every city of the period at once with its country, first-level region, population, visits and the user's rating, and a lived-in city as lived in instead of its visits. It MUST be searchable by the city's names, its region and its country, regardless of case and accents; it MUST be filtered by country, by region and by what the user did there (lived in, new in the period, visited more than once, visited once) and SHOULD be filtered by the user's rating; any column sorts it. By default it lists the countries from A to Z, and in each country the lived-in cities first, then the most visited and then the largest. The country table MUST list every country of the period with its cities and visits, and SHOULD show its first-level regions, its lived-in cities and the average of the user's ratings of its cities; any column sorts it, and a country opens the city table with its cities.

**Acceptance criteria.**
1. Given visits on 2026-05-10, in May 2026 and in 2026, then May 2026 counts 2 visits, 2026 counts 3, and 1–15 May 2026 counts 1 and notes 2 visits that reach beyond it.
2. Given a user registered on 2026-03-01 with 2 undated visits, then the year 2026 notes that 2 undated visits may lie in it, and March to December 2026 notes none.
3. Given visits to Bonn in April and May 2026 and to Cologne in May 2026, then May 2026 has 1 new city, Cologne.
4. Given the period May 2026, when the user steps back, then the period is April 2026; given 2024 to 2026, when the user steps back, then the period is 2021 to 2023.
5. Given visits to Vienna, to Bonn twice and to Cologne once, and Cologne lived in, then the city table of all time lists Vienna, Cologne and Bonn in this order.
6. Given a visit to Köln, when the user searches the city table for "cologne" or "koln", then Köln is found.
7. Given cities in Germany and Austria, when the user chooses Germany in the country table, then the city table shows only the cities in Germany; when the user then chooses another period, the city table stays open.

**Related.** BR-002, BR-012, BR-016, FR-STAT-001…004, OI-025, OI-031.

### 4.9 Search (`FR-SRCH`)

#### FR-SRCH-001 — City search
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Cities

**Description.** The system MUST let users find cities by their local name, English name, alternative names and transliterations. The search SHOULD tolerate minor typos and ignore diacritics.

**Acceptance criteria.**
1. Given the query "Cologne", then Köln is found.
2. Given the query "Koln", then Köln is found.
3. Given the query "Kiev", then Kyiv is found.

#### FR-SRCH-002 — Disambiguation
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Cities

**Description.** Search results MUST show the country, region and settlement type of each city, and its municipality when the city is part of one (BR-017), so that cities with the same name can be told apart.

**Acceptance criteria.**
1. Given the query "Frankfurt", then Frankfurt am Main and Frankfurt (Oder) are shown with their regions.
2. Given the query "Stockhausen", then the Stockhausen that is part of Herbstein is shown with that municipality.

#### FR-SRCH-003 — Filtering and sorting
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Rating cities

**Description.** The user MUST be able to filter cities by country, region, settlement type and population range, and sort them by community rating, number of ratings, population and name. Filtering by a minimum community rating MUST be supported.

A community rating built from very few ratings says little, so the user MUST be able to set a minimum number of ratings a city needs to be listed. When the user sorts by community rating or filters by a minimum community rating, this minimum is 10 unless the user changes it; otherwise there is none unless the user sets one. The default of 10 is a product setting and will be raised when Flanr has enough ratings.

**Acceptance criteria.**
1. Given the filter country = Germany and sorting by community rating, then German cities are listed from the highest community rating.
2. Given sorting by community rating and no minimum set by the user, then a city with 9 ratings is not listed and a city with 10 ratings is.
3. Given sorting by community rating and a minimum of 1 set by the user, then a city with a single rating is listed.

**Related.** OI-011.

#### FR-SRCH-004 — List search
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Lists

**Description.** The system MUST let users search public custom lists by title and description.

**Acceptance criteria.**
1. See FR-LIST-006.

#### FR-SRCH-005 — User search
**Priority:** Should · **Release:** R2 · **Status:** Draft · **Source:** Concept §Social features

**Description.** The system SHOULD let users find other users by username and display name.

### 4.10 Social: following, feed, notifications (`FR-SOC`)

The social part is the least worked-out area. The requirements below describe the agreed direction and will be detailed before R2.

#### FR-SOC-001 — Following
**Priority:** Should · **Release:** R2 · **Status:** Draft · **Source:** Concept §Social features

**Description.** Registered users SHOULD be able to follow other users, one way. Following a public profile SHOULD take effect at once. Following a private profile SHOULD send a request that its owner accepts or declines. Either side SHOULD be able to end the following.

**Related.** OI-001.

#### FR-SOC-002 — Followed profiles
**Priority:** Should · **Release:** R2 · **Status:** Draft · **Source:** Concept §Social features

**Description.** A follower whose request a private profile accepted SHOULD see that profile as if it were public.

**Related.** OI-012.

#### FR-SOC-003 — Feed
**Priority:** Should · **Release:** R2 · **Status:** Draft · **Source:** Concept §Social features

**Description.** The system SHOULD show a feed with the activity of the users one follows, such as new visits, ratings and lists, in reverse chronological order.

#### FR-SOC-004 — News from Flanr
**Priority:** Could · **Release:** R2 · **Status:** Draft · **Source:** Concept §Social features

**Description.** The feed MAY contain automatically generated news, for example a list that is gaining popularity, or a city the user has visited that has recently been rated better than before.

#### FR-SOC-005 — Likes and comments
**Priority:** Should · **Release:** R2 · **Status:** Draft · **Source:** Concept §Social features

**Description.** Users SHOULD be able to like and comment on activity in the feed, including visits.

#### FR-SOC-006 — Notifications
**Priority:** Should · **Release:** R2 · **Status:** Draft · **Source:** Concept §Social features

**Description.** Notifications, such as replies to comments and new follow requests, SHOULD be shown in the feed. The feed SHOULD be filterable by type of entry.

### 4.11 Privacy (`FR-PRIV`)

#### FR-PRIV-001 — Profile visibility
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Privacy

**Description.** The user MUST be able to set their profile to public or private. A profile MUST be public by default. This is the only privacy setting of a profile: there MUST NOT be separate visibility settings for the default lists, for individual visits or for ratings. Custom lists have their own visibility (FR-LIST-005).

A private profile MUST show only the username, the display name, the avatar, the bio, a note that the profile is private, and the user's public custom lists. It MUST hide the travel record (the Visited list, ratings, lived-in cities, the home city, the map and the statistics) and the Planned list. Opening a private profile is not an error; it simply shows less.

**Rationale.** One setting is easy to understand and leaves no combination in which hidden visits can be read from something else, such as ratings. The avatar and the bio stay visible so that people can tell whom they found, which following with requests in R2 needs (OI-001). A custom list is made to be shared, and the user decides about each one.

**Acceptance criteria.**
1. Given a private profile, when a guest or another user opens it, then only the username, the display name, the avatar, the bio and the public custom lists are shown, with a note that the profile is private.
2. Given a private profile, when a guest asks for the user's ratings, then none are shown.

**Related.** OI-012.

#### FR-PRIV-002 — Private ratings in community ratings
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Privacy

**Description.** Ratings from private profiles MUST count towards community ratings according to BR-009, without revealing who gave them.

**Acceptance criteria.**
1. Given a private user who rated a city, then the community rating includes their rating and no page links the rating to them.

#### FR-PRIV-003 — Private content in global statistics
**Priority:** Must · **Release:** MVP · **Status:** Draft · **Source:** Concept §Privacy

**Description.** Content from private profiles MAY be included in aggregated global statistics, but MUST NOT be shown individually anywhere except to its owner. Public custom lists are the exception, see FR-PRIV-001.

**Acceptance criteria.**
1. Given a private user's visit to a city, then the visit is not shown in any list or feed visible to other users.

### 4.12 Photos and attachments (`FR-ATT`)

#### FR-ATT-001 — Upload city photos
**Priority:** Should · **Release:** R2 · **Status:** Draft · **Source:** Concept §Photos and attachments

**Description.** Registered users SHOULD be able to upload photos to a city. Limits on format, size and number will be defined before R2.

**Related.** OI-013.

#### FR-ATT-002 — Moderated public gallery
**Priority:** Should · **Release:** R2 · **Status:** Draft · **Source:** Concept §Photos and attachments

**Description.** A photo SHOULD become part of the city's public gallery only after a moderator approves it.

### 4.13 Places (`FR-PLACE`)

#### FR-PLACE-001 — Places in cities
**Priority:** Could · **Release:** Later · **Status:** Draft · **Source:** Concept §Places

**Description.** The system MAY support places within cities, each belonging to exactly one city and one category from a list defined by the developer. A place is a point on the map with a name and basic information. Its exact fields will be defined later.

**Related.** OI-014.

#### FR-PLACE-002 — Contributing places
**Priority:** Could · **Release:** Later · **Status:** Draft · **Source:** Concept §Places

**Description.** Registered users MAY suggest new places. A place MUST become public only after a moderator approves it.

#### FR-PLACE-003 — Rating places
**Priority:** Could · **Release:** Later · **Status:** Draft · **Source:** Concept §Places

**Description.** Registered users MAY rate places according to BR-010. The city page MAY show the highest-rated places of the city.

### 4.14 Moderation (`FR-MOD`)

#### FR-MOD-001 — Moderation queue
**Priority:** Should · **Release:** R2 · **Status:** Draft · **Source:** Concept §Moderation

**Description.** The system SHOULD provide moderators with a queue of pending contributions: photos, places and suggested changes to city data. Moderators SHOULD be able to approve or reject each item. The detailed process will be defined before R2.

**Related.** OI-009.

### 4.15 Google Maps Timeline import (`FR-IMP`)

#### FR-IMP-001 — Timeline visualisation
**Priority:** Could · **Release:** Later · **Status:** Draft · **Source:** Concept §Map and statistics

**Description.** The system MAY read a Google Maps Timeline export (Timeline.json) to produce additional visualisations. The import MUST follow BR-014.

**Related.** OI-015.

### 4.16 Affiliate offers (`FR-AFF`)

#### FR-AFF-001 — Accommodation offers
**Priority:** Could · **Release:** Later · **Status:** Draft · **Source:** Concept §Monetization

**Description.** The city page MAY show an offer to view accommodation in the city, provided by an accommodation aggregator. The offer MUST be placed below the main content of the page and MUST NOT interrupt the user.

#### FR-AFF-002 — Priority for planned cities
**Priority:** Could · **Release:** Later · **Status:** Draft · **Source:** Concept §Monetization

**Description.** Accommodation offers SHOULD be shown with higher prominence for cities in the user's Planned list.

#### FR-AFF-003 — Consent
**Priority:** Must · **Release:** Later · **Status:** Draft · **Source:** Concept §Monetization

**Description.** Affiliate content that sets tracking cookies MUST NOT load before the user has given consent.

**Related.** NFR-GDPR-004.

#### FR-AFF-004 — Tours and transport
**Priority:** Could · **Release:** Later · **Status:** Draft · **Source:** Concept §Monetization

**Description.** The system MAY show offers for tours and activities, for example linked to places, and MAY offer to plan a route to the city through a transport search service.

### 4.17 AI assistants (`FR-AI`)

Flanr does not have an AI chat of its own. Instead, users connect the AI assistant they already use, such as Claude or ChatGPT, the way these assistants connect to services like GitHub.

#### FR-AI-001 — Connect an AI assistant
**Priority:** Could · **Release:** Later · **Status:** Draft · **Source:** Owner, 2026-11-29

**Description.** The system MAY offer an integration through which a registered user connects their own AI assistant to their Flanr account, over an open protocol that such assistants support, for example the Model Context Protocol with OAuth sign-in. The user MUST grant access explicitly, MUST see which assistants are connected and MUST be able to revoke the access of each of them at any time. Flanr MUST NOT run or pay for the AI model: the user's assistant does the work, under the user's own subscription.

**Rationale.** A built-in chat would cost Flanr the price of a model API for every user, and few people would use it next to the assistant they already have. A connection lets that assistant work with Flanr directly.

**Related.** FR-AI-002, OI-027.

#### FR-AI-002 — What a connected assistant can do
**Priority:** Could · **Release:** Later · **Status:** Draft · **Source:** Owner, 2026-11-29

**Description.** A connected assistant MAY act for the user through the same API as the web client: find cities and places, read the user's own visits and lists, create custom lists, add cities to lists and to the Planned list, and write notes, including Markdown guides (FR-LIST-010). For example, the user asks it to plan a weekend in Lyon, and it adds Lyon to the Planned list with a guide of what to see in the note.

The assistant MUST act with the user's permissions only: every request is checked like a request of the user (NFR-SEC-003), validated and rate-limited (NFR-SEC-002, NFR-SEC-004), and the privacy rules apply to what it reads (FR-PRIV-001). Content it creates is the user's content, with the usual default visibility (BR-013). Which actions are offered, whether the user can limit an assistant to reading, and whether actions that delete data are offered at all is still open, see OI-027.

**Related.** FR-AI-001, FR-LIST-010, OI-027.

---

## 5. Data requirements

### 5.1 Conceptual data model

```
User 1───* Visit *───1 City
User 1───* CityRating *───1 City
CityRating 1───* CriterionRating *───1 Criterion
User 1───* List 1───* ListEntry *───1 City
City *───1 Country
City *───1 Region (first level)
City *───0..1 Region (second level)
City *───0..1 Municipality
City 1───* CityName
User 1───* LivedCity *───1 City
User *───* User                      (Follow, R2)
User 1───* Photo *───1 City          (R2)
City 1───* Place *───1 PlaceCategory (Later)
User 1───* PlaceRating *───1 Place   (Later)
User 1───* Contribution              (moderation queue, R2)
User 1───* AssistantConnection       (connected AI assistants, Later)
```

The three default lists are not stored as list entries. Visited is derived from visits, and Planned and the Wishlist are each stored as a set of cities per user. Every change that decides which default list a city is in takes the same lock for the user and the city, so that a city is never in two of them (BR-004).

### 5.2 Entities

#### User
| Attribute | Required | Notes |
|---|---|---|
| id | yes | Internal ID |
| auth_provider_id | yes | Clerk user ID |
| username | yes | Unique regardless of letter case, changeable, see FR-PROF-001 |
| display_name | yes | |
| avatar | no | URL of the picture of the Clerk account, see FR-PROF-002 |
| bio | no | |
| home_city_id | no | Derived from the current lived-in city, see BR-016 |
| home_city_visible | yes | Default false |
| profile_visibility | yes | public / private, default public |
| roles | yes | user, moderator, administrator |
| registered_at | yes | Basis for BR-002 |

#### City
| Attribute | Required | Notes |
|---|---|---|
| id | yes | Internal ID, stable across imports |
| osm_id, osm_type | yes | Source object |
| wikidata_id | no | Required where it exists in OSM |
| name_local | yes | |
| name_en | yes | Falls back to the local name if no English name exists |
| country_code | yes | ISO 3166-1 alpha-2 |
| region_1_id | no | First-level region. Required in countries that have first-level regions; some small countries, such as Monaco and Vatican City, have none |
| centre | yes | Point |
| boundary | yes* | Polygon or multipolygon. *Required where OSM has one. Settlements without a mapped boundary are stored as points only (OI-003) |
| population | no | Required where it is known. For a city that represents its municipality it is the population of the whole municipality, see BR-017 |
| population_year | no | Year the population refers to, where known |
| settlement_type | yes | city, town, village, hamlet |
| capital_status | yes | national, regional, none |
| wikipedia_url | no | Required where it exists |
| region_2_id | no | Second-level region |
| municipality_id | no | The municipality the city belongs to, see BR-017 |
| represents_municipality | yes | True when the city and its municipality are the same thing. Default false |
| area_km2 | no | Population density is derived from it |
| time_zone | no | |
| elevation_m | no | |
| description | no | Short extract from Wikipedia |
| main_image | no | Free licence only, with attribution |
| coat_of_arms, flag | no | Names of Commons files from Wikidata (P94, P41), shown according to BR-018, see FR-CITY-012 |
| website | no | |
| metro_population | no | |
| founded | no | Year of founding (Wikidata P571) |
| first_mentioned | no | Year of the earliest written record (Wikidata P1249). Where both are known, the city page shows both |
| population_history | no | List of (year, population) |
| transport_modes | no | For example metro, tram, S-Bahn |
| unesco_sites | no | |
| twin_cities | no | References to other cities |

#### Municipality
The lowest administrative unit with its own local government (Gemeinde, gemeente, commune, kommune, hromada). Its administrative level in OpenStreetMap differs by country. Not every country has municipalities everywhere; a city without one simply has no municipality.

| Attribute | Required | Notes |
|---|---|---|
| id | yes | Internal ID, stable across imports |
| osm_id, osm_type | yes | Source object |
| wikidata_id | no | |
| name_local | yes | |
| name_en | yes | Falls back to the local name |
| country_code | yes | |
| boundary | yes | |

#### CityName
Alternative names, transliterations and names in other languages, each with a language code where known. Used by search.

#### Visit
| Attribute | Required | Notes |
|---|---|---|
| id | yes | |
| user_id, city_id | yes | |
| date | no | Normalised to the first day of the period for month and year precision |
| date_precision | yes | day, month, year, none |
| before_registration | yes | Must be true if date_precision is none |
| title, description | no | R2 |
| created_at | yes | |

#### LivedCity
| Attribute | Required | Notes |
|---|---|---|
| user_id, city_id | yes | Unique pair |
| is_current | yes | At most one current city per user |
| from, to | no | Optional period, same precision rules as visit dates, see BR-016 |

#### CityRating
| Attribute | Required | Notes |
|---|---|---|
| user_id, city_id | yes | Unique pair |
| subjective | yes | 1–10, step 0.5 |
| created_at, updated_at | yes | Needed for FR-RATE-007 |

#### CriterionRating
user_id, city_id, criterion_id, value (1–10, step 0.5).

#### Criterion
id, key, name, active, sort_order.

#### List and ListEntry
List: id, user_id, title, description, visibility, created_at. ListEntry: list_id, city_id, position, note, note_format (plain text or Markdown, R2). Planned: user_id, city_id, created_at, note and note_format (R2). Wishlist: user_id, city_id, created_at.

### 5.3 External data sources

| Source | Used for | Licence |
|---|---|---|
| OpenStreetMap | Settlements, boundaries, settlement type, names | ODbL |
| Wikidata | All other city fields | CC0 |
| Wikimedia Commons | Main images, coats of arms, flags | Per file: public domain, CC0, CC BY and CC BY-SA only (BR-018) |

The import MUST use regional OpenStreetMap extracts from Geofabrik (PBF format) instead of the full OSM planet file, starting with Germany. The import filters them to settlements and administrative boundaries and links each settlement to its boundary itself. See OI-002.

Settlements that have no mapped boundary in OSM MUST be imported with their centre point only and MUST NOT be skipped. See OI-003 and FR-CITY-001.

### 5.4 Data retention and deletion

- When a user deletes their account, the system MUST delete their profile, visits, ratings, criteria ratings, lists, planned cities and the cities of the Wishlist.
- After deletion, the user's ratings MUST no longer count towards community ratings.
- In R2, the handling of the user's comments and approved photos will be defined. See OI-016.
- The system MUST keep daily database backups for at least 7 days. Deleted data MAY remain in backups until they expire.

---

## 6. External interface requirements

### 6.1 User interfaces

The web client MUST be responsive and usable on desktop and mobile screens. It is built around the map, as common map services are: the map is the main screen and the user's workspace (FR-MAP-008), and most content opens in panels next to it.

| Screen | Content |
|---|---|
| Landing page | What Flanr is, with pictures of the product, for guests and search engines; a button that opens the map. A signed-in user goes to the map instead. Its header has a theme button: the theme is the system's at first, and one click switches it to the other one, without a menu |
| Map | The full-screen map. A guest sees the world map, a signed-in user their own cities. A right click on a city, by its marker, name or dot, or the pointer resting on one of them for about a second, shows a short card as a speech bubble that points at the city, above it, or below or beside it when there is no room above; it appears with a short animation, and the delay keeps cards from flashing while the pointer crosses the map. The card has the coat of arms of the city, the type of the place with its region and country, its name with its flag, and what it is the capital of, if anything, marked in amber for a national capital and in grey for a regional one; the coat of arms and the flag are shown only where there are pictures of them (FR-CITY-012). It moves with the city when the map moves; a click, Escape or another right click on the same city closes it, and a card that the pointer opened closes when the pointer leaves the city. Top left: the button for the left panel and a search bar, which finds cities as the user types and opens a found city on the map, with a link to all results on the search page that stays in view however many cities are found. On small screens the search bar runs across the top without the button, and its account button opens the account screen. A bottom bar has three tabs: the map, the saved cities, and the profile; for now only the map does something, and a guest's saved cities and profile go to the sign-in page (FR-AUTH-002), OI-029; the bar is hidden while the city panel is open, and the zoom buttons and the attribution sit above it. Top right, below the search bar on small screens: on wide screens a guest's button to sign in (a signed-in user opens the account menu from the bottom of the left panel, and small screens have the account screen instead), and below it two buttons of map settings, each with a popup. The first is for the cities on the map: the modes, turned off with the options for the visited cities while the eye beside the Visited list hides them, the options as switches (small markers, values on markers, boundaries of all visited cities, markers for all cities, which is an experiment and may go away), each with an info icon whose note says in short what it does, and the legend, which folds and stays as the user left it in this browser, unfolded at first; a guest has only the markers for all cities there. The second is for the map's look, which stays the same whatever the map shows: the style switch, the choice of globe or flat map, and the map's own light and colours, apart from the interface's theme: its light (dawn, day, dusk or night, the day by default) and its colours (default, faded or monochrome, the default by default), as the Standard style of the base map offers them, with an info icon whose note says that they change only the map. The planned cities are on this map when the user shows them with the eye beside the Planned list in the left panel, hidden by default (FR-MAP-006). The column moves aside while the city panel is open. Below it a compass that shows where north is and turns the map back to north up. At the bottom right, centred under these buttons, the buttons to zoom in and out as one block, and under them the map's attribution folded into a button (NFR-LIC-001) |
| City panel | Opens at the right side of the map when a city is selected: the city's data, community rating, the user's own data and the actions to log a visit, rate and plan. From the top: the coat of arms beside the city's type, place and name, with the flag after the name, each with an outline where there is no picture (FR-CITY-012), and under the name the capital and "part of" chips in the style of the map's city card; then one row with the actions and the community rating at its right, each taking half of the row on any screen, the log button without its icon where its half is too narrow, whose criteria open in a popup on a click. The actions are one segmented button of the same height as the rating: log a visit, plan and save to the Wishlist, each in its own colour; an action that is not available, such as planning a visited city or saving it to the Wishlist, stays in place, inactive and struck through, with a tooltip that says why; then the facts, apart from what people add in Flanr: population and density, area and elevation, the founding year and the first written record, as tiles of one style, each always shown and saying so when it is not known; the user's own city, with tiles for their rating, the lived-in mark and their lists, and their visits; the links; and the sources of the flag and the coat of arms with their author and licence (BR-018), only for a flag or coat of arms the source has, and when the panel scrolls, placed just below its bottom edge so that it is never cut in half. On small screens it opens from the bottom and takes at most half of the screen. The map moves the city into the part of the map that the panel, the search bar and the other bars and buttons over the map leave free, whatever their design, so that its boundary lies behind none of them. It can expand to the city page; on small screens it is a sheet that the user drags up and down and that fills the screen in place from 90% of it |
| City page | The full page of a city: everything of the city panel and a small map with the boundary. On small screens a back button at the top right leads back to the map. The page that search engines index |
| Left panel | At the left of the map, over its whole height, opened and closed by the button before the search bar, and closed by a cross at its top right. It leads to everything in Flanr: Flanr's name at the top (its logo later); the feed; the Visited and Planned lists and the Wishlist, each with an eye that shows or hides its cities on the map, inactive while the list is empty; the statistics, which open the user's statistics page and send a guest to sign in; the user's custom lists; countries and regions; recently opened; contributions; then the settings, the language and the theme of the interface, with an info icon whose note says that it changes only the interface and that the map's light and colours are chosen in the map's look at the top right of the map. The theme is one button that switches between light and dark, as on the landing page (from dark grey it goes to light), and a second button that opens every theme, each with a small picture of it: light, dark grey, dark, which is pure black and the best for OLED screens, and the system's, which is light or dark as the device is; on wide screens they open in a dialog over the map. At the bottom the account (avatar, name, email address), which opens the account menu beside the panel, its bottom in line with the account's: the profile, the settings, the account and signing out; beside it a button to sign out; and a link to Flanr's source code on GitHub. What Flanr does not have yet is shown inactive and marked as coming. A list opens inside the panel in place of the navigation, with a way back: Visited and Planned with their cities, the custom lists with their titles and numbers of cities, and a custom list with its cities, which open on the map. A guest sees the same navigation with an offer to sign in in place of the account. Small screens have no left panel; the account screen has the same navigation |
| Account screen | On small screens, over the whole map: the account (profile, settings, account management, signing out) and the navigation of the left panel, with larger rows and buttons, for a finger. Every theme opens as a page of the screen in place of the navigation, with a way back. Its bottom bar is hidden; going back closes it |
| Profile | Profile information, lists, ratings, map, statistics |
| Statistics | The statistics of a user over a period (FR-STAT-001…004, FR-STAT-007), a page of the profile at `/users/{username}/stats`, open to guests for a public profile. At the top the period's name in large type, with the steps to the period of the same length before and after it; its numbers as a sentence ("12 visits to 8 cities in 3 countries."), the smaller numbers after it, and notes on the visits it does not count. Under them the ruler: a bar per month of the dated visits, from the first to the current month, with the undated visits hatched beside it, a row of the months' initials, thinned out on a long ruler, and a row of years that choose a whole year; with the buttons for all time and for choosing months by month and year. A click on a bar chooses its month, dragging across bars a run of months, Shift and a click stretches the period to a month; on touch screens the ruler scrolls and a tap chooses a month. While the next period loads, the old numbers stay dimmed. Under the ruler three tabs for the period, at `/users/{username}/stats`, `…/stats/cities` and `…/stats/countries`, switched without loading the page again. The overview: the trip calendar, the records, the most visited countries and cities with links to their tabs, the ratings in the colours of the rating scale and the journal of the dated visits, a month to fold open at a time, the latest open. The cities: a table of all of them in the manner of a spreadsheet, a country's name at its first city, with a search, filters by country, region, kind of visit and rating, and sorting by any column; its header stays in view while it scrolls, and a phone leaves out the country, region and population columns, the city's flag and region standing under its name. The countries: a table of all of them, each opening the cities tab with its cities. A private profile shows others a note instead of the statistics (FR-PRIV-001). The statistics by region are not on it yet (OI-031) |
| List page | Title, description, entries with notes |
| Search | Cities and lists with filters and sorting |
| Onboarding | Quick adding of past visits |
| Settings | Account, email, profile visibility, account deletion |

### 6.2 API

- The API MUST be a JSON over HTTPS API, versioned with a path prefix such as `/v1`.
- The API MUST be described in an OpenAPI 3.1 document, generated from the same schemas that validate requests.
- Authenticated requests MUST carry a Clerk session token as a bearer token. The API MUST verify the token on every request.
- Errors MUST be returned in the format of RFC 9457 (Problem Details).
- List endpoints MUST be paginated.
- Geometries MUST be returned as GeoJSON. Large layers, such as the city layer for the map, SHOULD be served as vector tiles.

### 6.3 External systems

| System | Purpose | Release |
|---|---|---|
| Clerk | Authentication and user management | MVP |
| Mapbox | Base map, globe, satellite imagery | MVP |
| OpenStreetMap, Wikidata | City data import | MVP |
| Object storage | Photos | R2 |
| Accommodation aggregator | Affiliate offers | Later |
| The user's AI assistant, for example Claude or ChatGPT | Acting for the user through a connection (FR-AI-001) | Later |

---

## 7. Non-functional requirements

### 7.1 Performance (`NFR-PERF`)

| ID | Requirement |
|---|---|
| NFR-PERF-001 | City pages SHOULD reach Largest Contentful Paint within 2.5 s on a typical mobile connection. |
| NFR-PERF-002 | City search SHOULD return results within 300 ms at the 95th percentile, measured at the API. |
| NFR-PERF-003 | The map SHOULD stay interactive when showing all visited cities of a user with 1,000 visited cities. |

### 7.2 Scalability (`NFR-SCAL`)

| ID | Requirement |
|---|---|
| NFR-SCAL-001 | The system MUST support the expected scale of one to five users without paid infrastructure beyond CON-010. |
| NFR-SCAL-002 | The API SHOULD be stateless, so that it can be scaled horizontally later. |

### 7.3 Availability and reliability (`NFR-REL`)

| ID | Requirement |
|---|---|
| NFR-REL-001 | The database MUST be backed up daily, see section 5.4. |
| NFR-REL-002 | A failed city data import MUST NOT leave the city data partially updated. |

### 7.4 Security (`NFR-SEC`)

| ID | Requirement |
|---|---|
| NFR-SEC-001 | All traffic MUST use HTTPS. |
| NFR-SEC-002 | The API MUST validate all input against its schemas. |
| NFR-SEC-003 | The API MUST check on every request that the user may access or change the requested resource. |
| NFR-SEC-004 | Write endpoints MUST be rate-limited. |
| NFR-SEC-005 | The system SHOULD meet OWASP ASVS level 1. |
| NFR-SEC-006 | Secrets MUST NOT be stored in the repository. |

### 7.5 Privacy and GDPR (`NFR-GDPR`)

| ID | Requirement |
|---|---|
| NFR-GDPR-001 | The system MUST provide a privacy policy and an imprint. |
| NFR-GDPR-002 | Users MUST be able to delete their account and data, see FR-AUTH-009. |
| NFR-GDPR-003 | Users SHOULD be able to export their data in a machine-readable format. |
| NFR-GDPR-004 | Non-essential cookies, including affiliate tracking, MUST NOT be set before consent. |
| NFR-GDPR-005 | Personal data SHOULD be stored in the EU. |

### 7.6 Usability and accessibility (`NFR-UX`)

| ID | Requirement |
|---|---|
| NFR-UX-001 | The web client MUST be usable on screens from 360 px wide. |
| NFR-UX-002 | The web client SHOULD meet WCAG 2.2 level AA, except for the map itself. |
| NFR-UX-003 | Logging a visit from a city page SHOULD take no more than three interactions. |

### 7.7 Localization (`NFR-L10N`)

| ID | Requirement |
|---|---|
| NFR-L10N-001 | The interface MUST be available in English. |
| NFR-L10N-002 | All interface text SHOULD be kept in translation files, so that more languages can be added without code changes. |
| NFR-L10N-003 | Dates and numbers SHOULD be formatted according to the user's locale. |

### 7.8 Maintainability (`NFR-MAINT`)

| ID | Requirement |
|---|---|
| NFR-MAINT-001 | TypeScript MUST be used in strict mode. |
| NFR-MAINT-002 | Business rules in section 3 MUST be covered by automated tests. |
| NFR-MAINT-003 | Database schema changes MUST be made through versioned migrations. |
| NFR-MAINT-004 | Types and schemas shared between the web client and the API MUST live in the shared package. |

### 7.9 Portability (`NFR-PORT`)

| ID | Requirement |
|---|---|
| NFR-PORT-001 | The API contract MUST NOT depend on the backend framework, see CON-009. |
| NFR-PORT-002 | The base map provider MUST be replaceable without changes to the city layer, see FR-MAP-003. |
| NFR-PORT-003 | The API MUST be usable by a future mobile client without changes specific to the web client. |

### 7.10 Licensing and attribution (`NFR-LIC`)

| ID | Requirement |
|---|---|
| NFR-LIC-001 | The map and city pages MUST show the attribution required by OpenStreetMap, Mapbox and the satellite imagery. On the map it is folded into a button under the zoom buttons that opens it, as Mapbox's compact attribution; the Mapbox logo always shows. |
| NFR-LIC-002 | The use of OSM data MUST comply with the ODbL. |
| NFR-LIC-003 | Images from Wikimedia Commons MUST be shown with author and licence. |

### 7.11 Search engine optimisation (`NFR-SEO`)

City pages are the main way new people find Flanr, so public pages must be readable by search engines and look good when shared.

| ID | Requirement |
|---|---|
| NFR-SEO-001 | Every public page MUST have its own title, description and canonical URL. |
| NFR-SEO-002 | Public pages SHOULD have Open Graph and Twitter preview data, so that a shared link to a city, profile or list shows a title, a description and an image. |
| NFR-SEO-003 | Pages that are not public content, such as sign-in, sign-up, settings and private profiles, MUST NOT be indexed. The map with an open city panel MUST NOT be indexed either and names the city page as its canonical URL, so that a city has one indexed page. |
| NFR-SEO-004 | The system MUST serve a `robots.txt` and sitemaps of the indexable pages, split into files within the limits of the sitemap protocol. |
| NFR-SEO-005 | City pages SHOULD carry structured data (JSON-LD) with the name, the coordinates and links to Wikipedia and Wikidata. |
| NFR-SEO-006 | Only cities above a population threshold MUST be indexed and listed in the sitemaps; the pages of smaller places stay reachable but are marked not to be indexed. The threshold is 50,000 people. Well-known smaller cities, such as Hallstatt, Kotor or Český Krumlov, are also indexed through a list kept by the developer (OI-022). |

---

## 8. Out of scope

- An iOS application, unless the project shows real commercial potential.
- An Android application in this version.
- Offline use.
- Booking or selling travel inside Flanr.
- A paid subscription. If introduced later, it MUST follow BR-015.
- Creating visits from imported location history, see BR-014.
- Separate visibility settings for individual visits or ratings.

---

## 9. Open issues

| ID | Issue | Area | Status |
|---|---|---|---|
| OI-001 | Friendship model: mutual friendship with requests, one-way following, or both. | Social | Direction agreed 2026-11-16: one-way following, with requests for private profiles, see FR-SOC-001; details before R2 |
| OI-002 | Which OSM extract to use for the initial import: Geoapify, Overture Maps Divisions or a custom extract. | Data | Resolved 2026-11-10: Geofabrik regional extracts, see §5.3 |
| OI-003 | How to treat settlements without a mapped boundary: import them as points only, or skip them. | Data | Resolved 2026-11-10: import as points only, see §5.3 |
| OI-004 | How the community rating should take into account that cities change over time. | Ratings | Open |
| OI-005 | What happens to a rating when the user deletes all their visits to the city. | Ratings | Resolved 2026-11-12: the rating is deleted after a confirmation, see BR-005 |
| OI-006 | How text reviews relate to visit posts in the social part. | Ratings, Social | Open, before R2 |
| OI-007 | Confirm that the suggested subjective rating is the criteria average rounded to the nearest 0.5. | Ratings | Resolved 2026-11-12: confirmed, halves round up, see BR-007 |
| OI-008 | Whether and how visits with month or year precision appear in the trip calendar or in a separate monthly view. | Statistics | Tentative 2026-11-17: the calendar covers only the period in which every visit has a day, earlier visits are counted in a note, see FR-STAT-003; to be revisited after the MVP |
| OI-009 | Detailed role model and moderation process. | Moderation | Open, before R2 |
| OI-010 | Username rules: allowed characters, how often it can be changed, whether old profile URLs redirect. | Profile | Resolved 2026-11-12: see FR-PROF-001 |
| OI-011 | Whether sorting by community rating requires a minimum number of ratings. | Search | Resolved 2026-11-13: the user sets the minimum, 10 by default, see FR-SRCH-003 |
| OI-012 | Whether friends can see a private profile. | Privacy | Resolved 2026-11-16: accepted followers see it, see FR-SOC-002 |
| OI-013 | Limits for photos: formats, size, number per user and city. | Photos | Open, before R2 |
| OI-014 | Fields of a place and the list of place categories. | Places | Open |
| OI-015 | Whether a Timeline.json file is processed on the client or on the server, and whether it is stored. | Import | Open |
| OI-016 | What happens to comments and approved photos when a user deletes their account. | Data | Open, before R2 |
| OI-017 | Hosting provider for the web client, API and database. | Operations | Open, most likely a Hetzner VPS |
| OI-019 | Whether a lived-in city can have a period (from, to), and how lived-in periods appear in time-based statistics. | Visits | Resolved 2026-11-12: optional period, not part of time-based statistics, see BR-016 |
| OI-018 | Whether planned trips can have dates, or the Planned list stays a simple set of cities. | Lists | Open |
| OI-020 | How cities that are part of a municipality count in statistics and filters, for example whether "cities visited" can exclude them, and how population totals avoid counting people twice (BR-017). | Statistics | Open |
| OI-021 | How to treat OpenStreetMap settlement points that stand for a municipality which is not a settlement (for example Möhnesee): detect and drop them on import, or correct them by hand. In Germany 82 of 9,505 cities that represent their municipality are suspects: the municipality names a different settlement as its seat. | Data | Resolved 2026-11-17: the source data is followed, such points stay cities; wrong data is fixed in OpenStreetMap, not in Flanr; the signs for detecting such points later are in DECISIONS.md |
| OI-022 | The population threshold above which city pages are indexed by search engines (NFR-SEO-006). | SEO | Resolved 2026-11-17: 50,000 people, plus a hand-picked list of well-known smaller cities, see NFR-SEO-006 |
| OI-023 | How many cities one addition by rules can add (FR-LIST-008), and what the preview shows when the rules match more, for example all villages of a country. | Lists | Open, before R2 |
| OI-024 | How suggested rules are found (FR-LIST-009): how many cities of a list or of the default lists it takes, which population thresholds are offered, and how dismissed suggestions are remembered. | Lists | Open |
| OI-025 | Where the trip calendar (FR-STAT-003) and the summary statistics (FR-STAT-001) are shown, now that the calendar is not in the left panel of the map: on a statistics screen of their own or on the profile. Its last day must be the user's today; the API now ends it on the latest date anywhere on Earth. | Statistics | Resolved 2026-12-14: on a statistics page of the profile, `/users/{username}/stats`, opened from the left panel; the calendar ends on the user's own today, which the browser knows, see FR-STAT-003, FR-STAT-007 and §6.1 |
| OI-026 | What happens to the note of a planned city when the user logs a visit to it and the city moves to the Visited list (FR-LIST-010): it is kept with the city, moved to the first visit, or dropped after a warning. | Lists | Open, before R2 |
| OI-027 | Details of connected AI assistants (FR-AI-001…002): the protocol, which actions are offered and with which permissions, whether deleting is allowed, limits per assistant, and how a Google Maps link in a note is matched to a place in Flanr (FR-LIST-010). | AI assistants | Open |
| OI-028 | Separate themes for the interface and for the map in the settings: which choices each has, and whether the map follows the interface by default. | UI | Resolved 2026-12-07: the map settings have a map theme of light, dark or system, the system by default; the theme of the left panel changes only the interface, §6.1 |
| OI-029 | What the Saved and Profile tabs of the phone's bottom bar open, apart from the account screen of the search bar's account button. | UI | Open |
| OI-030 | Whether following other users (FR-SOC-001…002) comes with the profile pages in the MVP, although the feed stays in R2, or stays in R2 with the feed. | Social | Open |
| OI-031 | What "countries and regions" shows: the user's statistics by country and first-level region (FR-STAT-002), or pages of countries and regions like the city page, with their data, cities and ratings. Since 2026-12-14 the statistics page has a tab with a table of the period's countries (FR-STAT-007); the regions wait for this issue. | Statistics, UI | Open |

---

## Appendix A. Traceability matrix

| Concept section | Requirements |
|---|---|
| Idea | §1.2, §2.2 |
| Accounts and guests | FR-AUTH-001…010, FR-PROF-001…003, FR-STAT-005 |
| Cities | BR-001, BR-017, BR-018, FR-CITY-001…012, FR-SRCH-001…002, §5.2 City, §5.2 Municipality |
| Visits and dates | BR-002, BR-003, BR-011, BR-012, FR-VIS-001…009, FR-STAT-004 |
| Cities the user has lived in | BR-016, FR-VIS-010, FR-MAP-005, FR-STAT-001 |
| Rating cities | BR-005…BR-009, FR-RATE-001…008, FR-CITY-003, FR-SRCH-003 |
| Lists | BR-004, FR-LIST-001…011, FR-MAP-006, FR-SRCH-004 |
| AI assistants | FR-AI-001…002, FR-LIST-010 |
| Map and statistics | FR-MAP-001…009, FR-STAT-001…007, FR-IMP-001, BR-014, §6.1 |
| Social features | FR-PROF-004, FR-SOC-001…006, FR-SRCH-005 |
| Privacy | BR-013, FR-PRIV-001…003, FR-LIST-005 |
| Photos and attachments | FR-ATT-001…002 |
| Places | BR-010, FR-PLACE-001…003 |
| Moderation | FR-MOD-001, FR-CITY-007…008 |
| Project context | §1.2, §2.3, CON-010, CON-011, NFR-L10N-001 |
| Technology | CON-001…009, FR-CITY-005, FR-MAP-001…003, §6.2, NFR-PORT |
| Monetization | BR-015, FR-AFF-001…004, NFR-GDPR-004, §8 |

## Appendix B. Place categories

To be defined. See OI-014.

## Appendix C. Rating colour scale

City ratings are shown with the following colours. Ratings between two whole numbers, such as 7.5 or a community rating of 7.83, use a colour linearly interpolated between the two neighbouring colours.

| Rating | Colour |
|---|---|
| 1 | `#5f3a74` |
| 2 | `#a44257` |
| 3 | `#e9493a` |
| 4 | `#f9951f` |
| 5 | `#f4cf3f` |
| 6 | `#8dc252` |
| 7 | `#25b464` |
| 8 | `#1f8e4f` |
| 9 | `#196839` |
| 10 | `#17a0f5` |
