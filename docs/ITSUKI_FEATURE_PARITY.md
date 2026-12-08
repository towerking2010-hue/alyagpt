# Itsuki Study Club feature-parity programme

## Product direction

Alya Study Platform targets functional parity with the publicly observable Itsuki Study Club experience while remaining an original product: Alya identity, original interface and artwork, independently implemented code, and no copied proprietary assets or branding.

Parity means equivalent user outcomes and workflows, not a pixel-for-pixel or source-code clone.

## Evidence and audit confidence

The official site at https://itsukistudyclub.com/ could not be reliably rendered by the available public web reader during this audit. Therefore this is a living evidence-based inventory, not a claim that every private, logged-in, or newly released feature has been discovered.

Public walkthrough evidence (Itsuki Study Club screen walkthrough indexed by Stratos, Nov 2026) visibly describes:
- AI chat for step-by-step maths/homework help.
- Generating video lessons from a user prompt.
- Uploading photos of homework and PDFs.
- A quiz feature.
- Saving notes to a personal dashboard.

Public descriptions also report AI-powered question answering, video-based learning resources, interactive quizzes, free registration, Google sign-in, a Pro membership tier, and browser access across phone, tablet, and desktop. These secondary descriptions must be checked against the live product before being treated as definitive.

## Feature parity checklist

Status: planned = required but not implemented; foundation = partial technical foundation exists; verify = needs direct live-site confirmation; done = implemented and tested end-to-end.

### Entry, accounts, and platform
- [ ] Public landing page and product explanation — planned
- [ ] Free account registration — planned
- [ ] Email/password sign-in and recovery — planned
- [ ] Google sign-in — planned
- [ ] Persistent authenticated session — planned
- [ ] Responsive desktop/tablet/mobile web experience — foundation
- [ ] Installable PWA and offline shell — foundation
- [ ] Native Android app with equivalent core workflows — foundation
- [ ] Account/profile/preferences — foundation
- [ ] Verify additional identity providers, guest mode, or account deletion UX — verify

### AI study assistant
- [ ] Ask academic questions in natural language — foundation
- [ ] Multi-turn conversations and follow-up questions — planned
- [ ] Step-by-step problem solving with working — planned
- [ ] Explain at selectable difficulty/reading level — planned
- [ ] Subject-aware tutoring and examples — planned
- [ ] Conversation history and resume — planned
- [ ] Copy/export/share answers — planned
- [ ] Streaming responses, retry, stop generation — planned
- [ ] Ground answers in user-provided material where possible — planned
- [ ] Academic correctness and source/uncertainty cues — planned
- [ ] Alya persona layered over teaching quality — foundation

### Uploads and homework help
- [ ] Upload homework photos from camera/gallery — planned
- [ ] Upload PDF documents — planned
- [ ] Extract text and page context from PDFs — planned
- [ ] Image/OCR understanding for photographed questions — planned
- [ ] Ask questions about an uploaded file — planned
- [ ] Multi-file attachments and upload progress/error states — planned
- [ ] Private storage, access controls, retention/deletion controls — planned

### Video learning
- [ ] Discover/play curated educational videos — planned
- [ ] Generate a video lesson from a topic or prompt — planned
- [ ] Video lesson outline/script and visual explanation — planned
- [ ] Captions/transcript and playback controls — planned
- [ ] Save generated lessons to personal library — planned
- [ ] Validate provider availability, cost, and quota for video generation — planned
- [ ] Verify whether Itsuki video generation is AI-generated, curated, or both — verify

### Quizzes and assessment
- [ ] Generate quiz from a prompt/topic — planned
- [ ] Generate quiz from uploaded PDF/photo/material — planned
- [ ] Multiple-choice and other question types — planned
- [ ] Submit answers and receive score — planned
- [ ] Explain correct and incorrect answers — planned
- [ ] Retry/review missed questions — planned
- [ ] Save quiz attempts and results — planned
- [ ] Verify question formats, timers, difficulty settings, and exam modes — verify

### Notes and personal dashboard
- [ ] Create and edit notes — planned
- [ ] Save AI answers and explanations as notes — planned
- [ ] Save notes to personal dashboard/library — planned
- [ ] Organize, search, pin, and delete notes — planned
- [ ] Dashboard recent activity and saved resources — planned
- [ ] Verify dashboard widgets, collections, and note-format support — verify

