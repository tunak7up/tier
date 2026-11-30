import { useEffect, useState } from 'react'
import { apiRequest } from '../api'
import { normalizeId, TIER_LISTS } from '../constants'

function readField(record, camel, pascal = camel[0].toUpperCase() + camel.slice(1)) {
  return record?.[camel] ?? record?.[pascal]
}

/**
 * Uses static tier lists and fetches characters, ratings, and changelog logs.
 * Returns all state and setters needed by TierListPage.
 */
export function useTierData() {
  const tierLists = TIER_LISTS
  const [characters, setCharacters] = useState([])
  const [ratingsByList, setRatingsByList] = useState({})
  const [selectedListId, setSelectedListId] = useState('')
  const [logs, setLogs] = useState([])
  const [logsOpen, setLogsOpen] = useState(false)
  const [logsLoaded, setLogsLoaded] = useState(false)
  const [loading, setLoading] = useState(true)
  const [ratingsErrorsByList, setRatingsErrorsByList] = useState({})
  const [error, setError] = useState('')

  // Initial fetch: characters
  useEffect(() => {
    let active = true
    apiRequest('/api/character')
      .then((characterList) => {
        if (!active) return
        setCharacters(characterList)
        const savedListId = sessionStorage.getItem('selectedTierListId')
        const selectedList = tierLists.find(
          (list) => String(normalizeId(list)) === savedListId,
        )
        if (selectedList) {
          setSelectedListId(String(normalizeId(selectedList)))
        } else if (tierLists.length) {
          setSelectedListId(String(normalizeId(tierLists[0])))
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [tierLists])

  useEffect(() => {
    if (selectedListId) {
      sessionStorage.setItem('selectedTierListId', selectedListId)
    }
  }, [selectedListId])

  // Fetch ratings for the selected tier list (cached in ratingsByList)
  useEffect(() => {
    if (!selectedListId || Object.hasOwn(ratingsByList, selectedListId)) return undefined
    let active = true
    apiRequest(`/api/tierrating?TierListId=${encodeURIComponent(selectedListId)}`)
      .then((data) => {
        if (active) {
          setRatingsByList((current) => ({ ...current, [selectedListId]: data }))
        }
      })
      .catch((requestError) => {
        if (active) {
          setRatingsErrorsByList((current) => ({
            ...current,
            [selectedListId]: true,
          }))
          setError(requestError.message)
        }
      })
    return () => { active = false }
  }, [selectedListId, ratingsByList])

  // Fetch changelog logs lazily when the panel is opened
  useEffect(() => {
    if (!logsOpen || logsLoaded) return undefined
    let active = true
    apiRequest('/api/tierrating/logs')
      .then((data) => {
        if (!active) return
        setLogs(data)
        setLogsLoaded(true)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
    return () => { active = false }
  }, [logsOpen, logsLoaded])

  function refreshLogs() {
    apiRequest('/api/tierrating/logs')
      .then((data) => {
        setLogs(data)
        setLogsLoaded(true)
      })
      .catch(() => {})
  }

  return {
    tierLists,
    characters,
    ratingsByList,
    setRatingsByList,
    selectedListId,
    setSelectedListId,
    logs,
    setLogs,
    logsOpen,
    setLogsOpen,
    logsLoaded,
    loading,
    ratingsLoading: Boolean(
      selectedListId
      && !Object.hasOwn(ratingsByList, selectedListId)
      && !Object.hasOwn(ratingsErrorsByList, selectedListId),
    ),
    error,
    setError,
    refreshLogs,
    readField,
  }
}
