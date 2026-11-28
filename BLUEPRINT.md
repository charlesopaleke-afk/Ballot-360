# Ballot 360 — Product Blueprint

## 1. Vision
Create a civic education simulation that allows Nigerians to rehearse responsible election-day decisions in an engaging, accessible, nonpartisan digital experience.

**Campaign tagline:** 36 States. One FCT. Millions of Decisions.

**Campaign message:** The election is not just about the ballot. It's about the decisions you make before, during and after you vote.

## 2. Objectives
1. Increase awareness of vote buying and its risks.
2. Teach practical ways to verify election-related information.
3. Encourage safe responses to intimidation and threats.
4. Reinforce ballot secrecy and independent voting.
5. Promote peaceful participation and evidence-based accountability.
6. Provide a transparent civic-learning activity dashboard.

## 3. Audience
- First-time voters
- Young and returning voters
- Community civic educators
- General Nigerian citizens

## 4. Nonpartisan safeguards
- Scenarios remain fictional and nonpartisan, but the simulated ballot may display real candidates and parties using verified public records. Do not imply endorsement or advocate for a candidate.
- Fictional characters, polling locations and incidents.
- No predictions about election results, turnout or vote share.
- Clearly label dashboard figures as simulation or demo data until valid, documented real participation data exists.
- Avoid profiling users by political opinion or inferring voting preferences.
- Provide neutral educational references and safe, lawful options.
- Explain that simulation scores measure in-game responses, not a person's real integrity or civic worth.

## 5. Geographic experience
Provide a Nigeria selector featuring all 36 states and the Federal Capital Territory (FCT). The user may choose a state to enter a fictional local context, with scenario language and setting adapted carefully without stereotyping any state, ethnic group, religion or community.

States:
Abia, Adamawa, Akwa Ibom, Anambra, Bauchi, Bayelsa, Benue, Borno, Cross River, Delta, Ebonyi, Edo, Ekiti, Enugu, Gombe, Imo, Jigawa, Kaduna, Kano, Katsina, Kebbi, Kogi, Kwara, Lagos, Nasarawa, Niger, Ogun, Ondo, Osun, Oyo, Plateau, Rivers, Sokoto, Taraba, Yobe, Zamfara — plus Federal Capital Territory (FCT).

## 5A. Public candidate directory and simulated ballot
The product includes a candidate information module for presidential and governorship contests in Nigeria.

### Coverage
- Presidential contestants for the selected election cycle.
- Governorship contestants for each of Nigeria's 36 states and the relevant election cycle.
- Make clear that governorship elections are state-specific and may not occur on the same date as the presidential election.

### Source hierarchy and verification
1. INEC official candidate lists, final lists, notices and election publications are the primary source for who is officially cleared to contest.
2. Official party websites and candidate-controlled public channels may supplement biographies and policy/manifesto links, but must not override INEC status.
3. Reputable Nigerian news organizations may be used for cross-checking and context, with direct citations.
4. Every candidate record must include source URL(s), source type, date retrieved, last verified date, election cycle, contest/state, party and verification status.
5. Never fabricate a candidate, party, manifesto, quote, photograph, endorsement or policy position. If a fact cannot be verified, label it unavailable or pending verification.
6. Track withdrawals, court decisions and official corrections; preserve a dated update history. Do not describe a person as a confirmed contestant unless supported by the applicable official record.
7. Candidate data is informational and must be presented consistently, without paid ranking or partisan preference.

### Candidate profile fields
- Full name as published by the authoritative source.
- Party name and acronym as officially recorded.
- Contest: President or Governor; state for governorship.
- Official status and election cycle/date.
- Public biography and policy/manifesto summary only where source material exists.
- Source citations and last-verified timestamp.
- Accessible image only where reuse rights/permissions are clear; otherwise use a neutral initials/avatar treatment.

### Simulated voting flow
- No account creation and no login gate.
- User chooses presidential or governorship simulation; for governorship, chooses a state.
- Show a neutral, consistently formatted candidate list and source links.
- User makes a private simulated selection and submits once.
- Clearly label every screen and result as a simulation; it is not an INEC ballot, official election, voter registration process or prediction.

