-- 이름만 적는 댓글. 새 Supabase 프로젝트의 SQL Editor에 통째로 붙여 넣고 한 번 실행한다.
-- 방문자는 표를 직접 읽거나 고칠 수 없고, 아래 함수 셋(읽기 · 쓰기 · 자기 것 지우기)만 부를 수 있다.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- 관리: Table Editor의 comments에서 줄을 지우거나, hidden을 켜면 안 보인다.
create table public.comments (
  id         bigint generated always as identity primary key,
  slug       text not null check (slug ~ '^[a-z0-9-]{1,80}$'),
  name       text not null check (char_length(name) between 1 and 30),
  body       text not null check (char_length(body) between 1 and 2000),
  hidden     boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.comments (slug, id);
alter table public.comments enable row level security;
revoke all on public.comments from anon, authenticated;

-- 쓴 사람의 브라우저만 아는 열쇠. 자기 댓글을 지울 때 쓴다.
create table private.comment_tokens (
  comment_id bigint primary key references public.comments (id) on delete cascade,
  token      uuid not null
);

-- 도배 막기. 접속 주소는 이 프로젝트만 아는 값과 섞어 되돌릴 수 없게 바꿔 둔다.
create table private.comment_salt (salt uuid not null);
insert into private.comment_salt values (gen_random_uuid());
create table private.comment_hits (who text not null, at timestamptz not null default now());

-- private은 방문자가 아예 못 들어오는 곳이지만 한 겹 더 잠근다(위 함수들은 그대로 된다).
alter table private.comment_tokens enable row level security;
alter table private.comment_salt enable row level security;
alter table private.comment_hits enable row level security;

create function public.list_comments(p_slug text)
returns table (id bigint, name text, body text, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select c.id, c.name, c.body, c.created_at
  from public.comments c
  where c.slug = p_slug and not c.hidden
  order by c.id
  limit 500;
$$;

create function public.add_comment(p_slug text, p_name text, p_body text)
returns json
language plpgsql security definer set search_path = '' as $$
declare
  v_headers json := nullif(current_setting('request.headers', true), '')::json;
  v_ip   text := coalesce(v_headers ->> 'cf-connecting-ip', split_part(v_headers ->> 'x-forwarded-for', ',', 1), '');
  v_who  text;
  v_id   bigint;
  v_at   timestamptz;
  v_token uuid := gen_random_uuid();
  v_held boolean := (p_name || ' ' || p_body) ~* '(https?:|www\.|\[url|<a\s)';
begin
  -- 동시에 여러 번 보내 한도를 넘는 것을 막는다.
  perform pg_advisory_xact_lock(734);
  select encode(sha256(convert_to(s.salt::text || v_ip, 'UTF8')), 'hex') into v_who from private.comment_salt s;
  delete from private.comment_hits where at < now() - interval '1 hour';
  if (select count(*) from private.comment_hits h where h.who = v_who and h.at > now() - interval '10 minutes') >= 5
     or (select count(*) from private.comment_hits) >= 100 then
    raise exception 'too_many' using errcode = 'P0001';
  end if;
  insert into private.comment_hits (who) values (v_who);

  insert into public.comments (slug, name, body, hidden)
  values (p_slug, btrim(p_name, E' \t\r\n'), btrim(p_body, E' \t\r\n'), v_held)
  returning id, created_at into v_id, v_at;
  insert into private.comment_tokens values (v_id, v_token);
  return json_build_object('id', v_id, 'created_at', v_at, 'token', v_token, 'held', v_held);
end;
$$;

create function public.delete_comment(p_id bigint, p_token uuid)
returns boolean
language sql security definer set search_path = '' as $$
  with gone as (
    delete from public.comments c
    using private.comment_tokens k
    where c.id = p_id and k.comment_id = c.id and k.token = p_token
    returning c.id
  )
  select exists (select 1 from gone);
$$;

revoke all on function public.list_comments(text), public.add_comment(text, text, text), public.delete_comment(bigint, uuid) from public;
grant execute on function public.list_comments(text), public.add_comment(text, text, text), public.delete_comment(bigint, uuid) to anon;
