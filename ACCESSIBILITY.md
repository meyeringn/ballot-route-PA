# Accessibility statement

Ballot Route PA is built for Disabled voters first. Our target is **WCAG 2.2 Level AA**.

## What we've built in

- **One question per screen.** Each question is a `fieldset` with a `legend`, and focus moves to the new question.
- **Screen readers.** A polite live region announces every step ("Stop 3 of 6…") and when a route or report is ready. The route is a real ordered list, and decorative graphics are hidden from assistive tech.
- **Keyboard.** Every control works from the keyboard. There's a skip link, visible 4px focus rings, and no hover-only content.
- **Vision.** You can switch between three text sizes and a high-contrast mode, and both choices are remembered on your device. The typeface is Atkinson Hyperlegible. Body text meets 4.5:1 contrast and large text meets 3:1, and color is never the only signal: every warning has a text label.
- **Motor.** Touch targets are at least 44px, with large choice tiles and no time limits.
- **Cognitive.** The app uses plain language, short sentences, one task at a time, and consistent "stop" language throughout. Your progress is saved on your device.
- **Motion.** Arrival animations turn off when your device asks for reduced motion.
- **Print.** The route prints as a one-page card with the source URLs written out.
- **Zoom.** The layout is designed to reflow at 400% zoom and 320px widths. It has been checked at 390px and 1280px widths so far.

## How it's tested

- **Automated, on every change:** before a change goes live, axe-core checks each page against WCAG 2.2 A and AA rules at phone (375px) and desktop (1280px) widths. Any failure is flagged on the pull request. [See the latest results](https://github.com/meyeringn/ballot-route-PA/actions/workflows/accessibility.yml).

Automated tools catch only some barriers. Disabled people still need to test.

## Known gaps and plans

- English and Spanish are supported, and the page's `lang` attribute changes with the language, so screen readers switch voices. Other languages are planned.
- We haven't completed a formal audit with assistive-technology users yet. We'd love your help.

## Tell us what's not working

Open an issue on GitHub, or email the maintainer from the GitHub profile. Please include your device, browser and assistive technology if you can. Accessibility bugs are treated as top priority.
