import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { CheckCircle, Play, MapPin, GraduationCap, ExternalLink, MessageCircle } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { AppLayout } from '../../components/layout/AppLayout'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import type { Profile, EducatorProfile, StageSubmission, Stage } from '../../types/database'

export function TutorProfilePage() {
  const { t } = useTranslation()
  const { id } = useParams<{ id: string }>()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [educatorProfile, setEducatorProfile] = useState<EducatorProfile | null>(null)
  const [submissions, setSubmissions] = useState<(StageSubmission & { stage: Stage })[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    Promise.all([
      supabase.from('profiles').select('*').eq('id', id).eq('role', 'educator').single(),
      supabase.from('educator_profiles').select('*').eq('id', id).single(),
      supabase
        .from('stage_submissions')
        .select('*, stage:stages(*)')
        .eq('educator_id', id)
        .eq('status', 'passed')
        .order('submitted_at'),
    ]).then(([{ data: p }, { data: ep }, { data: subs }]) => {
      setProfile(p)
      setEducatorProfile(ep)
      setSubmissions((subs as any) ?? [])
      setLoading(false)
    })
  }, [id])

  if (loading) return <AppLayout><div className="text-center py-20 text-gray-400">{t('common.loading')}</div></AppLayout>
  if (!profile) return (
    <AppLayout>
      <div className="text-center py-20">
        <p className="text-gray-500">Tutor not found.</p>
        <Link to="/browse" className="mt-4 inline-block text-indigo-600 hover:underline">
          Browse all tutors
        </Link>
      </div>
    </AppLayout>
  )

  const completedCount = submissions.length
  const isCertified = completedCount >= 20
  const progressPct = Math.round((completedCount / 20) * 100)

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto">
        {/* Profile header */}
        <Card className="mb-6">
          <div className="flex items-start gap-5">
            <div className="w-20 h-20 bg-indigo-100 rounded-2xl flex items-center justify-center flex-shrink-0 text-3xl font-bold text-indigo-600">
              {profile.full_name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <div className="flex items-start justify-between flex-wrap gap-2">
                <div>
                  <h1 className="text-xl font-bold text-gray-900">{profile.full_name}</h1>
                  {profile.city && (
                    <p className="text-gray-500 text-sm flex items-center gap-1 mt-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {profile.city}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {educatorProfile?.track && (
                    <Badge variant="indigo">{t(`subjects.${educatorProfile.track}`)}</Badge>
                  )}
                  {isCertified && (
                    <Badge variant="green">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Certified
                    </Badge>
                  )}
                </div>
              </div>

              {/* Progress */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                  <span className="flex items-center gap-1">
                    <GraduationCap className="w-3.5 h-3.5" />
                    {t('browse.programProgress')}
                  </span>
                  <span>{completedCount}/20 stages</span>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 rounded-full transition-all"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Bio */}
          {educatorProfile?.bio && (
            <div className="mt-5 pt-5 border-t border-gray-100">
              <p className="text-gray-700 text-sm leading-relaxed">{educatorProfile.bio}</p>
            </div>
          )}

          {/* CTA */}
          <div className="mt-5 pt-5 border-t border-gray-100 flex gap-3">
            {profile.phone && (
              <a
                href={`https://wa.me/62${profile.phone.replace(/^0/, '').replace(/\D/g, '')}?text=${encodeURIComponent(`Hi ${profile.full_name.split(' ')[0]}, I found your profile on Teachera and I'm interested in tutoring sessions.`)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button>
                  <MessageCircle className="w-4 h-4 mr-1" />
                  {t('browse.contactWhatsApp')}
                </Button>
              </a>
            )}
            <Link to="/register?role=parent">
              <Button variant="secondary">{t('browse.requestSession')}</Button>
            </Link>
          </div>
        </Card>

        {/* Video portfolio */}
        <div>
          <h2 className="font-semibold text-gray-900 mb-4">
            {t('profile.videoPortfolio')} ({completedCount})
          </h2>
          {submissions.length === 0 ? (
            <Card className="text-center py-8">
              <Play className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-400 text-sm">No completed stages yet. Check back soon!</p>
            </Card>
          ) : (
            <div className="grid gap-3">
              {submissions.map(sub => (
                <a
                  key={sub.id}
                  href={sub.video_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <Card className="hover:border-indigo-200 transition-colors cursor-pointer flex items-center gap-4">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Play className="w-5 h-5 text-green-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 text-sm truncate">
                        Stage {sub.stage?.stage_number}: {sub.stage?.title}
                      </p>
                      <p className="text-xs text-gray-400 truncate">{sub.video_url}</p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  </Card>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
