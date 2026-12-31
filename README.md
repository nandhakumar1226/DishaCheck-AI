# DishaCheck AI

**Hack Uttar Pradesh 2026** · Gate verification for large public events

[Open the interactive demo](https://dishacheck-ai.vercel.app/) · 
[Run the card reader checks](https://dishacheck-ai.vercel.app/tests/cards.html)

## 📑 Project Presentation

[View DishaCheck AI Presentation (PDF)](./DishaCheck_AI_Presentation.pdf)



At Gate 4 in a simulated Prayagraj Magh Mela sector, a visitor sees an **ENTRY** sign. The loudspeaker says “गेट चार से केवल निकास है।” The control room has designated this gate for **exit only**. Which message needs correction?

DishaCheck compares both observations against the current order for that gate. It flags the sign, shows the evidence and asks a human to confirm the follow-up reading. A missing or outdated check is visible as **Unverified**.

## Try it in one minute

1. Start at **Gate 4**. The announcement agrees with the route order. The sign conflicts.
2. Choose **Recheck sign**, select the **EXIT** card and run the check. Inspect the reading and choose **Confirm and record**. The gate becomes **Consistent**.
3. Choose **Edit route order**, set Gate 4 to **Closed** and apply. Gate 4 becomes **Unverified** because its two observations predate the new order. Gate 5 keeps its earlier checks.
4. Open **Check instruction → Announcement** and enter `गेट चार से केवल निकास है।` or `Gate four is open for exit.` Run the check. The exit instruction now conflicts with the closure.
5. Record the result. Open **Activity log** to see what changed, export JSON or reset the simulation.

To try an image upload, select a sample, download its PNG, and upload it at another gate. The reader checks the number from the image before accepting the action.

## What the software does

| Component | Method | File |
| --- | --- | --- |
| Read a sign | Separate the two lines, normalize ink into occupancy grids and compare them with rendered typeface examples using cosine similarity. Reject weak or ambiguous matches. | [reader.js](reader.js) |
| Interpret an announcement | Normalize English and Hindi gate numbers, screen for ambiguities, then rank short reference phrases using character n-grams and cosine similarity. | [engine.js](engine.js) |
| Compare observations | Check the gate and order version. A current conflict takes priority over missing evidence. A gate needs two current, matching observations to be consistent. | [engine.js](engine.js) |
| Review and record | Show evidence, request confirmation and log changes in the current tab. An inconclusive check cannot erase a known conflict. | [app.js](app.js) |
| Inspect the sector | Use five selectable gates on an illustrative SVG map or filter the gate table. | [map.js](map.js) |

The two small classifiers handle variation in pixels and phrasing. The order comparison uses explicit rules so an operator can trace each alert. The current demo supports gates 1–5 and the actions **Entry only**, **Exit only** and **Closed**.

## Coverage and limits

- This frontend uses synthetic evidence, a fictional map and a simulated clock. It has no connection to an authority, a live sign network or a public address system. Never use it for actual crowd directions.
- It checks observations as they arrive. A future pilot could prioritize checks at gates with changed orders and collect phone photos from staff alongside approved announcement transcripts. Unobserved locations would still need inspection. No continuous coverage is claimed.
- Use a level, tightly cropped, high-contrast English card with `GATE 4` on line one and `ENTRY`, `EXIT` or `CLOSED` on line two. General street photography, stylized lettering and Hindi signboards are outside the reader's scope.
- Use short single-gate Hindi or English phrases. The classifier can miss paraphrases and complex restrictions. A person must verify the reading. The included checks are functional tests on examples, not a field accuracy study.
- The application processes uploaded cards and typed text in the browser. Optional microphone dictation depends on browser support and permission. The browser's speech provider may process audio remotely. Use sample content only.
- Reloading restores the sample state. The JSON export includes entered transcripts and omits image previews. There is no shared backend or persistent audit database.

## Run locally

Open [index.html](index.html) from a downloaded copy in a modern browser, or serve this folder using Python 3.

```sh
python -m http.server 8000
```

Open [the local dashboard](http://localhost:8000/). No API keys or package installation are needed. The application uses HTML, CSS, plain JavaScript, SVG, Canvas and optional browser speech recognition. The sample sentences and map are included in this repository.

## Test

Run the rules and transcript tests with a recent Node.js version.

```sh
node --test tests/engine.test.js
```

Open [tests/cards.html](tests/cards.html) locally in a browser to exercise all 15 supported card combinations, a mismatched gate and a blank image.
