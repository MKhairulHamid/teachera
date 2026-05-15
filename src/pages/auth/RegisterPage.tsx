import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { GraduationCap, BookOpen, Users } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'

export function RegisterPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [role, setRole] = useState<'educator' | 'parent'>(
    params.get('role') === 'parent' ? 'parent' : 'educator'
  )
  const [form, setForm] = useState({ fullName: '', email: '', password: '', phone: '', city: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [key]: e.target.value }))

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const { data, error: authErr } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: { data: { role, full_name: form.fullName } },
    })
    if (authErr) { setError(authErr.message); setLoading(false); return }

    if (data.user) {
      await supabase.from('profiles').insert({
        id: data.user.id,
        role,
        full_name: form.fullName,
        phone: form.phone || null,
        city: form.city || null,
      })
      if (role === 'educator') {
        await supabase.from('educator_profiles').insert({ id: data.user.id })
      }
    }

    setLoading(false)
    navigate('/verify-email', { state: { email: form.email } })
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-indigo-600 font-bold text-xl">
            <GraduationCap className="w-7 h-7" />
            Teachera
          </Link>
          <p className="text-gray-500 mt-2 text-sm">{t('auth.register')}</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
          {/* Role selector */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            {(['educator', 'parent'] as const).map(r => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all cursor-pointer ${
                  role === r ? 'border-indigo-600 bg-indigo-50' : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                {r === 'educator'
                  ? <BookOpen className={`w-6 h-6 ${role === r ? 'text-indigo-600' : 'text-gray-400'}`} />
                  : <Users className={`w-6 h-6 ${role === r ? 'text-indigo-600' : 'text-gray-400'}`} />
                }
                <span className={`text-sm font-medium ${role === r ? 'text-indigo-700' : 'text-gray-600'}`}>
                  {t(`auth.iam${r.charAt(0).toUpperCase() + r.slice(1)}`)}
                </span>
              </button>
            ))}
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <Input label={t('auth.fullName')} value={form.fullName} onChange={set('fullName')} required autoFocus />
            <Input label={t('auth.email')} type="email" value={form.email} onChange={set('email')} required />
            <Input label={t('auth.password')} type="password" value={form.password} onChange={set('password')} required minLength={8} />
            <Input label={t('auth.phone')} type="tel" value={form.phone} onChange={set('phone')} placeholder="08xxxxxxxxxx" />
            <Input label={t('auth.city')} value={form.city} onChange={set('city')} placeholder="Jakarta" />

            {error && <p className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}

            <Button type="submit" loading={loading} className="w-full" size="lg">
              {t('auth.register')}
            </Button>
          </form>

          <p className="mt-4 text-center text-sm text-gray-500">
            {t('auth.hasAccount')}{' '}
            <Link to="/login" className="text-indigo-600 hover:underline font-medium">{t('auth.login')}</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
