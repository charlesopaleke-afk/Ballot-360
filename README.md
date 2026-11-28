# Ballot 360

**36 States. One FCT. Millions of Decisions.**

Ballot 360 is a nonpartisan, interactive civic education simulation designed to help Nigerians practice making informed, safe, peaceful, and independent decisions before, during, and after elections.

> The election is not just about the ballot. It's about the decisions you make before, during and after you vote.

## Purpose
- Educate citizens about vote buying, misinformation, intimidation, voter participation, ballot secrecy, and peaceful civic engagement.
- Simulate everyday election-related dilemmas using fictional characters and communities.
- Encourage independent decision-making and responsible reporting.
- Provide a nationwide civic-engagement dashboard across Nigeria's 36 states and the Federal Capital Territory (FCT).

Ballot 360 is educational. It is not affiliated with a political party or candidate, and its simulation results are not election forecasts or polling data.

## Candidate information and simulated ballot
- Present publicly verifiable presidential and governorship contestants for the relevant election cycle.
- Prioritize INEC candidate lists/final notices and cross-check candidate identity, party affiliation and status against official party/candidate sources.
- Display source links, retrieval/verification dates and a clear status (verified, pending verification, withdrawn/disqualified where officially confirmed).
- Do not invent candidates, endorsements, manifestos or policy positions. Clearly distinguish official records from candidate-supplied claims and independent reporting.
- Allow users to cast a simulated ballot without registration or login. This is a civic simulation, not an official vote or election result.

## No-login, one-vote anti-duplicate policy
- Enforce one accepted simulated ballot per election contest and browser/device identifier, and one per public IP address.
- Validate both restrictions on the server, not only in browser code; use Cloudflare Workers and atomic database uniqueness/transaction controls.
- Derive a keyed hash of the IP address at the edge; do not store raw IP addresses in the vote table. Restrict access and define a short, documented retention period for anti-abuse hashes.
- Generate a random first-party device token; do not use invasive device fingerprinting.
- Explain that shared Wi-Fi/mobile carrier IPs may cause multiple people to appear as one address and may prevent another vote from that network. Provide a clear support/appeal path if a legitimate participant is blocked.
- This is best-effort duplicate prevention, not proof of one human/one vote. Users can change devices, browsers or networks, and IPs may be shared or reassigned.
- Publish only aggregated results; never expose IP/device identifiers or individual ballot selections.

## Proposed MVP
- Responsive landing page and onboarding.
- Nigeria state and FCT selector.
- Interactive scenario engine (10–15 initial scenarios).
- Vote-buying refusal and safe-response mini-game.
- Misinformation and election-safety simulations.
- Civic scoring and personal outcome report.
- Mock national dashboard and state-level activity view.
- Shareable result card.
- Scenario/content management direction.

## Core scoring dimensions
- Integrity
- Participation
- Information literacy
- Safety and peaceful engagement

Scores reflect choices within the simulation, not the user's real-world character.

## Technology direction
- React
- Tailwind CSS
- Framer Motion
- Nigeria map using SVG/GeoJSON
- JavaScript scenario and scoring engine
- Cloudflare deployment, with Workers and D1 considered for server-side functionality and persistence

## Documentation
See [BLUEPRINT.md](./BLUEPRINT.md) for the product blueprint, gameplay flow, scenarios, scoring, dashboard and roadmap.

## Status
**Planning / blueprint stage.** No application implementation has begun.
