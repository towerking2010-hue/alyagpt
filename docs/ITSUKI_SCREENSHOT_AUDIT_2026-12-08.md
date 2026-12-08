# Itsuki Study Club reference audit — 2026-12-08

This document records only what is directly visible in the user-supplied screenshots. It is a verified partial audit, not a claim that every Itsuki feature has been discovered. Screenshots show the signed-in desktop web app, the Plans page, the usage explanation, and part of the Account theme gallery.

## 1. Signed-in workspace

Visible left navigation:
- New chat
- Search chats
- Notes
- Conversation history grouped under a date heading (example: "Today" with a conversation named "Call with Itsuki")
- Join our Discord
- Memory
- Account
- Log out

Visible workspace controls:
- Tutor/character selector labelled "Itsuki" with a dropdown affordance
- Plan button
- Central learning prompt: "What do you want to learn?"
- Message composer with attachment control
- Voice-call control
- Send control
- Theme toggle in the lower-right corner

The screenshot does not establish the exact supported attachment formats, whether voice calls are audio-only/video, or the complete character selector contents.

## 2. Plans and visible entitlements

The screenshots show three plan columns, but the plan names, prices, billing periods, and the top portions of the cards are not visible. Do not infer those missing details.

### Left plan column (name not visible)
Visible allowances:
- 3 new videos per week
- 50 chat answers per week
- 5 quizzes per week
- 5 flashcard decks per week

Visible inclusions:
- Itsuki as your tutor
- Calls with Itsuki: 10 minutes a week
- Notes and saved-video replays included

### Middle plan column (name not visible)
Visible allowances:
- 25 new videos per billing month
- 300 chat answers per billing month
- 60 quizzes per billing month
- 60 flashcard decks per billing month

Visible inclusions:
- All six tutors: Itsuki, Ichika, Nino, Miku, Yotsuba and Alya
- The five sisters teaching together in one chat
- Six themes, one for each tutor
- Video downloads with no watermark, ahead of Free in line
- Calls with Itsuki, Ichika, Nino, Miku and Yotsuba: 120 minutes a month
- Notes and saved-video replays included

### Right plan column (name not visible)
Visible allowances:
- 60 new videos per billing month
- 750 chat answers per billing month
- 150 quizzes per billing month
- 150 flashcard decks per billing month

Visible inclusions:
- All six tutors: Itsuki, Ichika, Nino, Miku, Yotsuba and Alya
- The five sisters teaching together in one chat
- Six themes, one for each tutor
- Video downloads with no watermark, ahead of Free in line
- Answers, quizzes and flashcards from a smarter model than Free and Lite
- Calls with Itsuki, Ichika, Nino, Miku and Yotsuba: 300 minutes a month
- Notes and saved-video replays included

## 3. Usage accounting rules shown on Plans page

The page explains these rules:
1. Notes and rewatching saved videos do not use an allowance.
2. Only a newly generated video uses the video allowance. Rewatching a saved video or receiving an existing video does not.
3. A chat answer counts once Itsuki starts writing it. Stopping it after that does not return the answer to the allowance.
4. Asking Itsuki in chat to make a video or quiz uses one chat answer, plus the new video's or quiz's allowance. The Video and Quiz buttons only use their own allowance.
5. A flashcard deck counts once it is made, whether from Create flashcards, New cards, or asking Itsuki for flashcards in chat. A deck that fails or is stopped first does not count. Asking for them in chat uses no chat answer. Studying a deck never uses an allowance.
6. Requests in progress use a spot in the allowance until they finish.
7. Call time counts from when the answers start until the call ends, at least a minute for any call you talk in. Calls also stop at an hour a day.
8. Friends & Family has a fair-use limit for each person each month. The page says normal use, even using every allowance, stays under it.
9. Extra videos from a pack are used only for new videos, and only after the plan's run out. Rewatching a saved video or receiving an existing video never uses one.
10. Daily usage and request limits still apply to every plan. Reaching a limit pauses new requests; it does not add a charge. Lite's answers, quizzes and flashcards come from the same model as Free's. On Pro, after heavy use in one day (photos and files count for more), the rest of that day's answers, quizzes and flashcards come from the Free plan's model; the smarter one returns at midnight, New York time.

## 4. Account appearance and themes

The Account screenshot shows a theme gallery with at least these visible cards:
- Default
- Christmas
- Itsuki Lite
- Ichika Lite
- Additional theme cards are partially visible below the fold; their labels are not readable in the supplied image.

The main workspace screenshot is shown in both light and dark appearance. A sun/moon-style control is visible in the bottom-right corner. The screenshot alone does not prove whether light/dark is a separate global setting or a theme choice.

## 5. Alya feature-parity requirements derived from this evidence

Alya must provide equivalent workflows, implemented with original Alya branding and assets:

### Workspace and navigation
- Persistent sidebar with New chat, Search chats, Notes, dated chat history, Memory, Account, and Log out.
- A tutor/companion selector.
- A prominent learning-focused empty state and composer.
- File attachment and voice-call entry points.
- Visible plan access and a light/dark appearance control.
- A community link is optional product policy; if implemented, use Alya's own community destination.

