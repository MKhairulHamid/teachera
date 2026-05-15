import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Users, CheckCircle, ExternalLink, Star } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import { AppLayout } from '../../components/layout/AppLayout'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'

interface ReviewTask {
  id: string
  submission_id: string
  video_url: string
  stage_number: number
  stage_title: string
  educator_name: string
  status: 'pending' | 'completed'
  rating?: number
  feedback?: string
}

export function PeerReviewPage() {
  const { t } = useTranslation()
  const { profile } = useAuth()
  const [tasks, setTasks] = useState<ReviewTask[]>([])
  const [loading, setLoading] = useState(true)
  const [active, setActive] = useState<ReviewTask | null>(null)
  const [rating, setRating] = useState(3)
  const [feedback, setFeedback] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!profile) return
    supabase
      .from('peer_reviews')
      .select(`
        id, status, rating, feedback,
        submission:stage_submissions (
          id, video_url,
          stage:stages (stage_number, title),
          educator:profiles (full_name)
        )
      `)
      .eq('reviewer_id', profile.id)
      .then(({ data }) => {
        const mapped: ReviewTask[] = (data ?? []).map((r: any) => ({
          id: r.id,
          submission_id: r.submission?.id,
          video_url: r.submission?.video_url ?? '',
          stage_number: r.submission?.stage?.stage_number ?? 0,
          stage_title: r.submission?.stage?.title ?? '',
          educator_name: r.submission?.educator?.full_name ?? 'Educator',
          status: r.status,
          rating: r.rating,
          feedback: r.feedback,
        }))
        setTasks(mapped)
        setLoading(false)
      })
  }, [profile])

  const handleSubmitReview = async () => {
    if (!active || !profile) return
    if (feedback.trim().length < 20) return
    setSubmitting(true)
    await supabase.from('peer_reviews').update({
      rating,
      feedback: feedback.trim(),
      status: 'completed',
      completed_at: new Date().toISOString(),
    }).eq('id', active.id)

    setTasks(prev => prev.map(t =>
      t.id === active.id ? { ...t, status: 'completed', rating, feedback: feedback.trim() } : t
    ))
    setActive(null)
    setFeedback('')
    setRating(3)
    setSubmitting(false)
  }

  const pending = tasks.filter(t => t.status === 'pending')
  const completed = tasks.filter(t => t.status === 'completed')

  if (loading) return <AppLayout><div className="text-center py-20 text-gray-400">{t('common.loading')}</div></AppLayout>

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">{t('peerReview.title')}</h1>
          <p className="text-gray-500 mt-1 text-sm">{t('peerReview.subtitle')}</p>
        </div>

        {pending.length === 0 && completed.length === 0 && (
          <Card className="text-center py-12">
            <Users className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">{t('peerReview.noPending')}</p>
          </Card>
        )}

        {/* Pending reviews */}
        {pending.length > 0 && (
          <div className="mb-8">
            <h2 className="font-semibold text-gray-900 mb-4">
              {t('peerReview.pending')} ({pending.length})
            </h2>
            <div className="space-y-4">
              {pending.map(task => (
                <Card key={task.id}>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-medium text-gray-900 text-sm">
                        Stage {task.stage_number}: {task.stage_title}
                      </p>
                      <p className="text-gray-500 text-xs mt-1">{task.educator_name}</p>
                    </div>
                    <Badge variant="yellow">Pending</Badge>
                  </div>
                  <div className="flex items-center gap-3 mt-4">
                    <a
                      href={task.video_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm text-indigo-600 hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      {t('peerReview.watchVideo')}
                    </a>
                    <Button size="sm" onClick={() => { setActive(task); setRating(3); setFeedback('') }}>
                      {t('peerReview.writeReview')}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Review form (inline) */}
        {active && (
          <Card className="mb-8 ring-2 ring-indigo-200">
            <h3 className="font-semibold text-gray-900 mb-1">{t('peerReview.reviewingStage')} {active.stage_number}</h3>
            <p className="text-gray-500 text-sm mb-6">{active.stage_title} — {active.educator_name}</p>

            {/* Star rating */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">{t('peerReview.rating')}</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(n => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star className={`w-7 h-7 ${n <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                  </button>
                ))}
                <span className="ml-2 text-sm text-gray-500 self-center">
                  {['', t('peerReview.poor'), t('peerReview.fair'), t('peerReview.good'), t('peerReview.veryGood'), t('peerReview.excellent')][rating]}
                </span>
              </div>
            </div>

            {/* Rubric guide */}
            <div className="bg-gray-50 rounded-lg p-3 mb-4 text-xs text-gray-600 space-y-1">
              <p className="font-medium text-gray-700 mb-1">{t('peerReview.rubricTitle')}</p>
              <p>✓ {t('peerReview.rubric1')}</p>
              <p>✓ {t('peerReview.rubric2')}</p>
              <p>✓ {t('peerReview.rubric3')}</p>
              <p>✓ {t('peerReview.rubric4')}</p>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('peerReview.feedback')} *
              </label>
              <textarea
                rows={4}
                value={feedback}
                onChange={e => setFeedback(e.target.value)}
                placeholder={t('peerReview.feedbackPlaceholder')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:border-indigo-500 resize-none"
              />
              <p className={`text-xs mt-1 ${feedback.length < 20 ? 'text-gray-400' : 'text-green-600'}`}>
                {feedback.length}/20 {t('peerReview.minChars')}
              </p>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={handleSubmitReview}
                loading={submitting}
                disabled={feedback.trim().length < 20}
              >
                {t('peerReview.submitReview')}
              </Button>
              <Button variant="ghost" onClick={() => setActive(null)}>
                {t('common.cancel')}
              </Button>
            </div>
          </Card>
        )}

        {/* Completed reviews */}
        {completed.length > 0 && (
          <div>
            <h2 className="font-semibold text-gray-900 mb-4">
              {t('peerReview.completed')} ({completed.length})
            </h2>
            <div className="space-y-3">
              {completed.map(task => (
                <Card key={task.id} className="opacity-80">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-gray-900 text-sm">
                        Stage {task.stage_number}: {task.stage_title}
                      </p>
                      <p className="text-gray-500 text-xs mt-0.5">{task.educator_name}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex">
                        {[1,2,3,4,5].map(n => (
                          <Star key={n} className={`w-3.5 h-3.5 ${n <= (task.rating ?? 0) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`} />
                        ))}
                      </div>
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    </div>
                  </div>
                  {task.feedback && (
                    <p className="text-gray-500 text-xs mt-2 line-clamp-2">{task.feedback}</p>
                  )}
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  )
}
