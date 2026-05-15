export type UserRole = 'educator' | 'parent' | 'student' | 'admin'
export type Subject = 'math' | 'english' | 'physics'
export type CohortStatus = 'upcoming' | 'active' | 'completed'
export type SubmissionStatus = 'submitted' | 'under_review' | 'revision_needed' | 'passed'
export type PaymentStatus = 'pending' | 'confirmed' | 'failed'
export type MemberStatus = 'enrolled' | 'active' | 'completed' | 'dropped'
export type LinkStatus = 'pending' | 'active' | 'ended'

export interface Profile {
  id: string
  role: UserRole
  full_name: string
  phone: string | null
  city: string | null
  created_at: string
}

export interface EducatorProfile {
  id: string
  track: Subject | null
  bio: string | null
  english_confidence: number | null
  cohort_id: string | null
  created_at: string
}

export interface Cohort {
  id: string
  name: string
  subject: Subject
  start_date: string
  end_date: string
  status: CohortStatus
  max_members: number
  created_at: string
}

export interface Stage {
  id: string
  subject: Subject
  stage_number: number
  title: string
  description: string | null
  video_prompt: string | null
  reference_video_url: string | null
  created_at: string
}

export interface VocabItem {
  id: string
  stage_id: string
  term: string
  definition: string
  pronunciation: string | null
  example_sentence: string | null
}

export interface StageSubmission {
  id: string
  stage_id: string
  educator_id: string
  video_url: string
  educator_notes: string | null
  status: SubmissionStatus
  reviewer_feedback: string | null
  submitted_at: string
  reviewed_at: string | null
  stage?: Stage
}

export interface PeerReview {
  id: string
  submission_id: string
  reviewer_id: string
  status: 'pending' | 'completed'
  rating: number | null
  feedback: string | null
  completed_at: string | null
  created_at: string
}

export interface CohortMember {
  id: string
  cohort_id: string
  educator_id: string
  status: MemberStatus
  joined_at: string
}

export interface Child {
  id: string
  parent_id: string
  name: string
  grade: string | null
  school: string | null
  created_at: string
}

export interface TutorChildLink {
  id: string
  tutor_id: string
  parent_id: string
  child_id: string | null
  status: LinkStatus
  created_at: string
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile
        Insert: Omit<Profile, 'created_at'>
        Update: Partial<Omit<Profile, 'id'>>
      }
      educator_profiles: {
        Row: EducatorProfile
        Insert: { id: string } & Partial<Omit<EducatorProfile, 'id' | 'created_at'>>
        Update: Partial<Omit<EducatorProfile, 'id' | 'created_at'>>
      }
      cohorts: {
        Row: Cohort
        Insert: Omit<Cohort, 'id' | 'created_at'>
        Update: Partial<Omit<Cohort, 'id' | 'created_at'>>
      }
      stages: {
        Row: Stage
        Insert: Omit<Stage, 'id' | 'created_at'>
        Update: Partial<Omit<Stage, 'id' | 'created_at'>>
      }
      vocab_items: {
        Row: VocabItem
        Insert: Omit<VocabItem, 'id'>
        Update: Partial<Omit<VocabItem, 'id'>>
      }
      stage_submissions: {
        Row: StageSubmission
        Insert: Omit<StageSubmission, 'id' | 'submitted_at' | 'reviewed_at' | 'stage'>
        Update: Partial<Omit<StageSubmission, 'id' | 'stage'>>
      }
      peer_reviews: {
        Row: PeerReview
        Insert: Omit<PeerReview, 'id' | 'created_at'>
        Update: Partial<Omit<PeerReview, 'id' | 'created_at'>>
      }
      cohort_members: {
        Row: CohortMember
        Insert: Omit<CohortMember, 'id' | 'joined_at'>
        Update: Partial<Omit<CohortMember, 'id'>>
      }
      children: {
        Row: Child
        Insert: Omit<Child, 'id' | 'created_at'>
        Update: Partial<Omit<Child, 'id' | 'created_at'>>
      }
      tutor_child_links: {
        Row: TutorChildLink
        Insert: Omit<TutorChildLink, 'id' | 'created_at'>
        Update: Partial<Omit<TutorChildLink, 'id' | 'created_at'>>
      }
    }
  }
}
