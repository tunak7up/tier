import { useEffect, useMemo, useState } from 'react'
import { ChevronDown, ChevronUp, RotateCcw, Search, SlidersHorizontal } from 'lucide-react'
import { Link } from 'react-router-dom'
import { apiRequest } from '../api'
import CharacterImage from '../components/CharacterImage'
import {
  CLASSES,
  ELEMENTS,
  classLabel,
  elementLabel,
  normalizeId,
  normalizeListName,
  tierLabel,
  TIERS,
} from '../constants'
import { useAuth } from '../auth-context'

function readField(record, camel, pascal = camel[0].toUpperCase() + camel.slice(1)) {
  return record?.[camel] ?? record?.[pascal]
}

function formatChangelogDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Recent changes'

  const parts = new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).formatToParts(date)
  const day = parts.find((part) => part.type === 'day')?.value
  const month = parts.find((part) => part.type === 'month')?.value
  const year = parts.find((part) => part.type === 'year')?.value
  return `${day}/${month}/${year}`
}

function formatLastUpdated(value) {
  if (!value) return 'Not available'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Not available'

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

function RatingLog({ log, characters }) {
  const characterId = readField(log, 'characterId')
  const character = characters.find((item) => String(normalizeId(item)) === String(characterId))
  const characterName = character?.name ?? character?.Name ?? `Character #${characterId}`
  const oldTier = readField(log, 'oldTier')
  const newTier = readField(log, 'newTier')
  const oldTierLabel = oldTier == null ? null : tierLabel(oldTier)
  const newTierLabel = tierLabel(newTier)
  const moved = oldTierLabel !== newTierLabel
  const movedUp = moved && TIERS.indexOf(newTierLabel) < TIERS.indexOf(oldTierLabel)

  return (
    <li className="changelog-item">
      {character ? (
        <Link className="changelog-character-image" to={`/characters/${normalizeId(character)}`} aria-label={`View ${characterName}`}>
          <CharacterImage character={character} className="changelog-portrait" />
        </Link>
      ) : (
        <span className="changelog-character-image changelog-character-fallback" aria-hidden="true">
          {characterName.slice(0, 1).toUpperCase()}
        </span>
      )}
      <div className="changelog-entry-content">
        <div className="changelog-entry-heading">
          {character ? (
            <Link className="changelog-character-name" to={`/characters/${normalizeId(character)}`}>{characterName}</Link>
          ) : (
            <strong className="changelog-character-name">{characterName}</strong>
          )}
          <span className="changelog-colon">:</span>
          {oldTierLabel ? (
            <span className="changelog-tier-movement">
              <span className={`tier-pill tier-${oldTierLabel.toLowerCase()}`}>{oldTierLabel}</span>
              <span className="change-arrow">→</span>
              <span className={`tier-pill tier-${newTierLabel.toLowerCase()}`}>{newTierLabel}</span>
              {moved && (
                <span className={`changelog-movement-indicator ${movedUp ? 'moved-up' : 'moved-down'}`}>
                  {movedUp ? '↑' : '↓'}
                </span>
              )}
            </span>
          ) : (
            <>
              <span className="changelog-new-tier">Added as {newTierLabel}</span>
              <span className="changelog-new-badge">NEW</span>
            </>
          )}
        </div>
        {readField(log, 'reason') && <p className="changelog-reason">{readField(log, 'reason')}</p>}
      </div>
    </li>
  )
}

function CharacterCard({ character, tier }) {
  const id = normalizeId(character)
  const name = readField(character, 'name') || 'Unknown character'
  const rarity = readField(character, 'rarity')
  const element = elementLabel(readField(character, 'element'))
  const elementIcon = ELEMENTS.find((item) => item.name === element)?.icon

  return (
    <Link to={`/characters/${id}`} className="character-card" title={`${name} · ${tier}`}>
      <div className="character-card-image">
        <CharacterImage character={character} className="character-portrait" />
        {elementIcon && <img className="character-element" src={elementIcon} alt={element} />}
        {rarity && <span className="character-card-rarity">{rarity}★</span>}
      </div>
      <span className="character-card-name">{name}</span>
    </Link>
  )
}

export default function TierListPage() {
  const { session } = useAuth()
  const [tierLists, setTierLists] = useState([])
  const [characters, setCharacters] = useState([])
  const [ratingsByList, setRatingsByList] = useState({})
  const [selectedListId, setSelectedListId] = useState('')
  const [logs, setLogs] = useState([])
  const [logsOpen, setLogsOpen] = useState(false)
  const [logsLoaded, setLogsLoaded] = useState(false)
  const [search, setSearch] = useState('')
  const [rarity, setRarity] = useState('')
  const [elements, setElements] = useState([])
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([
      apiRequest('/api/tierlist'),
      apiRequest('/api/character'),
    ])
      .then(([lists, characterList]) => {
        if (!active) return
        setTierLists(lists)
        setCharacters(characterList)
        if (lists.length) setSelectedListId(String(normalizeId(lists[0])))
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!selectedListId || Object.hasOwn(ratingsByList, selectedListId)) return undefined
    let active = true
    apiRequest(`/api/tierrating?TierListId=${encodeURIComponent(selectedListId)}`)
      .then((data) => {
        if (active) {
          setRatingsByList((current) => ({ ...current, [selectedListId]: data }))
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
    return () => { active = false }
  }, [selectedListId, ratingsByList])

  useEffect(() => {
    if (!logsOpen || logsLoaded) return undefined
    let active = true
    apiRequest('/api/tierrating/logs')
      .then((data) => {
        if (!active) return
        setLogs(data)
        setLogsLoaded(true)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
    return () => { active = false }
  }, [logsOpen, logsLoaded])

  const visibleCharacters = useMemo(() => characters.filter((character) => {
    const name = String(readField(character, 'name') ?? '').toLowerCase()
    const characterRarity = String(readField(character, 'rarity') ?? '')
    const characterElement = elementLabel(readField(character, 'element'))
    const characterClass = classLabel(readField(character, 'class'))

    return (!search || name.includes(search.trim().toLowerCase()))
      && (!rarity || characterRarity === rarity)
      && (!elements.length || elements.includes(characterElement))
      && (!classes.length || classes.includes(characterClass))
  }), [characters, search, rarity, elements, classes])

  const ratingsByCharacter = useMemo(
    () => new Map((ratingsByList[selectedListId] ?? []).map((rating) => [
      String(readField(rating, 'characterId')),
      tierLabel(readField(rating, 'tier')),
    ])),
    [ratingsByList, selectedListId],
  )
  const lastUpdated = useMemo(() => {
    const latestRating = (ratingsByList[selectedListId] ?? []).reduce((latest, rating) => {
      const updatedAt = readField(rating, 'updatedAt')
      return updatedAt && (!latest || new Date(updatedAt) > new Date(latest))
        ? updatedAt
        : latest
    }, null)
    return formatLastUpdated(latestRating)
  }, [ratingsByList, selectedListId])
  const selectedTierList = tierLists.find(
    (list) => String(normalizeId(list)) === selectedListId,
  )

  function toggleFilter(value, current, setter) {
    setter(current.includes(value) ? current.filter((item) => item !== value) : [...current, value])
  }

  function resetFilters() {
    setSearch('')
    setRarity('')
    setElements([])
    setClasses([])
  }

  const orderedLogs = useMemo(
    () => logs
      .filter((log) => String(readField(log, 'tierListId')) === selectedListId)
      .sort((first, second) => new Date(readField(second, 'changedAt')) - new Date(readField(first, 'changedAt'))),
    [logs, selectedListId],
  )
  const logGroups = useMemo(() => {
    const groups = new Map()
    orderedLogs.forEach((log) => {
      const date = formatChangelogDate(readField(log, 'changedAt'))
      groups.set(date, [...(groups.get(date) ?? []), log])
    })
    return [...groups.entries()]
  }, [orderedLogs])
  const unrankedCharacters = visibleCharacters.filter(
    (character) => !ratingsByCharacter.has(String(normalizeId(character))),
  )

  return (
    <section className="tier-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">CHARACTER DATABASE</p>
          <h1>ArkRecode <span>Tier List</span></h1>
          <p className="page-subtitle">Last updated: {lastUpdated}</p>
        </div>
        {session && <Link className="button button-primary heading-action" to="/admin/ratings">Manage ratings</Link>}
      </div>

      <section className="changelog-panel">
        <button type="button" className="changelog-toggle" onClick={() => setLogsOpen((open) => !open)} aria-expanded={logsOpen}>
          <span className="changelog-label">Changelog</span>
          <span className="changelog-current-list">{selectedTierList ? normalizeListName(selectedTierList) : 'Select a tier list'}</span>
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
                      <RatingLog key={readField(log, 'id')} log={log} characters={characters} />
                    ))}
                  </ul>
                </section>
              ))
            ) : (
              <p className="empty-hint">{logsLoaded ? 'No changes for this tier list yet.' : 'Loading updates…'}</p>
            )}
          </div>
        )}
      </section>

      <div className="tier-list-tabs" role="tablist" aria-label="Tier list categories">
        {tierLists.map((list, index) => {
          const id = String(normalizeId(list))
          const selected = id === selectedListId
          return (
            <button
              key={id}
              role="tab"
              aria-selected={selected}
              className={`tier-list-tab ${selected ? 'is-selected' : ''} tab-art-${index % 3}`}
              onClick={() => setSelectedListId(id)}
            >
              <span>{normalizeListName(list)}</span>
              <small>{readField(list, 'description')}</small>
            </button>
          )
        })}
        {!loading && tierLists.length === 0 && <p className="empty-hint">No tier list categories are available.</p>}
      </div>

      <section className="filter-panel" aria-label="Character filters">
        <div className="filter-main-row">
          <label className="search-field">
            <Search size={18} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search characters..."
              aria-label="Search characters"
            />
            {search && <button onClick={() => setSearch('')} aria-label="Clear search">×</button>}
          </label>
          <div className="filter-block">
            <span className="filter-label">RARITY</span>
            <div className="rarity-options">
              <button className={!rarity ? 'is-active' : ''} onClick={() => setRarity('')}>ALL</button>
              {[3, 4, 5].map((value) => (
                <button
                  className={rarity === String(value) ? 'is-active' : ''}
                  key={value}
                  onClick={() => setRarity(rarity === String(value) ? '' : String(value))}
                >
                  {value}<span>★</span>
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="filter-secondary-row">
          <div className="filter-icon-group">
            <span className="filter-label">ELEMENT</span>
            <div className="icon-options">
              {ELEMENTS.map((item) => (
                <button
                  key={item.name}
                  title={item.label}
                  aria-label={`Filter by ${item.label}`}
                  aria-pressed={elements.includes(item.name)}
                  className={elements.includes(item.name) ? 'is-active' : ''}
                  onClick={() => toggleFilter(item.name, elements, setElements)}
                >
                  <img src={item.icon} alt="" />
                </button>
              ))}
            </div>
          </div>
          <div className="filter-icon-group">
            <span className="filter-label">CLASS</span>
            <div className="icon-options class-options">
              {CLASSES.map((item) => (
                <button
                  key={item.name}
                  title={item.name}
                  aria-label={`Filter by ${item.name}`}
                  aria-pressed={classes.includes(item.name)}
                  className={classes.includes(item.name) ? 'is-active' : ''}
                  onClick={() => toggleFilter(item.name, classes, setClasses)}
                >
                  <img src={item.icon} alt="" />
                </button>
              ))}
            </div>
          </div>
          <button className="button button-quiet reset-button" onClick={resetFilters}>
            <RotateCcw size={14} /> Reset filters
          </button>
        </div>
        <div className="filter-summary"><SlidersHorizontal size={13} /> {visibleCharacters.length} characters</div>
      </section>

      {error && !loading && <div className="error-banner">{error}</div>}
      {loading ? (
        <div className="loading-state"><span className="spinner" /> Loading tier data…</div>
      ) : (
        <section className="tier-board" aria-label="Ranked characters">
          {TIERS.map((tier) => {
            const tierCharacters = visibleCharacters.filter(
              (character) => ratingsByCharacter.get(String(normalizeId(character))) === tier,
            )
            return (
              <div className="tier-row" key={tier}>
                <div className={`tier-row-label tier-row-${tier.toLowerCase()}`}>
                  <strong>{tier}</strong>
                  <span>TIER</span>
                </div>
                <div className="tier-row-content">
                  {tierCharacters.length ? tierCharacters.map((character) => (
                    <CharacterCard key={normalizeId(character)} character={character} tier={tier} />
                  )) : <span className="empty-tier">No characters ranked here</span>}
                </div>
              </div>
            )
          })}
          {unrankedCharacters.length > 0 && (
            <div className="tier-row" key="unranked">
              <div className="tier-row-label tier-row-unranked"><strong>—</strong><span>NEW</span></div>
              <div className="tier-row-content">
                {unrankedCharacters.map((character) => (
                  <CharacterCard key={normalizeId(character)} character={character} tier="Unranked" />
                ))}
              </div>
            </div>
          )}
          {!visibleCharacters.length && (
            <div className="empty-board">
              <Search size={24} />
              <strong>No characters match these filters</strong>
              <button className="button button-quiet" onClick={resetFilters}>Clear filters</button>
            </div>
          )}
        </section>
      )}
      <p className="tier-footnote">Rankings reflect the current community and are updated by our admin team.</p>
    </section>
  )
}
