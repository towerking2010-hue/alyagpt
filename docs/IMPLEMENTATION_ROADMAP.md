# Implementation roadmap

## Gate 0 — Itsuki feature-parity audit
- [x] Create evidence-based parity inventory and acceptance checklist in docs/ITSUKI_FEATURE_PARITY.md
- [ ] Inspect every public route and navigation item on the live Itsuki site
- [ ] Inspect authenticated flows, upload handling, video generation, quizzes, notes, dashboard, settings, and plan limits
- [ ] Convert every confirmed feature into an Alya acceptance test

- [ ] Chat-first shell: new/search chats, history, tutor selector, plan entry, attachment/call composer actions, theme toggle, community, Memory, Account, logout
- [ ] Six-tutor roster and combined group-teaching chat, with Alya as the primary original companion
- [ ] Voice-call workflow, visible call-minute allowance, daily cap, and fair-use controls
- [ ] Account theme gallery with default, seasonal, and companion themes
- [ ] Plan comparison page with video/chat/quiz/flashcard quotas, model tiers, queue priority, and download entitlements
- [ ] Quota ledger matching screenshot-confirmed charging rules, including no charge for replay/study, request reservation, failure handling, and New York midnight model reset where applicable
- [ ] Gift-code redemption, terms, and support entry points
- [ ] Keep unknown features marked for verification; never assume they do not exist

## Gate 1 — Foundation and build health
- [x] Repository overview and architecture decisions
- [x] Commit Phase 1 starter files
- [ ] Install dependencies and pass production web build
- [ ] Android Gradle sync/build
- [ ] Provision Supabase and apply schema

## Gate 2 — Accounts and sync
- [ ] Supabase signup/login/recovery and Google sign-in
- [ ] Profiles, preferences, authenticated APIs, and authorization tests
- [ ] Web IndexedDB cache; Android Room cache and WorkManager sync
- [ ] Cross-device sync and conflict-resolution tests

## Gate 3 — AI tutor and homework understanding
- [ ] Free provider adapter(s), with current plan/quota verification
- [ ] Per-user quotas, rate limiting, abuse controls
- [ ] Multi-turn persisted conversations, streaming, retry, stop generation
- [ ] Step-by-step explanations and academic evaluation suite
- [ ] Photo and PDF upload, OCR/document extraction, contextual retrieval, citations
- [ ] Alya persona layered on top of academic accuracy/safety policy

## Gate 4 — Video learning
- [ ] Research and select a genuinely free/affordable video-generation path
- [ ] Generate lesson outlines/scripts and visual lesson output
- [ ] Curated video discovery, player, captions/transcripts
- [ ] Save generated and curated lessons to the personal library
- [ ] Verify video workflow against the live reference

## Gate 5 — Quizzes and personal workspace
- [ ] Generate quizzes from prompts and uploaded study material
- [ ] Grading, answer explanations, review, retry, and saved attempts
- [ ] Notes, folders, attachments, and saved AI answers
- [ ] Personal dashboard with recent activity and saved resources
- [ ] Flashcards and spaced repetition as Alya enhancements

## Gate 6 — Learning library and planning
- [ ] Subjects, courses, modules, lessons, search, bookmarks
- [ ] Curated content metadata and attribution
- [ ] Goals, calendar, reminders, focus timer
- [ ] Progress, mastery estimates, weak-topic detection
- [ ] Study recommendations with explanations

## Gate 7 — Companion experience
- [ ] Original Alya artwork/expression pack and motion states
- [ ] Accessible reduced-motion mode
- [ ] Companion selector and preference migration
- [ ] Later Marin, Waguri, and The Angel packs

## Gate 8 — Release
- [ ] Security, RLS, dependency and privacy reviews
- [ ] AI quality/safety evaluations and workflow acceptance tests
- [ ] Web/PWA browser and accessibility matrix
- [ ] Android device/offline testing, backup/export
- [ ] Production deployment, monitoring, signing

Alya is not feature-parity complete or publish-ready until every confirmed applicable item in the parity checklist and all release gates pass. Unknown Itsuki functionality must be investigated, not silently omitted.


## Delivery log — 8 December 2026

### Milestone: chat-first web workspace foundation (committed to main)

