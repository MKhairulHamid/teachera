-- Teachera MVP — Initial Schema
-- Run this in Supabase SQL editor or via supabase db push

-- ─── Extensions ──────────────────────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ─── Types ───────────────────────────────────────────────────────────────────
create type user_role as enum ('educator', 'parent', 'student', 'admin');
create type subject as enum ('math', 'english', 'physics');
create type cohort_status as enum ('upcoming', 'active', 'completed');
create type submission_status as enum ('submitted', 'under_review', 'revision_needed', 'passed');
create type payment_status as enum ('pending', 'confirmed', 'failed');
create type member_status as enum ('enrolled', 'active', 'completed', 'dropped');
create type link_status as enum ('pending', 'active', 'ended');
create type review_status as enum ('pending', 'completed');

-- ─── Profiles ────────────────────────────────────────────────────────────────
create table profiles (
  id          uuid primary key references auth.users on delete cascade,
  role        user_role not null default 'educator',
  full_name   text not null,
  phone       text,
  city        text,
  created_at  timestamptz not null default now()
);

alter table profiles enable row level security;

create policy "Public profiles are viewable by everyone"
  on profiles for select using (true);

create policy "Users can update their own profile"
  on profiles for update using (auth.uid() = id);

create policy "Service role can insert profiles"
  on profiles for insert with check (auth.uid() = id);

-- ─── Educator Profiles ───────────────────────────────────────────────────────
create table educator_profiles (
  id                  uuid primary key references profiles on delete cascade,
  track               subject,
  bio                 text,
  english_confidence  smallint check (english_confidence between 1 and 10),
  cohort_id           uuid,
  created_at          timestamptz not null default now()
);

alter table educator_profiles enable row level security;

create policy "Educator profiles viewable by all"
  on educator_profiles for select using (true);

create policy "Educators can update their own profile"
  on educator_profiles for update using (auth.uid() = id);

create policy "Educators can insert their own profile"
  on educator_profiles for insert with check (auth.uid() = id);

-- ─── Cohorts ─────────────────────────────────────────────────────────────────
create table cohorts (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  subject     subject not null,
  start_date  date not null,
  end_date    date not null,
  status      cohort_status not null default 'upcoming',
  max_members smallint not null default 20,
  created_at  timestamptz not null default now()
);

alter table cohorts enable row level security;

create policy "Cohorts are viewable by everyone"
  on cohorts for select using (true);

-- ─── Stages ──────────────────────────────────────────────────────────────────
create table stages (
  id                   uuid primary key default uuid_generate_v4(),
  subject              subject not null,
  stage_number         smallint not null,
  title                text not null,
  description          text,
  video_prompt         text,
  reference_video_url  text,
  created_at           timestamptz not null default now(),
  unique (subject, stage_number)
);

alter table stages enable row level security;

create policy "Stages are viewable by everyone"
  on stages for select using (true);

-- ─── Vocab Items ─────────────────────────────────────────────────────────────
create table vocab_items (
  id               uuid primary key default uuid_generate_v4(),
  stage_id         uuid not null references stages on delete cascade,
  term             text not null,
  definition       text not null,
  pronunciation    text,
  example_sentence text
);

alter table vocab_items enable row level security;

create policy "Vocab items viewable by authenticated users"
  on vocab_items for select using (auth.role() = 'authenticated');

-- ─── Stage Submissions ───────────────────────────────────────────────────────
create table stage_submissions (
  id                 uuid primary key default uuid_generate_v4(),
  stage_id           uuid not null references stages on delete cascade,
  educator_id        uuid not null references profiles on delete cascade,
  video_url          text not null,
  educator_notes     text,
  status             submission_status not null default 'submitted',
  reviewer_feedback  text,
  submitted_at       timestamptz not null default now(),
  reviewed_at        timestamptz,
  unique (stage_id, educator_id)
);

alter table stage_submissions enable row level security;

create policy "Educators can view their own submissions"
  on stage_submissions for select using (auth.uid() = educator_id);

create policy "Educators can insert their own submissions"
  on stage_submissions for insert with check (auth.uid() = educator_id);

create policy "Educators can update their own submissions"
  on stage_submissions for update using (auth.uid() = educator_id);

-- ─── Peer Reviews ────────────────────────────────────────────────────────────
create table peer_reviews (
  id             uuid primary key default uuid_generate_v4(),
  submission_id  uuid not null references stage_submissions on delete cascade,
  reviewer_id    uuid not null references profiles on delete cascade,
  status         review_status not null default 'pending',
  rating         smallint check (rating between 1 and 5),
  feedback       text,
  completed_at   timestamptz,
  created_at     timestamptz not null default now()
);

alter table peer_reviews enable row level security;

create policy "Reviewers can view their own reviews"
  on peer_reviews for select using (auth.uid() = reviewer_id);

create policy "Reviewers can update their own reviews"
  on peer_reviews for update using (auth.uid() = reviewer_id);

-- ─── Cohort Members ──────────────────────────────────────────────────────────
create table cohort_members (
  id           uuid primary key default uuid_generate_v4(),
  cohort_id    uuid not null references cohorts on delete cascade,
  educator_id  uuid not null references profiles on delete cascade,
  status       member_status not null default 'enrolled',
  joined_at    timestamptz not null default now(),
  unique (cohort_id, educator_id)
);

alter table cohort_members enable row level security;

create policy "Members can view their own membership"
  on cohort_members for select using (auth.uid() = educator_id);

