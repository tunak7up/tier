import { GripVertical } from 'lucide-react'
import { Link } from 'react-router-dom'
import CharacterImage from './CharacterImage'
import { CLASSES, ELEMENTS, classLabel, elementLabel, normalizeId } from '../constants'
import { readField } from '../utils/formatters'

export default function CharacterCard({
  character,
  tier,
  isDraggable = false,
  onDragStart,
  onDragEnd,
  isDragging = false,
}) {
  const id = normalizeId(character)
  const name = readField(character, 'name') || 'Unknown character'
  const rarity = readField(character, 'rarity')
  const characterClass = classLabel(readField(character, 'class'))
  const classIcon = CLASSES.find((item) => item.name === characterClass)?.icon
  const element = elementLabel(readField(character, 'element'))
  const elementIcon = ELEMENTS.find((item) => item.name === element)?.icon

  return (
    <div
      className={`character-card-wrapper ${isDraggable ? 'is-draggable' : ''} ${isDragging ? 'is-dragging' : ''}`}
      draggable={isDraggable}
      onDragStart={(e) => onDragStart?.(e, character, tier)}
      onDragEnd={onDragEnd}
    >
      <Link
        to={isDraggable ? '#' : `/characters/${id}`}
        onClick={(e) => {
          if (isDraggable) e.preventDefault()
        }}
        className="character-card"
        title={isDraggable ? `Drag to move ${name}` : `${name} · ${tier}`}
      >
        <div className="character-card-image">
          <CharacterImage character={character} className="character-portrait" />
          {classIcon && <img className="character-class-icon" src={classIcon} alt={characterClass} />}
          {elementIcon && <img className="character-element" src={elementIcon} alt={element} />}
          {rarity && <span className="character-card-rarity">{rarity}★</span>}
          {isDraggable && (
            <span className="drag-indicator-badge" title="Drag to reorder tier">
              <GripVertical size={13} />
            </span>
          )}
        </div>
        <span className="character-card-name">{name}</span>
      </Link>
    </div>
  )
}