Implemented in this milestone:
- Replaced the earlier overview-dashboard landing screen with a responsive chat-first workspace inspired by the observed reference workflow, using original Alya branding and styling.
- Added new-chat creation, conversation list, local conversation persistence, conversation search, and resume.
- Added Alya / Normal mode selector; the server tutor endpoint now applies the selected persona.
- Added six study response modes.
- Added answer actions to pin/unpin and save to Notes.
- Added a Notes drawer with create, view, delete, and local-browser persistence.
- Added a Memory drawer with enable/disable UI, manual memory entries, deletion, and local-browser persistence.
- Added dark/light appearance switching and local persistence.
- Added responsive compact sidebar and mobile layout.
- Preserved the no-silent-paid-provider behavior for the AI endpoint.

Important current limitations (do not mark as production complete):
- Chat, notes, memory, theme and preferences are browser-local only; there is no account sign-in or cloud sync yet.
- Memory entries are not yet injected into tutor context; the current memory UI is a local data-management foundation only.
- No real file upload, voice calling, video generation, quiz engine, flashcard study engine, payments, subscriptions, gift redemption, or family membership has been implemented yet.
- The AI endpoint still needs authentication, abuse controls, quota enforcement, and a configured provider before public deployment.
- The current CI run for this milestone must finish successfully before considering the web build validated; no Android build or device test has been performed.

Next implementation order:
1. Run and fix web CI/type checks; add component/API tests.
2. Implement safe attachment upload and document/image understanding.
3. Implement quiz and flashcard generation, attempts, scoring, and saved study sessions.
4. Implement notes search/export and real pin management.
5. Implement account auth, cloud persistence, privacy/data export/deletion, and secure usage ledger.
6. Implement voice calling and transcript flow.
7. Implement curated/generated video lesson workflows only after verifying a sustainable free provider and its limits.
8. Implement plans, entitlements, gifts and billing only after authentication and quota ledger are secure.
9. Bring native Android to equivalent feature coverage and validate release builds.


### Milestone: study attachments and guided generation entry points (committed to main)

Implemented:
- Chat composer can attach up to five files, each limited to 5 MB.
- Supported formats currently: PNG, JPEG, WEBP, GIF, TXT, Markdown, and CSV.
- Images are passed to the configured AI endpoint as image inputs; text formats are extracted as text and included in the tutor prompt.
- Tutor instructions now explicitly support image-based homework explanation, step-by-step working, and acknowledging unclear/illegible material.
- Added one-click prompt starters for quiz and flashcard generation, using the current chat context/material.
- Added visible attachment validation and request notices.

Not implemented yet (do not imply otherwise):
- PDF/DOCX/PPTX parsing, persistent file library, virus scanning, cloud storage, OCR fallback, and large-file processing.
- A dedicated interactive quiz engine with answer selection, grading, retries, explanations, and saved attempts.
- A dedicated flashcard deck model with spaced repetition, review scheduling, and progress tracking. The current buttons ask the AI to draft quiz questions or FRONT/BACK flashcards as chat responses; they are not yet interactive study modules.
- Provider capability varies: image understanding requires the configured model to support image inputs. A provider may reject multimodal requests.

Security and release gates remain: authentication, per-user rate limits and quotas, abuse protection, privacy controls, and successful production builds.


### Milestone: interactive practice lab (8 December 2026)

Implemented and committed:
- Dedicated /practice workspace linked from the chat sidebar.
- AI-backed structured quiz generation with validated JSON shape, 3–20 questions, four options per question, answer key, and explanations.
- Interactive quiz taking: select answers, completion gating, submit, score, per-question feedback, explanations, and retry.
- AI-backed flashcard deck generation with validated card shape (4–30 cards).
- Flashcard study UI: flip, previous/next, mark known, mark for review, and deck progress counters.
- Generated sets persist in the current browser's localStorage and can be reopened or deleted.
- Generation endpoint uses the configured AI provider only; it does not silently choose a paid provider.

Limitations:
- Study sets are local to the browser and are not synced between devices or accounts.
- This is not yet a true spaced-repetition scheduler; known and study again are deck review markers only.
- AI generation requires a configured compatible provider and available quota; no free unlimited AI is promised.
- API currently lacks account authentication, per-user rate limiting, and abuse protection. Do not publicly deploy until those are implemented.
- Build/test workflow must pass before this milestone is considered validated.


