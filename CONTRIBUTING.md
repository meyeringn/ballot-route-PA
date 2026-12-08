# Contributing

Thank you for helping more Disabled Pennsylvanians vote. Read [CLAUDE.md](CLAUDE.md) first. It's the spec, and it applies to human and AI contributors alike.

## Ground rules

1. **Every fact needs a source.** Add the source to `SOURCES` in `js/data.js` and reference it. Official `.gov` pages are preferred.
2. **Don't hard-code rules in the UI.** Facts belong in `data.js`, logic in `route.js` and DOM code in `app.js`.
3. **Plain language.** Aim for a 6th–8th grade reading level. Use identity-first language ("Disabled voters").
4. **Stay nonpartisan.** No candidates, endorsements or party positions.
5. **Accessibility isn't optional.** Test with only a keyboard, at 200% zoom and at a 360px width. Test with a screen reader if you can.

## Workflow

```bash
npm test                    # must pass
python3 -m http.server 8080 # walk through Plan, Route, Door Check and Print
```

Then open a pull request that explains what changed and why, and links any new sources.

## Good first issues

- A Spanish translation of `data.js` strings
- Adding county election office emails to Door Check (with sources)
- An `.ics` calendar download for the deadlines
- Testing with NVDA, JAWS, VoiceOver and TalkBack, and filing what you find
