import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { CheckCircle, Play, Users, BookOpen, TrendingUp } from 'lucide-react'
import { Button } from '../../components/ui/Button'

export function LandingPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <div className="bg-gradient-to-br from-indigo-50 to-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 py-20 text-center">
          <div className="inline-flex items-center gap-2 bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm font-medium mb-6">
            <CheckCircle className="w-4 h-4" /> IGCSE · Cambridge · Indonesia
          </div>
          <h1 className="text-5xl font-bold text-gray-900 mb-6 leading-tight">
            {t('landing.hero')}
          </h1>
          <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
            {t('landing.subhero')}
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Button size="lg" onClick={() => navigate('/register?role=educator')}>
              {t('landing.ctaEducator')}
            </Button>
            <Button size="lg" variant="secondary" onClick={() => navigate('/browse')}>
              {t('landing.ctaParent')}
            </Button>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-3 gap-8 max-w-lg mx-auto">
            {[
              { value: '24+', label: t('landing.stat1') },
              { value: '3', label: t('landing.stat2') },
              { value: '2', label: t('landing.stat3') },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-3xl font-bold text-indigo-600">{s.value}</div>
                <div className="text-sm text-gray-500 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* How It Works */}
      <div className="max-w-6xl mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-16">{t('landing.howTitle')}</h2>
        <div className="grid md:grid-cols-2 gap-16">
          {/* Educators */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-indigo-600" />
              </div>
              <h3 className="text-xl font-semibold">{t('landing.forEducators')}</h3>
            </div>
            <div className="space-y-4">
              {[1,2,3,4].map((n) => (
                <div key={n} className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-indigo-600 text-white text-sm flex items-center justify-center flex-shrink-0 mt-0.5">{n}</div>
                  <p className="text-gray-600">{t(`landing.step${n}Educator`)}</p>
                </div>
              ))}
            </div>
            <Button className="mt-8" onClick={() => navigate('/register?role=educator')}>
              {t('landing.ctaEducator')}
            </Button>
          </div>

          {/* Parents */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold">{t('landing.forParents')}</h3>
            </div>
            <div className="space-y-4">
              {[1,2,3,4].map((n) => (
                <div key={n} className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-green-600 text-white text-sm flex items-center justify-center flex-shrink-0 mt-0.5">{n}</div>
                  <p className="text-gray-600">{t(`landing.step${n}Parent`)}</p>
                </div>
              ))}
            </div>
            <Button className="mt-8" variant="secondary" onClick={() => navigate('/browse')}>
              {t('landing.ctaParent')}
            </Button>
          </div>
        </div>
      </div>

      {/* Video proof concept */}
      <div className="bg-gray-50 border-y border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-20 text-center">
          <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Play className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Don't take our word for it</h2>
          <p className="text-gray-600 max-w-xl mx-auto mb-8">
            Every verified educator on Teachera has 20 public teaching videos. Watch them teach before you contact them.
          </p>
          <Button variant="secondary" onClick={() => navigate('/browse')}>
            <TrendingUp className="w-4 h-4" />
            Browse verified tutors
          </Button>
        </div>
      </div>

      {/* Footer */}
      <footer className="max-w-6xl mx-auto px-4 py-10 text-center text-sm text-gray-400">
        © 2026 Teachera. Jakarta, Indonesia.
      </footer>
    </div>
  )
}