## 5B. No-login duplicate-vote prevention (device token + IP risk controls)
The product must prevent repeat simulated ballots from the same browser/device while avoiding blanket IP blocking that penalizes people sharing a network.

### Primary duplicate prevention — device token
- Generate a cryptographically random first-party device token on first visit. Store it in first-party browser storage and send it with the ballot submission.
- Store only a keyed hash of the token server-side; do not use invasive device fingerprinting.
- Scope uniqueness to the election cycle and contest (presidential or a named state governorship contest).
- Enforce a unique database constraint for (contest, device-token hash). Validate and insert atomically so simultaneous requests from the same device cannot both succeed.
- If the device token has already submitted, show a clear message that this browser/device has already submitted a simulated ballot.
- Explain that clearing browser storage or changing browsers/devices may bypass this control; it is not identity verification and cannot guarantee one human/one vote.

### IP address — risk signal only, not a hard voting lock
- At the Cloudflare Worker edge, read the connecting client IP from Cloudflare's trusted request metadata. Never trust a client-supplied IP header.
- Use IP address for short-window rate limiting, suspicious burst detection and abuse investigation only.
- Do not create a unique database constraint on IP address for ballots.
- Do not reject a normal ballot merely because another person on the same public IP has voted.
- Apply configurable, short-window thresholds and graduated controls to unusual request bursts (for example, temporary throttling, bot challenge or review), rather than a permanent one-vote-per-IP restriction.
- Shared household Wi-Fi, offices, schools, public hotspots and mobile-carrier NAT must be expected cases. Many legitimate users can share one public IP.
- If IP-derived abuse signals are stored, use a keyed HMAC where practical, keep a short documented retention period, restrict access and never store raw IPs in the ballot table or expose them in logs or dashboards.

### Privacy, transparency and ballot secrecy
- Do not require names, phone numbers, email addresses, BVN, NIN, voter card numbers or login credentials to cast a simulated ballot.
- Keep ballot choice separate from device/risk identifiers where technically feasible; publish aggregate totals only.
- Never display or export raw IPs, device tokens or a person's individual candidate selection.
- Publish a plain-language privacy notice describing device token use, IP-based abuse controls, purpose, retention and limitations.

### Important limitations and user disclosure
- This is best-effort browser/device-level duplicate prevention, not proof of one person/one vote. A person may evade it by clearing storage or changing devices/browsers.
- IP addresses can be shared or reassigned. Therefore IP is a rate-limiting and abuse-detection signal, not a unique voter identity.
- Never use this simulated poll to certify official results or make claims about the Nigerian electorate.

## 6. Main user journey
1. **Welcome:** Introduce the purpose and nonpartisan nature of the simulation.
2. **Select location:** Choose state or FCT.
3. **Choose simulation:** Quick challenge or full journey.
4. **Scenario:** Read the fictional situation and select a response.
5. **Feedback:** Explain consequences and provide practical guidance.
6. **Score:** Update skill-based scores and progress.
7. **Report:** Present learning insights and suggestions.
8. **Share:** Generate a shareable civic-learning card (without sensitive data).
9. **Dashboard:** View aggregated simulation activity with demo-data disclosure.

## 7. Scenario catalogue

### Scenario 1 — The long queue
You arrive at a polling unit and see a long queue. Some people are considering leaving.
Choices should emphasize patience, lawful participation, accessibility, and obtaining information from trusted election officials.

### Scenario 2 — The cash offer
A fictional political agent offers money in exchange for your vote. Offer a selectable fictional amount: ₦2,000, ₦5,000, ₦10,000, ₦25,000 or ₦50,000.
Possible responses:
- Decline and leave calmly.
- Avoid confrontation and disengage.
- Seek safe, lawful reporting options.
- Accept the offer (simulation feedback explains the risks and undermines the transactional choice).
Do not encourage entrapment, confrontation or unsafe evidence gathering.

### Scenario 3 — The moved polling unit rumor
A viral message claims your polling unit has been relocated.
Choices: share immediately, rely on the message, or verify through official election channels before sharing or acting.
Teach source checking, timestamps and corroboration.

