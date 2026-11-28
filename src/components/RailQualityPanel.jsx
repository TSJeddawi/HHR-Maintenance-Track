import Panel from './Panel'

const EMPTY = '—'

function formatMetric(value, digits) {
  if (value == null) return EMPTY
  const n = Number(value)
  if (!Number.isFinite(n)) return EMPTY
  const rounded = Number(n.toFixed(digits))
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(digits)
}

// The workbook stores one yearly broken-rail count per month, not a monthly series,
// so the figure is shown as loaded and is not recomputed as a rolling 12-month sum.
const BROKEN_RAIL_LIMIT = 6
const BROKEN_RAIL_NOTE =
  'Shown as loaded from the workbook. The file stores one yearly count per month, not a monthly series, so this is not recomputed as a rolling 12-month sum.'

// One value against its limit. `max` is only the drawing width of the scale.
function Bullet({ title, value, unit, limit, max, foot, note, acceptAtLimit = false }) {
  const n = Number(value)
  const has = value != null && Number.isFinite(n)
  const within = has && (acceptAtLimit ? n <= limit : n < limit)
  const tone = !has ? 'default' : within ? 'positive' : 'warning'
  const label = has ? formatMetric(value, unit === '%' ? 1 : 0) : EMPTY
  const suffix = unit || ''
  const marker = Math.max(0, Math.min(100, (limit / max) * 100))
  const showThresholdLabel = marker > 12 && marker < 88
  const limitText = `${acceptAtLimit ? '≤' : '<'} ${limit}${suffix}`

  return (
    <div className={`x-bul x-bul--${tone}`}>
      <div className="x-bul__top">
        <span>{title}</span>
        <b>
          {label}
          {has && unit ? <em>{unit}</em> : null}
        </b>
      </div>
      <div
        className="x-bul__bar"
        title={
          note
            ? `${title}: ${has ? `${label}${suffix}` : 'No data loaded'} · limit ${limitText}. ${note}`
            : `${title}: ${has ? `${label}${suffix}` : 'No data loaded'} · limit ${limitText}`
        }
      >
        {has ? <i style={{ width: `${Math.min(100, (n / max) * 100)}%` }} /> : null}
        <u style={{ left: `${marker}%` }} />
      </div>
      <div className="x-bul__scale">
        <span className="x-bul__scale-min">0</span>
        {showThresholdLabel ? (
          <span className="x-bul__scale-mark" style={{ left: `${marker}%` }}>
            {limit}
            {suffix}
          </span>
        ) : null}
        <span className="x-bul__scale-max">
          {max}
          {suffix}
        </span>
      </div>
      <div className="x-bul__foot">{foot}</div>
    </div>
  )
}

export default function RailQualityPanel({ yearlyBrokenRail, llp }) {
  return (
    <Panel
      title="Rail Quality"
      subtitle="Broken rail count and LLP limits"
      className="panel--rail-quality"
    >
      <div className="x-rail">
        <Bullet title="LLP" value={llp} unit="%" limit={25} max={25} foot="Over 2LL0 · Target < 25%" />
        <Bullet
          title={'Broken Rails — Last 12 Months'}
          value={yearlyBrokenRail}
          unit=""
          limit={BROKEN_RAIL_LIMIT}
          max={BROKEN_RAIL_LIMIT}
          acceptAtLimit
          foot="Target ≤ 6"
          note={BROKEN_RAIL_NOTE}
        />
      </div>
    </Panel>
  )
}
