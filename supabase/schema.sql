-- عيادة نور: جدول الحجوزات على Supabase (Postgres)
-- الحجز المزدوج ممنوع على مستوى الداتابيز نفسها: فهرس فريد لكل (دكتور، يوم، ميعاد)
-- للحجوزات اللي مش ملغية، فأي محاولة تانية بترجع خطأ 409 من السيرفر.

create table if not exists public.bookings (
  id bigint generated always as identity primary key,
  code text not null unique,
  name text not null,
  phone text not null,
  doctor_id integer not null,
  doctor_name text not null,
  specialty text not null,
  date date not null,
  slot text not null,
  notes text not null default '',
  fee integer not null default 0,
  status text not null default 'confirmed' check (status in ('confirmed', 'done', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists bookings_active_slot
  on public.bookings (doctor_id, date, slot)
  where status <> 'cancelled';

create index if not exists bookings_date_idx on public.bookings (date, slot);

-- مفيش أي صلاحية للـ anon key: الداتابيز بتتقرا وتتكتب بس من الـ API
-- على السيرفر بمفتاح الخدمة، فالبيانات مش مكشوفة للمتصفح.
alter table public.bookings enable row level security;

-- السيرفر بس هو اللي بيلمس الجدول: مفتاح الخدمة بياخد الصلاحيات،
-- و anon / authenticated مالهمش أي صلاحية على الجدول.
grant usage on schema public to service_role;
grant select, insert, update, delete on public.bookings to service_role;
grant usage, select on all sequences in schema public to service_role;
revoke all on public.bookings from anon, authenticated;
