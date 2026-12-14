import { ArrowDown, ArrowUp, RotateCcw, Search, SlidersHorizontal } from 'lucide-react'
import { CLASSES, ELEMENTS } from '../constants'

export default function CharacterFilterBar({
  search,
  setSearch,
  rarity,
  setRarity,
  elements,
  setElements,
  classes,
  setClasses,
  onReset,
  visibleCount,
  showCharacterFilters = true,
  showRarityFilter = showCharacterFilters,
  showElementFilter = showCharacterFilters,
  showClassFilter = showCharacterFilters,
  teamType,
  setTeamType,
  sortOrder,
  onToggleSortOrder,
  filterLabel = 'Character filters',
  searchLabel = 'Search characters',
  searchPlaceholder = 'Search characters...',
  summaryLabel = 'characters',
}) {
  const TeamSortIcon = sortOrder === 'oldest' ? ArrowUp : ArrowDown

  function toggleFilter(value, current, setter) {
    setter(
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value],
    )
  }

  return (
    <section
      className={`filter-panel ${setTeamType ? 'has-team-type-filter' : ''}`}
      aria-label={filterLabel}
    >
      <div className="filter-main-row">
        <label className="search-field">
          <Search size={18} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchLabel}
          />
          {search && (
            <button type="button" onClick={() => setSearch('')} aria-label="Clear search">×</button>
          )}
        </label>

        {showRarityFilter && (
          <div className="filter-block">
            <span className="filter-label">RARITY</span>
            <div className="rarity-options">
              <button
                type="button"
                className={!rarity ? 'is-active' : ''}
                onClick={() => setRarity('')}
              >
                ALL
              </button>
              {[3, 4, 5].map((value) => (
                <button
                  type="button"
                  key={value}
                  className={rarity === String(value) ? 'is-active' : ''}
                  onClick={() => setRarity(rarity === String(value) ? '' : String(value))}
                >
                  {value}<span>★</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {(showElementFilter || showClassFilter || setTeamType) && (
        <div className="filter-secondary-row">
          {showElementFilter && (
            <div className="filter-icon-group">
              <span className="filter-label">ELEMENT</span>
              <div className="icon-options">
                {ELEMENTS.map((item) => (
                  <button
                    type="button"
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
          )}
          {showClassFilter && (
            <div className="filter-icon-group">
              <span className="filter-label">CLASS</span>
              <div className="icon-options class-options">
                {CLASSES.map((item) => (
                  <button
                    type="button"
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
          )}

          {setTeamType && (
            <div className="filter-icon-group team-filter-group">
              <span className="filter-label">TEAM TYPE</span>
              <div className="icon-options team-type-options">
                <button
                  type="button"
                  aria-pressed={teamType === 'all'}
                  className={teamType === 'all' ? 'is-active' : ''}
                  onClick={() => setTeamType('all')}
                >
                  All
                </button>
                <button
                  type="button"
                  title="Offense"
                  aria-label="Filter by Offense"
                  aria-pressed={teamType === 'offense'}
                  className={teamType === 'offense' ? 'is-active' : ''}
                  onClick={() => setTeamType((current) => current === 'offense' ? 'all' : 'offense')}
                >
                  <img src="/Team/attack.png" alt="" />
                  <span>Offense</span>
                </button>
                <button
                  type="button"
                  title="Defense"
                  aria-label="Filter by Defense"
                  aria-pressed={teamType === 'defense'}
                  className={teamType === 'defense' ? 'is-active' : ''}
                  onClick={() => setTeamType((current) => current === 'defense' ? 'all' : 'defense')}
                >
                  <img src="/Team/defense.png" alt="" />
                  <span>Defense</span>
                </button>
              </div>
            </div>
          )}

          {onToggleSortOrder && (
            <button
              type="button"
              className="button button-quiet team-sort-button"
              onClick={onToggleSortOrder}
              title={`Sort by ${sortOrder === 'oldest' ? 'oldest' : 'latest'} updates`}
              aria-label={`Sort by ${sortOrder === 'oldest' ? 'oldest' : 'latest'} updates`}
            >
              <TeamSortIcon size={14} />
              <span className="team-sort-label team-sort-label-desktop">
                {sortOrder === 'oldest' ? 'Oldest' : 'Latest'}
              </span>
              <span className="team-sort-label team-sort-label-mobile">
                {sortOrder === 'oldest' ? 'Old' : 'New'}
              </span>
            </button>
          )}

          <button type="button" className="button button-quiet reset-button" onClick={onReset}>
            <RotateCcw size={14} />
            <span className="reset-button-label">Reset filters</span>
          </button>
        </div>
      )}

      {visibleCount != null && (
        <div className="filter-summary">
          <SlidersHorizontal size={13} /> {visibleCount} {summaryLabel}
        </div>
      )}
    </section>
  )
}
