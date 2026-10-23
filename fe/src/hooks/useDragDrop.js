import { useState } from 'react'
import { normalizeId, TIERS } from '../constants'

function readField(record, camel, pascal = camel[0].toUpperCase() + camel.slice(1)) {
  return record?.[camel] ?? record?.[pascal]
}

/**
 * Manages all drag-and-drop state and event handlers for the tier board edit mode.
 * Also handles the API call that persists a tier movement.
 */
export function useDragDrop({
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
}) {
  const [draggedData, setDraggedData] = useState(null)
  const [dragOverTier, setDragOverTier] = useState(null)
  const [pendingMove, setPendingMove] = useState(null)
  const [savingMove, setSavingMove] = useState(false)

  // Derived: which character is currently being dragged (for fading it)
  const draggedCharId = draggedData ? String(normalizeId(draggedData.character)) : null

  function handleDragStart(event, character, fromTier) {
    if (!isEditMode) return
    const charId = String(normalizeId(character))
    event.dataTransfer.setData('application/json', JSON.stringify({ characterId: charId, fromTier }))
    event.dataTransfer.setData('text/plain', charId)
    event.dataTransfer.effectAllowed = 'move'
    setDraggedData({ character, fromTier })
  }

  function handleDragEnd() {
    setDraggedData(null)
    setDragOverTier(null)
  }

  function handleDragOver(event, tier) {
    if (!isEditMode) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
    if (dragOverTier !== tier) setDragOverTier(tier)
  }

  function handleDragLeave(event, tier) {
    if (event.currentTarget.contains(event.relatedTarget)) return
    if (dragOverTier === tier) setDragOverTier(null)
  }

  function handleDrop(event, targetTier) {
    event.preventDefault()
    setDragOverTier(null)
    if (!isEditMode || savingMove) return

    let charId = null
    let fromTier = draggedData?.fromTier

    try {
      const rawJson = event.dataTransfer.getData('application/json')
      if (rawJson) {
        const parsed = JSON.parse(rawJson)
        charId = parsed.characterId
        fromTier = parsed.fromTier
      }
    } catch {
      charId = event.dataTransfer.getData('text/plain')
    }

    if (!charId && draggedData?.character) {
      charId = String(normalizeId(draggedData.character))
    }

    if (!charId) return

    const character = characters.find((c) => String(normalizeId(c)) === String(charId))
    if (!character || fromTier === targetTier) return

    const move = {
      character,
      fromTier: fromTier || 'Unranked',
      toTier: targetTier,
      reason: '',
    }
    if (showReasonPrompt) {
      setPendingMove(move)
    } else {
      saveMove(move)
    }
  }

  async function saveMove(move) {
    if (savingMove || !session?.token) return
    const { character, fromTier, toTier, reason } = move
    const characterId = String(normalizeId(character))
    const targetTierIndex = TIERS.indexOf(toTier)

    if (targetTierIndex === -1) {
      setError('Invalid tier specified.')
      return
    }

    setSavingMove(true)
    setError('')

    const currentRatings = ratingsByList[selectedListId] ?? []
    const existingRating = currentRatings.find(
      (r) => String(readField(r, 'characterId')) === characterId,
    )

    const path = `/api/tierlist/${selectedListId}/character/${characterId}`
    const body = JSON.stringify({ tier: targetTierIndex, reason: reason.trim() || null })

    try {
      const result = await apiRequest(path, {
        method: existingRating ? 'PATCH' : 'POST',
        token: session.token,
        body,
      })

      setRatingsByList((current) => {
        const filtered = (current[selectedListId] ?? []).filter(
          (r) => String(readField(r, 'characterId')) !== characterId,
        )
        return { ...current, [selectedListId]: [...filtered, result] }
      })

      refreshLogs()

      const name = readField(character, 'name') || 'Character'
      setNotice(`Successfully moved ${name} from ${fromTier} to ${toTier} Tier!`)
      setTimeout(() => setNotice(''), 4500)
      setPendingMove(null)
    } catch (requestError) {
      setError(requestError.message || 'Failed to update character tier.')
    } finally {
      setSavingMove(false)
    }
  }

  async function handleConfirmMove(event) {
    if (event) event.preventDefault()
    if (!pendingMove) return
    await saveMove(pendingMove)
  }

  return {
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
  }
}
