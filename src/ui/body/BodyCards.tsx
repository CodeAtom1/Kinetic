import { bmi, bmiBand, estimate } from '../../core/body/estimate'
import { ACTIVITIES, DEFAULT_PACE, LIMITS, PACES, type Activity, type Goal, type Sex, type Targets } from '../../core/body/profile'
import { latestWeight } from '../../core/body/weights'
import { dayKey } from '../../core/dates/dayKey'
import { Card } from '../components/Card'
import { NumberInput } from '../components/NumberInput'
import { Switch } from '../components/Switch'
import { go } from '../routes'
import { useBody } from './BodyProvider'
import { keyLabel, thousands } from './format'

const BANDS = { under: 'under healthy range', healthy: 'healthy range', over: 'above healthy range', obese: 'well above healthy range' }
const GOALS: readonly { id: Goal; label: string }[] = [
  { id: 'lose', label: 'Lose' },
  { id: 'keep', label: 'Keep' },
  { id: 'gain', label: 'Gain' },
]
const SEXES: readonly { id: Sex; label: string }[] = [
  { id: 'female', label: 'Female' },
  { id: 'male', label: 'Male' },
]
const FALLBACK: Targets = { kcal: 2000, protein: 100, carbs: 250, fat: 65 }
const MACROS = [
  { key: 'kcal', label: 'Calories (kcal)' },
  { key: 'protein', label: 'Protein (g)' },
  { key: 'carbs', label: 'Carbs (g)' },
  { key: 'fat', label: 'Fat (g)' },
] as const

function Details() {
  const { profile, weights, updateProfile, logWeight } = useBody()
  const weight = latestWeight(weights)
  const activity = ACTIVITIES.find((a) => a.id === profile.activity)!
  return (
    <section className="card">
      <div className="fields">
        <label className="field">
          Height (cm)
          <NumberInput label="Height in cm" value={profile.heightCm} min={LIMITS.heightCm[0]} max={LIMITS.heightCm[1]} onChange={(heightCm) => updateProfile({ heightCm })} />
        </label>
        <label className="field">
          Weight (kg)
          <NumberInput label="Weight in kg" value={weight?.kg} decimal min={LIMITS.weightKg[0]} max={LIMITS.weightKg[1]} onChange={(kg) => logWeight(dayKey(new Date()), kg)} />
        </label>
        <label className="field">
          Age
          <NumberInput label="Age" value={profile.age} min={LIMITS.age[0]} max={LIMITS.age[1]} onChange={(age) => updateProfile({ age })} />
        </label>
        <label className="field">
          Activity
          <select value={profile.activity} onChange={(e) => updateProfile({ activity: e.target.value as Activity })}>
            {ACTIVITIES.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
          </select>
        </label>
      </div>
      <p className="muted">{activity.label}: {activity.hint}.</p>
      <div className="field">
        Sex, used only for the calorie estimate
        <div className="segmented">
          {SEXES.map((s) => <button key={s.id} aria-pressed={profile.sex === s.id} onClick={() => updateProfile({ sex: s.id })}>{s.label}</button>)}
        </div>
      </div>
      <button className="secondary" onClick={() => go('me/weight')}>
        {weight ? `Weight history · last ${keyLabel(weight.date)}` : 'Weight history'}
      </button>
    </section>
  )
}

function Bmi() {
  const { profile, weights } = useBody()
  const weight = latestWeight(weights)
  if (!weight || !profile.heightCm) return null
  // The standard BMI bands are for adults.
  if (profile.age !== undefined && profile.age < 18) return null
  const value = bmi(weight.kg, profile.heightCm)
  return (
    <section className="card">
      <div className="card-head">
        <span className="muted">BMI</span>
        <span className="big-number">{value} <span className="accent">{BANDS[bmiBand(value)]}</span></span>
      </div>
      <div className="bmi" role="img" aria-label={`BMI ${value}, ${BANDS[bmiBand(value)]}. The healthy range is 18.5 to 25.`}>
        <div className="bmi-bar"><i style={{ flex: 18.5 }} /><i style={{ flex: 6.5 }} /><i style={{ flex: 5 }} /><i style={{ flex: 5 }} /></div>
        <div className="bmi-mark" style={{ left: `${(Math.min(value, 35) / 35) * 100}%` }} />
      </div>
      <div className="bmi-labels"><span>Under 18.5</span><span>18.5–25</span><span>25–30</span><span>30+</span></div>
      <p className="muted">BMI cannot tell muscle from fat.</p>
    </section>
  )
}

function GoalCard() {
  const { profile, weights, updateProfile } = useBody()
  const result = estimate(profile, latestWeight(weights)?.kg)
  const { goal, own } = profile
  return (
    <Card title="Goal">
      <div className="segmented">
        {GOALS.map((g) => (
          <button key={g.id} aria-pressed={goal === g.id}
            onClick={() => updateProfile({ goal: g.id, pace: g.id === 'keep' || g.id === goal ? profile.pace : DEFAULT_PACE[g.id] })}>
            {g.label}
          </button>
        ))}
      </div>
      {goal !== 'keep' && (
        <div className="card-head center-items">
          <span className="muted">kg a week</span>
          <div className="chips">
            {PACES[goal].map((p) => <button key={p} className="chip" aria-pressed={profile.pace === p} onClick={() => updateProfile({ pace: p })}>{p}</button>)}
          </div>
        </div>
      )}
      <div className="target">
        <div className="muted">{own ? 'Your own target each day' : 'Estimated for you each day'}</div>
        {own || result.status === 'ok' ? (
          <Amounts targets={own ?? (result as { targets: Targets }).targets} />
        ) : result.status === 'under18' ? (
          <p>No estimate under 18: growing bodies need different guidance. Ask a doctor, or set your own target.</p>
        ) : (
          <p>Fill in your {result.status === 'missing' && result.missing.join(', ')} to see an estimate.</p>
        )}
        {!own && result.status === 'ok' && result.note && <p>{result.note}</p>}
      </div>
      <Switch label="Set my own target" checked={Boolean(own)} onChange={(on) => updateProfile({ own: on ? (result.status === 'ok' ? result.targets : FALLBACK) : undefined })} />
      {own && (
        <div className="fields">
          {MACROS.map((m) => {
            const [min, max] = m.key === 'kcal' ? LIMITS.kcal : LIMITS.grams
            return (
              <label key={m.key} className="field">
                {m.label}
                <NumberInput label={m.label} value={own[m.key]} min={min} max={max} onChange={(n) => updateProfile({ own: { ...own, [m.key]: n } })} />
              </label>
            )
          })}
        </div>
      )}
      <p className="muted">A general estimate, not medical advice. Check with a doctor if you are pregnant or have a health condition.</p>
    </Card>
  )
}

function Amounts({ targets }: { targets: Targets }) {
  return (
    <>
      <div className="target-kcal">{thousands(targets.kcal)} kcal</div>
      <div>Protein {targets.protein} g · Carbs {targets.carbs} g · Fat {targets.fat} g</div>
    </>
  )
}

export function BodyCards() {
  return (
    <>
      <Details />
      <Bmi />
      <GoalCard />
    </>
  )
}
