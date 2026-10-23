import CharacterCard from './CharacterCard'
import { normalizeId } from '../constants'

export default function TierRow({
  tier,
  characters,
  isEditMode = false,
  isTargetHover = false,
  draggedCharId = null,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDragLeave,
  onDrop,
  isUnranked = false,
}) {
  if (isUnranked) {
    return (
      <div className="tier-row tier-row-unranked-container">
        <div className="tier-row-label tier-row-unranked">
          <strong>—</strong>
          <span>NEW</span>
        </div>
        <div className="tier-row-content">
          {characters.map((character) => {
            const charId = String(normalizeId(character))
            const isDragging = draggedCharId === charId
            return (
              <CharacterCard
                key={charId}
                character={character}
                tier="Unranked"
                isDraggable={isEditMode}
                onDragStart={onDragStart}
                onDragEnd={onDragEnd}
                isDragging={isDragging}
              />
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div
      className={`tier-row ${isTargetHover ? 'tier-drop-hover' : ''}`}
      onDragOver={(e) => onDragOver?.(e, tier)}
      onDragLeave={(e) => onDragLeave?.(e, tier)}
      onDrop={(e) => onDrop?.(e, tier)}
    >
      <div className={`tier-row-label tier-row-${tier.toLowerCase()}`}>
        <strong>{tier}</strong>
        <span>TIER</span>
      </div>
      <div className="tier-row-content">
        {characters.length ? (
          characters.map((character) => {
            const charId = String(normalizeId(character))
            const isDragging = draggedCharId === charId
            return (
              <CharacterCard
                key={charId}
                character={character}
                tier={tier}
                isDraggable={isEditMode}
                onDragStart={onDragStart}
                onDragEnd={onDragEnd}
                isDragging={isDragging}
              />
            )
          })
        ) : (
          <span className="empty-tier">
            {isEditMode ? `Drop characters here to rank in ${tier} Tier` : 'No characters ranked here'}
          </span>
        )}
      </div>
    </div>
  )
}