## Delivery log — 15 December 2026: Alya 3.0 workspace redesign

Committed to `feat/alyagpt-persistent-data-schema`:
- Reworked the desktop shell with a wider navigation rail, clearer visual hierarchy, a more spacious welcome state, suggestion cards, visible study-mode controls, and a redesigned composer.
- Reworked the mobile shell with a dedicated compact header, slide-out navigation, vertically stacked suggestion cards, thumb-friendly composer controls, and responsive spacing.
- Added first-class navigation entries for Study Library, Study Planner, Progress, and Video Lessons instead of leaving the Practice Lab as the only visible study destination.
- Added a Study Library page that surfaces locally saved notes and practice sets.
- Added a Study Planner with user-created goals and a working 25-minute focus timer; planner data is stored in the browser.
- Added a Progress page with transparent counts from locally saved chats, notes, practice sets, completed goals and focus sessions. It explicitly does not claim cloud analytics or mastery tracking.
- Added a Video Lessons destination that clearly explains that video generation/playback is not connected yet rather than showing fake lesson content.
- Preserved existing chat, file attachment, tutor/personality, language, notes, memory, provider settings, accessibility, quiz and flashcard flows.

### Still missing — do not describe as complete

| Feature | Current status |
|---|---|
| Multi-tutor roster and group teaching | Not implemented; only Alya and Normal mode are selectable |
| Real tutor voice calls | Not implemented; browser speech input/output is not a live voice-call experience |
| AI video generation, captions, playback and saved replays | Not implemented; Video Lessons page is an honest placeholder |
| Curated video discovery | Not implemented |
| OCR for scanned homework photos/PDFs | Not implemented; text-based PDF extraction and image attachments only |
| Persistent cross-device study planner and goals | Not implemented; planner is browser-local |
| Cross-device progress analytics, streaks and mastery tracking | Not implemented; current Progress counts are device-local |
| Course/module/lesson catalogue and spaced-repetition scheduling | Not implemented |
| Google sign-in, password recovery and account deletion/export | Not fully implemented/verified |
| Production-ready quota/entitlement tiers, subscriptions, gift codes | Not implemented |
| Full end-to-end acceptance tests and Android device verification | Not completed |

### Release verification

- Latest redesign commit: `fd5d91f8244ce486d379b9ca5e8fe4a3145103d2`.
- Vercel Git integration reports a failed check because the team has exceeded its free deployment API rate limit (more than 100 deployments in 24 hours). The deployment could not be created or verified in this pass.
- Source changes are committed, but the redesigned build is **not confirmed live**. Resume deployment after the Vercel limit resets or the team resolves its plan/rate-limit restriction.

### Delivery log — 15 December 2026: Practice Lab provider consistency

Implemented:
- Practice Lab now reads the provider configuration already selected in Account settings and passes it to the study-tools endpoint.
- Quiz and flashcard generation now use the same supported provider list as Alya chat, including Gemini, OpenAI-compatible providers, Groq, DeepSeek, Mistral, Cerebras, Fireworks and xAI.
- When a learner uses their own provider key, the platform does not consume its server-managed free quota for that request. When the platform-managed provider is used, quota reservation is still enforced and released on failure.
- Provider keys remain in the user's browser storage and are sent only with the generation request; they are not written to the study-set record.

Still required before calling this complete:
- Verify provider compatibility for JSON structured output; some OpenAI-compatible providers may not support `response_format: { type: "json_object" }`.
- Add spaced-repetition scheduling and due-card review.
- Finish the live voice conversation workflow, real video lesson generation/playback, scanned-document OCR, and course catalogue.
- Run a clean typecheck, production build, browser acceptance pass, and Android build/device verification. Vercel's deployment rate-limit failure currently prevents a fresh hosted build from being verified.

### Delivery log — 15 December 2026: Daily spaced-repetition review

