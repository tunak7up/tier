import { useMemo, useState } from 'react'
import { Check, LogIn, Pencil, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'

import { apiRequest } from '../api'
import { useAuth } from '../auth-context'
import { categoriesForTierList, normalizeId, normalizeListName, tierLabel, classLabel, elementLabel, ratingMatchesCategory } from '../constants'
import { readField, formatChangelogDate, formatLastUpdated } from '../utils/formatters'

import { useTierData } from '../hooks/useTierData'
import { useDragDrop } from '../hooks/useDragDrop'

import ChangelogPanel from '../components/ChangelogPanel'
import CharacterFilterBar from '../components/CharacterFilterBar'
import TierBoard from '../components/TierBoard'
import TierMoveModal from '../components/TierMoveModal'

export default function TierListPage() {
  const { session } = useAuth()

  // ── Data layer ──────────────────────────────────────────────────────────────
  const {
    tierLists,
    characters,
    ratingsByList,
    setRatingsByList,
    selectedListId,
    setSelectedListId,
    logs,
    logsOpen,
    setLogsOpen,
    logsLoaded,
    loading,
    error,
    setError,
    refreshLogs,
  } = useTierData()

  // ── Local UI state ──────────────────────────────────────────────────────────
  const [isEditMode, setIsEditMode] = useState(false)
  const [showReasonPrompt, setShowReasonPrompt] = useState(true)
  const [notice, setNotice] = useState('')

  // ── Filter state ────────────────────────────────────────────────────────────
  const [search, setSearch] = useState('')
  const [rarity, setRarity] = useState('')
  const [elements, setElements] = useState([])
  const [classes, setClasses] = useState([])

  function resetFilters() {
    setSearch('')
    setRarity('')
    setElements([])
    setClasses([])
  }

  // ── Drag & drop ─────────────────────────────────────────────────────────────
  const {
    draggedCharId,
    dragOverTier,
    pendingMove,
    setPendingMove,
    savingMove,
    handleDragStart,
    handleDragEnd,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleConfirmMove,
  } = useDragDrop({
    isEditMode,
    showReasonPrompt,
    characters,
    selectedListId,
    ratingsByList,
    setRatingsByList,
    setError,
    setNotice,
    refreshLogs,
    session,
    apiRequest,
  })

  // ── Derived data ─────────────────────────────────────────────────────────────
  const visibleCharacters = useMemo(
    () => characters.filter((character) => {
      const name = String(readField(character, 'name') ?? '').toLowerCase()
      const charRarity = String(readField(character, 'rarity') ?? '')
      const charElement = elementLabel(readField(character, 'element'))
      const charClass = classLabel(readField(character, 'class'))
      return (
        (!search || name.includes(search.trim().toLowerCase()))
        && (!rarity || charRarity === rarity)
        && (!elements.length || elements.includes(charElement))
        && (!classes.length || classes.includes(charClass))
      )
    }),
    [characters, search, rarity, elements, classes],
  )

  const lastUpdated = useMemo(() => {
    const latest = (ratingsByList[selectedListId] ?? []).reduce((acc, rating) => {
      const updatedAt = readField(rating, 'updatedAt')
      return updatedAt && (!acc || new Date(updatedAt) > new Date(acc)) ? updatedAt : acc
    }, null)
    return formatLastUpdated(latest)
  }, [ratingsByList, selectedListId])

  const selectedTierList = tierLists.find(
    (list) => String(normalizeId(list)) === selectedListId,
  )
  const categories = categoriesForTierList(selectedTierList)

  const logGroups = useMemo(() => {
    const filtered = logs
      .filter((log) => String(readField(log, 'tierListId')) === selectedListId)
      .sort((a, b) => new Date(readField(b, 'changedAt')) - new Date(readField(a, 'changedAt')))

    const groups = new Map()
    filtered.forEach((log) => {
      const date = formatChangelogDate(readField(log, 'changedAt'))
      groups.set(date, [...(groups.get(date) ?? []), log])
    })
    return [...groups.entries()]
  }, [logs, selectedListId])

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <section className="tier-page">

      {/* Page heading + admin controls */}
      <div className="page-heading">
        <div>
          <h1>Ark Re:Code <span>Tier List</span></h1>
          <p className="page-subtitle">Last updated: {lastUpdated}</p>
        </div>

        <div className="heading-actions">
          {session ? (
            <>
              {isEditMode && (
                <button
                  type="button"
                  className="button button-quiet"
                  aria-pressed={showReasonPrompt}
                  onClick={() => setShowReasonPrompt((enabled) => !enabled)}
                  title="Toggle the reason prompt when moving a character"
                >
                  Reason prompt: {showReasonPrompt ? 'On' : 'Off'}
                </button>
              )}
              <button
                type="button"
                className={`button ${isEditMode ? 'button-edit-active' : 'button-secondary'}`}
                onClick={() => setIsEditMode((prev) => !prev)}
                title="Toggle drag and drop tier editing"
              >
                {isEditMode
                  ? <><Check size={16} /> Done Editing</>
                  : <><Pencil size={16} /> Edit Tier List</>}
              </button>
              <Link className="button button-quiet" to="/admin/ratings">Manage ratings</Link>
            </>
          ) : (
            <></>
          )}
        </div>
      </div>

      {/* Success toast */}
      {notice && (
        <div className="form-success toast-notice">
          <Check size={16} />
          <span>{notice}</span>
          <button type="button" className="notice-close" onClick={() => setNotice('')}>×</button>
        </div>
      )}

      {/* Edit mode guide banner */}
      {isEditMode && (
        <div className="edit-mode-guide">
          <div className="edit-guide-content">
            <span className="edit-guide-badge">
              <Sparkles size={13} /> ADMIN EDIT MODE
            </span>
            <span>
              Drag a ranked character within its category to change tiers. Search for a character to add it to another category.
            </span>
          </div>
        </div>
      )}

      {/* Changelog */}
      <ChangelogPanel
        selectedTierList={selectedTierList}
        logsOpen={logsOpen}
        setLogsOpen={setLogsOpen}
        logsLoaded={logsLoaded}
        logGroups={logGroups}
        characters={characters}
        error={error}
      />

      {/* Tier list category tabs */}
      <div className="tier-list-tabs" role="tablist" aria-label="Tier list categories">
        {tierLists.map((list, index) => {
          const id = String(normalizeId(list))
          const name = normalizeListName(list)
          const normalizedName = name.toLowerCase().replace(/[^a-z]/g, '')
          const categoryImage = normalizedName.includes('arena')
            ? '/TierList/PVP.webp'
            : normalizedName === 'pve'
              ? '/TierList/PVE.webp'
              : normalizedName.includes('guildwar')
                ? '/TierList/GuildWar.webp'
                : undefined
          const selected = id === selectedListId
          return (
            <button
              key={id}
              role="tab"
              aria-selected={selected}
              className={`tier-list-tab ${selected ? 'is-selected' : ''} tab-art-${index % 3}${categoryImage ? ' has-category-image' : ''}`}
              style={categoryImage ? { '--tier-list-image': `url("${categoryImage}")` } : undefined}
              onClick={() => setSelectedListId(id)}
            >
              <span>{name}</span>
              <small>{readField(list, 'description')}</small>
            </button>
          )
        })}
        {!loading && tierLists.length === 0 && (
          <p className="empty-hint">No tier list categories are available.</p>
        )}
      </div>

      {/* Filters */}
      <CharacterFilterBar
        search={search}
        setSearch={setSearch}
        rarity={rarity}
        setRarity={setRarity}
        elements={elements}
        setElements={setElements}
        classes={classes}
        setClasses={setClasses}
        onReset={resetFilters}
        visibleCount={visibleCharacters.length}
      />

      {/* Errors & loading */}
      {error && !loading && <div className="error-banner">{error}</div>}
      {loading ? (
        <div className="loading-state"><span className="spinner" /> Loading tier data…</div>
      ) : (
        <div className="tier-category-boards">
          <TierBoard
            visibleCharacters={visibleCharacters}
            searchActive={Boolean(search.trim())}
            categories={categories}
            ratingsByCategory={new Map(
              categories.map((category) => [
                category.id,
                new Map(
                  (ratingsByList[selectedListId] ?? [])
                    .filter((rating) => ratingMatchesCategory(rating, category))
                    .map((rating) => [
                      String(readField(rating, 'characterId')),
                      tierLabel(readField(rating, 'tier')),
                    ]),
                ),
              ]),
            )}
            isEditMode={isEditMode}
            draggedCharId={draggedCharId}
            dragOverTier={dragOverTier}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onResetFilters={resetFilters}
          />
        </div>
      )}

      {/* Tier move confirmation modal */}
      <TierMoveModal
        pendingMove={pendingMove}
        savingMove={savingMove}
        onReasonChange={(reason) => setPendingMove({ ...pendingMove, reason })}
        onConfirm={handleConfirmMove}
        onCancel={() => setPendingMove(null)}
      />

      <p className="tier-footnote">Rankings reflect the current community and are updated by our admin team.</p>
    </section>
  )
}
