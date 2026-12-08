# Architecture

## Product decisions
- Audience: everyone — school learners, university learners, and independent learners.
- Platforms: responsive web, installable PWA, and native Android.
- AI: free-provider-first, with explicit provider configuration and no hidden paid fallback.
- Learning content: curated/structured content plus AI-assisted learning.
- Default companion: Alya. Future options: Marin, Waguri, The Angel.

## System boundaries
1. Web/PWA: Next.js UI and authenticated server routes.
2. Android: native Kotlin/Compose client; never stores provider secrets.
3. Shared contracts: domain types, companion IDs, request validation.
4. Backend: account, learning, content, sync, and AI services.
5. Supabase: PostgreSQL, Auth, Storage, RLS.
6. AI providers: server-side adapter interface.

## Companion plugin model
Each companion is configuration and assets: stable ID, name, persona/tone, supported modes, expressions, optional voice, and availability. Learning state, academic policies, user memory, and progress remain independent of companion selection. Switching companions must not reset or fork learning data.

## AI pipeline
Authenticate -> validate input/quota -> retrieve conversation and approved learning context -> compose academic policy plus companion persona -> call configured free provider -> validate response -> persist conversation/usage -> return answer and source references. Provider keys stay server-side. No automatic paid fallback.

## Sync
Server is source of truth for accounts and progress. Android Room and web IndexedDB cache read models and queue eligible writes. Use UUIDs/idempotency keys; never silently overwrite conflicting notes.