### Scenario 4 — Intimidation
A tense crowd threatens voters.
Choices should prioritize personal safety, distance, non-confrontation, and appropriate lawful authorities or trusted reporting channels.

### Scenario 5 — Ballot secrecy
Someone asks you to reveal or photograph your ballot to prove how you voted.
Teach the importance of independent choice and ballot secrecy; do not pressure the user to disclose voting preferences.

### Scenario 6 — After the vote
A rumor of manipulation circulates.
Teach verification, calm communication, evidence preservation when safe, lawful complaint channels and peaceful conduct. Discourage vigilantism or inflammatory sharing.

### Scenario 7 — Accessibility and inclusion
A voter encounters a barrier affecting a person with a disability, older voter or someone needing assistance.
Teach respectful, lawful, voter-centered support and the importance of asking rather than assuming.

### Scenario 8 — A misleading result graphic
A screenshot circulates with an unsupported claim.
Teach reverse-checking the claim, consulting credible sources, context and responsible sharing.

### Scenario 9 — Pressure from friends
Friends insist that voting a certain way is proof of loyalty.
Teach autonomy, respect, private decision-making and avoiding coercion.

### Scenario 10 — Community peace
After a contentious event, people are urged to retaliate or gather aggressively.
Teach de-escalation, safety and lawful peaceful action.

Scenarios may be expanded and adapted to state-selected fictional settings. Scenario content should be reviewed for accuracy, accessibility, neutrality and safety.

## 8. Fictional characters
- **Mr. Cashman:** Fictional vote-buying agent used to illustrate transactional pressure.
- **Ada:** Informed voter who demonstrates source verification.
- **Tunde:** First-time voter who asks questions and learns through scenarios.
- **Mama Bisi:** Community voice representing everyday civic concerns (avoid stereotypes).
- **Observer:** Guides lawful, evidence-based accountability.
- **Peace Officer:** Reinforces safety and non-confrontation.

Character names, dialogue and appearance should not imply real political actors or parties.

## 9. Scoring model
Track four dimensions:
- **Integrity:** Independent decision-making and resistance to vote buying/coercion.
- **Participation:** Engagement and lawful participation.
- **Information literacy:** Verification and responsible sharing.
- **Safety:** Non-confrontation and safety-first responses.

Scores can be normalized to 0–100. Each choice should have transparent feedback explaining why the response was helpful, risky or incomplete. Avoid punitive or shaming language.

Suggested overall labels (illustrative, not a judgment of the person):
- Democracy Defender
- Civic Champion
- Conscious Citizen
- Learning in Progress

Avoid labels such as “Vulnerable Voter” that stigmatize users.

## 10. Dashboard
### National view
- Total simulations completed (demo data until live data is available).
- Average score by dimension.
- Scenario completion rates.
- Vote-buying response patterns.
- Misinformation-verification response patterns.
- Peaceful/safety-first response patterns.
- Geographic participation display.

### State view
- Simulations completed for that state.
- Dimension averages.
- Popular scenario learning points.

### Data integrity
- Clearly disclose data origin and date.
- Demo values must be visibly marked.
- Avoid implying participant counts represent actual voters or election forecasts.
- Aggregate privacy-preserving statistics only.
- Do not publish small-group breakdowns that could expose individuals.
- No political preference collection.

## 11. UX / screens
1. Landing / hero.
2. About and how it works.
3. State and FCT selection map.
4. Scenario category selection.
5. Scenario gameplay screen.
6. Feedback and score animation.
7. Progress / personal report.
8. National dashboard.
9. Civic education resources.
10. Shareable score card.
11. Privacy, methodology and disclaimer.
12. Admin/content-management interface (future).

## 12. Visual direction
- Modern, welcoming, civic-tech aesthetic.
- Nigeria-inspired but not party-coded colors; avoid partisan color palettes or logos.
- Clear typography, mobile-first layout, accessible contrast and readable content.
- Interactive Nigeria map.
- Subtle animation, not distracting motion.
- Scenario cards with prominent choices and clear feedback.
- Share card designed for WhatsApp and social media.
- Accessible navigation, keyboard support, reduced-motion option and screen-reader labels.

