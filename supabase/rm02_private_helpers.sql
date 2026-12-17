-- 권한 확인용 함수를 바깥 API(/rest/v1/rpc)에서 안 보이는 private 스키마로 옮김 (2026-12-18 · Supabase 보안 점검 지적)
-- 정책은 함수를 번호(OID)로 기억하므로 그대로 작동 — 앞으로 정책에서는 private.is_admin() · private.expedition_visible(id) 로 씀
create schema if not exists private;
grant usage on schema private to anon, authenticated;
alter function public.is_admin() set schema private;
alter function public.expedition_visible(text) set schema private;
