# Calcutta ladder builder (2027 organizer draft)

This is a drafting engine, not the published draw and not yet an organizer UI.
It doesn't deploy or change what curlers see in the 2026 app.

## Try it

Use Node 22.18 or newer. From the repository root:

```sh
npm run --silent ladder -- 24 > draft.json
npm run test:ladder
```

The JSON gives each game's ID, its two inputs (a seeded team or the winner or
loser of an earlier game), its division and finals flag, its assigned draw and
sheet, and every possible number of games for each starting seed. `Q` and `P`
are qualifying and minimum-game placement rounds, not extra prize divisions.
Two- and three-team drafts necessarily use rematches.

For actual team IDs, pass a JSON file instead of a count. For example:

```json
{
  "roster": [1, 15, 17, 16, 6, 7, 8, 2, 14, 11, 13, 9, 19, 5, 3, 18, 12, 4, 10],
  "ice": {
    "gapMinutes": 135,
    "gameMinutes": 120,
    "allowSevenWithOverflow": false
  }
}
```

The order is the chosen seed order, not ranking inferred from IDs. To replay
2026 with the same opponent/bye assignments, the order above is the original
draw order. The builder reconstructs all 36 matchups and feeders using the
19-seed BDCC recipe (including its rotation of D entries), not by reading the
hand-coded match records. The exact historical sheet/time assignments are
separately reproducible by providing those positions as pins; generating a
fresh draft uses the ice and priorities you supply.

## Ice and the game guarantee

The default is a planning template, **not reserved ice**: three sheets; two
draws per weekday; two Saturday draws; early closing Sunday plus Sunday
finals. Six slots for draws on the first weekend are available only as
overflow. The opening weekend, early Sunday, and the 135-minute
start-to-start rest rule should be checked with the organizer before use.
The closing dinner and post-finals awards are not ice.

An organizer file can override `ice.draws`, including removing unconfirmed
draws. Each entry has `id`, `starts` (integer minutes relative to the same
origin across days), `sheets` (sheet numbers 1–3), and `tier` (`regular`,
`wednesday`, or `overflow`). The fields `saturdayFinals` and `sundayFinals`
identify final draws. The builder locks finals into those draws first
(2026 recipe: C/D Saturday, A/B/E Sunday). `pins` can specify an exact sheet
and draw for any named game, e.g. `{"A1":{"draw":"mon-early","sheet":2}}`.
No games are inserted outside the supplied draws.

For other roster sizes the builder tries combinations of brackets formed by
win/loss outcomes, including combining thin groups, splitting substantial
groups into parallel divisions, and adding placement games where required.
It verifies **each possible route per team** for three to six games, with no
credit for byes. Setting `allowSevenWithOverflow` expressly opts into trying
seven only if no six-game draft was found and the draft uses opening-weekend
ice. The ice search tries regular draws first, then Wednesday, then opening
weekend in increasing numbers of draws. Backfill honors every feeder and the
rest gap; it independently verifies sheet occupancy and game rest before
returning a draft.

The default test configuration finds drafts for every size from 2 through
33, including 22 without opening overflow and 33 using all 60 game slots.
That's a verified result for this generator, **not** an official capacity
or a proof that 34–40 are impossible in other formats. The solver reports
separately a hard three-games-per-team capacity miss, a format that needs
more ice, a failed scheduling search, or a search budget limit. If a
preference search timed out before it found a valid draft, the result sets
`preferenceSearchLimited`. Exit codes: 0 valid draft, 1 bad input, 2 no draft
under the supplied model. Division policies beyond 19 remain draft rules,
not an inference about official club cutoffs.

## 2027 organizer, skip and public desk

The web entry point is `/2027/<tournament-code>`. The root `/` remains the legacy
2026 application. **No production Firebase project is configured or deployed by
this change.** Choose a separate 2027 Firebase project; do **not** deploy or add
these rules to the archived `calcutta-2026` project.

Local test:
1. Run `npm ci`, then `npm run emulate:2027` (requires Java; first run contacts Firebase
   to download its emulator). This explicitly targets the fake `demo-calcutta-2027` project.
2. In a second terminal run `VITE_CALCUTTA_EMULATORS=true npm run dev -- --host 127.0.0.1`, then
   open `http://127.0.0.1:5173/2027/calcutta-2027`. Use the Google emulator popup to
   create a fake identity.
3. For a convenor, grant that account a document in `calcuttaConvenors/<Firebase UID>`
   **through the emulator’s administrative API**. The regular app cannot create
   grants or escalate itself. Example (demo project and loopback only):
   `curl -X PATCH -H 'Authorization: Bearer owner' -H 'Content-Type: application/json' -d '{"fields":{"active":{"booleanValue":true}}}' 'http://127.0.0.1:8080/v1/projects/demo-calcutta-2027/databases/(default)/documents/calcuttaConvenors/FIREBASE_UID'`.
   Sign out and back in after granting.
4. Use Convenor desk to save the title, date, rest and available ice. Add skips in
   seed order using their exact Google-verified emails. Share the copied URL manually.
   A skip on that URL can sign in, choose My team, and edit only their own roster.
   Actual player names and sign-in email are never in the public snapshot.
5. Generate and inspect the draft, then publish. Visitors need no account to read
   the published ladder, use By draw, or select a team to view confirmed and possible
   games. The first calendar download contains confirmed unscored games. A separate
   optional download contains tentative holds, one per uncovered draw start.
   Both are static Montréal-time snapshots, not live subscriptions, and use the
   published organizer game duration (120 minutes for older snapshots). The
   convenor records scores when both sides are known; later scores must be cleared
   before changing a result that would change later participants.
6. Automated checks: `npm test -- --run`, `npm run test:ladder`, `npm run test:desk`,
   and, with the emulators running, `node tests/desk-auth.emulator.mjs`.
   The last script uses fake accounts, tests guest/skip/convenor access through live
   Firebase SDK calls, tests result propagation to a subscribed guest, and never
   contacts a production Firebase endpoint.

Production setup: create a new project controlled by the organizer, enable a
Firestore database and Google Authentication, allow the verified hosting domain
in Auth, and set the separate `VITE_CALCUTTA_2027_*` variables in `.env.local` or CI.
In the Firebase Console, grant each vetted organizer UID a `calcuttaConvenors`
document (delete to revoke). Validate rules and preview with fake accounts before
publishing real team names. Deploy with an explicit new project ID:
`firebase deploy --project YOUR_2027_PROJECT_ID --config firebase.2027.json --only hosting,firestore:rules`.
Never use the default project alias on this deployment. Build with `npm run build`
first. There is no email invitation, no self-service convenor signup and no
cross-tournament listing. A person needs the exact tournament link.
