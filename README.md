# Ballot 360

**36 States. One FCT. Millions of Decisions.**

Ballot 360 is a nonpartisan civic education simulation for Nigerians. It helps people practise informed, independent, safe and peaceful election-related decisions.

> The election is not just about the ballot. It's about the decisions you make before, during and after you vote.

## Current build

The first MVP implementation is now in the repository:
- Responsive React/Vite single-page experience with root-level source files.
- Playable Three.js 3D community world: create a local character, explore a fictional neighbourhood, walk with keyboard or touch controls, meet six interactive NPCs and complete branching civic-learning missions. Mission progress is saved locally in the browser; no login is required.
- Overview, civic-learning scenarios, guided Nigerian-style voting practice, aggregate poll count and personal learning dashboard.
- Fictional scenario characters/content and transparent scoring feedback.
- Cloudflare Worker API foundation for ballot submission, aggregated results and health checks.
- D1 schema for device-level duplicate prevention, aggregate-only ballot tallies and short-window IP risk counters.
- No-login flow. IP is not a one-vote-per-network lock.

## Guided voting and poll counting\n\nThe practice ballot follows a simplified polling-unit learning flow: accreditation explanation, one-option ballot selection, review and simulated casting, followed by an aggregate count. The results view reads the Worker `/api/results` endpoint and displays totals and percentages for the fictional presidential demo contest, with a manual refresh control. It is not an official INEC process or election poll. It does not perform biometric accreditation, collect voter identity, or represent real candidates.\n\n## 3D community world

The Greenfield neighbourhood is an original, fictional low-poly 3D environment built with Three.js. Players can create a character name and choose a character style, walk around the community, approach Tunde, Ada, Mama Bisi, Mr. Cashman, the Observer and the Peace Officer, then choose dialogue responses that affect mission completion and learning points. The environment is educational and nonpartisan; characters and incidents are fictional. Movement supports WASD/arrow keys and on-screen touch controls. Progress is stored in the current browser only. WebGL support and hardware acceleration are required for 3D rendering.

## Run locally

1. Install Node.js 20 or later.
2. Run `npm install`.
3. Run `npm run dev` and open the local URL Vite prints.
4. Run `npm run build` to create the production build in `dist/`.

The frontend can be previewed without Cloudflare. In that case, the practice ballot is explicitly marked as demo-only and no ballot is stored.

## Cloudflare setup (before live ballot submissions)

1. Cloudflare D1 database `ballot-360-db` has been provisioned and `schema.sql` applied.
2. `wrangler.toml` contains the provisioned D1 database ID.
3. Cloudflare Worker `ballot-360-api` has been uploaded with the D1 binding and observability enabled.
4. The Worker secret `DEVICE_TOKEN_SECRET` has been generated and stored as an encrypted Cloudflare secret; it is not committed to GitHub.
5. The Worker is deployed to the account's `workers.dev` subdomain. Cloudflare Pages project `ballot-360` is configured from the GitHub `main` branch with `npm run build` and `dist` output. The frontend calls the Worker API at `https://ballot-360-api.charlesopaleke.workers.dev`; the Worker allows browser requests from `https://ballot-360.pages.dev`.
6. Turnstile remains disabled. Configure its site and secret keys and test the challenge flow before enabling it for production.

Cloudflare Pages production deployment `645e5cbd-64a5-4433-a4d4-11c2f05d25bf` completed successfully on 28 November 2026. The production build and deploy stages both passed. The D1 schema was verified, and a controlled SQL test confirmed that a duplicate device receipt does not increment the aggregate tally. The public Worker health endpoint and browser-to-API CORS flow could not be externally verified from the deployment session; complete those checks before opening the ballot to public use.

Do not deploy with placeholder database IDs or missing secrets. No production credentials belong in this repository.

## Anti-duplicate and privacy model

- One accepted ballot per first-party browser/device token per contest, enforced server-side with a unique D1 constraint.
- Receipt insertion and aggregate tally increment are executed as one D1 batch so the tally changes only when a new receipt is accepted.
- IP is a short-window abuse/rate signal only. More than 20 requests from one network in a ten-minute window triggers a Turnstile challenge when configured; it does not permanently disqualify that network. Shared Wi-Fi, offices, schools and carrier NAT are not treated as a single voter.
- The Worker validates each contest and option against the enabled D1 option registry; arbitrary option IDs are rejected.
- The Worker reads the connecting IP from Cloudflare request metadata, stores only a keyed HMAC for rate windows, and never stores raw IP alongside a ballot.
- The device token is random and first-party; no invasive device fingerprinting or login is used.
- The database stores a device receipt separately from aggregate option totals. Individual selections are not linked to device identifiers.
- Browser storage clearing or changing devices/browsers can bypass device-level limits. This is not identity verification and cannot guarantee one human/one vote.
- Publish aggregate totals only. Never expose device hashes, IP hashes or individual ballot selections.

## Candidate directory policy

Candidate data must come from verifiable public records, prioritising INEC final candidate lists and official notices. Every record must carry source URLs, election cycle, contest/state, party, retrieval date, last-verified date and verification status. Never invent names, affiliations, manifestos, biographies, endorsements or photographs. Governorship contests are state-specific and may not share the presidential election date.

The current practice ballot uses fictional sample options. It does not yet contain real candidate records.

## Nonpartisan safeguards

- All initial scenarios and characters are fictional.
- The simulation is not an INEC service, official ballot, voter registration portal, certified result, poll or election forecast.
- Dashboard metrics are personal learning progress or clearly marked demo data, not electorate statistics.
- Scores describe choices inside the simulation, not a person's character or political views.
- No NIN, BVN, phone number, email, voter card number or account is required to practise.

## Core learning dimensions

- Integrity and independent decision-making
- Participation and civic engagement
- Information literacy and verification
- Safety and peaceful participation

See [BLUEPRINT.md](./BLUEPRINT.md) for the complete product and content blueprint.

## Blueprint v2 upgrade (28 November 2026)

The product blueprint now defines three connected experiences: **World** (3D civic learning), **Vote** (multi-contest ballot practice) and **Insight** (aggregate results and future geographic collation). The v2 API adds an open-contest registry endpoint, rejects submissions to closed or unknown contests, and returns labelled aggregate totals with percentages. The D1 migration adds contest metadata and a national-to-polling-unit geography foundation while preserving existing ballot receipts and tallies.

Apply the root-level migration-v2.sql file to the existing ballot-360-db D1 database before deploying the v2 Worker. The migration is additive. The new Ogun governorship contest is fictional and uses sample options, not real candidate information.

New API contract:
- GET /api/contests — open fictional contests and their geographic scope.
- POST /api/ballot — validates open contest and enabled option before atomic receipt/tally handling.
- GET /api/results?contest=contest-id — enabled option labels, aggregate votes, percentages and contest total.
- GET /api/health — service health and API version.

The geography table is a structural foundation only; official boundaries, polling-unit identifiers and certified results have not been imported. Ballot 360 remains an educational simulation, not an official election system.
