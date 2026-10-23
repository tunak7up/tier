import { Search } from 'lucide-react'
import CharacterCard from './CharacterCard'
import { normalizeId, TIERS } from '../constants'

/**
 * Renders the full S/A/B/C/D + Unranked tier board.
 *
 * Props:
 *   visibleCharacters   – filtered character array
 *   ratingsByCharacter  – Map<characterId, tierLabel>
 *   isEditMode          – boolean
 *   draggedCharId       – string | null
 *   dragOverTier        – string | null
 *   onDragStart, onDragEnd, onDragOver, onDragLeave, onDrop
 *   onResetFilters      – called when "Clear filters" is clicked
 */
export default function TierBoard({
  visibleCharacters,
  ratingsByCharacter,
  isEditMode,
  draggedCharId,
  dragOverTier,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDragLeave,
  onDrop,
  onResetFilters,
}) {
  const unrankedCharacters = visibleCharacters.filter(
    (character) => !ratingsByCharacter.has(String(normalizeId(character))),
  )

  return (
    <section
      className={`tier-board ${isEditMode ? 'tier-board-editing' : ''}`}
      aria-label="Ranked characters"
    >
      {/* S → D tier rows */}
      {TIERS.map((tier) => {
        const tierCharacters = visibleCharacters.filter(
          (character) => ratingsByCharacter.get(String(normalizeId(character))) === tier,
        )
        const isTargetHover = isEditMode && dragOverTier === tier

        return (
          <div
            key={tier}
            className={`tier-row ${isTargetHover ? 'tier-drop-hover' : ''}`}
            onDragOver={(e) => onDragOver(e, tier)}
            onDragLeave={(e) => onDragLeave(e, tier)}
            onDrop={(e) => onDrop(e, tier)}
          >
            <div className={`tier-row-label tier-row-${tier.toLowerCase()}`}>
              <strong>{tier}</strong>
              <span>TIER</span>
            </div>
            <div className="tier-row-content">
              {tierCharacters.length ? (
                tierCharacters.map((character) => {
                  const charId = String(normalizeId(character))
                  return (
                    <CharacterCard
                      key={charId}
                      character={character}
                      tier={tier}
                      isDraggable={isEditMode}
                      onDragStart={onDragStart}
                      onDragEnd={onDragEnd}
                      isDragging={draggedCharId === charId}
                    />
                  )
                })
              ) : (
                <span className="empty-tier">
                  {isEditMode
                    ? `Drop characters here to rank in ${tier} Tier`
                    : 'No characters ranked here'}
                </span>
              )}
            </div>
          </div>
        )
      })}

      {/* Unranked row */}
      {unrankedCharacters.length > 0 && (
        <div className="tier-row tier-row-unranked-container">
          <div className="tier-row-label tier-row-unranked">
            <strong>—</strong>
            <span>NEW</span>
          </div>
          <div className="tier-row-content">
            {unrankedCharacters.map((character) => {
              const charId = String(normalizeId(character))
              return (
                <CharacterCard
                  key={charId}
                  character={character}
                  tier="Unranked"
                  isDraggable={isEditMode}
                  onDragStart={onDragStart}
                  onDragEnd={onDragEnd}
                  isDragging={draggedCharId === charId}
                />
              )
            })}
          </div>
        </div>
      )}

      {/* Empty search state */}
      {!visibleCharacters.length && (
        <div className="empty-board">
          <Search size={24} />
          <strong>No characters match these filters</strong>
          <button className="button button-quiet" onClick={onResetFilters}>
            Clear filters
          </button>
        </div>
      )}
    </section>
  )
}
