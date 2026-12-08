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