-- ─── Children (Parent's kids) ────────────────────────────────────────────────
create table children (
  id         uuid primary key default uuid_generate_v4(),
  parent_id  uuid not null references profiles on delete cascade,
  name       text not null,
  grade      text,
  school     text,
  created_at timestamptz not null default now()
);

alter table children enable row level security;

create policy "Parents can manage their children"
  on children for all using (auth.uid() = parent_id);

-- ─── Tutor–Child Links ───────────────────────────────────────────────────────
create table tutor_child_links (
  id          uuid primary key default uuid_generate_v4(),
  tutor_id    uuid not null references profiles on delete cascade,
  parent_id   uuid not null references profiles on delete cascade,
  child_id    uuid references children on delete set null,
  status      link_status not null default 'pending',
  created_at  timestamptz not null default now()
);

alter table tutor_child_links enable row level security;

create policy "Parents can view their links"
  on tutor_child_links for select using (auth.uid() = parent_id);

create policy "Tutors can view their links"
  on tutor_child_links for select using (auth.uid() = tutor_id);

create policy "Parents can insert links"
  on tutor_child_links for insert with check (auth.uid() = parent_id);

-- ─── Seed: Math Stages ───────────────────────────────────────────────────────
insert into stages (subject, stage_number, title, description, video_prompt) values
('math', 1, 'Number & Place Value',
 'Understand integers, decimals, fractions and place value up to billions. Compare and order numbers on a number line.',
 'Explain what place value means and give 3 examples using numbers from everyday life in Indonesia (e.g. population, distances, prices).'),
('math', 2, 'Fractions, Decimals & Percentages',
 'Convert between fractions, decimals and percentages. Solve problems involving these conversions in real contexts.',
 'Teach a student how to convert 3/4 to a percentage and a decimal. Use a real-world example like a school test score.'),
('math', 3, 'Ratio & Proportion',
 'Understand and use ratio notation. Divide a quantity in a given ratio. Solve proportion problems.',
 'Explain ratio using a cooking recipe or a map scale. Show how to divide a quantity in the ratio 2:3.'),
('math', 4, 'Algebra: Expressions & Equations',
 'Construct and simplify algebraic expressions. Solve linear equations with one unknown.',
 'Explain what a variable is and solve one linear equation step-by-step, narrating each step clearly.'),
('math', 5, 'Algebra: Sequences',
 'Generate and describe linear sequences. Find the nth term of arithmetic sequences.',
 'Show a number pattern (e.g. 3, 7, 11, 15…) and explain how to find the nth term formula.'),
('math', 6, 'Angles & Geometry',
 'Know and use angle rules: on a line, around a point, in triangles and parallel lines.',
 'Draw or show a diagram with parallel lines cut by a transversal. Explain all 4 angle relationships.'),
('math', 7, 'Area & Perimeter',
 'Calculate the area and perimeter of rectangles, triangles, parallelograms, trapezoids and composite shapes.',
 'Solve a real-world problem: calculate the area of a room or garden using given dimensions.'),
('math', 8, 'Circles',
 'Know and use the formulae for circumference and area of a circle. Solve related problems.',
 'Explain what pi is and derive the formulas for circle circumference and area. Solve one applied problem.'),
('math', 9, 'Coordinates & Straight Lines',
 'Plot and read coordinates. Know the equation y = mx + c and find gradients.',
 'Plot 3 points on a coordinate grid and show how to find the gradient between two of them.'),
('math', 10, 'Transformations',
 'Describe and perform translations, reflections, rotations and enlargements on a coordinate grid.',
 'Show how to reflect a triangle in the x-axis and then rotate it 90° about the origin.'),
('math', 11, 'Statistics: Data Collection',
 'Design data collection methods. Understand sampling. Organise data in frequency tables.',
 'Explain the difference between primary and secondary data. Design a simple survey for a school context.'),
('math', 12, 'Statistics: Averages & Range',
 'Calculate mean, median, mode and range. Know when each average is most appropriate.',
 'Given a small data set (e.g. class test scores), calculate all three averages and explain which is most useful.'),
('math', 13, 'Probability',
 'Use probability scale 0–1. List outcomes. Calculate simple and combined probabilities.',
 'Use a coin flip and a dice roll to explain probability. Show how to list combined outcomes in a sample space.'),
('math', 14, 'Pythagoras'' Theorem',
 'Know and apply Pythagoras'' theorem in 2D problems. Identify hypotenuse.',
 'Prove or show the theorem using squares on each side of a right triangle. Solve one applied problem.'),
('math', 15, 'Trigonometry',
 'Use sine, cosine and tangent ratios to find sides and angles in right-angled triangles.',
 'Explain SOH-CAH-TOA and solve for a missing side in a right triangle, narrating each step.'),
('math', 16, 'Simultaneous Equations',
 'Solve pairs of simultaneous linear equations by elimination and substitution.',
 'Solve a real-world problem (e.g. prices of 2 items given total costs) using simultaneous equations.'),
('math', 17, 'Quadratic Expressions & Equations',
 'Expand, factorise and solve quadratic equations by factorisation and the quadratic formula.',
 'Factorize x² + 5x + 6 step-by-step and solve the equation = 0. Explain what the solutions mean.'),
('math', 18, 'Volume & Surface Area',
 'Calculate volume and surface area of prisms, cylinders, pyramids, cones and spheres.',
 'Calculate the volume and surface area of a cylinder. Relate it to a real object like a tin of food.'),
('math', 19, 'Vectors',
 'Understand and use vector notation. Add and subtract vectors. Multiply by a scalar.',
 'Draw two vectors on a grid and show vector addition graphically and algebraically.'),
('math', 20, 'Full Mock Lesson',
 'Teach a 10-minute IGCSE-style lesson on any topic from this program. Show range, clarity and confidence.',
 'Record a complete 10-minute mini-lesson on any topic you choose. This is your capstone video — show everything you have learned about how to teach clearly in English.');
