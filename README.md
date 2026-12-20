# Carry

**A patient-held health passport. Stop paying twice for the same test.**

Built for [Zura Hack: Beta Edition](https://www.zura.com.ng/hackathon/beta-edition), Social impact track.

## The problem

In the Nigerian Health Continuity Survey (Premium Times, 19 Nov 2026, 1,820 adults, recruited online so not representative):

- Two in five respondents paid to repeat a lab test or scan in the past two years because an earlier result could not be found.
- 47.3% of people who looked for an earlier visit, test or prescription found it hard to find.
- Patients or their families organised 65.9% of care trips. Facilities organised 13.2%.

Out-of-pocket payments are about 72% of current health spending, so a repeat test is money a family feels. See [the survey report](https://allafrica.com/stories/202611200200.html) and [the October 2026 care coordination coverage](https://allafrica.com/stories/202610200046.html).

## What Carry does

1. **My records.** Save lab results, scans, prescriptions and clinic visits on your phone. Add a photo of the paper if you want.
2. **Before you pay.** Type the test the clinic asked for. If you already have a recent result, Carry shows it and tells you to ask the doctor before paying again.
3. **Share.** Pick records and Carry makes a one-page summary with a QR code. The doctor scans it and reads the summary. You can also send the link on WhatsApp.

## Privacy by design

- No account, no server, no database. Records stay in the browser on your phone.
- A shared summary carries its data inside the link. Photos are never included.
- Works offline after the first visit.
- Summary pages render all text as plain text, so a crafted link cannot run code.

## Languages

English, Yoruba, Hausa and Igbo, switchable from the header on every page (the choice is saved on the phone). Common tests are one tap, and a test saved in one language is still recognised when you check it in another.

The Yoruba, Hausa and Igbo text is a first draft written with AI help. It has NOT been reviewed by native speakers and needs that review before real use. Free text you type (facility, result, notes) is kept as typed.

## Important limits

- This is a prototype, not medical advice. The "recent enough" windows in `app.js` (for example 14 days for a malaria test) are a general guide chosen for this prototype and have not been clinically validated. The doctor decides.
- A summary is the patient's own copy and is not verified by a facility.
- The demo uses a synthetic sample patient only. Do not enter real patient data into a public demo.
- Health data is sensitive under Nigeria's data protection law. A real launch needs a privacy review.

## Run it

It is a static site. No build step.

```
python3 -m http.server 8765
# open http://localhost:8765
```

## Tech

Plain HTML, CSS and JavaScript, a service worker for offline use, and [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT) in `vendor/`.

## AI tools used

Claude (Anthropic) helped write and test the code. The demo video uses an AI-animated presenter avatar and a synthetic text-to-speech voice.

## Author

Built solo by Ayokunle Ademola-John, MD, MPH, during Zura Hack: Beta Edition (7 to 20 Dec 2026).