### Notes and memory
- Dedicated notes workspace.
- Saved-video replay/library integration with notes.
- A user-visible memory area with clear controls and privacy explanations.
- Saved notes and replaying saved media must not consume generation allowances.

### Learning generation
- Chat answer generation.
- New educational video generation.
- Quiz generation.
- Flashcard deck generation and a separate study/review flow.
- Group tutoring with multiple companions in one chat, if included in Alya's chosen product scope.
- Video downloads and watermark policy.
- Tutor/companion-specific themes.

### Calls
- Voice-call workflow with per-plan minute allowance.
- Transparent call-time accounting and daily cap.
- Define exactly when billable minutes start and stop.

### Plans and fair usage
- Plan-based quotas for videos, chat answers, quizzes, flashcard decks, and calls.
- Weekly versus billing-month quota windows as configured by each plan.
- Clear entitlement comparison.
- Daily request/usage limits in addition to monthly/weekly allowances.
- Requests in progress reserve quota until completion.
- Failed/stopped generation counting rules must be explicit and fair.
- Replaying existing saved videos must not count as a new video.
- Studying an existing flashcard deck must not count as deck creation.
- Chat-triggered video/quiz creation must account for both the chat answer and the generated item; dedicated Video/Quiz actions must follow their own quota rules.
- A no-surprise billing policy: reaching a quota pauses the relevant action and never silently creates a charge.
- Model-tier degradation/fallback rules must be disclosed and enforced if Alya offers multiple model tiers.
- Extra quota packs, if offered, are consumed only according to clearly documented rules.
- Family/group plans, if offered, need per-member fair-use limits.

## 6. Not yet verified — further evidence required

The supplied screenshots do not establish:
- Sign-up, login, password reset, Google/Apple sign-in, or account deletion flows.
- Search behavior, filters, chat renaming/deletion/archive/export, or conversation retention.
- Actual Notes editor, note organization, or saved-video library interface.
- Memory creation, editing, deletion, or data controls.
- Full account settings, profile settings, language, privacy, accessibility, notifications, or security settings.
- Exact theme list, theme application behavior, and whether themes are gated by plan.
- Actual video generation interface, output format, duration, quality, editing, playback, downloads, and sharing.
- Actual quiz builder, question types, grading, explanations, retakes, or history.
- Actual flashcard creation, card editing, spaced repetition, import/export, and study modes.
- Voice-call implementation, call UI, supported tutors, and device permissions.
- Friends & Family invitation, membership, billing, and fair-use details.
- Gift-code redemption workflow (only the text link "Have a gift code? Redeem it" is visible).
- Terms, privacy policy, support workflow, or account data export.
- Mobile web behavior and native mobile applications.
- Exact plan names, prices, renewal rules, taxes, refunds, cancellation, and upgrade/downgrade behavior.

## 7. Evidence and implementation policy

- Source: six screenshots supplied by the user on 2026-12-08.
- Treat the items above as screenshot-verified only where explicitly described as visible.
- Do not invent missing plan names, prices, theme labels, or behaviors.
- Continue the audit using additional screenshots or a browser walkthrough of each menu and workflow.
- Recreate functional capabilities and comparable user journeys, not Itsuki's source code, protected artwork, name, or proprietary brand identity.
- Alya's own product decisions (including which plans or model providers to offer) must be explicit. Feature parity does not require copying another service's pricing or promising unlimited free AI.


## 8. Additional screenshots supplied — Memory, call transcript, Notes panel, and full plan header

The user supplied four more screenshots on 2026-12-08. These add the following directly visible details.

### 8.1 Memory dialog

The Memory navigation item opens a modal titled "What Itsuki remembers". Visible copy says the information is what the user has told Itsuki about themself and is kept in this browser only.

Visible controls and behavior:
- Toggle: "Let Itsuki remember things about you" (shown enabled in the screenshot).
- A memory display/empty-state area. The screenshot says "Nothing yet" and gives examples such as the user's name, next test, or preferred explanation style.
- A field labelled "Add something for Itsuki to remember".
- Example placeholder: "Like 'Always show every step'".
- An Add button.
- Close (X) control.

Parity requirements for Alya:
- A dedicated memory manager/dialog with enable/disable control.
- Show stored memories and an honest empty state.
- Allow a user to add a memory explicitly.
- Clearly disclose where memory is stored and its scope. Itsuki's screenshot says browser-only; Alya must state its actual storage behavior accurately rather than copying that claim if Alya uses cloud sync.
- Provide user controls to inspect and manage remembered information. Exact edit/delete behavior was not visible and remains unverified.

### 8.2 Call transcript

A conversation titled "Call with Itsuki" shows call activity represented as message cards in the chat transcript:
- Call cards display a phone icon, "Call with Itsuki", and duration ("1 min" in the screenshot).
- The transcript can contain ordinary user messages and tutor text responses between call cards.
- The normal message composer remains available at the bottom of the conversation.
- The screenshot shows the tutor greeting the user and asking what they are studying.