## 13. Technical direction
### Frontend
- React
- Tailwind CSS
- Framer Motion (with reduced-motion support)
- SVG/GeoJSON Nigeria map
- Scenario data separated from gameplay logic

### Core modules
- State/FCT data
- Scenario content
- Character data
- Scoring rules
- Scenario progression
- Dashboard aggregates
- Share card
- Educational resource links

### Future backend
- Cloudflare Workers
- Cloudflare D1 for structured data, if needed
- Server-side validation for submitted metrics
- Content/admin authentication
- Rate limiting and abuse prevention
- Privacy-conscious analytics

### Required flat root-level project structure
All authored application files and static assets must live directly in the repository root. Do not create `src/`, `public/`, `components/`, `pages/`, `assets/` or other source subfolders.

```
Ballot-360/
  index.html
  package.json
  package-lock.json
  vite.config.js
  wrangler.toml
  README.md
  BLUEPRINT.md
  App.jsx
  main.jsx
  styles.css
  states.js
  scenarios.js
  characters.js
  scoring.js
  map.js
  dashboard.js
  candidates.js
  candidate-sources.js
  ballot.js
  anti-duplicate.js
  privacy.js
  worker.js
  schema.sql
  nigeria-map.svg
  logo.svg
  _redirects
  .gitignore
```

Vite may generate a `dist/` build-output directory for deployment; it is generated output, not a source-code organization folder. Keep source files and authored assets at the root. Cloudflare Worker/D1 configuration and deployment details may be adjusted to the final hosting architecture without introducing source subfolders.

## 13A. Candidate data and anti-duplicate implementation milestones
- Define election-cycle and contest identifiers.
- Import only official INEC candidate records and attach provenance metadata.
- Add candidate source verification and a dated update workflow.
- Implement no-login first-party device token generation.
- Implement edge-side IP HMAC and privacy-conscious retention.
- Add an atomic database uniqueness check for device-token hash per contest.
- Use IP-based short-window rate limiting and bot/abuse detection only; do not hard-block shared IPs.
- Test concurrent submissions, repeat attempts, cleared browser storage, changed IPs, shared Wi-Fi and mobile-carrier NAT.
- Add user-facing disclosure explaining device-level limits and IP abuse controls.
- Confirm aggregate-only reporting and no exposure of individual ballot choices.

## 14. MVP roadmap
### Phase 1 — Foundation
- Landing page
- Responsive layout
- State/FCT selection
- Introductory content

### Phase 2 — Simulation
- Scenario engine
- 10–15 scenarios
- Choice and feedback flow
- Scoring and progress

### Phase 3 — Dashboard
- Mock data clearly disclosed
- National and state views
- Data visualizations

### Phase 4 — Sharing and resources
- Shareable report card
- Civic education library
- Official resource links

### Phase 5 — Quality and launch
- Accessibility testing
- Mobile QA
- Neutrality and content review
- Privacy review
- Performance testing
- Deployment and monitoring

## 15. Success measures
- Scenario completion rate.
- Improvement in information-verification choices after feedback.
- User understanding of vote buying, ballot secrecy and safe reporting.
- Accessibility and usability feedback.
- Repeat engagement with civic learning content.

These are educational product metrics, not election or political metrics.

## 16. Disclaimer
Ballot 360 is a nonpartisan civic education simulation. All scenarios and characters are fictional. Results and scores reflect simulated choices only and do not predict election outcomes, measure actual voter behavior or represent the opinions of any political party, candidate or election authority.

---

# Product Blueprint v2 — Connected civic simulation, voting practice and insight

**Revision:** 28 November 2026

## Product structure

Ballot 360 has three connected experiences sharing one design system and learning model:

1. **Ballot 360 World — Explore.** A fictional, playable Nigerian community in 3D. Players create a local character, explore community locations, meet six original fictional characters and complete branching civic-learning missions.
2. **Ballot 360 Vote — Practise.** A guided, no-login educational ballot flow. The user chooses a clearly labelled fictional contest, reviews sample options, casts one simulated ballot per contest per first-party browser token, and receives a non-identifying confirmation.
3. **Ballot 360 Insight — Understand.** An aggregate-only results view. Practice poll totals are calculated from accepted simulated ballots. A future collation tree will roll up verified source records from polling unit → ward → LGA → state → national.

