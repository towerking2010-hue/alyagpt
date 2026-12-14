-- Atomic weekly allowance enforcement for authenticated Alya accounts.
create or replace function public.reserve_ai_usage(p_feature text)
returns uuid language plpgsql security definer set search_path = public, auth as $$
declare v_user uuid := auth.uid(); v_limit integer; v_count integer; v_id uuid;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  v_limit := case p_feature when 'chat' then 50 when 'video' then 3 when 'quiz' then 5 when 'flashcards' then 5 when 'callMinutes' then 10 else null end;
  if v_limit is null then raise exception 'Unsupported usage feature'; end if;
  perform pg_advisory_xact_lock(hashtext(v_user::text || ':' || p_feature));
  update public.ai_usage_reservations set status='released' where user_id=v_user and status='pending' and expires_at<=now();
  select coalesce((select sum(units) from public.ai_usage where user_id=v_user and feature=p_feature and created_at>=now()-interval '7 days'),0)
       + coalesce((select sum(units) from public.ai_usage_reservations where user_id=v_user and feature=p_feature and status='pending' and expires_at>now()),0)
    into v_count;
  if v_count>=v_limit then return null; end if;
  insert into public.ai_usage_reservations(user_id,feature,units,status,expires_at) values(v_user,p_feature,1,'pending',now()+interval '10 minutes') returning id into v_id;
  return v_id;
end; $$;

create or replace function public.commit_ai_usage(p_reservation_id uuid)
returns boolean language plpgsql security definer set search_path = public, auth as $$
declare v_row public.ai_usage_reservations%rowtype;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  select * into v_row from public.ai_usage_reservations where id=p_reservation_id and user_id=auth.uid() for update;
  if not found or v_row.status<>'pending' or v_row.expires_at<=now() then return false; end if;
  insert into public.ai_usage(user_id,feature,units) values(v_row.user_id,v_row.feature,v_row.units);
  update public.ai_usage_reservations set status='committed',committed_at=now() where id=v_row.id;
  return true;
end; $$;

create or replace function public.release_ai_usage(p_reservation_id uuid)
returns boolean language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  update public.ai_usage_reservations set status='released' where id=p_reservation_id and user_id=auth.uid() and status='pending';
  return found;
end; $$;

create or replace function public.get_ai_usage_summary()
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare v_user uuid := auth.uid();
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  return jsonb_build_object(
    'chat',jsonb_build_object('used',coalesce((select sum(units) from public.ai_usage where user_id=v_user and feature='chat' and created_at>=now()-interval '7 days'),0),'limit',50),
    'video',jsonb_build_object('used',coalesce((select sum(units) from public.ai_usage where user_id=v_user and feature='video' and created_at>=now()-interval '7 days'),0),'limit',3),
    'quiz',jsonb_build_object('used',coalesce((select sum(units) from public.ai_usage where user_id=v_user and feature='quiz' and created_at>=now()-interval '7 days'),0),'limit',5),
    'flashcards',jsonb_build_object('used',coalesce((select sum(units) from public.ai_usage where user_id=v_user and feature='flashcards' and created_at>=now()-interval '7 days'),0),'limit',5),
    'callMinutes',jsonb_build_object('used',coalesce((select sum(units) from public.ai_usage where user_id=v_user and feature='callMinutes' and created_at>=now()-interval '7 days'),0),'limit',10)
  );
end; $$;
revoke all on function public.reserve_ai_usage(text) from public,anon;
revoke all on function public.commit_ai_usage(uuid) from public,anon;
revoke all on function public.release_ai_usage(uuid) from public,anon;
revoke all on function public.get_ai_usage_summary() from public,anon;
grant execute on function public.reserve_ai_usage(text),public.commit_ai_usage(uuid),public.release_ai_usage(uuid),public.get_ai_usage_summary() to authenticated;
