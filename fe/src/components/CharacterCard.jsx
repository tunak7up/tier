import { useRef } from 'react'
import { LoaderCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import CharacterImage from './CharacterImage'
import { CLASSES, ELEMENTS, characterPath, classLabel, elementLabel } from '../constants'
import { readField } from '../utils/formatters'

export default function CharacterCard({
  character,
  tier,
  isDraggable = false,
  onDragStart,
  onDragEnd,
  isDragging = false,
  isDeleting = false,
}) {
  const didDragRef = useRef(false)
  const name = readField(character, 'name') || 'Unknown character'
  const rarity = readField(character, 'rarity')
  const characterClass = classLabel(readField(character, 'class'))
  const classIcon = CLASSES.find((item) => item.name === characterClass)?.icon
  const element = elementLabel(readField(character, 'element'))
  const elementIcon = ELEMENTS.find((item) => item.name === element)?.icon
  const canDrag = isDraggable && !isDeleting

  return (
    <div
      className={`character-card-wrapper ${canDrag ? 'is-draggable' : ''} ${isDragging ? 'is-dragging' : ''} ${isDeleting ? 'is-deleting' : ''}`}
      draggable={canDrag}
      onMouseDown={() => {
        didDragRef.current = false
      }}
      onDragStart={(e) => {
        if (!canDrag) return
        didDragRef.current = true
        onDragStart?.(e, character, tier)
      }}
      onDragEnd={(e) => {
        onDragEnd?.(e)
        setTimeout(() => {
          didDragRef.current = false
        }, 0)
      }}
    >
      <Link
        to={characterPath(character)}
        state={{ fromTierList: true }}
        draggable={canDrag ? false : undefined}
        onClick={(e) => {
          if (isDeleting || didDragRef.current) {
            e.preventDefault()
          }
        }}
        className="character-card"
        title={
          isDeleting
            ? `Deleting ${name}…`
            : isDraggable
              ? `Click to view ${name} · Drag to move`
              : `${name} · ${tier}`
        }
      >
        <div className="character-card-image">
          <CharacterImage character={character} className="character-portrait" />
          {classIcon && <img className="character-class-icon" src={classIcon} alt={characterClass} />}
          {elementIcon && <img className="character-element" src={elementIcon} alt={element} />}
          {rarity && (
            <span className="character-card-rarity" aria-label={`${rarity} stars`}>
              <span className="character-card-rarity-value">{rarity}</span>
              <span className="character-card-rarity-star" aria-hidden="true">★</span>
            </span>
          )}
          {isDeleting && (
            <div className="character-deleting-overlay" role="status" aria-live="polite">
              <LoaderCircle size={18} className="spin" />
              <span>Deleting…</span>
            </div>
          )}
        </div>
        <span className="character-card-name">{name}</span>
      </Link>
    </div>
  )
}
