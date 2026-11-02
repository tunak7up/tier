import { useEffect, useState } from 'react'
import { apiRequest } from '../api'
import { normalizeId } from '../constants'

function readField(record, camel, pascal = camel[0].toUpperCase() + camel.slice(1)) {
  return record?.[camel] ?? record?.[pascal]
}

/**
 * Fetches tier lists, characters, tier ratings (per selected list), and changelog logs.
 * Returns all state and setters needed by TierListPage.
 */
export function useTierData() {
  const [tierLists, setTierLists] = useState([])
  const [characters, setCharacters] = useState([])
  const [ratingsByList, setRatingsByList] = useState({})
  const [selectedListId, setSelectedListId] = useState('')
  const [logs, setLogs] = useState([])
  const [logsOpen, setLogsOpen] = useState(false)
  const [logsLoaded, setLogsLoaded] = useState(false)
  const [loading, setLoading] = useState(true)
  const [ratingsErrorsByList, setRatingsErrorsByList] = useState({})
  const [error, setError] = useState('')

  // Initial fetch: tier lists + characters
  useEffect(() => {
    let active = true
    Promise.all([
      apiRequest('/api/tierlist'),
      apiRequest('/api/character'),
    ])
      .then(([lists, characterList]) => {
        if (!active) return
        setTierLists(lists)
        setCharacters(characterList)
        const savedListId = sessionStorage.getItem('selectedTierListId')
        const selectedList = lists.find(
          (list) => String(normalizeId(list)) === savedListId,
        )
        if (selectedList) {
          setSelectedListId(String(normalizeId(selectedList)))
        } else if (lists.length) {
          setSelectedListId(String(normalizeId(lists[0])))
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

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
