import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ExternalLink, Edit2, CheckCircle, Play, User } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import { AppLayout } from '../../components/layout/AppLayout'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import type { EducatorProfile, StageSubmission, Stage } from '../../types/database'

export function ProfilePage() {
  const { t } = useTranslation()
  const { profile } = useAuth()
  const [educatorProfile, setEducatorProfile] = useState<EducatorProfile | null>(null)
  const [submissions, setSubmissions] = useState<(StageSubmission & { stage: Stage })[]>([])
  const [editing, setEditing] = useState(false)
  const [bio, setBio] = useState('')
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!profile) return
    Promise.all([
      supabase.from('educator_profiles').select('*').eq('id', profile.id).single(),
      supabase
        .from('stage_submissions')
        .select('*, stage:stages(*)')
        .eq('educator_id', profile.id)
        .eq('status', 'passed')
        .order('submitted_at'),
    ]).then(([{ data: ep }, { data: subs }]) => {
      setEducatorProfile(ep)
      setBio(ep?.bio ?? '')
      setSubmissions((subs as any) ?? [])
      setLoading(false)
    })
  }, [profile])

  const saveBio = async () => {
    if (!profile) return
    setSaving(true)
    await supabase.from('educator_profiles').update({ bio }).eq('id', profile.id)
    setEducatorProfile(prev => prev ? { ...prev, bio } : prev)
    setEditing(false)
    setSaving(false)
  }

  const completedCount = submissions.length
  const progressPct = Math.round((completedCount / 20) * 100)

  if (loading) return <AppLayout><div className="text-center py-20 text-gray-400">{t('common.loading')}</div></AppLayout>

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">{t('profile.myProfile')}</h1>
          <Link to={`/tutors/${profile?.id}`} target="_blank">
            <Button variant="secondary" size="sm">
              <ExternalLink className="w-4 h-4 mr-1" />
              {t('profile.viewPublic')}
            </Button>
          </Link>
        </div>

        {/* Profile card */}
        <Card className="mb-6">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center flex-shrink-0">
              <User className="w-8 h-8 text-indigo-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-bold text-gray-900">{profile?.full_name}</h2>
              <p className="text-gray-500 text-sm">{profile?.city ?? t('profile.cityNotSet')}</p>
              <div className="flex items-center gap-2 mt-2">
                {educatorProfile?.track && (
                  <Badge variant="indigo">{t(`subjects.${educatorProfile.track}`)}</Badge>
                )}
                {completedCount >= 20 && (
                  <Badge variant="green">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    {t('profile.certified')}
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* Progress bar */}
          <div className="mt-5">
            <div className="flex items-center justify-between text-sm mb-1">
              <span className="text-gray-600">{t('profile.programProgress')}</span>
              <span className="font-medium text-indigo-600">{completedCount}/20 stages</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </Card>

        {/* Bio */}
        <Card className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-900">{t('profile.bio')}</h3>
            {!editing && (
              <button onClick={() => setEditing(true)} className="text-indigo-600 hover:text-indigo-700">
                <Edit2 className="w-4 h-4" />
              </button>
            )}
          </div>
          {editing ? (
            <div>
              <textarea
                rows={4}
                value={bio}
                onChange={e => setBio(e.target.value)}
                placeholder={t('profile.bioPlaceholder')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:border-indigo-500 resize-none mb-3"
              />
              <div className="flex gap-2">
                <Button size="sm" onClick={saveBio} loading={saving}>{t('common.save')}</Button>
                <Button size="sm" variant="ghost" onClick={() => { setEditing(false); setBio(educatorProfile?.bio ?? '') }}>
                  {t('common.cancel')}
                </Button>
              </div>
            </div>
          ) : (
            <p className="text-gray-600 text-sm leading-relaxed">
              {educatorProfile?.bio || <span className="text-gray-400 italic">{t('profile.noBio')}</span>}
            </p>
          )}
        </Card>

        {/* Video portfolio */}
        <div>
          <h3 className="font-semibold text-gray-900 mb-4">
            {t('profile.videoPortfolio')} ({completedCount})
          </h3>
          {submissions.length === 0 ? (
            <Card className="text-center py-8">
              <Play className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-400 text-sm">{t('profile.noVideos')}</p>
              <Link to="/educator/dashboard" className="mt-3 inline-block">
                <Button size="sm" variant="secondary">{t('profile.startFirstStage')}</Button>
              </Link>
            </Card>
          ) : (
            <div className="space-y-3">
              {submissions.map(sub => (
                <Card key={sub.id} className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 text-sm truncate">
                      Stage {sub.stage?.stage_number}: {sub.stage?.title}
                    </p>
                    <a
                      href={sub.video_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-indigo-600 hover:underline inline-flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" />
                      {t('profile.watchVideo')}
                    </a>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
