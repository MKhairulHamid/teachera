import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Search, MapPin, GraduationCap, CheckCircle, SlidersHorizontal } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { AppLayout } from '../../components/layout/AppLayout'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import type { Subject } from '../../types/database'

interface TutorCard {
  id: string
  full_name: string
  city: string | null
  track: Subject | null
  bio: string | null
  completed_stages: number
}

export function BrowsePage() {
  const { t } = useTranslation()
  const [tutors, setTutors] = useState<TutorCard[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [subjectFilter, setSubjectFilter] = useState<Subject | ''>('')
  const [cityFilter, setCityFilter] = useState('')

  useEffect(() => {
    supabase
      .from('profiles')
      .select(`
        id, full_name, city,
        educator_profile:educator_profiles (track, bio)
      `)
      .eq('role', 'educator')
      .then(async ({ data: profiles }) => {
        if (!profiles) { setLoading(false); return }

        const { data: stageCounts } = await supabase
          .from('stage_submissions')
          .select('educator_id')
          .eq('status', 'passed')

        const countMap: Record<string, number> = {}
        ;(stageCounts ?? []).forEach((s: any) => {
          countMap[s.educator_id] = (countMap[s.educator_id] ?? 0) + 1
        })

        setTutors(profiles.map((p: any) => ({
          id: p.id,
          full_name: p.full_name,
          city: p.city,
          track: p.educator_profile?.track ?? null,
          bio: p.educator_profile?.bio ?? null,
          completed_stages: countMap[p.id] ?? 0,
        })))
        setLoading(false)
      })
  }, [])

  const filtered = tutors.filter(t => {
    const q = search.toLowerCase()
    if (q && !t.full_name.toLowerCase().includes(q) && !t.bio?.toLowerCase().includes(q)) return false
    if (subjectFilter && t.track !== subjectFilter) return false
    if (cityFilter && !t.city?.toLowerCase().includes(cityFilter.toLowerCase())) return false
    return true
  })

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">{t('browse.title')}</h1>
          <p className="text-gray-500 mt-1 text-sm">{t('browse.subtitle')}</p>
        </div>

        {/* Search & filters */}
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={t('browse.searchPlaceholder')}
              className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-gray-400" />
            <select
              value={subjectFilter}
              onChange={e => setSubjectFilter(e.target.value as Subject | '')}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-indigo-500 bg-white"
            >
              <option value="">{t('browse.allSubjects')}</option>
              <option value="math">{t('subjects.math')}</option>
              <option value="english">{t('subjects.english')}</option>
              <option value="physics">{t('subjects.physics')}</option>
            </select>
            <input
              type="text"
              value={cityFilter}
              onChange={e => setCityFilter(e.target.value)}
              placeholder={t('browse.filterCity')}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-indigo-500 w-32"
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20 text-gray-400">{t('common.loading')}</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <GraduationCap className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">{t('browse.noResults')}</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {filtered.map(tutor => (
              <Link key={tutor.id} to={`/tutors/${tutor.id}`}>
                <Card className="hover:border-indigo-200 transition-colors cursor-pointer h-full">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center flex-shrink-0 text-xl font-bold text-indigo-600">
                      {tutor.full_name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 text-sm truncate">{tutor.full_name}</h3>
                      {tutor.city && (
                        <p className="text-gray-400 text-xs flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {tutor.city}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      {tutor.track && <Badge variant="indigo">{t(`subjects.${tutor.track}`)}</Badge>}
                      {tutor.completed_stages >= 20 && (
                        <Badge variant="green">
                          <CheckCircle className="w-3 h-3 mr-0.5" />
                          Certified
                        </Badge>
                      )}
                    </div>
                  </div>

                  {tutor.bio && (
                    <p className="text-gray-500 text-xs leading-relaxed line-clamp-2 mb-3">{tutor.bio}</p>
                  )}

                  {/* Progress */}
                  <div>
                    <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
                      <span>{t('browse.programProgress')}</span>
                      <span>{tutor.completed_stages}/20</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-500 rounded-full"
                        style={{ width: `${Math.round((tutor.completed_stages / 20) * 100)}%` }}
                      />
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}

        {/* CTA for parents to register */}
        <div className="mt-12 bg-indigo-50 rounded-2xl p-6 text-center">
          <h2 className="font-bold text-gray-900 mb-2">{t('browse.ctaTitle')}</h2>
          <p className="text-gray-500 text-sm mb-4">{t('browse.ctaDesc')}</p>
          <Link to="/register?role=parent">
            <Button>{t('browse.ctaButton')}</Button>
          </Link>
        </div>
      </div>
    </AppLayout>
  )
}
