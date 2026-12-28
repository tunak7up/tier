import { useEffect, useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { apiRequest } from '../api'
import CharacterFilterBar from '../components/CharacterFilterBar'
import CharacterImage from '../components/CharacterImage'
import {
  CLASSES,
  ELEMENTS,
  characterPath,
  classLabel,
  elementLabel,
  normalizeId,
  normalizeListName,
  TIER_LISTS,
  TIERS,
  tierDisplayLabel,
  tierLabel,
} from '../constants'
import { readField } from '../utils/formatters'

function findHighestTier(character, tierListId) {
  const ratings = readField(character, 'tierRatings') ?? []
  const tiers = ratings
    .filter((rating) => String(readField(rating, 'tierListId')) === String(tierListId))
    .map((rating) => tierLabel(readField(rating, 'tier')))
    .filter((tier) => TIERS.includes(tier))
  return tiers.sort((left, right) => TIERS.indexOf(left) - TIERS.indexOf(right))[0] ?? '—'
}

function truncateCharacterName(name) {
  const characters = Array.from(name)
  return characters.length > 16 ? `${characters.slice(0, 16).join('')}...` : name
}

function characterTierListLabel(list) {
  const name = normalizeListName(list)
  return {
    'Arena Offense': 'Arena.Off',
    'Arena Defense': 'Arena.Def',
    'Guild War Offense': 'GW.Off',
    'Guild War Defense': 'GW.Def',
  }[name] ?? name
}

export default function CharactersPage() {
  const location = useLocation()
  const [characters, setCharacters] = useState([])
  const tierLists = TIER_LISTS
  const [search, setSearch] = useState('')
  const [rarity, setRarity] = useState('')
  const [elements, setElements] = useState([])
  const [classes, setClasses] = useState([])
  const [sort, setSort] = useState({ key: '', direction: 'asc' })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiRequest('/api/character')
      .then((characterList) => {
        if (!active) return
        setCharacters(characterList)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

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
          const tierListId = sort.key.replace('tier-', '')
          const tier = findHighestTier(character, tierListId)
          return tier === '—' ? Number.POSITIVE_INFINITY : TIERS.indexOf(tier)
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
  }, [visibleCharacters, sort])

  function handleSort(key) {
    setSort((current) => ({
      key,
      direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc',
    }))
  }

  function renderSortHeader(key, label, accessibleLabel = label) {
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
          aria-label={`Sort by ${accessibleLabel}${isActive ? `, ${sort.direction}ending` : ''}`}
          title={accessibleLabel !== label ? accessibleLabel : undefined}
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
                {tierLists.map((list) => (
                  renderSortHeader(
                    `tier-${normalizeId(list)}`,
                    characterTierListLabel(list),
                    normalizeListName(list),
                  )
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
                    <td>
                      <Link
                        className="character-table-name"
                        to={characterPath(character)}
                        title={name}
                        aria-label={name}
                      >
                        {truncateCharacterName(name)}
                      </Link>
                    </td>
                    <td>
                      <Link className="character-table-avatar" to={characterPath(character)} aria-label={`View ${name}`}>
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
                    {tierLists.map((list) => {
                      const tier = findHighestTier(character, normalizeId(list))
                      return (
                        <td key={normalizeId(list)}>
                          <span className={`character-tier-badge ${tier === '—' ? 'tier-unranked' : `tier-${tier.toLowerCase()}`}`}>
                            {tier === '—' ? tier : tierDisplayLabel(tier)}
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
