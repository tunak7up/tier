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
  const [deletingTarget, setDeletingTarget] = useState(null)
  const dragPointer = useRef(null)
  const noticeTimeoutRef = useRef(null)

  useEffect(() => () => {
    if (noticeTimeoutRef.current) clearTimeout(noticeTimeoutRef.current)
  }, [])

  useEffect(() => {
    if (!draggedData) return undefined

    let frameId
    let active = true
    const edgeSize = 72

    function updatePointer(event) {
      const target = event.target instanceof Element ? event.target : null
      dragPointer.current = {
        x: event.clientX,
        y: event.clientY,
        board: target && !target.closest('.tier-delete-dropzone')
          ? target.closest('.tier-board-scroll')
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
    if (!isEditMode || savingMove) return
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
    let fromCategoryId = draggedData?.category?.id ?? null

    try {
      const rawJson = event.dataTransfer.getData('application/json')
      if (rawJson) {
        const parsed = JSON.parse(rawJson)
        charId = parsed.characterId
        fromTier = parsed.fromTier
        fromCategoryId = parsed.categoryId
      }
    } catch {
      charId = event.dataTransfer.getData('text/plain')
    }

    if (!charId && draggedData?.character) {
      charId = String(normalizeId(draggedData.character))
    }

    if (!charId) return

    const character = characters.find((c) => String(normalizeId(c)) === String(charId))
    if (!character) return

    if (fromCategoryId && fromCategoryId !== category.id) {
      if (!event.currentTarget.closest('.tier-board-desktop')) return
      if (!fromCategory || fromCategory.id !== fromCategoryId) return
      const existingTargetRating = (ratingsByList[selectedListId] ?? []).some(
        (rating) => String(readField(rating, 'characterId')) === String(charId)
          && ratingMatchesCategory(rating, category),
      )
      if (existingTargetRating) {
        setError(`${readField(character, 'name') || 'Character'} already has a rating in ${category.name}.`)
        return
      }
      const move = {
        character,
        fromTier: fromTier || 'Unranked',
        toTier: targetTier,
        fromCategory,
        category,
        isCategoryChange: true,
        reason: '',
      }
      if (showReasonPrompt) {
        setPendingMove(move)
      } else {
        changeCategory(move)
      }
      return
    }

    if (fromTier === targetTier) return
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

  function handleDeleteDragOver(event) {
    if (!isEditMode || savingMove) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
    if (dragOverTier !== 'delete') setDragOverTier('delete')
  }

  function handleDeleteDragLeave(event) {
    if (event.currentTarget.contains(event.relatedTarget)) return
    if (dragOverTier === 'delete') setDragOverTier(null)
  }

  async function handleDeleteDrop(event) {
    event.preventDefault()
    setDragOverTier(null)
    if (!isEditMode || savingMove) return

    let charId = null
    let fromCategoryId = draggedData?.category?.id ?? null
    try {
      const rawJson = event.dataTransfer.getData('application/json')
      if (rawJson) {
        const parsed = JSON.parse(rawJson)
        charId = parsed.characterId
        fromCategoryId = parsed.categoryId
      }
    } catch {
      charId = event.dataTransfer.getData('text/plain')
    }

    if (!charId && draggedData?.character) {
      charId = String(normalizeId(draggedData.character))
    }
    const sourceCategory = draggedData?.category
    if (!charId || !fromCategoryId || !sourceCategory) return
    if (!session?.token) {
      setError('You must be logged in as an admin to remove a tier rating.')
      return
    }

    const character = characters.find((item) => String(normalizeId(item)) === String(charId))
    if (!character || sourceCategory.id !== fromCategoryId) return

    const name = readField(character, 'name') || 'Character'
    if (noticeTimeoutRef.current) {
      clearTimeout(noticeTimeoutRef.current)
      noticeTimeoutRef.current = null
    }
    setNotice('')
    setSavingMove(true)
    setDeletingTarget({
      characterId: String(charId),
      categoryId: sourceCategory.id,
      characterName: name,
      categoryName: sourceCategory.name,
    })
    setError('')
    try {
      await apiRequest(
        `/api/tierlist/${selectedListId}/character/${encodeURIComponent(charId)}?${sourceCategory.field}=${sourceCategory.value}`,
        { method: 'DELETE', token: session.token },
      )

      setRatingsByList((current) => ({
        ...current,
        [selectedListId]: (current[selectedListId] ?? []).filter(
          (rating) => String(readField(rating, 'characterId')) !== String(charId)
            || !ratingMatchesCategory(rating, sourceCategory),
        ),
      }))

      setNotice(`Removed ${name} from ${sourceCategory.name}.`)
      noticeTimeoutRef.current = setTimeout(() => {
        setNotice('')
        noticeTimeoutRef.current = null
      }, 4500)
    } catch (requestError) {
      setError(requestError.message || 'Failed to remove the tier rating.')
    } finally {
      setDeletingTarget(null)
      setSavingMove(false)
    }
  }

  async function changeCategory(move) {
    const {
      character,
      fromTier,
      toTier,
      fromCategory,
      category: toCategory,
      reason,
    } = move
    const characterId = String(normalizeId(character))
    const currentRatings = ratingsByList[selectedListId] ?? []
    const existingTargetRating = currentRatings.find(
      (rating) => String(readField(rating, 'characterId')) === characterId
        && ratingMatchesCategory(rating, toCategory),
    )
    if (existingTargetRating) {
      setError(`${readField(character, 'name') || 'Character'} already has a rating in ${toCategory.name}.`)
      return
    }

    const oldTierIndex = TIERS.indexOf(fromTier)
    const targetTierIndex = TIERS.indexOf(toTier)
    if (oldTierIndex === -1 || targetTierIndex === -1) {
      setError('Invalid source or destination tier specified.')
      return
    }
    if (!session?.token) {
      setError('You must be logged in as an admin to change a rating category.')
      return
    }

    setSavingMove(true)
    setError('')
    let sourceDeleted = false
    const basePath = `/api/tierlist/${selectedListId}/character/${encodeURIComponent(characterId)}`
    try {
      await apiRequest(
        `${basePath}?${fromCategory.field}=${fromCategory.value}`,
        { method: 'DELETE', token: session.token },
      )
      sourceDeleted = true
      setRatingsByList((current) => ({
        ...current,
        [selectedListId]: (current[selectedListId] ?? []).filter(
          (rating) => String(readField(rating, 'characterId')) !== characterId
            || !ratingMatchesCategory(rating, fromCategory),
        ),
      }))

      const result = await apiRequest(basePath, {
        method: 'POST',
        token: session.token,
        body: JSON.stringify({
          tier: targetTierIndex,
          oldTier: oldTierIndex,
          reason: reason.trim() || null,
          [fromCategory.field === 'categoryPve' ? 'oldCategoryPve' : 'oldCategoryPvp']: fromCategory.value,
          [toCategory.field]: toCategory.value,
        }),
      })

      setRatingsByList((current) => ({
        ...current,
        [selectedListId]: [
          ...(current[selectedListId] ?? []).filter(
            (rating) => String(readField(rating, 'characterId')) !== characterId
              || !ratingMatchesCategory(rating, toCategory),
          ),
          result,
        ],
      }))

      refreshLogs()
      setPendingMove(null)
    } catch (requestError) {
      if (sourceDeleted) setPendingMove(null)
      setError(
        sourceDeleted
          ? `The rating was removed from ${fromCategory.name}, but could not be added to ${toCategory.name}: ${requestError.message}`
          : requestError.message || 'Failed to change the rating category.',
      )
    } finally {
      setSavingMove(false)
    }
  }

  async function saveMove(move) {
    if (savingMove || !session?.token) return
    const { character, toTier, category, reason } = move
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
    if (pendingMove.isCategoryChange) {
      await changeCategory(pendingMove)
    } else {
      await saveMove(pendingMove)
    }
  }

  return {
    draggedCharId,
    dragOverTier,
    pendingMove,
    setPendingMove,
    savingMove,
    deletingTarget,
    handleDragStart,
    handleDragEnd,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleDeleteDragOver,
    handleDeleteDragLeave,
    handleDeleteDrop,
    handleConfirmMove,
  }
}
