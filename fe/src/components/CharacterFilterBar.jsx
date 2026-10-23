import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react'
import { CLASSES, ELEMENTS } from '../constants'

/**
 * Filter bar for search, rarity, element and class.
 *
 * Props:
 *   search, setSearch
 *   rarity, setRarity
 *   elements, setElements
 *   classes, setClasses
 *   onReset          – () => void   resets all filters
 *   visibleCount     – number shown in the summary line
 */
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
}) {
  function toggleFilter(value, current, setter) {
    setter(
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value],
    )
  }

  return (
    <section className="filter-panel" aria-label="Character filters">
      <div className="filter-main-row">
        <label className="search-field">
          <Search size={18} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search characters..."
            aria-label="Search characters"
          />
          {search && (
            <button onClick={() => setSearch('')} aria-label="Clear search">×</button>
          )}
        </label>

        <div className="filter-block">
          <span className="filter-label">RARITY</span>
          <div className="rarity-options">
            <button
              className={!rarity ? 'is-active' : ''}
              onClick={() => setRarity('')}
            >
              ALL
            </button>
            {[3, 4, 5].map((value) => (
              <button
                key={value}
                className={rarity === String(value) ? 'is-active' : ''}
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

        <button className="button button-quiet reset-button" onClick={onReset}>
          <RotateCcw size={14} /> Reset filters
        </button>
      </div>

      <div className="filter-summary">
        <SlidersHorizontal size={13} /> {visibleCount} characters
      </div>
    </section>
  )
}
