-- CampusFix PostgreSQL / Supabase Schema
-- Includes tables, constraints, indexes, and Row Level Security (RLS) policies.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Departments
CREATE TABLE IF NOT EXISTS public.departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  sla_target_hours INTEGER NOT NULL DEFAULT 24 CHECK (sla_target_hours > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Users (linked to auth.users in Supabase production)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(trim(name)) >= 2),
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('student', 'faculty', 'staff', 'admin')),
  department TEXT REFERENCES public.departments(name) ON UPDATE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Issues
CREATE TABLE IF NOT EXISTS public.issues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  complaint_id TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL CHECK (char_length(trim(title)) >= 5),
  description TEXT NOT NULL CHECK (char_length(trim(description)) >= 15),
  category TEXT NOT NULL CHECK (category IN (
    'Electrical',
    'Plumbing & Water',
    'Internet & IT',
    'Classroom & Furniture',
    'Laboratory Equipment',
    'Sanitation & Housekeeping',
    'Campus Safety & Lighting'
  )),
  location TEXT NOT NULL,
  specific_area TEXT,
  severity TEXT NOT NULL CHECK (severity IN ('Low', 'Moderate', 'High', 'Severe')),
  urgency TEXT NOT NULL CHECK (urgency IN ('Low', 'Medium', 'High', 'Immediate')),
  people_affected INTEGER NOT NULL CHECK (people_affected >= 1 AND people_affected <= 5000),
  operational_impact TEXT NOT NULL CHECK (operational_impact IN ('Minimal', 'Moderate', 'Significant', 'Severe')),
  recurrence TEXT NOT NULL CHECK (recurrence IN ('First Occurrence', 'Occasional', 'Frequent', 'Chronic')),
  immediate_safety_threat BOOLEAN NOT NULL DEFAULT FALSE,
  priority_score INTEGER NOT NULL CHECK (priority_score >= 0 AND priority_score <= 100),
  priority_level TEXT NOT NULL CHECK (priority_level IN ('Critical', 'High', 'Medium', 'Low')),
  safety_override BOOLEAN NOT NULL DEFAULT FALSE,
  priority_explanation TEXT NOT NULL,
  recommended_department TEXT NOT NULL REFERENCES public.departments(name) ON UPDATE CASCADE,
  assigned_department TEXT NOT NULL REFERENCES public.departments(name) ON UPDATE CASCADE,
  assigned_staff UUID REFERENCES public.users(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'Submitted' CHECK (status IN (
    'Submitted',
    'Under Review',
    'Assigned',
    'In Progress',
    'Resolved',
    'Rejected',
    'Reopened'
  )),
  reported_by UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

-- 4. Issue Updates (Audit Trail)
CREATE TABLE IF NOT EXISTS public.issue_updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  issue_id UUID NOT NULL REFERENCES public.issues(id) ON DELETE CASCADE,
  previous_status TEXT,
  new_status TEXT NOT NULL CHECK (new_status IN (
    'Submitted',
    'Under Review',
    'Assigned',
    'In Progress',
    'Resolved',
    'Rejected',
    'Reopened'
  )),
  update_note TEXT NOT NULL,
  updated_by UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Attachments
CREATE TABLE IF NOT EXISTS public.attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  issue_id UUID NOT NULL REFERENCES public.issues(id) ON DELETE CASCADE,
  file_url TEXT NOT NULL,
  file_name TEXT,
  file_type TEXT CHECK (file_type IN ('image/jpeg', 'image/png', 'image/webp')),
  file_size INTEGER CHECK (file_size > 0 AND file_size <= 2097152),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast filtering, analytics, and duplicate detection
CREATE INDEX IF NOT EXISTS idx_issues_status ON public.issues(status);
CREATE INDEX IF NOT EXISTS idx_issues_priority_level ON public.issues(priority_level);
CREATE INDEX IF NOT EXISTS idx_issues_priority_score ON public.issues(priority_score DESC);
CREATE INDEX IF NOT EXISTS idx_issues_category_location ON public.issues(category, location);
CREATE INDEX IF NOT EXISTS idx_issues_assigned_department ON public.issues(assigned_department);
CREATE INDEX IF NOT EXISTS idx_issues_reported_by ON public.issues(reported_by);
CREATE INDEX IF NOT EXISTS idx_issues_created_at ON public.issues(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_issue_updates_issue_id ON public.issue_updates(issue_id, created_at ASC);

-- Row Level Security (RLS)
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.issue_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attachments ENABLE ROW LEVEL SECURITY;

-- Departments: readable by all authenticated users
CREATE POLICY "Departments readable by authenticated users"
  ON public.departments FOR SELECT
  TO authenticated
  USING (true);

-- Users: read own profile, admins read all
CREATE POLICY "Users read own profile or admin reads all"
  ON public.users FOR SELECT
  TO authenticated
  USING (
    auth.uid() = id
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
  );

-- Issues: students/faculty read own issues; staff read department issues; admins read all
CREATE POLICY "Role-based issue select"
  ON public.issues FOR SELECT
  TO authenticated
  USING (
    reported_by = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid()
        AND (
          u.role = 'admin'
          OR (u.role = 'staff' AND u.department = issues.assigned_department)
        )
    )
  );

-- Issues: students/faculty/admins can insert issues only as themselves
CREATE POLICY "Authenticated users create own issues"
  ON public.issues FOR INSERT
  TO authenticated
  WITH CHECK (reported_by = auth.uid());

-- Issues: staff can update status of their department's issues; admins can update any issue
CREATE POLICY "Staff and admins update authorized issues"
  ON public.issues FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid()
        AND (
          u.role = 'admin'
          OR (u.role = 'staff' AND u.department = issues.assigned_department)
        )
    )
  );

-- Issue Updates: visible if parent issue is visible
CREATE POLICY "Issue updates follow issue visibility"
  ON public.issue_updates FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.issues i WHERE i.id = issue_updates.issue_id)
  );

CREATE POLICY "Authorized actors create issue updates"
  ON public.issue_updates FOR INSERT
  TO authenticated
  WITH CHECK (updated_by = auth.uid());

-- Attachments: visible if parent issue is visible; reporters can attach to their own issues
CREATE POLICY "Attachments follow issue visibility"
  ON public.attachments FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.issues i WHERE i.id = attachments.issue_id)
  );

CREATE POLICY "Reporters can add attachments to own issues"
  ON public.attachments FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.issues i
      WHERE i.id = attachments.issue_id AND i.reported_by = auth.uid()
    )
  );
