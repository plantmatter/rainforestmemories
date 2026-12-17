-- 현장 환경 시각 = 기록한 곳의 현지 시각 그대로 (시간대 없이) — 화면도 적은 시각 그대로 보여 줌 (2026-12-18)
-- (처음엔 timestamptz 였는데 화면에 세계 표준시로 나와서 바꿈 · 예시 데이터는 자카르타 · 과야킬 시간으로 옮김)
alter table public.env_readings
  alter column recorded_at type timestamp
  using (recorded_at at time zone case when expedition_id = 'sample-ecuador' then 'America/Guayaquil' else 'Asia/Jakarta' end);
comment on column public.env_readings.recorded_at is '현지 시각 (시간대 없이 · 기록한 곳의 시계 그대로)';
