import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Mail, GraduationCap } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { Button } from '../../components/ui/Button'

export function VerifyEmailPage() {
  const { t } = useTranslation()
  const { state } = useLocation()
  const email = (state as any)?.email ?? ''
  const [resent, setResent] = useState(false)
  const [loading, setLoading] = useState(false)

  const resend = async () => {
    setLoading(true)
    await supabase.auth.resend({ type: 'signup', email })
    setLoading(false)
    setResent(true)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm text-center">
        <Link to="/" className="inline-flex items-center gap-2 text-indigo-600 font-bold text-xl mb-8">
          <GraduationCap className="w-7 h-7" />
          Teachera
        </Link>

        <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
          <div className="w-14 h-14 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Mail className="w-7 h-7 text-indigo-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">{t('auth.verifyTitle')}</h2>
          {email && (
            <p className="text-gray-500 text-sm mb-6">
              {t('auth.verifyMessage')} <strong>{email}</strong>
            </p>
          )}

          {resent
            ? <p className="text-green-600 text-sm bg-green-50 rounded-lg px-4 py-3">Email sent! Check your inbox.</p>
            : <Button variant="secondary" loading={loading} onClick={resend} className="w-full">
                {t('auth.resendEmail')}
              </Button>
          }

          <p className="mt-4 text-xs text-gray-400">
            Already verified?{' '}
            <Link to="/login" className="text-indigo-600 hover:underline">{t('auth.login')}</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
