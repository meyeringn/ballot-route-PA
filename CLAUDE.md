# Ballot Route PA: project spec and working rules

This file is the source of truth for anyone (human or AI) changing this repo. Read it before you edit.

## What this is

A static, no-account web app that helps Disabled Pennsylvania voters, and the volunteers and organizers who support them, make a voting plan and report polling-place access barriers.

Two modes:

1. **Plan my route**: six plain questions build a personal "route to the ballot." It is drawn as a transit line where each stop is a step, with its deadline and the official link.
2. **Door Check**: an Election Day checklist for polling-place access. It produces a dated plain-text report and a pre-filled email to the county board of elections.

## Non-negotiables

1. **Accuracy.** Every rule, deadline and link lives in `js/data.js`, with an official source URL and a `verified` date. Never hard-code a rule in the UI. If a 2027 date is not on an official state calendar yet, mark it `projected: true` and say so in the UI.
2. **Nonpartisan.** No candidates, parties' positions or endorsements. Party is asked only because Pennsylvania primaries are closed.
3. **Not legal advice.** The footer says so. Point people to their county board and 1-877-VOTESPA.
4. **Accessibility is the product.** Follow WCAG 2.2 AA:
   - Semantic HTML, with one question per screen in a `fieldset` and `legend`.
   - Visible focus, a skip link, and focus moved to each new screen's heading.
   - A polite live region announces each step.
   - Every action works from the keyboard. No hover-only content.
   - Respect `prefers-reduced-motion`. Offer text-size and high-contrast toggles.
   - Use Atkinson Hyperlegible, falling back to system fonts.
   - Print styles produce a one-page route card.
5. **Language.** Use identity-first language ("Disabled voters"; in Spanish "votantes discapacitados", "personas discapacitadas"). Write plainly, at about a 6th–8th grade level, in short sentences. **Every string exists in English and Spanish**: sentences in `js/i18n.js` (`PHRASES`, `UI`), fact text in `js/data-es.js`. Spanish uses the PA Department of State's terms and formal "usted". `tests/i18n.test.js` fails if a key is missing in either language.
6. **Privacy.** No cookies, accounts, forms posted to servers or third-party scripts beyond the font CDN and the optional cookieless GoatCounter counter. The Content-Security-Policy meta tag in `index.html` lists every outside host, so a new one must be added there or the browser blocks it. A plan is shared only through a URL the user copies.
7. **No build step.** Vanilla HTML, CSS and ES modules. It must run on GitHub Pages as is.
8. **Branding.** This is an independent community tool. Don't add organizational logos or partner names without the maintainer's sign-off.

## Architecture

```
index.html        markup for every view (landing, wizard, route, door check, deadlines)
css/styles.css    design tokens + components + print + high-contrast
js/data.js        ALL facts: election dates, options, sources, counties, checklist
js/data-es.js     Spanish text for data.js (translation only) + localize()
js/i18n.js        every sentence (PHRASES) and interface string (UI), EN + ES
js/route.js       pure functions (no DOM): buildRoute, deadlines, encode/decode, door report
js/app.js         DOM wiring only
tests/*.test.js   node --test unit tests for route.js and data.js
```

Keep `route.js` free of DOM calls, so it stays testable.

## Updating for a new election

1. Edit `ELECTION` in `js/data.js`: the date, the deadlines, `projected` flags and `DATES_VERIFIED`. Update the Spanish name and labels in `js/data-es.js`.
2. Run `npm test`.
3. Open `index.html` through a local server (`npx serve` or `python3 -m http.server`) and walk through all of the flows.

## Definition of done for any change

- `npm test` passes.
- You've used the change with only a keyboard.
- You've checked it at 200% zoom and at a 360px width, in English and in Spanish.
- Any new fact has a source URL in `data.js`.

## Before you say it's done
- A Stop hook (`.claude/hooks/tests-before-done.sh`) runs the tests when files have changed, and sends you back if they fail.
- Show proof: the command you ran and its output, or a screenshot of the page. "All tests pass" isn't enough by itself.
- Ask the `change-reviewer` agent to review the diff before you open a pull request.
