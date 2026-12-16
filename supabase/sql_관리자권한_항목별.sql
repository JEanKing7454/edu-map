-- 개인 링크 관리자 권한을 항목별로 나누기 (2026-12-16, v1.34.0)
-- adm_perms: 켜 둔 항목 목록. NULL = 전부 허용 (기존 관리자 링크는 그대로 NULL → 지금과 똑같이 전부 허용)
-- 항목: staff 강사 명단 / search 설립자·강사 이름 검색 / gone 공개 목록에 없는 학원 / rpt A4 리포트 / fam 계열 추정 / fee 교습비 조정기준 초과
-- 지우거나 버리는 것 없음 (열 하나 추가 + 함수 고쳐 쓰기)

alter table access_links add column if not exists adm_perms text[];

-- 1) 이 링크가 항목 k를 쓸 수 있는지
create or replace function edu_perm(l access_links, k text) returns boolean
language sql stable as $$ select coalesce(l.adm, false) and (l.adm_perms is null or k = any(l.adm_perms)) $$;
revoke all on function edu_perm(access_links, text) from public, anon, authenticated;

-- 2) 읽기 전용 내부 정보: 함수마다 필요한 항목 확인
create or replace function edu_view(p_token text, p_device text, p_fn text, p_args jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path to 'public', 'extensions' as $$
declare l access_links; r jsonb; a jsonb := coalesce(p_args, '{}'::jsonb);
  ids text[] := array(select jsonb_array_elements_text(coalesce(a->'p_ids','[]'::jsonb)));
  q text := replace(replace(trim(coalesce(a->>'p_q','')),'%',''),'_','');
  need text;
begin
  l := edu_auth(p_token, p_device);
  if not l.adm then raise exception 'not_admin' using errcode = 'P0001'; end if;
  need := case p_fn
    when 'admin_staff'        then 'staff'
    when 'admin_staff_search' then 'search'
    when 'admin_region'       then 'rpt'
    when 'admin_zone'         then 'rpt'
    when 'admin_area'         then 'rpt'
    when 'admin_note'         then 'rpt'
    when 'admin_cap'          then 'rpt'
    when 'admin_rep_get'      then 'rpt' end;
  if need is null then raise exception 'unknown_fn' using errcode = 'P0001'; end if;
  if not edu_perm(l, need) then raise exception 'not_allowed' using errcode = 'P0001'; end if;
  if p_fn in ('admin_staff','admin_region') and not exists (select 1 from edu_allowed(l) x where x = a->>'p_reg') then
    raise exception 'forbidden' using errcode = 'P0001';
  end if;
  if p_fn = 'admin_zone' and not exists (select 1 from zones z where z.name = a->>'p_name' and edu_zone_ok(z, l)) then
    raise exception 'forbidden' using errcode = 'P0001';
  end if;
  if p_fn = 'admin_staff_search' then
    if char_length(q) < 2 then return '[]'::jsonb; end if;
    return coalesce((select jsonb_agg(jsonb_build_object('reg',reg,'id',id,'n',n,'k',k,'ll',ll,'role',role,'name',name)) from (
      select d.reg, e.key id, e.value->>'n' n, e.value->>'k' k, e.value->'ll' ll, p->>0 role, p->>1 name
        from staff_data d, jsonb_each(d.data) e, jsonb_array_elements(e.value->'s') p
       where d.reg in (select edu_allowed(l)) and d.data::text like '%'||q||'%' and p->>1 like '%'||q||'%'
       order by (p->>1 = q) desc, (p->>1 like q||'%') desc, p->>1 limit 300) t), '[]'::jsonb);
  end if;
  perform set_config('edu.view_link', l.id::text, true);
  r := case p_fn
    when 'admin_staff'   then admin_staff(a->>'p_reg')
    when 'admin_region'  then admin_region(a->>'p_reg')
    when 'admin_zone'    then admin_zone(a->>'p_name')
    when 'admin_area'    then admin_area(ids)
    when 'admin_note'    then admin_note(ids)
    when 'admin_cap'     then admin_cap(ids)
    when 'admin_rep_get' then to_jsonb(admin_rep_get(a->>'p_id'))
  end;
  perform set_config('edu.view_link', '', true);
  return r;
end $$;
revoke all on function edu_view(text,text,text,jsonb) from public;
grant execute on function edu_view(text,text,text,jsonb) to anon, authenticated;

-- 3) 앱 시작 때 켜진 항목도 알려 줌 (버튼 표시용, 실제 확인은 서버가 매번)
do $$ declare d text; begin
  d := pg_get_functiondef('public.edu_hello(text,text,text)'::regprocedure);
  if position('adm_perms' in d) = 0 then
    if position('''adm'', l.adm,' in d) = 0 then raise exception 'edu_hello pattern not found'; end if;
    execute replace(d, '''adm'', l.adm,', '''adm'', l.adm, ''admp'', case when l.adm then to_jsonb(l.adm_perms) end,');
  end if;
end $$;

-- 4) 관리자 페이지 링크 목록에 항목 표시
do $$ declare d text; begin
  d := pg_get_functiondef('public.admin_links()'::regprocedure);
  if position('adm_perms' in d) = 0 then
    if position('''adm'',l.adm,' in d) = 0 then raise exception 'admin_links pattern not found'; end if;
    execute replace(d, '''adm'',l.adm,', '''adm'',l.adm,''admp'',l.adm_perms,');
  end if;
end $$;

-- 5) 켜고 끄기 + 항목 저장 (p_perms NULL = 전부)
create or replace function admin_set_link_adm(p_id uuid, p_adm boolean, p_perms text[]) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare pp text[];
begin perform edu_need_admin();
  if p_perms is not null then
    select array_agg(distinct x order by x) into pp from unnest(p_perms) x
     where x in ('staff','search','gone','rpt','fam','fee');
    if coalesce(array_length(pp,1),0) = 6 then pp := null;        -- 전부 켜면 NULL(전부)로
    elsif pp is null then pp := '{}'; end if;                       -- 하나도 없으면 빈 목록
  end if;
  update access_links set adm = coalesce(p_adm, false), adm_perms = case when coalesce(p_adm,false) then pp end where id = p_id;
  if not found then raise exception 'not_found' using errcode = 'P0001'; end if;
  return jsonb_build_object('id', p_id, 'adm', coalesce(p_adm, false), 'admp', to_jsonb(pp));
end $$;
revoke all on function admin_set_link_adm(uuid,boolean,text[]) from public, anon;
grant execute on function admin_set_link_adm(uuid,boolean,text[]) to authenticated;
-- 예전 함수(admin_set_link_adm(uuid,boolean))는 예전 화면용으로 그대로 둠: 켜면 항목은 건드리지 않음
