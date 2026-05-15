import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { GraduationCap, Globe } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { Button } from '../ui/Button'

export function Navbar() {
  const { t, i18n } = useTranslation()
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()

  const toggleLang = () => i18n.changeLanguage(i18n.language === 'en' ? 'id' : 'en')

  const dashPath = profile?.role === 'educator' ? '/educator/dashboard'
    : profile?.role === 'parent' ? '/parent/dashboard'
    : profile?.role === 'admin' ? '/admin' : '/'

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-indigo-600 text-lg">
          <GraduationCap className="w-6 h-6" />
          {t('app.name')}
        </Link>

        <div className="flex items-center gap-3">
          <button onClick={toggleLang} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
            <Globe className="w-4 h-4" />
            {i18n.language === 'en' ? 'ID' : 'EN'}
          </button>

          {profile ? (
            <>
              <Link to={dashPath} className="text-sm text-gray-600 hover:text-indigo-600">
                {t('nav.dashboard')}
              </Link>
              <Button variant="ghost" size="sm" onClick={async () => { await signOut(); navigate('/') }}>
                {t('nav.logout')}
              </Button>
            </>
          ) : (
            <>
              <Link to="/browse" className="text-sm text-gray-600 hover:text-indigo-600">
                {t('nav.findTutor')}
              </Link>
              <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>
                {t('nav.login')}
              </Button>
              <Button size="sm" onClick={() => navigate('/register')}>
                {t('auth.register')}
              </Button>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