## Core principles

- Nonpartisan, accessible, mobile-first and privacy-conscious.
- Not INEC, voter registration, an official ballot, certified election results, an election forecast or a representative opinion poll.
- Built-in options and contests are fictional sample data unless independently verified from official public sources.
- No login, NIN, BVN, phone, email or voter-card number is required.
- No individual ballot choice is stored beside the device receipt. Public results contain aggregate counts only.
- Browser-token uniqueness is best-effort device/browser-level protection, not identity verification or a guarantee of one human/one vote.
- IP is used only for short-window abuse controls; a shared IP never creates a permanent one-vote-per-network lock.

## Contest and geography model

The v2 registry supports presidential, governorship, Senate and House of Representatives contest types. Each record carries a stable contest ID, title, election cycle, optional state, geographic level and status (draft, open or closed). Only explicitly open contests accept ballots. Options are enabled per contest; unknown, disabled and closed contest/option combinations are rejected.

The initial open contests are fictional national presidential and Ogun governorship demos. Their option labels are sample placeholders, never real candidates.

The geographic hierarchy is National → State → Senatorial District / Federal Constituency → LGA → Ward → Polling Unit. A future data import must use official INEC boundary and polling-unit references where available. The hierarchy table is a structural foundation, not a claim that official geography has been loaded.

## Vote integrity and privacy

- First-party random browser token; server stores only keyed HMAC.
- D1 unique constraint on (contest_id, device_hash).
- Receipt insertion and tally increment remain an atomic D1 batch; tally changes only when a new receipt is inserted.
- IP HMAC rate windows are short-lived risk controls, not voter identity.
- Turnstile remains optional and disabled until its site/secret configuration and challenge flow are tested.
- Results return enabled option labels, aggregate counts and percentages; they do not return receipts, device hashes or individual selections.

## Insight and collation roadmap

1. **Now:** per-contest aggregate simulated totals and percentages.
2. **Next:** validated area records and contest-to-area assignments.
3. **Then:** source submissions/results records with provenance, timestamps, verification state and correction history.
4. **Then:** calculated roll-ups from polling unit to ward, LGA, state and national.
5. **Finally:** discrepancy review, coverage indicators, public methodology and authenticated role-based administration.

A roll-up must never count both a parent total and its child totals. Missing or unverified child areas must be visible; incomplete coverage must not be presented as a complete result.

## Quality gates

- API contract tests for health, config, contest list, ballot submit and results.
- D1 tests for first ballot, duplicate, concurrent duplicate, distinct devices, same device across contests, disabled options and closed contests.
- Results tests for zero totals, percentage rounding and privacy-safe responses.
- Responsive browser QA, keyboard navigation, visible focus, reduced-motion support and mobile touch targets.
- 3D QA for WebGL fallback, character creation, movement, NPC interaction, mission persistence and reset.
- External browser verification of Pages and Worker before claiming public operation.

## Delivery phases

| Phase | Deliverable | Acceptance criteria |
|---|---|---|
| 1. Contest foundation | Registry, multiple fictional contests, open/closed validation, aggregate result API | Existing demo preserved; second contest isolated; duplicate guard works per contest |
| 2. Guided ballot UX | Contest picker, review, confirmation and count | Contest selection; no login; clear demo labels; understandable errors |
| 3. Insight collation | Geography records, provenance and hierarchical roll-up | Totals derive from child records; gaps and corrections visible |
| 4. Admin governance | Protected admin console and audit log | Role-based writes; no public admin route |
| 5. World expansion | Better animation, collision, audio, missions and accessibility | Playable on common mobile/desktop browsers with fallback |
| 6. Verified public information | INEC-sourced candidate directory | Every real record carries source metadata and current verification state |

## Flat repository rule

All authored source files and assets remain at repository root. Do not add source subfolders such as src, public, components, pages or assets. Generated dist output is permitted. Preserve the existing React/Vite stack.
