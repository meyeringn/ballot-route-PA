# Ballot Route PA

[![Tests](https://github.com/meyeringn/ballot-route-pa/actions/workflows/ci.yml/badge.svg)](https://github.com/meyeringn/ballot-route-pa/actions/workflows/ci.yml) [![Accessibility check](https://github.com/meyeringn/ballot-route-pa/actions/workflows/accessibility.yml/badge.svg)](https://github.com/meyeringn/ballot-route-pa/actions/workflows/accessibility.yml) [![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/meyeringn/ballot-route-pa/badge)](https://scorecard.dev/viewer/?uri=github.com/meyeringn/ballot-route-pa) [![License](https://img.shields.io/github/license/meyeringn/ballot-route-pa)](LICENSE) [![Latest release](https://img.shields.io/github/v/release/meyeringn/ballot-route-pa?label=release)](https://github.com/meyeringn/ballot-route-pa/releases/latest)

**Plan your route to the ballot.** *Planifique su ruta hacia la papeleta.* Ballot Route PA is a free, accessible, no-account web app, in **English and Spanish**, for Disabled Pennsylvania voters and the organizers, volunteers and family members who help them vote.

[![Share card for Ballot Route PA: a gold transit line with five stops under the headline Every voter deserves a route to the ballot that works.](og-image.png)](https://meyeringn.github.io/ballot-route-PA/)

**Live site:** https://meyeringn.github.io/ballot-route-PA/

---

## Why this exists

In the November 2026 election, the Philadelphia wards with the most Disabled residents had the lowest turnout. Across Pennsylvania, the lowest-turnout counties had disability rates well above the state average. Fewer than half of Philadelphia's voting divisions vote in a building the city codes as fully accessible.

Pennsylvania offers real options that can close that gap: alternative ballots, emergency absentee ballots, an accessible remote ballot, designated agents and help at the polls. But they're scattered across many pages and PDFs, and each has its own deadline. Ballot Route PA turns them into one personal plan.

## What it does

### Gold Line: Plan my route
Answer six plain questions: county, registration, party (because primaries are closed), how you'd like to vote, what would make it easier, and whether your polling place is accessible. You then get a **personal route drawn as a transit line**:

1. **Board here:** check or complete your registration
2. **Transfer point:** choose how to vote (from home or in person)
3. **Express stop:** apply for your ballot, or prepare for the polls
4. **Destination:** return your ballot or vote on Election Day
5. **Detour:** your backup plan (emergency absentee ballot, surrendering your mail ballot, hotline)

Every stop shows its deadline, a live countdown and a link to the official pa.gov source. You can print the route as a one-page card, share it with a link that holds only your answers, or **add your deadlines to your calendar**: a standard `.ics` file with an alert 3 days before each one, which works with iPhone, Android, Google, Outlook and screen-reader-friendly calendar apps.

### Blue Line: Door Check
An Election Day checklist for polling-place access, from the curb to the ballot: parking, the path, the entrance, the door, the route inside, and the accessible voting machine. It produces a dated report you can copy, email to the county board of elections or download.

### Your county election office, all 67 counties
Every route ends with a card for the voter's own county election office: phone (tap to call), office email where the county lists one, street address and website. Door Check shows the same contact under the county picker, and "Open in email" addresses the report to the county when it has an office email. Contacts come from the [PA Department of State's county contacts list](https://www.pa.gov/agencies/vote/contact-us/contact-your-election-officials) and live in `COUNTY_OFFICES` in `js/data.js`, with a `COUNTY_VERIFIED` date. Staff mailboxes are left out because they change.

### Departures board
The next election's deadlines with countdowns. Dates that aren't on an official state calendar yet are clearly marked **Projected**.

## Principles

- **Accuracy first.** Every rule and date lives in [`js/data.js`](js/data.js) with an official source and a "last verified" date.
- **Accessible by design.** Built to WCAG 2.2 AA, with one question per screen, full keyboard use, screen-reader announcements, text-size and high-contrast toggles, reduced-motion support and the [Atkinson Hyperlegible](https://www.brailleinstitute.org/freefont/) typeface. See [ACCESSIBILITY.md](ACCESSIBILITY.md).
- **Private.** No accounts, cookies or server. Answers stay in your browser. The optional page counter (GoatCounter) is cookieless and collects no personal data.
- **Nonpartisan.** No candidates or endorsements. Not legal advice.
- **Identity-first language.** We say "Disabled voters" (in Spanish, "votantes discapacitados").
- **English and Spanish.** One tap switches every screen, the route, Door Check reports and the calendar file. Spanish uses the Pennsylvania Department of State's own terms ("papeleta alternativa," "junta electoral del condado") and links to its Spanish pages where they exist. The choice is remembered and travels in share links.

## Run it locally

No build step and no dependencies.

```bash
git clone https://github.com/meyeringn/ballot-route-PA.git
cd ballot-route-PA
python3 -m http.server 8080   # then open http://localhost:8080
npm test                      # runs the unit tests with Node's built-in runner (Node 20+)
```

## Project structure

```
index.html        all views
css/styles.css    transit-signage design system, print and high-contrast styles
js/data.js        every fact, deadline, source and checklist item
js/data-es.js     Spanish text for those facts (translation only, no new facts)
js/i18n.js        every sentence and interface string, in English and Spanish
js/route.js       pure logic: route builder, deadlines, share links, Door Check report
js/app.js         DOM wiring
tests/            node --test unit tests
CLAUDE.md         spec and working rules for human and AI contributors
```

## Updating for a new election

Edit `ELECTION` in `js/data.js` (and the matching Spanish labels in `js/data-es.js`), replace projected dates with the official calendar when Pennsylvania posts it, update `VERIFIED`, and run `npm test`. Re-check `COUNTY_OFFICES` against the state's county contacts page at the same time and update `COUNTY_VERIFIED`. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Sources

All voting rules come from the Pennsylvania Department of State, including [Accessible Voting](https://www.pa.gov/agencies/vote/voter-support/accessible-voting), [Alternative Ballot](https://www.pa.gov/agencies/vote/voter-support/accessible-voting/alternative-ballot), [Accessible Remote Ballot](https://www.pa.gov/agencies/vote/voter-support/accessible-voting/accessible-remote-ballot-marking-solution-for-mail-voting), [Mail and Absentee Ballots](https://www.pa.gov/agencies/vote/voter-support/mail-in-and-absentee-ballot) and [Emergency Absentee Ballot](https://www.pa.gov/agencies/vote/voter-support/mail-in-and-absentee-ballot/emergency-absentee-ballot). The 2027 primary date comes from [Berks County's future election dates list](https://www.berkspa.gov/getmedia/204214cb-6e78-4b8c-be68-d2376a43ad63/Future-Election-Dates-2026-32.pdf).

## Related tools

- [BallotGap PHL](https://meyeringn.github.io/ballotgap-phl/): Philadelphia polling-place accessibility lookup

## License

Code is under the [MIT License](LICENSE). Content in `js/data.js` paraphrases public-domain government information.

Made in Philadelphia by [Nico Meyering](https://www.linkedin.com/in/nicolasmeyering), a Disabled voter, poll worker and civic technologist.
