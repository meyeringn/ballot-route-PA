# Changelog

Notable changes to this project. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and each version matches a tag on [GitHub Releases](https://github.com/meyeringn/ballot-route-pa/releases).

## [Unreleased]

- Use the state's official 2027 primary dates, now posted at pa.gov: register by May 3, apply for a mail ballot by May 11, vote or return your ballot by May 18. The "Projected" labels are gone because the dates are confirmed.
- Fix the Spanish route page scrolling sideways on phones: long link names now wrap.
- Add a Content-Security-Policy, so the page can load only its own files, its font and the visit counter.
- County election office contacts for all 67 Pennsylvania counties (phone, office email where listed, address, website), in English and Spanish, shown on every route, in Door Check, and used to address the Door Check email. Sourced from the PA Department of State, verified December 11, 2026.
- Restore the Spanish (Español) version on `main`. PR #2 had merged into the calendar branch after that branch had already merged, so v1.0.0 shipped English-only.
- Pin every GitHub Action to an exact commit, add an OpenSSF Scorecard check, a standard row of README badges, and this changelog.

## [v1.0.0] - 2026-12-11

Plan your route to the ballot. A free, accessible voting-plan builder and polling-place access checker for Disabled Pennsylvania voters and the organizers who support them. No account, no cookies, every rule sourced to pa.gov.

Live: https://meyeringn.github.io/ballot-route-PA/

Changes merged through pull requests:

- Add deadlines to my calendar, a share card, and a README hero (#1, 2026-12-08)
- Add Spanish (Español) across the whole app (#2, 2026-12-08)
- Add accessibility check on every pull request (WCAG 2.2 AA) (#3, 2026-12-10)

Earlier work was committed straight to main; the commit history has every change. Known accessibility issues are tracked in ACCESSIBILITY.md.

[Unreleased]: https://github.com/meyeringn/ballot-route-pa/compare/v1.0.0...HEAD
[v1.0.0]: https://github.com/meyeringn/ballot-route-pa/releases/tag/v1.0.0
