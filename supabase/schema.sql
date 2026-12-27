-- TutorHub database schema for the USTP Villanueva campus project.

create table if not exists public.sessions (
  id bigint generated always as identity primary key,
  subject text not null,
  tutor text not null,
  category text not null check (category in ('Programming', 'Math', 'Science', 'Languages', 'Business')),
  description text not null,
  day text not null check (day in ('Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat')),
  start_time text not null,
  end_time text not null,
  room text not null,
  lat double precision not null,
  lng double precision not null,
  seats integer not null check (seats >= 0),
  color text not null
);

alter table public.sessions enable row level security;
drop policy if exists "Anyone can read sessions" on public.sessions;
create policy "Anyone can read sessions"
  on public.sessions for select to anon, authenticated using (true);

create table if not exists public.bookings (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  session_id bigint not null references public.sessions(id) on delete cascade,
  student_id text not null,
  topic text not null,
  checked_in boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, session_id)
);

-- Enforce seat limits on the server so concurrent users cannot overbook a session.
create or replace function public.prevent_booking_over_capacity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  seat_limit integer;
  current_count integer;
begin
  select seats into seat_limit from public.sessions where id = new.session_id;
  select count(*)::integer into current_count from public.bookings where session_id = new.session_id;
  if current_count >= seat_limit then
    raise exception 'This session is already full.' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

drop trigger if exists enforce_booking_capacity on public.bookings;
create trigger enforce_booking_capacity
  before insert on public.bookings
  for each row execute function public.prevent_booking_over_capacity();

grant execute on function public.prevent_booking_over_capacity() to authenticated;

alter table public.bookings enable row level security;

-- API roles need table/sequence privileges in addition to the RLS policies below.
grant select, insert, update, delete on table public.bookings to authenticated;
grant usage, select on sequence public.bookings_id_seq to authenticated;
grant select on table public.sessions to anon, authenticated;

-- Profile photos are compressed by the app before upload.
insert into storage.buckets (id, name, public)
values ('profile-photos', 'profile-photos', true)
on conflict (id) do update set public = true;

drop policy if exists "Users can upload their profile photos" on storage.objects;
create policy "Users can upload their profile photos"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = (auth.uid())::text);

drop policy if exists "Anyone can view profile photos" on storage.objects;
create policy "Anyone can view profile photos"
  on storage.objects for select to public
  using (bucket_id = 'profile-photos');

drop policy if exists "Users can update their profile photos" on storage.objects;
create policy "Users can update their profile photos"
  on storage.objects for update to authenticated
  using (bucket_id = 'profile-photos' and owner_id = (auth.uid())::text)
  with check (bucket_id = 'profile-photos' and owner_id = (auth.uid())::text);

drop policy if exists "Users can read their bookings" on public.bookings;
create policy "Users can read their bookings"
  on public.bookings for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "Users can create their bookings" on public.bookings;
create policy "Users can create their bookings"
  on public.bookings for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists "Users can update their bookings" on public.bookings;
create policy "Users can update their bookings"
  on public.bookings for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "Users can delete their bookings" on public.bookings;
create policy "Users can delete their bookings"
  on public.bookings for delete to authenticated
  using (user_id = auth.uid());

-- Starter sessions from the assignment brief.
insert into public.sessions (subject, tutor, category, description, day, start_time, end_time, room, lat, lng, seats, color)
select * from (values
  ('Data Structures', 'Ana Cruz, BSIT 4', 'Programming', 'Linked lists, stacks, queues, and trees, with worked exercises.', 'Mon', '15:00', '16:30', 'ICT Building, Lab 2', 8.4542, 124.6319, 5, '#2563EB'),
  ('Calculus 1', 'Miguel Santos, BSCE 3', 'Math', 'Limits, derivatives, and practice for the long exam.', 'Mon', '15:30', '17:00', 'Science Hall, Room 201', 8.4549, 124.6325, 8, '#7C3AED'),
  ('Web Development', 'Lea Ramos, BSIT 3', 'Programming', 'HTML, CSS, and JavaScript basics for your first website.', 'Tue', '13:00', '14:30', 'ICT Building, Lab 1', 8.4542, 124.6319, 6, '#0891B2'),
  ('General Physics', 'Carlo Reyes, BSEE 4', 'Science', 'Kinematics and forces, one problem set at a time.', 'Wed', '10:00', '11:30', 'Science Hall, Room 105', 8.4549, 124.6325, 4, '#16A34A'),
  ('Technical Writing', 'Bea Lim, BSEd 4', 'Languages', 'Reports, citations, and clear sentences for capstone papers.', 'Thu', '16:00', '17:00', 'Library, Study Hall B', 8.4536, 124.6312, 10, '#EA580C'),
  ('Accounting Basics', 'Paolo Tan, BSBA 3', 'Business', 'Debits, credits, and the accounting cycle with sample entries.', 'Fri', '09:00', '10:30', 'Business Hall, Room 3', 8.4531, 124.6330, 6, '#CA8A04'),
  ('Discrete Math', 'Nina Flores, BSCS 4', 'Math', 'Logic, sets, and proofs with step-by-step solutions.', 'Fri', '14:00', '15:30', 'Science Hall, Room 201', 8.4549, 124.6325, 5, '#DB2777'),
  ('Database Systems', 'Ivan Garcia, BSIT 4', 'Programming', 'ER diagrams, normalization, and SQL queries for your project.', 'Sat', '08:00', '10:00', 'ICT Building, Lab 3', 8.4542, 124.6319, 7, '#DC2626')
) as starter(subject, tutor, category, description, day, start_time, end_time, room, lat, lng, seats, color)
where not exists (select 1 from public.sessions existing where existing.subject = starter.subject);
