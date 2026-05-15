import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Search, GraduationCap, BookOpen, MessageCircle } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import { AppLayout } from '../../components/layout/AppLayout'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'

interface LinkedTutor {
  tutor_id: string
  full_name: string
  city: string | null
  track: string | null
  completed_stages: number
  phone: string | null
}

export function ParentDashboardPage() {
  const { t } = useTranslation()
  const { profile } = useAuth()
  const [tutors, setTutors] = useState<LinkedTutor[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!profile) return
    supabase
      .from('tutor_child_links')
      .select(`
        tutor_id,
        tutor:profiles!tutor_child_links_tutor_id_fkey (full_name, city, phone),
        educator_profile:educator_profiles!tutor_child_links_tutor_id_fkey (track)
      `)
      .eq('parent_id', profile.id)
      .eq('status', 'active')
      .then(async ({ data: links }) => {
        if (!links || links.length === 0) { setLoading(false); return }

        const tutorIds = links.map((l: any) => l.tutor_id)
        const { data: stageCounts } = await supabase
          .from('stage_submissions')
          .select('educator_id')
          .eq('status', 'passed')
          .in('educator_id', tutorIds)

        const countMap: Record<string, number> = {}
        ;(stageCounts ?? []).forEach((s: any) => {
          countMap[s.educator_id] = (countMap[s.educator_id] ?? 0) + 1
        })

        setTutors(links.map((l: any) => ({
          tutor_id: l.tutor_id,
          full_name: l.tutor?.full_name ?? 'Tutor',
          city: l.tutor?.city ?? null,
          phone: l.tutor?.phone ?? null,
          track: l.educator_profile?.track ?? null,
          completed_stages: countMap[l.tutor_id] ?? 0,
        })))
        setLoading(false)
      })
  }, [profile])

  if (loading) return <AppLayout><div className="text-center py-20 text-gray-400">{t('common.loading')}</div></AppLayout>

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Hi {profile?.full_name?.split(' ')[0]} 👋
          </h1>
          <p className="text-gray-500 mt-1 text-sm">{t('parentDashboard.subtitle')}</p>
        </div>

        {tutors.length === 0 ? (
          <div className="text-center py-16">
            <GraduationCap className="w-14 h-14 text-gray-200 mx-auto mb-4" />
            <h2 className="font-semibold text-gray-700 mb-2">{t('parentDashboard.noTutors')}</h2>
            <p className="text-gray-400 text-sm mb-6">{t('parentDashboard.noTutorsDesc')}</p>
            <Link to="/browse">
              <Button>
                <Search className="w-4 h-4 mr-2" />
                {t('parentDashboard.findTutor')}
              </Button>
            </Link>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900">{t('parentDashboard.myTutors')}</h2>
              <Link to="/browse">
                <Button size="sm" variant="secondary">
                  <Search className="w-3.5 h-3.5 mr-1" />
                  {t('parentDashboard.findMore')}
                </Button>
              </Link>
            </div>
            <div className="space-y-4">
              {tutors.map(tutor => (
                <Card key={tutor.tutor_id}>
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center text-xl font-bold text-indigo-600 flex-shrink-0">
                      {tutor.full_name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-gray-900">{tutor.full_name}</h3>
                        {tutor.track && <Badge variant="indigo">{t(`subjects.${tutor.track}`)}</Badge>}
                      </div>
                      {tutor.city && <p className="text-gray-400 text-xs mt-0.5">{tutor.city}</p>}

                      {/* Stage progress */}
                      <div className="mt-3">
                        <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                          <span className="flex items-center gap-1">
                            <BookOpen className="w-3 h-3" />
                            {t('browse.programProgress')}
                          </span>
                          <span>{tutor.completed_stages}/20</span>
                        </div>
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-indigo-500 rounded-full"
                            style={{ width: `${Math.round((tutor.completed_stages / 20) * 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <Link to={`/tutors/${tutor.tutor_id}`}>
                        <Button size="sm" variant="secondary">{t('parentDashboard.viewProfile')}</Button>
                      </Link>
                      {tutor.phone && (
                        <a
                          href={`https://wa.me/62${tutor.phone.replace(/^0/, '').replace(/\D/g, '')}?text=${encodeURIComponent(`Hi ${tutor.full_name.split(' ')[0]}, I'd like to schedule a tutoring session!`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Button size="sm" className="w-full">
                            <MessageCircle className="w-3.5 h-3.5 mr-1" />
                            WhatsApp
                          </Button>
                        </a>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </>
        )}
      </div>
    </AppLayout>
  )
}
