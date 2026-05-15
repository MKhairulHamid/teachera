import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Check, Lock, BookOpen, Zap, Atom } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import type { Subject } from '../../types/database'

const STEPS = ['track', 'assessment', 'orientation', 'cohort'] as const
type Step = typeof STEPS[number]

const subjectIcons = { math: BookOpen, english: Zap, physics: Atom }

export function OnboardingPage() {
  const { t } = useTranslation()
  const { profile } = useAuth()
  const navigate = useNavigate()

  const [step, setStep] = useState<Step>('track')
  const [track, setTrack] = useState<Subject | null>(null)
  const [assessment, setAssessment] = useState({ confidence: 5, frequency: 'sometimes', taughtBefore: 'not_yet', why: '' })
  const [checklist, setChecklist] = useState([false, false, false, false])
  const [loading, setLoading] = useState(false)

  const stepIndex = STEPS.indexOf(step)

  const saveAndNext = async () => {
    if (step === 'assessment') {
      setLoading(true)
      await supabase.from('educator_profiles').update({
        track,
        english_confidence: assessment.confidence,
      }).eq('id', profile!.id)
      setLoading(false)
    }
    if (step === 'orientation') {
      const next = STEPS[stepIndex + 1]
      setStep(next)
      return
    }
    if (step === 'cohort') {
      navigate('/educator/dashboard')
      return
    }
    setStep(STEPS[stepIndex + 1])
  }

  const canProceed = step === 'track' ? !!track
    : step === 'assessment' ? assessment.why.length > 10
    : step === 'orientation' ? checklist.every(Boolean)
    : true

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl">
        {/* Progress */}
        <div className="flex items-center gap-2 mb-8 justify-center">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                i < stepIndex ? 'bg-indigo-600 text-white'
                : i === stepIndex ? 'bg-indigo-600 text-white ring-4 ring-indigo-100'
                : 'bg-gray-200 text-gray-400'
              }`}>
                {i < stepIndex ? <Check className="w-4 h-4" /> : i + 1}
              </div>
              {i < STEPS.length - 1 && <div className={`w-12 h-0.5 ${i < stepIndex ? 'bg-indigo-600' : 'bg-gray-200'}`} />}
            </div>
          ))}
        </div>

        <Card>
          {/* STEP 1: Track selection */}
          {step === 'track' && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">{t('onboarding.step1Title')}</h2>
              <p className="text-gray-500 text-sm mb-6">Choose the subject you'll teach in your cohort program.</p>
              <div className="grid gap-3">
                {(['math', 'english', 'physics'] as Subject[]).map((s) => {
                  const Icon = subjectIcons[s]
                  const isAvailable = s === 'math'
                  return (
                    <button
                      key={s}
                      type="button"
                      disabled={!isAvailable}
                      onClick={() => isAvailable && setTrack(s)}
                      className={`flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all cursor-pointer disabled:cursor-not-allowed ${
                        track === s ? 'border-indigo-600 bg-indigo-50'
                        : isAvailable ? 'border-gray-200 hover:border-gray-300'
                        : 'border-gray-100 bg-gray-50 opacity-60'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${track === s ? 'bg-indigo-600' : 'bg-gray-100'}`}>
                        {isAvailable ? <Icon className={`w-5 h-5 ${track === s ? 'text-white' : 'text-gray-500'}`} />
                          : <Lock className="w-5 h-5 text-gray-400" />}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{t(`onboarding.${s}`)}</div>
                        <div className="text-sm text-gray-500">{isAvailable ? t(`onboarding.${s}Desc`) : t('onboarding.comingSoon')}</div>
                      </div>
                      {track === s && <Check className="w-5 h-5 text-indigo-600 ml-auto" />}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* STEP 2: English assessment */}
          {step === 'assessment' && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">{t('onboarding.step2Title')}</h2>
              <p className="text-gray-500 text-sm mb-6">No wrong answers. This helps us give you better feedback.</p>
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">{t('onboarding.confidenceQuestion')}</label>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-400">{t('onboarding.notAtAll')}</span>
                    <input type="range" min={1} max={10} value={assessment.confidence}
                      onChange={e => setAssessment(a => ({ ...a, confidence: Number(e.target.value) }))}
                      className="flex-1 accent-indigo-600" />
                    <span className="text-xs text-gray-400">{t('onboarding.veryComfortable')}</span>
                    <span className="w-8 text-center font-bold text-indigo-600">{assessment.confidence}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">{t('onboarding.englishFrequency')}</label>
                  <div className="grid grid-cols-4 gap-2">
                    {['never', 'sometimes', 'often', 'daily'].map(f => (
                      <button key={f} type="button"
                        onClick={() => setAssessment(a => ({ ...a, frequency: f }))}
                        className={`py-2 rounded-lg text-sm font-medium border transition-all cursor-pointer ${
                          assessment.frequency === f ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'
                        }`}
                      >
                        {t(`onboarding.${f}`)}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">{t('onboarding.taughtEnglish')}</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['yes', 'partially', 'notYet'].map(v => (
                      <button key={v} type="button"
                        onClick={() => setAssessment(a => ({ ...a, taughtBefore: v }))}
                        className={`py-2 rounded-lg text-sm font-medium border transition-all cursor-pointer ${
                          assessment.taughtBefore === v ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'
                        }`}
                      >
                        {t(`onboarding.${v}`)}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{t('onboarding.whyIGCSE')}</label>
                  <textarea
                    rows={3}
                    value={assessment.why}
                    onChange={e => setAssessment(a => ({ ...a, why: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:border-indigo-500 resize-none"
                    placeholder="Ceritakan motivasi Anda / Tell us your motivation…"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Orientation */}
          {step === 'orientation' && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">{t('onboarding.orientationTitle')}</h2>
              <div className="bg-indigo-50 rounded-xl p-4 mb-6 space-y-2 text-sm text-indigo-800">
                <p>📅 <strong>10 weeks</strong> · 2 stages per week · 1 video per stage</p>
                <p>🎥 Videos are <strong>publicly posted</strong> on YouTube, TikTok, or similar</p>
                <p>👥 <strong>Peer reviews</strong>: review 2 peers each week to unlock the next</p>
                <p>⏱️ Estimated <strong>5–6 hours/week</strong></p>
              </div>

              <p className="text-sm font-medium text-gray-700 mb-4">{t('onboarding.checklistTitle')}</p>
              <div className="space-y-3">
                {[1,2,3,4].map((n, i) => (
                  <label key={n} className="flex items-start gap-3 cursor-pointer">
                    <input type="checkbox" checked={checklist[i]}
                      onChange={e => setChecklist(c => c.map((v, j) => j === i ? e.target.checked : v))}
                      className="mt-0.5 accent-indigo-600 w-4 h-4"
                    />
                    <span className="text-sm text-gray-700">{t(`onboarding.check${n}`)}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* STEP 4: Cohort enrollment */}
          {step === 'cohort' && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">{t('onboarding.chooseYourCohort')}</h2>
              <p className="text-gray-500 text-sm mb-6">
                Select a start date that works for your schedule.
              </p>
              <div className="space-y-3 mb-6">
                {[
                  { name: 'Math Cohort 1', start: 'June 2, 2026', end: 'August 8, 2026', spots: 12 },
                  { name: 'Math Cohort 2', start: 'July 7, 2026', end: 'September 12, 2026', spots: 18 },
                ].map((c) => (
                  <div key={c.name} className="border-2 border-gray-200 hover:border-indigo-300 rounded-xl p-4 cursor-pointer transition-all">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-gray-900">{c.name}</p>
                        <p className="text-sm text-gray-500 mt-1">
                          {t('onboarding.starts')}: {c.start} · {t('onboarding.ends')}: {c.end}
                        </p>
                      </div>
                      <span className="text-sm text-green-600 font-medium">{c.spots} {t('onboarding.spotsLeft')}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-sm text-yellow-800">
                <strong>IDR 2,500,000</strong> · {t('onboarding.paymentNote')}
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-8 pt-6 border-t border-gray-100">
            <Button variant="ghost" onClick={() => stepIndex > 0 ? setStep(STEPS[stepIndex - 1]) : navigate('/')}>
              {t('onboarding.back')}
            </Button>
            <Button onClick={saveAndNext} loading={loading} disabled={!canProceed}>
              {step === 'cohort' ? t('onboarding.enrollNow') : t('onboarding.continue')}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}
