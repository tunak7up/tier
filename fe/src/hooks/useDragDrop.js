import { useEffect, useRef, useState } from 'react'
import { normalizeId, ratingMatchesCategory, TIERS } from '../constants'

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
  const dragPointer = useRef(null)

  useEffect(() => {
    if (!draggedData) return undefined

    let frameId
    let active = true
    const edgeSize = 72

    function updatePointer(event) {
      dragPointer.current = {
        x: event.clientX,
        y: event.clientY,
        board: event.target instanceof Element
          ? event.target.closest('.tier-board-scroll')
          : null,
      }
      if (!frameId) frameId = requestAnimationFrame(scrollAtPointer)
    }

    function scrollAtPointer() {
      frameId = null
      if (!active || !dragPointer.current) return

      const { x, y, board } = dragPointer.current
      const viewportHeight = window.innerHeight
      let scrollY = 0
      if (y < edgeSize) {
        scrollY = -Math.ceil((edgeSize - y) / 4)
      } else if (y > viewportHeight - edgeSize) {
        scrollY = Math.ceil((y - (viewportHeight - edgeSize)) / 4)
      }
      let moved = false
      if (scrollY) {
        const previousScrollY = window.scrollY
        window.scrollBy(0, scrollY)
        moved = window.scrollY !== previousScrollY
      }

      if (board) {
        const bounds = board.getBoundingClientRect()
        let scrollX = 0
        if (x < bounds.left + edgeSize) {
          scrollX = -Math.ceil((bounds.left + edgeSize - x) / 4)
        } else if (x > bounds.right - edgeSize) {
          scrollX = Math.ceil((x - (bounds.right - edgeSize)) / 4)
        }
        if (scrollX) {
          const previousScrollX = board.scrollLeft
          board.scrollLeft += scrollX
          moved ||= board.scrollLeft !== previousScrollX
        }
      }

      if (moved) frameId = requestAnimationFrame(scrollAtPointer)
    }

    function stopScroll() {
      dragPointer.current = null
      if (frameId) cancelAnimationFrame(frameId)
      frameId = null
    }

    window.addEventListener('dragover', updatePointer)
    window.addEventListener('dragend', stopScroll)
    window.addEventListener('drop', stopScroll)
    return () => {
      active = false
      window.removeEventListener('dragover', updatePointer)
      window.removeEventListener('dragend', stopScroll)
      window.removeEventListener('drop', stopScroll)
      if (frameId) cancelAnimationFrame(frameId)
      dragPointer.current = null
    }
  }, [draggedData])

  // Derived: which character is currently being dragged (for fading it)
  const draggedCharId = draggedData ? String(normalizeId(draggedData.character)) : null

  function handleDragStart(event, character, fromTier, category) {
    if (!isEditMode) return
    const charId = String(normalizeId(character))
    event.dataTransfer.setData('application/json', JSON.stringify({
      characterId: charId,
      fromTier,
      categoryId: category?.id ?? null,
    }))
    event.dataTransfer.setData('text/plain', charId)
    event.dataTransfer.effectAllowed = 'move'
    setDraggedData({ character, fromTier, category })
  }

  function handleDragEnd() {
    setDraggedData(null)
    setDragOverTier(null)
  }

  function handleDragOver(event, tier, category) {
    if (!isEditMode) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
    const targetKey = `${category.id}:${tier}`
    if (dragOverTier !== targetKey) setDragOverTier(targetKey)
  }

  function handleDragLeave(event, tier, category) {
    if (event.currentTarget.contains(event.relatedTarget)) return
    if (dragOverTier === `${category.id}:${tier}`) setDragOverTier(null)
  }

  function handleDrop(event, targetTier, category) {
    event.preventDefault()
    setDragOverTier(null)
    if (!isEditMode || savingMove) return

    let charId = null
    let fromTier = draggedData?.fromTier
    let fromCategory = draggedData?.category

    try {
      const rawJson = event.dataTransfer.getData('application/json')
      if (rawJson) {
        const parsed = JSON.parse(rawJson)
        charId = parsed.characterId
        fromTier = parsed.fromTier
        fromCategory = (draggedData?.category?.id ?? null) === parsed.categoryId
          ? draggedData.category
          : fromCategory
      }
    } catch {
      charId = event.dataTransfer.getData('text/plain')
    }

    if (!charId && draggedData?.character) {
      charId = String(normalizeId(draggedData.character))
    }

    if (!charId) return

    const character = characters.find((c) => String(normalizeId(c)) === String(charId))
    if (!character || (fromCategory && fromCategory.id !== category.id) || fromTier === targetTier) return
    if (fromTier === 'Unranked') {
      const currentRating = (ratingsByList[selectedListId] ?? []).some(
        (rating) => String(readField(rating, 'characterId')) === String(charId)
          && ratingMatchesCategory(rating, category),
      )
      if (currentRating) return
    }

    const move = {
      character,
      fromTier: fromTier || 'Unranked',
      toTier: targetTier,
      category,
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
    const { character, fromTier, toTier, category, reason } = move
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
      (rating) => String(readField(rating, 'characterId')) === characterId
        && ratingMatchesCategory(rating, category),
    )

    const basePath = `/api/tierlist/${selectedListId}/character/${characterId}`
    const path = existingRating
      ? `${basePath}?${category.field}=${category.value}`
      : basePath
    const body = JSON.stringify({
      tier: targetTierIndex,
      reason: reason.trim() || null,
      ...(existingRating ? {} : { [category.field]: category.value }),
    })

    try {
      const result = await apiRequest(path, {
        method: existingRating ? 'PATCH' : 'POST',
        token: session.token,
        body,
      })

      setRatingsByList((current) => {
        const filtered = (current[selectedListId] ?? []).filter(
          (rating) => String(readField(rating, 'characterId')) !== characterId
            || !ratingMatchesCategory(rating, category),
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