### Plans, entitlements, and usage
- [ ] Free tier with clear usage limits — planned
- [ ] Decide deliberately whether Alya offers a paid tier — verify
- [ ] Usage meter and quota reset messaging — planned
- [ ] No surprise billing or silent paid AI fallback — required
- [ ] Verify exact Itsuki free-vs-Pro feature gates and limits — verify

### Quality and operations
- [ ] Persistent data across sessions/devices — planned
- [ ] Accessible keyboard, screen-reader, and reduced-motion support — planned
- [ ] Loading, empty, error, retry, and offline states — planned
- [ ] Privacy policy, terms, data export, and account deletion — planned
- [ ] Abuse prevention, AI rate limits, and secure file handling — planned
- [ ] Automated tests for every major workflow — planned
- [ ] Production web and Android builds — planned

## Additional Alya value beyond parity

These are Alya enhancements, not claims about Itsuki: structured courses/modules/lessons; flashcards with spaced repetition; study planner/calendar/goals/reminders; progress analytics/mastery tracking; notes/resource workspace; offline-first access and sync; later optional companion packs (Marin, Waguri, The Angel) without resetting learning data.

## Audit protocol for complete coverage

1. Inspect the live public landing page and all navigation destinations.
2. Create test accounts using each available sign-in method.
3. Capture every page, menu, modal, settings screen, and empty/error state.
4. Exercise ask → follow-up → upload → generate video → quiz → save note → revisit dashboard.
5. Record free-tier and Pro differences, limits, and upgrade prompts without purchasing anything.
6. Repeat on desktop and mobile viewport; record install/PWA behavior.
7. Convert every observed capability into a checklist item and acceptance test.
8. Re-run the checklist against Alya and require evidence for every item before calling parity complete.


## Evidence added from owner-provided screenshots (8 Dec 2026)

These screenshots show the signed-in chat home in light and dark modes, part of the Plans page, the Plans page's "How usage works" section, and part of Account's theme gallery. They confirm the following additional parity requirements. The plan names/prices and lower portions of the account gallery are not visible, so they remain unknown.

### Signed-in shell and navigation (screenshot-confirmed)
- [ ] Chat-first home with a centered tutor avatar, "What do you want to learn?" prompt, and "Ask anything" composer — planned
- [ ] Collapsible/expandable left navigation — planned
- [ ] New chat action — planned
- [ ] Search chats action — planned
- [ ] Notes entry in the primary sidebar — planned
- [ ] Conversation history grouped by day (example shown: Today) — planned
- [ ] Tutor identity dropdown in the top bar — planned
- [ ] Plan entry point in the top bar — planned
- [ ] Attachment action in the composer — planned
- [ ] Voice/call action in the composer — planned
- [ ] Theme toggle available from the chat screen — planned
- [ ] Sidebar links for community/Discord, Memory, Account, and Log out — planned
- [ ] Light and dark modes — planned

### Tutor roster and multi-tutor experience (screenshot-confirmed)
The visible plan comparison names six tutors: Itsuki, Ichika, Nino, Miku, Yotsuba, and Alya.
- [ ] Alya-first tutor experience with a tutor selector — foundation
- [ ] Multiple selectable tutor identities, each with its own personality/visual theme — planned
- [ ] Higher-tier access to all six tutors — planned
- [ ] Five-sisters teaching together in one chat — planned
- [ ] Verify exact roster availability on each tier and whether the Alya name in this list maps to the same Alya concept we are building — verify

### Voice calls (screenshot-confirmed)
- [ ] Voice calls with the selected tutor — planned
- [ ] Free-tier call allowance shown as 10 minutes per week — screenshot evidence; confirm live plan before final policy
- [ ] Mid-tier calls with Itsuki, Ichika, Nino, Miku, and Yotsuba: 120 minutes per billing month — screenshot evidence
- [ ] Highest visible tier calls with Itsuki, Ichika, Nino, Miku, and Yotsuba: 300 minutes per billing month — screenshot evidence
- [ ] Call duration counted from when the answer begins until the call ends, with at least one minute charged for any call in which the user speaks — screenshot-confirmed usage rule
- [ ] Calls stop at one hour per day — screenshot-confirmed usage rule
- [ ] Friends & Family call usage has a per-person monthly fair-use limit — screenshot-confirmed usage rule

