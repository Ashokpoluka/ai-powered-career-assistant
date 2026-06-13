-- SQL Schema Setup for AI-Powered Career Assistant
-- Execute this script in your Supabase SQL Editor.

-- Enable UUID extension if not already enabled
create extension if not exists "uuid-ossp";

----------------------------------------------------
-- 1. PROFILES TABLE (Linked to auth.users)
----------------------------------------------------
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  name text,
  email text,
  skills text[] default '{}',
  career_goal text,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for Profiles
alter table public.profiles enable row level security;

-- Policies for Profiles
create policy "Users can view own profile" 
  on public.profiles for select 
  using (auth.uid() = id);

create policy "Users can update own profile" 
  on public.profiles for update 
  using (auth.uid() = id);

create policy "Users can insert own profile" 
  on public.profiles for insert 
  with check (auth.uid() = id);

----------------------------------------------------
-- 2. RESUME ANALYSIS TABLE
----------------------------------------------------
create table public.resume_analysis (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  resume_name text not null,
  score integer not null,
  analysis jsonb not null, -- Contains strengths, missing_skills, recommendations, ats_feedback
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for Resume Analysis
alter table public.resume_analysis enable row level security;

-- Policies for Resume Analysis
create policy "Users can view own resume analysis" 
  on public.resume_analysis for select 
  using (auth.uid() = user_id);

create policy "Users can insert own resume analysis" 
  on public.resume_analysis for insert 
  with check (auth.uid() = user_id);

create policy "Users can delete own resume analysis" 
  on public.resume_analysis for delete 
  using (auth.uid() = user_id);

----------------------------------------------------
-- 3. CHAT HISTORY TABLE
----------------------------------------------------
create table public.chat_history (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  session_id uuid not null, -- To group messages in a conversation
  sender text not null check (sender in ('user', 'assistant')),
  message text not null,
  timestamp timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for Chat History
alter table public.chat_history enable row level security;

-- Policies for Chat History
create policy "Users can view own chat history" 
  on public.chat_history for select 
  using (auth.uid() = user_id);

create policy "Users can insert own chat history" 
  on public.chat_history for insert 
  with check (auth.uid() = user_id);

create policy "Users can delete own chat history" 
  on public.chat_history for delete 
  using (auth.uid() = user_id);

----------------------------------------------------
-- 4. ROADMAPS TABLE
----------------------------------------------------
create table public.roadmaps (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  goal text not null,
  roadmap jsonb not null, -- Stores structure: monthly plan, technologies, projects, certifications
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for Roadmaps
alter table public.roadmaps enable row level security;

-- Policies for Roadmaps
create policy "Users can view own roadmaps" 
  on public.roadmaps for select 
  using (auth.uid() = user_id);

create policy "Users can insert own roadmaps" 
  on public.roadmaps for insert 
  with check (auth.uid() = user_id);

create policy "Users can delete own roadmaps" 
  on public.roadmaps for delete 
  using (auth.uid() = user_id);

----------------------------------------------------
-- 5. PROJECT RECOMMENDATIONS TABLE
----------------------------------------------------
create table public.project_recommendations (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  career_goal text not null,
  skills_used text[] not null,
  recommendations jsonb not null, -- List of project recommendation details
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for Project Recommendations
alter table public.project_recommendations enable row level security;

-- Policies for Project Recommendations
create policy "Users can view own project recommendations" 
  on public.project_recommendations for select 
  using (auth.uid() = user_id);

create policy "Users can insert own project recommendations" 
  on public.project_recommendations for insert 
  with check (auth.uid() = user_id);

create policy "Users can delete own project recommendations" 
  on public.project_recommendations for delete 
  using (auth.uid() = user_id);

----------------------------------------------------
-- 6. AUTOMATIC PROFILE CREATION TRIGGER
----------------------------------------------------
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name, email)
  values (
    new.id, 
    coalesce(new.raw_user_meta_data->>'name', 'User'), 
    new.email
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to execute when a new user registers
create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

----------------------------------------------------
-- 7. OPTIMIZATION INDEXES
----------------------------------------------------
create index idx_profiles_user_id on public.profiles(id);
create index idx_resume_analysis_user_id on public.resume_analysis(user_id);
create index idx_chat_history_user_id on public.chat_history(user_id);
create index idx_chat_history_session_id on public.chat_history(session_id);
create index idx_roadmaps_user_id on public.roadmaps(user_id);
create index idx_project_recs_user_id on public.project_recommendations(user_id);

----------------------------------------------------
-- 8. INTERVIEW SESSIONS TABLE
----------------------------------------------------
create table public.interview_sessions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  role text not null,
  company text,
  history jsonb not null default '[]'::jsonb, -- List of questions, user answers, and AI evaluations
  scores jsonb not null default '{}'::jsonb,  -- Individual scores and overall
  weak_areas jsonb not null default '[]'::jsonb, -- Detected weak areas and recommendations
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for Interview Sessions
alter table public.interview_sessions enable row level security;

-- Policies for Interview Sessions
create policy "Users can view own interview sessions" 
  on public.interview_sessions for select 
  using (auth.uid() = user_id);

create policy "Users can insert own interview sessions" 
  on public.interview_sessions for insert 
  with check (auth.uid() = user_id);

create policy "Users can delete own interview sessions" 
  on public.interview_sessions for delete 
  using (auth.uid() = user_id);

-- Index for Interview Sessions
create index idx_interview_sessions_user_id on public.interview_sessions(user_id);

