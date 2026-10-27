import { useEffect, useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { apiRequest } from '../api'
import CharacterFilterBar from '../components/CharacterFilterBar'
import CharacterImage from '../components/CharacterImage'
import {
  CLASSES,
  ELEMENTS,
  classLabel,
  elementLabel,
  normalizeId,
  normalizeListName,
  tierLabel,
} from '../constants'
import { readField } from '../utils/formatters'

const TIER_COLUMNS = [
  { key: 'arena', label: 'Arena' },
  { key: 'pve', label: 'PvE' },
  { key: 'guildwar', label: 'GW' },
]

function normalizedListName(list) {
  return normalizeListName(list).toLowerCase().replace(/[^a-z]/g, '')
}

function findTierRating(character, tierListId) {
  const ratings = readField(character, 'tierRatings') ?? []
  const rating = ratings.find(
    (item) => String(readField(item, 'tierListId')) === String(tierListId),
  )
  return rating ? tierLabel(readField(rating, 'tier')) : '—'
}

export default function CharactersPage() {
  const location = useLocation()
  const [characters, setCharacters] = useState([])
  const [tierLists, setTierLists] = useState([])
  const [search, setSearch] = useState('')
  const [rarity, setRarity] = useState('')
  const [elements, setElements] = useState([])
  const [classes, setClasses] = useState([])
  const [sort, setSort] = useState({ key: '', direction: 'asc' })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([
      apiRequest('/api/character'),
      apiRequest('/api/tierlist'),
    ])
      .then(([characterList, lists]) => {
        if (!active) return
        setCharacters(characterList)
        setTierLists(lists)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  const categoryLists = Object.fromEntries(
    TIER_COLUMNS.map(({ key }) => [
      key,
      tierLists.find((list) => {
        const normalized = normalizedListName(list)
        return normalized === key
          || (key === 'arena' && normalized === 'pvp')
          || (key === 'guildwar' && normalized === 'guildwars')
      }),
    ]),
  )

  const visibleCharacters = useMemo(
    () => characters.filter((character) => {
      const name = String(readField(character, 'name') ?? '').toLowerCase()
      const characterRarity = String(readField(character, 'rarity') ?? '')
      const element = elementLabel(readField(character, 'element'))
      const characterClass = classLabel(readField(character, 'class'))
      return (
        (!search || name.includes(search.trim().toLowerCase()))
        && (!rarity || characterRarity === rarity)
        && (!elements.length || elements.includes(element))
        && (!classes.length || classes.includes(characterClass))
      )
    }),
    [characters, search, rarity, elements, classes],
  )

  const sortedCharacters = useMemo(() => {
    if (!sort.key) return visibleCharacters

    const tierOrder = { S: 0, A: 1, B: 2, C: 3, D: 4, '—': 5 }
    const valueFor = (character) => {
      switch (sort.key) {
        case 'name':
          return String(readField(character, 'name') ?? '')
        case 'avatar':
          return readField(character, 'imageUrl') ? 1 : 0
        case 'rarity':
          return Number(readField(character, 'rarity')) || 0
        case 'attribute':
          return elementLabel(readField(character, 'element'))
        case 'class':
          return classLabel(readField(character, 'class'))
        default: {
          const list = categoryLists[sort.key]
          const tier = list
            ? findTierRating(character, normalizeId(list))
            : '—'
          return tierOrder[tier] ?? tierOrder['—']
        }
      }
    }
    const direction = sort.direction === 'asc' ? 1 : -1

    return [...visibleCharacters].sort((left, right) => {
      const leftValue = valueFor(left)
      const rightValue = valueFor(right)
      const comparison = typeof leftValue === 'string'
        ? leftValue.localeCompare(rightValue, undefined, { numeric: true, sensitivity: 'base' })
        : leftValue - rightValue
      return comparison * direction
    })
  }, [visibleCharacters, sort, categoryLists])

  function handleSort(key) {
    setSort((current) => ({
      key,
      direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc',
    }))
  }

  function renderSortHeader(key, label) {
    const isActive = sort.key === key
    const SortIcon = !isActive
      ? ArrowUpDown
      : sort.direction === 'asc'
        ? ArrowUp
        : ArrowDown
    return (
      <th
        key={key}
        scope="col"
        aria-sort={isActive ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'}
      >
        <button
          type="button"
          className={`character-table-sort ${isActive ? 'is-active' : ''}`}
          onClick={() => handleSort(key)}
          aria-label={`Sort by ${label}${isActive ? `, ${sort.direction}ending` : ''}`}
        >
          {label}
          <SortIcon size={13} aria-hidden="true" />
        </button>
      </th>
    )
  }

  function resetFilters() {
    setSearch('')
    setRarity('')
    setElements([])
    setClasses([])
  }

  return (
    <section className="characters-page">
      <div className="page-heading">
        <div>
          <h1>Characters</h1>
          <p className="page-subtitle">Browse character details and tier ratings.</p>
        </div>
      </div>

      {location.state?.notice && (
        <div
          className={location.state.noticeIsError ? 'form-error' : 'form-success'}
          role={location.state.noticeIsError ? 'alert' : 'status'}
        >
          {location.state.notice}
        </div>
      )}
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

      {error && <div className="error-banner" role="alert">{error}</div>}
      {loading ? (
        <div className="loading-state"><span className="spinner" /> Loading characters…</div>
      ) : visibleCharacters.length ? (
        <div className="character-table-scroll">
          <table className="character-table">
            <thead>
              <tr>
                {renderSortHeader('name', 'Name')}
                {renderSortHeader('avatar', 'Avatar')}
                {renderSortHeader('rarity', 'Star')}
                {renderSortHeader('attribute', 'Attribute')}
                {renderSortHeader('class', 'Class')}
                {TIER_COLUMNS.map(({ key, label }) => (
                  renderSortHeader(key, label)
                ))}
              </tr>
            </thead>
            <tbody>
              {sortedCharacters.map((character, index) => {
                const id = normalizeId(character)
                const name = readField(character, 'name') || 'Unknown character'
                const rarity = readField(character, 'rarity')
                const element = elementLabel(readField(character, 'element'))
                const elementIcon = ELEMENTS.find((item) => item.name === element)?.icon
                const characterClass = classLabel(readField(character, 'class'))
                const classIcon = CLASSES.find((item) => item.name === characterClass)?.icon

                return (
                  <tr key={id ?? `${name}-${index}`}>
                    <td><Link className="character-table-name" to={`/characters/${id}`}>{name}</Link></td>
                    <td>
                      <Link className="character-table-avatar" to={`/characters/${id}`} aria-label={`View ${name}`}>
                        <CharacterImage character={character} className="character-table-portrait" />
                      </Link>
                    </td>
                    <td>{rarity ? <span className="character-table-rarity">{rarity}★</span> : '—'}</td>
                    <td>
                      <span className="character-table-attribute">
                        {elementIcon && <img src={elementIcon} alt="" />}
                        {element}
                      </span>
                    </td>
                    <td>
                      <span className="character-table-class">
                        {classIcon && <img src={classIcon} alt="" />}
                        {characterClass}
                      </span>
                    </td>
                    {TIER_COLUMNS.map(({ key }) => {
                      const list = categoryLists[key]
                      const tier = list
                        ? findTierRating(character, normalizeId(list))
                        : '—'
                      return (
                        <td key={key}>
                          <span className={`character-tier-badge ${tier === '—' ? 'tier-unranked' : `tier-${tier.toLowerCase()}`}`}>
                            {tier}
                          </span>
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        !error && <p className="empty-hint">{characters.length ? 'No characters match these filters.' : 'No characters are available.'}</p>
      )}
    </section>
  )
}
