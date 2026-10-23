import { ChevronDown, ChevronUp } from 'lucide-react'
import RatingLog from './RatingLog'
import { normalizeListName } from '../constants'
import { readField } from '../utils/formatters'

/**
 * Collapsible panel showing the changelog for the selected tier list.
 *
 * Props:
 *   selectedTierList – the tier list object currently selected
 *   logsOpen         – boolean
 *   setLogsOpen      – setter
 *   logsLoaded       – boolean
 *   logGroups        – Array<[dateString, logEntry[]]>
 *   characters       – all characters (for name lookup)
 *   error            – string
 */
export default function ChangelogPanel({
  selectedTierList,
  logsOpen,
  setLogsOpen,
  logsLoaded,
  logGroups,
  characters,
  error,
}) {
  return (
    <section className="changelog-panel">
      <button
        type="button"
        className="changelog-toggle"
        onClick={() => setLogsOpen((open) => !open)}
        aria-expanded={logsOpen}
      >
        <span className="changelog-label">Changelog</span>
        <span className="changelog-current-list">
          {selectedTierList ? normalizeListName(selectedTierList) : 'Select a tier list'}
        </span>
        {logsOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </button>

      {logsOpen && (
        <div className="changelog-content">
          {error && !logsLoaded ? (
            <div className="inline-error">{error}</div>
          ) : logGroups.length ? (
            logGroups.map(([date, dayLogs]) => (
              <section className="changelog-day" key={date}>
                <h2 className="changelog-day-title">{date}</h2>
                <ul className="changelog-list">
                  {dayLogs.map((log) => (
                    <RatingLog
                      key={readField(log, 'id')}
                      log={log}
                      characters={characters}
                    />
                  ))}
                </ul>
              </section>
            ))
          ) : (
            <p className="empty-hint">
              {logsLoaded ? 'No changes for this tier list yet.' : 'Loading updates…'}
            </p>
          )}
        </div>
      )}
    </section>
  )
}
