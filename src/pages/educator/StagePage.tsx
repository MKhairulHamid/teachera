import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, Play, Upload, CheckCircle, Clock, AlertCircle, BookOpen, Volume2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import { AppLayout } from '../../components/layout/AppLayout'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import type { Stage, VocabItem, StageSubmission } from '../../types/database'

export function StagePage() {
  const { t } = useTranslation()
  const { id } = useParams<{ id: string }>()
  const { profile } = useAuth()
  const navigate = useNavigate()

  const [stage, setStage] = useState<Stage | null>(null)
  const [vocab, setVocab] = useState<VocabItem[]>([])
  const [submission, setSubmission] = useState<StageSubmission | null>(null)
  const [videoUrl, setVideoUrl] = useState('')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id || !profile) return
    Promise.all([
      supabase.from('stages').select('*').eq('id', id).single(),
      supabase.from('vocab_items').select('*').eq('stage_id', id).order('id'),
      supabase.from('stage_submissions').select('*')
        .eq('stage_id', id).eq('educator_id', profile.id).maybeSingle(),
    ]).then(([{ data: s }, { data: v }, { data: sub }]) => {
      setStage(s)
      setVocab(v ?? [])
      setSubmission(sub)
      if (sub?.video_url) setVideoUrl(sub.video_url)
      if (sub?.educator_notes) setNotes(sub.educator_notes)
      setLoading(false)
    })
  }, [id, profile])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!stage || !profile) return
    setError('')

    const urlPattern = /^https?:\/\/.+/
    if (!urlPattern.test(videoUrl.trim())) {
      setError('Please enter a valid video URL (YouTube, TikTok, etc.)')
      return
    }

    setSubmitting(true)
    if (submission) {
      await supabase.from('stage_submissions').update({
        video_url: videoUrl.trim(),
        educator_notes: notes.trim() || null,
        status: 'submitted',
        submitted_at: new Date().toISOString(),
      }).eq('id', submission.id)
    } else {
      await supabase.from('stage_submissions').insert({
        stage_id: stage.id,
        educator_id: profile.id,
        video_url: videoUrl.trim(),
        educator_notes: notes.trim() || null,
        status: 'submitted',
        submitted_at: new Date().toISOString(),
      })
    }
    setSubmitting(false)
    navigate('/educator/dashboard')
  }

  if (loading) return <AppLayout><div className="text-center py-20 text-gray-400">{t('common.loading')}</div></AppLayout>
  if (!stage) return <AppLayout><div className="text-center py-20 text-gray-400">Stage not found.</div></AppLayout>

  const canSubmit = !submission || submission.status === 'revision_needed'
  const statusColor = {
    submitted: 'blue', under_review: 'blue', passed: 'green', revision_needed: 'red',
  } as const

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto">
        {/* Back + header */}
        <div className="mb-6">
          <Link to="/educator/dashboard" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4">
            <ArrowLeft className="w-4 h-4" /> {t('common.back')}
          </Link>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Stage {stage.stage_number}</p>
              <h1 className="text-2xl font-bold text-gray-900">{stage.title}</h1>
            </div>
            {submission && (
              <Badge variant={statusColor[submission.status as keyof typeof statusColor] ?? 'gray'}>
                {submission.status.replace('_', ' ')}
              </Badge>
            )}
          </div>
        </div>

        {/* Revision feedback */}
        {submission?.status === 'revision_needed' && submission.reviewer_feedback && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-red-800 text-sm mb-1">Revision Required</p>
              <p className="text-red-700 text-sm">{submission.reviewer_feedback}</p>
            </div>
          </div>
        )}

        {/* Stage objective */}
        {stage.description && (
          <Card className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <BookOpen className="w-5 h-5 text-indigo-600" />
              <h2 className="font-semibold text-gray-900">{t('stage.objective')}</h2>
            </div>
            <p className="text-gray-700 text-sm leading-relaxed">{stage.description}</p>
          </Card>
        )}

        {/* Reference video */}
        {stage.reference_video_url && (
          <Card className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Play className="w-5 h-5 text-indigo-600" />
              <h2 className="font-semibold text-gray-900">{t('stage.referenceVideo')}</h2>
            </div>
            <p className="text-gray-500 text-xs mb-3">{t('stage.referenceVideoDesc')}</p>
            <a
              href={stage.reference_video_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-indigo-600 text-sm font-medium hover:underline"
            >
              <Play className="w-4 h-4" />
              {t('stage.watchReference')}
            </a>
          </Card>
        )}

        {/* Video prompt */}
        {stage.video_prompt && (
          <Card className="mb-6 bg-indigo-50 border-indigo-100">
            <h2 className="font-semibold text-gray-900 mb-2">{t('stage.yourVideoPrompt')}</h2>
            <p className="text-indigo-900 text-sm leading-relaxed">{stage.video_prompt}</p>
          </Card>
        )}

        {/* Vocabulary */}
        {vocab.length > 0 && (
          <Card className="mb-6">
            <div className="flex items-center gap-2 mb-4">
              <Volume2 className="w-5 h-5 text-indigo-600" />
              <h2 className="font-semibold text-gray-900">{t('stage.keyVocab')}</h2>
            </div>
            <div className="space-y-3">
              {vocab.map(item => (
                <div key={item.id} className="border border-gray-100 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-gray-900 text-sm">{item.term}</span>
                    {item.pronunciation && (
                      <span className="text-xs text-gray-400 font-mono">{item.pronunciation}</span>
                    )}
                  </div>
                  <p className="text-gray-600 text-xs">{item.definition}</p>
                  {item.example_sentence && (
                    <p className="text-gray-400 text-xs mt-1 italic">"{item.example_sentence}"</p>
                  )}
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Submission form */}
        {submission?.status === 'passed' ? (
          <Card className="text-center py-8">
            <CheckCircle className="w-10 h-10 text-green-500 mx-auto mb-3" />
            <p className="font-semibold text-gray-900">{t('stage.stageComplete')}</p>
            <p className="text-gray-500 text-sm mt-1">{t('stage.stageCompleteDesc')}</p>
          </Card>
        ) : submission?.status === 'submitted' || submission?.status === 'under_review' ? (
          <Card className="text-center py-8">
            <Clock className="w-10 h-10 text-blue-500 mx-auto mb-3" />
            <p className="font-semibold text-gray-900">{t('stage.underReview')}</p>
            <p className="text-gray-500 text-sm mt-1">{t('stage.underReviewDesc')}</p>
            <p className="text-indigo-600 text-sm mt-3 font-mono break-all">{submission.video_url}</p>
          </Card>
        ) : canSubmit ? (
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <Upload className="w-5 h-5 text-indigo-600" />
              <h2 className="font-semibold text-gray-900">{t('stage.submitVideo')}</h2>
            </div>
            <p className="text-gray-500 text-sm mb-6">{t('stage.submitVideoDesc')}</p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('stage.videoUrl')} *
                </label>
                <input
                  type="url"
                  value={videoUrl}
                  onChange={e => setVideoUrl(e.target.value)}
                  required
                  placeholder="https://youtube.com/watch?v=... or https://tiktok.com/..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:border-indigo-500"
                />
                <p className="text-xs text-gray-400 mt-1">{t('stage.videoUrlHint')}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('stage.selfReflection')}
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder={t('stage.selfReflectionPlaceholder')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:border-indigo-500 resize-none"
                />
              </div>
              {error && <p className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
              <Button type="submit" loading={submitting} className="w-full">
                {submission?.status === 'revision_needed' ? t('stage.resubmit') : t('stage.submitForReview')}
              </Button>
            </form>
          </Card>
        ) : null}
      </div>
    </AppLayout>
  )
}
