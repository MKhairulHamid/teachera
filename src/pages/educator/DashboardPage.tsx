import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { CheckCircle, Clock, Lock, AlertCircle, Users, Eye } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import { AppLayout } from '../../components/layout/AppLayout'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import type { Stage, StageSubmission } from '../../types/database'

const statusIcon = {
  locked: <Lock className="w-4 h-4 text-gray-400" />,
  open: <Clock className="w-4 h-4 text-yellow-500" />,
  submitted: <Clock className="w-4 h-4 text-blue-500" />,
  under_review: <Clock className="w-4 h-4 text-blue-500" />,
  revision_needed: <AlertCircle className="w-4 h-4 text-red-500" />,
  passed: <CheckCircle className="w-4 h-4 text-green-500" />,
}

const statusBadge = {
  locked: 'gray', open: 'yellow', submitted: 'blue',
  under_review: 'blue', revision_needed: 'red', passed: 'green',
} as const

export function DashboardPage() {
  const { t } = useTranslation()
  const { profile } = useAuth()
  const [stages, setStages] = useState<Stage[]>([])
  const [submissions, setSubmissions] = useState<StageSubmission[]>([])
  const [pendingReviews, setPendingReviews] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!profile) return
    Promise.all([
      supabase.from('stages').select('*').eq('subject', 'math').order('stage_number'),
      supabase.from('stage_submissions').select('*').eq('educator_id', profile.id),
      supabase.from('peer_reviews').select('id', { count: 'exact' })
        .eq('reviewer_id', profile.id),
    ]).then(([{ data: s }, { data: sub }, { count }]) => {
      setStages(s ?? [])
      setSubmissions(sub ?? [])
      setPendingReviews(count ?? 0)
      setLoading(false)
    })
  }, [profile])

  const completedCount = submissions.filter(s => s.status === 'passed').length
  const currentWeek = Math.ceil(completedCount / 2) + 1

  const getStageStatus = (stage: Stage) => {
    const sub = submissions.find(s => s.stage_id === stage.id)
    if (sub) return sub.status
    const prevComplete = stage.stage_number <= 1 ||
      submissions.find(s => {
        const prev = stages.find(st => st.stage_number === stage.stage_number - 1)
        return prev && s.stage_id === prev.id && s.status === 'passed'
      })
    return prevComplete || stage.stage_number === 1 ? 'open' : 'locked'
  }

  const currentStages = stages.filter(s => {
    const week = Math.ceil(s.stage_number / 2)
    return week === currentWeek
  })

  if (loading) return <AppLayout><div className="text-center py-20 text-gray-400">{t('common.loading')}</div></AppLayout>

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Hi {profile?.full_name?.split(' ')[0]} 👋
          </h1>
          <p className="text-gray-500 mt-1">
            {t('dashboard.week')} {currentWeek} {t('dashboard.of')} 10 · IGCSE Math Program
          </p>
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <Card>
            <div className="text-2xl font-bold text-indigo-600">{completedCount}</div>
            <div className="text-sm text-gray-500 mt-1">Stages complete</div>
          </Card>
          <Card>
            <div className="text-2xl font-bold text-yellow-500">{pendingReviews}</div>
            <div className="text-sm text-gray-500 mt-1">{t('dashboard.peerReviewsDue')}</div>
          </Card>
          <Card>
            <div className="text-2xl font-bold text-green-600">
              {Math.round((completedCount / 20) * 100)}%
            </div>
            <div className="text-sm text-gray-500 mt-1">{t('dashboard.profileComplete')}</div>
          </Card>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Current week stages */}
          <div className="md:col-span-2 space-y-4">
            <h2 className="font-semibold text-gray-900">{t('dashboard.stagesThisWeek')}</h2>
            {currentStages.map(stage => {
              const status = getStageStatus(stage)
              return (
                <Card key={stage.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {statusIcon[status as keyof typeof statusIcon]}
                    <div>
                      <p className="font-medium text-gray-900 text-sm">Stage {stage.stage_number}: {stage.title}</p>
                      <Badge variant={statusBadge[status as keyof typeof statusBadge]}>
                        {status === 'open' ? 'Due Friday'
                         : status === 'passed' ? t('dashboard.complete')
                         : status === 'locked' ? t('dashboard.locked')
                         : status}
                      </Badge>
                    </div>
                  </div>
                  {status !== 'locked' && (
                    <Link to={`/educator/stage/${stage.id}`}>
                      <Button size="sm" variant={status === 'open' ? 'primary' : 'secondary'}>
                        {status === 'open' ? 'Start' : 'View'}
                      </Button>
                    </Link>
                  )}
                </Card>
              )
            })}

            {/* All stages progress */}
            <div className="mt-6">
              <h2 className="font-semibold text-gray-900 mb-4">All stages</h2>
              <div className="grid grid-cols-5 gap-2">
                {stages.map(stage => {
                  const status = getStageStatus(stage)
                  return (
                    <Link key={stage.id} to={status !== 'locked' ? `/educator/stage/${stage.id}` : '#'}>
                      <div className={`aspect-square rounded-lg flex items-center justify-center text-sm font-medium transition-colors ${
                        status === 'passed' ? 'bg-green-100 text-green-700'
                        : status === 'open' || status === 'submitted' || status === 'under_review' ? 'bg-indigo-100 text-indigo-700'
                        : status === 'revision_needed' ? 'bg-red-100 text-red-700'
                        : 'bg-gray-100 text-gray-400'
                      }`}>
                        {status === 'passed' ? <CheckCircle className="w-4 h-4" /> : stage.stage_number}
                      </div>
                    </Link>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {pendingReviews > 0 && (
              <Card>
                <div className="flex items-center gap-2 mb-3">
                  <Users className="w-5 h-5 text-indigo-600" />
                  <h3 className="font-semibold text-sm">{t('dashboard.peerReviewsDue')}</h3>
                </div>
                <p className="text-gray-500 text-xs mb-3">{t('dashboard.dueBy')} Sunday 11:59pm</p>
                <Link to="/educator/peer-reviews">
                  <Button size="sm" className="w-full">{pendingReviews} reviews due</Button>
                </Link>
              </Card>
            )}

            <Card>
              <div className="flex items-center gap-2 mb-3">
                <Eye className="w-5 h-5 text-indigo-600" />
                <h3 className="font-semibold text-sm">My profile</h3>
              </div>
              <Link to="/educator/profile">
                <Button size="sm" variant="secondary" className="w-full">{t('dashboard.previewProfile')}</Button>
              </Link>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
