create extension if not exists pgcrypto;
create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text,
 education_stage text not null default 'self-learner' check(education_stage in ('school','university','self-learner')),
 preferred_language text not null default 'en',
 selected_companion text not null default 'alya' check(selected_companion in ('alya','marin','waguri','angel')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.subjects (
 id uuid primary key default gen_random_uuid(), owner_id uuid references auth.users(id) on delete cascade,
 title text not null, description text, is_public boolean not null default false, created_at timestamptz not null default now()
);
create table public.courses (
 id uuid primary key default gen_random_uuid(), owner_id uuid references auth.users(id) on delete cascade,
 subject_id uuid references public.subjects(id) on delete set null, title text not null, description text,
 difficulty text not null default 'beginner' check(difficulty in ('beginner','intermediate','advanced')),
 is_published boolean not null default false, created_at timestamptz not null default now()
);
create table public.lessons (
 id uuid primary key default gen_random_uuid(), course_id uuid not null references public.courses(id) on delete cascade,
 title text not null, content jsonb not null default '{}'::jsonb, position integer not null default 0, created_at timestamptz not null default now()
);
create table public.study_progress (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 lesson_id uuid not null references public.lessons(id) on delete cascade,
 status text not null default 'not_started' check(status in ('not_started','in_progress','completed')),
 progress_percent integer not null default 0 check(progress_percent between 0 and 100),
 last_opened_at timestamptz, completed_at timestamptz, unique(user_id,lesson_id)
);
create table public.conversations (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 companion_id text not null default 'alya' check(companion_id in ('alya','marin','waguri','angel')),
 study_mode text not null default 'tutor', title text, created_at timestamptz not null default now()
);
create table public.messages (
 id uuid primary key default gen_random_uuid(), conversation_id uuid not null references public.conversations(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 role text not null check(role in ('user','assistant','system')), content text not null, created_at timestamptz not null default now()
);
create table public.study_sessions (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 subject_id uuid references public.subjects(id) on delete set null, started_at timestamptz not null default now(),
 ended_at timestamptz, duration_seconds integer not null default 0 check(duration_seconds>=0), session_type text not null default 'focus'
);
create table public.notes (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 title text not null default 'Untitled note', body text not null default '', subject_id uuid references public.subjects(id) on delete set null,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.study_goals (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 title text not null, target_date date, completed_at timestamptz, created_at timestamptz not null default now()
);
create table public.ai_usage (
 id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete set null,
 provider text not null, model text not null, request_status text not null, input_tokens integer, output_tokens integer, created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.subjects enable row level security;
alter table public.courses enable row level security;
alter table public.lessons enable row level security;
alter table public.study_progress enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.study_sessions enable row level security;
alter table public.notes enable row level security;
alter table public.study_goals enable row level security;
alter table public.ai_usage enable row level security;
create policy "profiles_select_own" on public.profiles for select using(auth.uid()=id);
create policy "profiles_insert_own" on public.profiles for insert with check(auth.uid()=id);
create policy "profiles_update_own" on public.profiles for update using(auth.uid()=id) with check(auth.uid()=id);
create policy "subjects_read_published_or_owned" on public.subjects for select using(is_public or owner_id=auth.uid());
create policy "subjects_owner_write" on public.subjects for all using(owner_id=auth.uid()) with check(owner_id=auth.uid());
create policy "courses_read_published_or_owned" on public.courses for select using(is_published or owner_id=auth.uid());
create policy "courses_owner_write" on public.courses for all using(owner_id=auth.uid()) with check(owner_id=auth.uid());
create policy "lessons_read_via_course" on public.lessons for select using(exists(select 1 from public.courses c where c.id=course_id and (c.is_published or c.owner_id=auth.uid())));
create policy "lessons_owner_write" on public.lessons for all using(exists(select 1 from public.courses c where c.id=course_id and c.owner_id=auth.uid())) with check(exists(select 1 from public.courses c where c.id=course_id and c.owner_id=auth.uid()));
create policy "progress_own" on public.study_progress for all using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy "conversations_own" on public.conversations for all using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy "messages_own" on public.messages for all using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy "sessions_own" on public.study_sessions for all using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy "notes_own" on public.notes for all using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy "goals_own" on public.study_goals for all using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy "ai_usage_read_own" on public.ai_usage for select using(user_id=auth.uid());
