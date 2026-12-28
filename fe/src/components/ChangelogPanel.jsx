import { useMemo, useState } from 'react'
import { ChevronDown, ChevronUp, Trash2 } from 'lucide-react'
import RatingLog from './RatingLog'
import { normalizeListName } from '../constants'
import { readField } from '../utils/formatters'
import EditRatingLogModal from './EditRatingLogModal'
import SnowSpan from './SnowSpan'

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
 *   isAdmin          – boolean
 *   onDeleteLogs     – async (ids: number[]) => Promise<void>
 *   onUpdateLog      – async (id: number, dto: object) => Promise<void>
 */
export default function ChangelogPanel({
  selectedTierList,
  logsOpen,
  setLogsOpen,
  logsLoaded,
  logGroups,
  characters,
  error,
  isAdmin = false,
  onDeleteLogs,
  onUpdateLog,
}) {
  const [isDeleteMode, setIsDeleteMode] = useState(false)
  const [selectedLogIds, setSelectedLogIds] = useState([])
  const [deletingLogs, setDeletingLogs] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [editingLog, setEditingLog] = useState(null)

  const visibleLogIds = useMemo(
    () =>
      logGroups
        .flatMap(([, dayLogs]) =>
          dayLogs.map((log) => Number(readField(log, 'id'))),
        )
        .filter(Number.isFinite),
    [logGroups],
  )

  const visibleIdSet = useMemo(() => new Set(visibleLogIds), [visibleLogIds])

  const activeSelectedIds = useMemo(
    () => selectedLogIds.filter((id) => visibleIdSet.has(id)),
    [selectedLogIds, visibleIdSet],
  )

  const activeSelectedSet = useMemo(
    () => new Set(activeSelectedIds),
    [activeSelectedIds],
  )

  const allSelected =
    visibleLogIds.length > 0 && activeSelectedIds.length === visibleLogIds.length

  function handleToggleOpen() {
    setLogsOpen((open) => {
      const nextOpen = !open
      if (!nextOpen) {
        setIsDeleteMode(false)
        setSelectedLogIds([])
        setDeleteError('')
      }
      return nextOpen
    })
  }

  function handleEnterDeleteMode() {
    setIsDeleteMode(true)
    setSelectedLogIds([])
    setDeleteError('')
  }

  function handleCancelDeleteMode() {
    setIsDeleteMode(false)
    setSelectedLogIds([])
    setDeleteError('')
  }

  function handleToggleSelect(logId) {
    if (deletingLogs) return
    setSelectedLogIds((current) =>
      current.includes(logId)
        ? current.filter((id) => id !== logId)
        : [...current, logId],
    )
  }

  function handleToggleSelectAll() {
    if (deletingLogs) return
    setSelectedLogIds(allSelected ? [] : visibleLogIds)
  }

  async function handleConfirmDelete() {
    if (!onDeleteLogs || !activeSelectedIds.length || deletingLogs) return
    const count = activeSelectedIds.length
    const confirmed = window.confirm(
      `Delete ${count} selected changelog ${count === 1 ? 'entry' : 'entries'}? This action cannot be undone.`,
    )
    if (!confirmed) return

    setDeletingLogs(true)
    setDeleteError('')
    try {
      await onDeleteLogs(activeSelectedIds)
      setIsDeleteMode(false)
      setSelectedLogIds([])
    } catch (requestError) {
      setDeleteError(requestError.message || 'Failed to delete change logs.')
    } finally {
      setDeletingLogs(false)
    }
  }

  return (
    <SnowSpan intensity={1.2}>
      <section className="changelog-panel">
        <button
          type="button"
          className="changelog-toggle"
          onClick={handleToggleOpen}
          aria-expanded={logsOpen}
        >
          <span className="changelog-label">Changelog</span>
          <span className="changelog-current-list">
            {selectedTierList
              ? normalizeListName(selectedTierList)
              : 'Select a tier list'}
          </span>
          {logsOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {logsOpen && (
          <div className="changelog-content">
            {isAdmin && logGroups.length > 0 && (
              <div className="changelog-admin-bar">
                {!isDeleteMode ? (
                  <button
                    type="button"
                    className="button button-quiet changelog-delete-trigger"
                    onClick={handleEnterDeleteMode}
                  >
                    <Trash2 size={14} />
                    Delete logs
                  </button>
                ) : (
                  <div className="changelog-delete-controls">
                    <span className="changelog-selected-count">
                      {activeSelectedIds.length} selected
                    </span>
                    <button
                      type="button"
                      className="button button-quiet changelog-action-btn"
                      onClick={handleToggleSelectAll}
                      disabled={deletingLogs}
                    >
                      {allSelected ? 'Clear all' : 'Select all'}
                    </button>
                    <button
                      type="button"
                      className="button button-quiet changelog-action-btn"
                      onClick={handleCancelDeleteMode}
                      disabled={deletingLogs}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="button button-danger changelog-action-btn"
                      onClick={handleConfirmDelete}
                      disabled={activeSelectedIds.length === 0 || deletingLogs}
                    >
                      <Trash2 size={14} />
                      {deletingLogs
                        ? 'Deleting…'
                        : `Delete (${activeSelectedIds.length})`}
                    </button>
                  </div>
                )}
              </div>
            )}

            {deleteError && <div className="inline-error">{deleteError}</div>}

            {error && !logsLoaded ? (
              <div className="inline-error">{error}</div>
            ) : logGroups.length ? (
              logGroups.map(([date, dayLogs]) => (
                <section className="changelog-day" key={date}>
                  <h2 className="changelog-day-title">{date}</h2>
                  <ul
                    className={`changelog-list${isDeleteMode ? ' is-delete-mode' : ''}`}
                  >
                    {dayLogs.map((log) => {
                      const logId = Number(readField(log, 'id'))
                      return (
                        <RatingLog
                          key={logId}
                          log={log}
                          characters={characters}
                          selectable={isDeleteMode}
                          selected={activeSelectedSet.has(logId)}
                          onToggleSelect={handleToggleSelect}
                          isAdmin={isAdmin}
                          onEdit={setEditingLog}
                        />
                      )
                    })}
                  </ul>
                </section>
              ))
            ) : (
              <p className="empty-hint">
                {logsLoaded
                  ? 'No changes for this tier list yet.'
                  : 'Loading updates…'}
              </p>
            )}
          </div>
        )}
        {editingLog && (
          <EditRatingLogModal
            key={readField(editingLog, 'id')}
            log={editingLog}
            isPve={normalizeListName(selectedTierList).trim().toLowerCase() === 'pve'}
            onSave={onUpdateLog}
            onClose={() => setEditingLog(null)}
          />
        )}
      </section>
    </SnowSpan>
  )
}