### Theme gallery (partially screenshot-confirmed)
Visible Account theme cards include Default, Christmas, Itsuki Lite, and Ichika Lite; additional cards continue below the captured viewport.
- [ ] Account theme gallery with selectable theme cards/previews — planned
- [ ] Default and seasonal themes — planned
- [ ] Character-specific themes — planned
- [ ] Six themes, one for each tutor, on the two paid columns visible in the plan comparison — screenshot evidence
- [ ] Persist selected theme across sessions/devices — planned
- [ ] Audit the full gallery and any theme entitlements — verify

### Screenshot-visible plan allowances and benefits
The screenshot is scrolled partway through the plan comparison; headings and prices are cropped. Treat these as observed allowance values, not a final pricing specification.

| Visible column | Videos | Chat answers | Quizzes | Flashcard decks | Other visible benefits |
|---|---:|---:|---:|---:|---|
| Left column (appears to be Free; heading cropped) | 3 per week | 50 per week | 5 per week | 5 per week | Itsuki as tutor; 10 call minutes/week; notes and saved-video replays |
| Middle column (paid; name/price cropped) | 25 per billing month | 300 per billing month | 60 per billing month | 60 per billing month | All six tutors; five sisters teaching together in one chat; six themes; watermark-free video downloads ahead of Free in line; 120 call minutes/month; notes and saved-video replays |
| Right column (paid; name/price cropped) | 60 per billing month | 750 per billing month | 150 per billing month | 150 per billing month | All six tutors; group teaching; six themes; watermark-free video downloads ahead of Free in line; answers/quizzes/flashcards from a smarter model than Free and Lite; 300 call minutes/month; notes and saved-video replays |

- [ ] Plan comparison page with feature-by-feature allowances — planned
- [ ] Usage counters and reset periods distinguish weekly from billing-month allowances — planned
- [ ] Paid plans' video queue priority and watermark-free download entitlement — planned
- [ ] Smarter model entitlement for the highest visible tier — planned
- [ ] Confirm plan names, prices, billing cadence, cancellation/refund behavior, and exact feature gates — verify

### Usage accounting semantics (screenshot-confirmed)
Alya must implement explicit, testable quota accounting rather than merely displaying counters:
- [ ] Notes and rewatching saved videos do not consume allowances.
- [ ] Only a newly generated video consumes a video allowance; rewatching a saved video or receiving an existing video does not.
- [ ] A chat answer consumes one allowance once the assistant starts writing; stopping after generation begins does not refund it.
- [ ] Asking in chat to make a video or quiz consumes one chat-answer allowance plus the corresponding video/quiz allowance; using the dedicated Video or Quiz button consumes only that feature's allowance.
- [ ] A flashcard deck consumes one deck allowance when created, including creation via Create flashcards, New cards, or a chat request. A failed or stopped-before-completion deck does not consume one.
- [ ] Asking for flashcards in chat does not consume a chat-answer allowance.
- [ ] Studying an existing flashcard deck consumes no allowance.
- [ ] In-progress requests reserve a quota slot until completion.
- [ ] Extra videos from a pack are used only for new video generation after the plan's normal video allowance runs out; replaying or receiving an existing video does not consume an extra video.
- [ ] Daily usage and request limits apply to every plan; reaching a limit pauses new requests and must not add a charge.
- [ ] Lite answers, quizzes, and flashcards use the same model as Free.
- [ ] On Pro, after heavy use in one day (the screenshot specifically notes photos and files count for more), remaining answers/quizzes/flashcards use the Free model until midnight New York time; the smarter model returns at midnight.
- [ ] Confirm all quota reservation, failure, cancellation, reset-time, and concurrency edge cases with live-site testing before finalizing Alya's exact rules.

### Other account/billing flows visible
- [ ] Gift-code redemption entry point — planned
- [ ] Terms of use link — planned
- [ ] Support contact entry point — planned
- [ ] Verify Memory feature scope and controls — verify
- [ ] Verify Discord/community integration and whether it is optional — verify


## Acceptance rule

Do not describe Alya as complete feature parity until all verified applicable checklist items are implemented, tested, and documented. Unknown or inaccessible Itsuki functionality remains marked for verification rather than silently assumed absent.