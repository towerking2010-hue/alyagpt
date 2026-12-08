# Alya Study Platform

A web + PWA + native Android learning platform foundation. Alya is the default companion. The companion system is data-driven so additional character packs can be added later without duplicating the learning engine.

## Status
This is Phase 1 foundation, not a claim that the full product is finished. The complete starter package is available in the project ZIP shared in the conversation.

Includes: responsive Next.js dashboard, shared TypeScript domain types, Alya-first companion registry, Supabase schema/RLS, server-side provider-neutral AI gateway, PWA manifest, native Android Compose starter, architecture and release roadmap.

Not yet implemented: production auth flows, real provider onboarding, document ingestion, full course authoring, quizzes, spaced repetition, offline sync, push notifications, analytics, character animation assets, and release validation.

## Stack
- Web/PWA: Next.js + TypeScript
- Android: Kotlin + Jetpack Compose
- Backend/data: Supabase Auth + PostgreSQL + Storage
- AI: server-side OpenAI-compatible provider adapter
- Shared domain contracts: TypeScript package

## Setup
See `docs/ARCHITECTURE.md` and `docs/IMPLEMENTATION_ROADMAP.md`.
Web: `cd apps/web && cp .env.example .env.local && npm install && npm run dev`.
Android: open `apps/android` in Android Studio.
Apply `supabase/migrations/0001_initial_schema.sql` to a fresh Supabase project.

AI provider secrets must remain server-side. Configure only a provider whose plan is genuinely free for your intended use. Free quotas and terms change; unlimited usage is not promised and there is no silent paid fallback.

## Companions
Alya is enabled by default. Marin, Waguri, and The Angel are future planned companion slots. No copyrighted artwork or voice assets are bundled. Ensure appropriate rights or use original licensed character designs before public/commercial distribution.

## Release discipline
Do not consider the product publish-ready until all relevant roadmap gates pass, including production builds, auth/RLS tests, cross-device sync, AI evaluation, accessibility, security, and Android device testing.
