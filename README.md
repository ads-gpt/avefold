# Adarsh · Software Engineer

A responsive contact card for Adarsh with a short bio, JavaScript, Python and Full-Stack Development skills, email and social links. Visitors can save a vCard 4.0, copy the email or share the profile. The AI-generated portrait is identified as a placeholder in the bio.

## Open or publish

Open `index.html` directly with the adjacent `assets/` directory intact. No installation, build, network connection or server is required to render the card. For static hosting, publish just `index.html` and `assets/` over HTTPS.

For an optional HTTP preview, run `python3 -m http.server 8000 --bind 127.0.0.1` in the project directory and open [localhost](http://127.0.0.1:8000/).

## Project files

| Path | Purpose |
| --- | --- |
| `index.html` | Semantic profile markup, inline Lucide SVGs, early theme initialization and license notices |
| `assets/card.css` | Compiled Tailwind CSS v4 utilities, custom responsive styles and embedded Inter font |
| `assets/card.js` | Deferred vanilla JavaScript for themes, vCard generation, sharing, copying and feedback |
| `assets/mountains.webp`, `assets/portrait.webp`, `assets/favicon.svg` | Local artwork |
| `tests/qa.cjs`, `tests/package.json` | Optional Playwright and axe-core suite, independent of the page |

The script uses relative paths and a classic deferred script tag to avoid local module loading restrictions. The embedded font avoids cross-origin font requests. CSS tracks system appearance. A small script restores manual theme choices before the stylesheet loads. Focus indicators, reduced motion and a live status region support keyboard and assistive technology users.

## Customize

Edit the article marked `Profile: edit` in the HTML. Update the page title, description, email text, email link and HTTPS profile links as needed. Replace `assets/portrait.webp` with a square image and revise the photo note. Published contact details are public.

The script reads the visible contact details to generate the download. To refresh the no-JavaScript backup after editing, reload with JavaScript enabled, copy the **Save contact** link address into its static `href` and update the download filename. The tests check both versions for agreement.

## Verified QA

Playwright 1.66.1 passed in Chromium 161 and WebKit 27.2 on macOS, directly from disk and over loopback HTTP. Firefox could not launch with a usable test profile. Its page behavior remains unverified.

- Verified profile content, theme detection and changes, reload persistence, blocked storage, keyboard order, focus return, reduced motion, asset loading and JavaScript-disabled contact details. No unexpected console errors or failed page resource requests occurred in the passing runs.
- Downloaded and checked the vCard, including CRLF endings, contact fields and agreement with the fallback. A separate Unicode fixture verified escaping and 75-byte line folding.
- Verified real clipboard round trips in headless Chromium. Simulated successful, denied, unsupported and cancelled sharing, repeated clicks and clipboard failure. The native OS share sheet and contact import were not tested.
- Checked both themes at 320, 375, 390, 768, 1024, 1440 and 1920 CSS pixels in each engine. All 28 layouts passed centering, horizontal overflow and 44-pixel target checks.
- axe-core 4.14.1 reported zero violations across ten HTTP audits covering both themes at 390 and 1440 pixels and the manual copy dialog in each engine. Role and status text checks do not verify spoken screen-reader output.

### Lighthouse 13.9.1

Measured using the mobile and desktop presets on a local Python HTTP server. Results are individual lab runs and can vary by host and device.

| Preset | Performance | Accessibility | Best practices | SEO | LCP | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile | 100 | 100 | 100 | 100 | 1.4 s | 0.003 |
| Desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 |

Reserving space for the theme selector reduced measured mobile layout shift from 0.115 to 0.003. The audit's optional robots.txt probe returned 404. The card does not request that file.

### Repeat the browser checks

Only test contributors need Node.js and npm. From `tests/`, run `npm install`, then `npx playwright install chromium firefox webkit` and `npm test`. To repeat the verified subset, run `npm test -- chromium webkit`. The suite starts and closes its own loopback HTTP server.

## Browser limitations

- Direct files share contact text. Hosted pages share the URL without query or fragment. External profiles require internet access.
- Both tested environments exposed the Clipboard API. Only WebKit exposed native sharing. Plain HTTP away from localhost may restrict either API. If sharing fails, the card tries copying, then offers manual selection. Cancelling leaves the clipboard unchanged.
- Storage can be restricted for local files. The current theme still works for the visit. WebKit on macOS may require Option+Tab to reach links and buttons. Without JavaScript the card follows the system theme and retains its email, social links and static download.