Parity requirements for Alya:
- Call sessions should be represented in conversation history, not hidden in a disconnected call log.
- Store and display call duration.
- Keep the conversation usable before/after a call, with normal text messages in the same thread.
- The screenshot does not prove whether call content is live audio, speech-to-text, or text generated around a call; implementation details need further inspection.

### 8.3 Notes side panel

The Notes navigation item opens a right-hand side panel while the current conversation remains visible in a narrower center column.

Visible details:
- Panel title: "Notes".
- "New note" button.
- Empty state: "No notes yet".
- Guidance: "Keep an answer of Itsuki's with the note button under it, or write a note of your own."
- Footer disclosure: "Notes are kept in this browser only."
- Close (X) control.
- The chat composer remains available with the Notes panel open.

Parity requirements for Alya:
- Notes should be accessible as a side panel alongside an open conversation on desktop.
- Support creating a note independently.
- Support saving/keeping an assistant answer as a note using an action attached to that answer.
- Preserve access to the conversation and composer while the panel is open.
- Clearly disclose storage scope. If Alya syncs notes to an account, explain that instead of claiming browser-only storage.

### 8.4 Plan names, prices, billing selector, and Team tab

The additional Plans screenshot shows the heading "Choose your study plan" and a billing selector with Monthly, Yearly (labelled "Save up to 24%"), and Team.

The three visible plan cards are:
- **Free** — $0, no subscription; marked "Current plan" in the screenshot.
- **Lite** — $9.99/month. The visible billing disclosure says $9.99 each month (monthly) or $89.99 each year (yearly), until cancelled.
- **Pro** — $19.99/month. The visible billing disclosure says $19.99 each month (monthly) or $189 each year (yearly), until cancelled. Pro is labelled "Most room to study".

The Team tab is visible, but its price, features, and member limits are not shown. Do not infer them.

Parity requirements for Alya:
- Present Free, individual paid tiers, and a Team/group option only if Alya chooses to offer them.
- Support monthly/yearly billing selection and clearly show the actual charge interval and total.
- Team is a distinct plan category in the reference; investigate its details before claiming parity.
- Do not copy Itsuki's prices automatically. Alya's prices and free allowances are independent business decisions and must be transparent.

## 9. Corrections and clarifications to earlier audit wording

- The earlier audit said the plan names and prices were not visible. That was true of the first screenshots but is superseded by the later plan screenshot: Free, Lite, and Pro names and the prices listed in section 8.4 are now screenshot-verified.
- The earlier audit described Account as a place where "settings" may exist. The supplied Account screenshot only establishes a theme gallery (Default, Christmas, Itsuki Lite, Ichika Lite, and further partially visible cards). The user explicitly reports that there is no Settings page. Do not invent a conventional settings screen in the reference audit. The actual scope of Account beyond the theme gallery remains unverified.
- Memory and Notes are explicitly described by Itsuki as browser-only in the supplied screenshots. Alya may choose a different architecture, but must disclose its real storage and sync behavior.
- Source count: ten screenshots supplied by the user on 2026-12-08 across the two audit rounds. The audit remains partial; hidden or unvisited workflows are not verified.


## 10. Additional controls observed in the connected live browser tab

A read-only inspection of the already-open signed-in Itsuki homepage exposed additional UI text and controls that were not visible in the screenshots. These are directly observed in the rendered page structure, but their full click behavior has not yet been tested.

Visible controls and disclosures:
- Tutor selector labelled "Tutor: Itsuki".
- "Sample mode" control with the disclosure: "Answers are pre-made until the API keys are added." This indicates a sample/demo mode with pre-made answers when API keys are not configured.
- "Import chats" button.
- "Pinned answers" control.
- A sample suggested prompt: "Why is the derivative of x² equal to 2x?"
- "Update card" action visible in the page state.
- A video top-up offer: "Get 20 more videos · $9.99", with a link to plans / Pro.
- Notes panel includes "Download notes" and a "Search notes" field.
- A short "A quick word from Itsuki" notice/panel.
- Attachment button accessible label explicitly lists photos, PDFs, Word or PowerPoint files.
- Message field, call control, and send message control are separately exposed.
- Notes panel empty state and browser-only storage disclosure remain as described above.

Additional Alya parity requirements:
- Provide an explicit sample/demo mode with clearly labelled sample content, never misrepresenting pre-made responses as live AI.
- Support importing chat history where feasible, with clear format/compatibility guidance.
- Allow pinning important AI answers and provide a pinned-answer collection.
- Provide a suggested prompt experience for first-time users.
- Support searching and downloading/exporting notes.
- Support attachments for photos, PDF, Word, and PowerPoint documents, with safe file validation and clear limits.
- If Alya sells optional usage packs, show exact quantity, price, expiry/consumption order, and confirmation before purchase. This screenshot exposes an offer for 20 additional videos at $9.99; this is reference evidence only, not a pricing recommendation for Alya.
- Explain any sample/demo behavior prominently.

Inspection limitation:
- This was a read-only inspection of the already-open browser tab. The current Chat-mode browser surface can read visible page structure but cannot click controls, navigate to new routes, open dropdowns, or inspect modal workflows. Those interactions remain unverified until browser control is available in Work mode.
