import { ArrowDown, ArrowUp, Fence, Split, TrainFront } from 'lucide-react'
import Panel from './Panel'

const NUMBER_FORMAT = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

function roundToWhole(value) {
  const n = Number(value)
  if (!Number.isFinite(n)) return null
  return Math.sign(n) * Math.round(Math.abs(n))
}

function formatWholeHours(value) {
  const rounded = roundToWhole(value)
  if (rounded == null) return null
  return NUMBER_FORMAT.format(rounded)
}

const ASSET_META = {
  Fence: { icon: Fence },
  Track: { icon: TrainFront },
  Turnout: { icon: Split },
}

// MTBF in hours per asset, with the change against the previous month when that month is in the workbook.
export default function MtbfPanel({ data }) {
  return (
    <Panel title="MTBF (Hours)" subtitle="Mean time between failures by asset" className="panel--mtbf">
      <div className="m-strip">
        {data.map((item) => {
          const Icon = ASSET_META[item.asset].icon
          const has = item.hours != null
          const previous = Number(item.previousHours)
          const diff =
            has && item.previousHours != null && Number.isFinite(previous)
              ? Number((item.hours - previous).toFixed(1))
              : null
          const shownDiff = diff == null ? null : roundToWhole(diff)
          const hoursLabel = has ? formatWholeHours(item.hours) : null
          const ChangeIcon = diff > 0 ? ArrowUp : ArrowDown

          return (
            <div
              key={item.asset}
              className="m-met"
              title={`${item.asset}: ${hoursLabel ? `${hoursLabel} hours` : 'No data loaded'}`}
            >
              <div className="m-met__id">
                <span className="m-met__icon" aria-hidden="true">
                  <Icon size={15} strokeWidth={2.1} />
                </span>
                <span className="m-met__name">{item.asset}</span>
              </div>
              <p className="m-met__value">
                {hoursLabel ?? '—'}
                {hoursLabel ? <small>h</small> : null}
              </p>
              <p className="m-met__delta">
                {shownDiff != null && shownDiff !== 0 ? (
                  <span
                    className={`kpi-card__change kpi-card__change--${shownDiff > 0 ? 'good' : 'bad'}`}
                    title={`Change vs previous month (${formatWholeHours(previous)} h)`}
                  >
                    <ChangeIcon size={11} strokeWidth={2.8} />
                    {shownDiff > 0 ? '+' : '−'}
                    {NUMBER_FORMAT.format(Math.abs(shownDiff))}
                  </span>
                ) : null}
              </p>
            </div>
          )
        })}
      </div>
    </Panel>
  )
}