Implemented:
- Added a dedicated Daily Review workspace at `/review`, linked from the primary sidebar.
- Flashcard decks created in Practice Lab are automatically included in the review queue.
- Cards are scheduled individually and rated Again, Hard, Good, or Easy. Review intervals and ease factors are adjusted after each rating.
- Due cards leave the current queue until their next scheduled review; unscheduled cards are immediately due.
- Review schedules persist in browser storage and the page includes due-now, total-card, and current-session counts.
- The UI is responsive and follows the user's saved dark/light appearance.

Limitations:
- The review schedule is currently device-local; it does not sync through Supabase yet.
- This is a practical SM-2-inspired scheduler, not a claim of scientifically validated learning outcomes.
- Review scheduling has not yet passed a production build or mobile browser acceptance test.

### Verification update — 15 December 2026

- GitHub Actions run [#49486810314](https://github.com/towerking2010-hue/alyagpt/actions/runs/49486810314) completed successfully for commit `9b40b4fda4cee75530da8d55cfccd9529d7e9134`.
- Dependency installation, TypeScript type-check, and the Next.js production build all passed.
- The Vercel check remains blocked by the team's deployment-rate limit. A successful GitHub build does not mean the new code is live; production deployment and browser/device acceptance remain outstanding.

### Delivery log — 15 December 2026: Core study workflows and account recovery

Implemented on `feat/alyagpt-persistent-data-schema`:
- **Lesson Studio:** the placeholder lesson page is now a generator that uses the learner's selected AI provider to create structured teaching slides, explanations, key points, visual guidance, spoken narration, and knowledge checks. It includes a slide player with browser speech playback and saved lessons. Signed-in lessons are stored through the existing study library API and reloaded from the cloud.
- **Voice sessions:** added a turn-based voice conversation loop using browser speech recognition and speech synthesis. The learner speaks, Alya replies aloud, and the microphone listens for the next turn. This is browser-dependent and is not a low-latency full-duplex telephone/RTC call.
- **Daily Review cloud sync:** per-card review intervals are stored in the flashcard study-set JSON and synchronized through the authenticated library API. Local copies remain available. Practice Lab now preserves the schedule when it syncs a deck.
- **Planner cloud sync:** study goals and completed focus sessions are saved to the signed-in user's profile preferences and restored on another device.
- **Account recovery:** added recovery-email requests, the recovery callback route, and a password update screen. The account UI includes a Forgot password action.
- **Account page styling:** replaced the navy login appearance with neutral charcoal and pale neutral accents, consistent with the dark/light-only theme direction.

Known limitations still open:
- Lesson Studio creates narrated slides, not an exported MP4. True rendered video, generated visuals, captions as a video track, and replay video storage still need a dedicated media pipeline.
- Voice sessions depend on the browser's speech-recognition and speech-synthesis engines and are not a real-time low-latency tutor call.
- Cross-device planner and review sync require a signed-in account; anonymous users retain device-local data.
- Scanned-document OCR, curated full course catalogues, advanced mastery/streak analytics, complete account deletion/export, and physical Android acceptance remain outstanding.

### Verification — 15 December 2026

- GitHub Actions run [#49489221794](https://github.com/towerking2010-hue/alyagpt/actions/runs/49489221794) passed for commit `f852ecb9594fbb6e1304c6f3de7eb12bb3d3c2e1`: dependency installation, TypeScript type-check, and Next.js production build all succeeded. The only later branch commit is this documentation update.
- The branch's Vercel check still reports `Deployment rate limited — retry in 24 hours`. No production deployment or browser/device smoke test is claimed.
- The feature branch remains in draft PR #1 for review; it has not been merged into `main`.

Additional account ownership improvement:
- Added an authenticated JSON data export endpoint and an Account settings action to download conversations, messages, notes, memories, study sets, and profile data. Export is scoped by the signed-in user's access token and row-level security.
- Self-service account deletion is still not implemented; it requires a carefully secured Auth Admin workflow and should not be simulated by merely deleting profile rows.

### Latest source verification — 15 December 2026

- Current branch head `b722bb1421b298cfe3cc7e97c3709e4339563bcd` passed GitHub Actions run [#49489552721](https://github.com/towerking2010-hue/alyagpt/actions/runs/49489552721): dependency installation, TypeScript type-check, and Next.js production build all succeeded.
- Vercel's status check remains blocked by the free daily deployment allowance. The branch is build-verified, but it is not deployed or browser/device verified.
