import { useEffect, useMemo, useState } from 'react'
import { Check, ClipboardList, LoaderCircle, Search, Trash2 } from 'lucide-react'
import CharacterImage from '../components/CharacterImage'
import { apiRequest } from '../api'
import { categoriesForTierList, normalizeId, normalizeListName, ratingMatchesCategory, tierDisplayLabel, tierLabel, TIERS } from '../constants'
import { useAuth } from '../auth-context'

function readField(record, camel, pascal = camel[0].toUpperCase() + camel.slice(1)) {
  return record?.[camel] ?? record?.[pascal]
}

export default function AdminRatingPage() {
  const { session } = useAuth()
  const [tierLists, setTierLists] = useState([])
  const [characters, setCharacters] = useState([])
  const [ratingsByList, setRatingsByList] = useState({})
  const [selectedListId, setSelectedListId] = useState('')
  const [selectedCategoryId, setSelectedCategoryId] = useState('')
  const [selectedCharacterId, setSelectedCharacterId] = useState('')
  const [tierOverride, setTierOverride] = useState(null)
  const [reasonDraft, setReasonDraft] = useState(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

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
        if (lists.length) setSelectedListId(String(normalizeId(lists[0])))
        if (characterList.length) setSelectedCharacterId(String(normalizeId(characterList[0])))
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
    if (!selectedListId || Object.hasOwn(ratingsByList, selectedListId)) return undefined
    let active = true
    apiRequest(`/api/tierrating?TierListId=${encodeURIComponent(selectedListId)}`)
      .then((data) => {
        if (active) {
          setRatingsByList((current) => ({ ...current, [selectedListId]: data }))
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
    return () => { active = false }
  }, [selectedListId, ratingsByList])

  const ratings = ratingsByList[selectedListId] ?? []
  const selectedList = tierLists.find((list) => String(normalizeId(list)) === selectedListId)
  const categories = categoriesForTierList(selectedList)
  const selectedCategory = categories.find((category) => category.id === selectedCategoryId) ?? categories[0]
  const selectedCharacter = characters.find(
    (character) => String(normalizeId(character)) === selectedCharacterId,
  )
  const selectedRating = ratings.find(
    (rating) => String(readField(rating, 'characterId')) === selectedCharacterId
      && selectedCategory
      && ratingMatchesCategory(rating, selectedCategory),
  )

  const formKey = `${selectedListId}:${selectedCategory?.id}:${selectedCharacterId}`
  const currentTier = tierOverride?.key === formKey
    ? tierOverride.value
    : selectedRating ? tierLabel(readField(selectedRating, 'tier')) : 'T0'
  const currentReason = reasonDraft?.key === formKey ? reasonDraft.value : ''

  const filteredCharacters = useMemo(() => characters.filter((character) => {
    const name = String(readField(character, 'name') ?? '').toLowerCase()
    return !search || name.includes(search.trim().toLowerCase())
  }), [characters, search])

  async function submitRating(event) {
    event.preventDefault()
    if (!selectedListId || !selectedCharacterId) return
    setError('')
    setNotice('')
    setSaving(true)

    const path = `/api/tierlist/${selectedListId}/character/${selectedCharacterId}`
    const requestPath = selectedRating
      ? `${path}?${selectedCategory.field}=${selectedCategory.value}`
      : path
    const body = JSON.stringify({
      tier: TIERS.indexOf(currentTier),
      reason: currentReason.trim() || null,
      ...(selectedRating ? {} : { [selectedCategory.field]: selectedCategory.value }),
    })

    try {
      const result = await apiRequest(requestPath, {
        method: selectedRating ? 'PATCH' : 'POST',
        token: session.token,
        body,
      })
      setRatingsByList((current) => {
        const currentRatings = current[selectedListId] ?? []
        const next = currentRatings.filter(
          (rating) => String(readField(rating, 'characterId')) !== selectedCharacterId
            || !ratingMatchesCategory(rating, selectedCategory),
        )
        return { ...current, [selectedListId]: [...next, result] }
      })
      setNotice(`${selectedCharacter?.name ?? selectedCharacter?.Name} was ${selectedRating ? 'updated' : 'added'} to ${currentTier} tier.`)
      setReasonDraft({ key: formKey, value: '' })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  async function deleteRating() {
    if (!selectedRating || !selectedListId || !selectedCharacterId || !selectedCategory) return
    const characterName = readField(selectedCharacter, 'name') ?? 'this character'
    const confirmed = window.confirm(
      `Delete ${characterName}'s ${selectedCategory.name} rating from ${normalizeListName(selectedList)}?`,
    )
    if (!confirmed) return

    setError('')
    setNotice('')
    setDeleting(true)
    const path = `/api/tierlist/${selectedListId}/character/${selectedCharacterId}`

    try {
      await apiRequest(`${path}?${selectedCategory.field}=${selectedCategory.value}`, {
        method: 'DELETE',
        token: session.token,
      })
      setRatingsByList((current) => ({
        ...current,
        [selectedListId]: (current[selectedListId] ?? []).filter(
          (rating) => String(readField(rating, 'characterId')) !== selectedCharacterId
            || !ratingMatchesCategory(rating, selectedCategory),
        ),
      }))
      setTierOverride(null)
      setReasonDraft(null)
      setNotice(`${characterName}'s ${selectedCategory.name} rating was deleted.`)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setDeleting(false)
    }
  }

  if (loading) return <div className="loading-state"><span className="spinner" /> Loading admin tools…</div>

  return (
    <section className="admin-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">ADMIN WORKSPACE</p>
          <h1>Tier <span>ratings</span></h1>
          <p className="page-subtitle">Create rankings and record why a character moved.</p>
        </div>
        <span className="admin-chip"><ClipboardList size={14} /> ADMIN ONLY</span>
      </div>

      {error && <div className="error-banner" role="alert">{error}</div>}
      {notice && <div className="form-success"><Check size={15} /> {notice}</div>}
      {!tierLists.length || !characters.length ? (
        <div className="empty-page">
          <h2>Rating data isn’t ready yet</h2>
          <p className="page-subtitle">Add at least one tier list and one character before creating a rating.</p>
        </div>
      ) : (
        <div className="admin-workspace">
          <section className="admin-selector-panel">
            <label className="form-field">
              <span>Tier list</span>
              <select
                value={selectedListId}
                onChange={(event) => {
                  setSelectedListId(event.target.value)
                  setSelectedCategoryId('')
                }}
              >
                {tierLists.map((list) => (
                  <option key={normalizeId(list)} value={normalizeId(list)}>{normalizeListName(list)}</option>
                ))}
              </select>
            </label>
            <label className="form-field">
              <span>Category</span>
              <select
                value={selectedCategory?.id ?? ''}
                onChange={(event) => setSelectedCategoryId(event.target.value)}
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </label>
            <label className="search-field admin-search">
              <Search size={16} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find a character…" />
            </label>
            <div className="character-select-list">
              {filteredCharacters.map((character) => {
                const id = String(normalizeId(character))
                const characterRating = ratings.find((rating) =>
                  String(readField(rating, 'characterId')) === id
                  && selectedCategory
                  && ratingMatchesCategory(rating, selectedCategory))
                return (
                  <button
                    className={`character-select-item ${selectedCharacterId === id ? 'is-selected' : ''}`}
                    key={id}
                    onClick={() => setSelectedCharacterId(id)}
                  >
                    <CharacterImage character={character} className="select-portrait" />
                    <span className="select-character-name">{readField(character, 'name')}</span>
                    {characterRating && <span className={`tier-pill tier-${tierLabel(readField(characterRating, 'tier')).toLowerCase()}`}>{tierLabel(readField(characterRating, 'tier'))}</span>}
                  </button>
                )
              })}
              {!filteredCharacters.length && <p className="empty-hint">No characters match your search.</p>}
            </div>
          </section>

          <section className="rating-edit-panel">
            {selectedCharacter ? (
              <>
                <div className="rating-character">
                  <CharacterImage character={selectedCharacter} className="rating-portrait" />
                  <div>
                    <p className="eyebrow">EDIT RANKING</p>
                    <h2>{readField(selectedCharacter, 'name')}</h2>
                    <span className="muted-copy">{normalizeListName(tierLists.find((list) => String(normalizeId(list)) === selectedListId))}</span>
                  </div>
                </div>
                <form className="rating-form" onSubmit={submitRating}>
                  <fieldset className="tier-choice-field">
                    <legend>Choose a tier</legend>
                    <div className="tier-choice-grid">
                      {TIERS.map((value) => (
                        <button
                          type="button"
                          key={value}
                          aria-pressed={currentTier === value}
                          className={`tier-choice tier-choice-${value.toLowerCase()} ${currentTier === value ? 'is-selected' : ''}`}
                          onClick={() => setTierOverride({ key: formKey, value })}
                        >
                          <span>{tierDisplayLabel(value)}</span><small>{currentTier === value ? 'Selected' : 'Set tier'}</small>
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <label className="form-field">
                    <span>Change reason <small>Optional</small></span>
                    <textarea
                      rows="4"
                      value={currentReason}
                      onChange={(event) => setReasonDraft({ key: formKey, value: event.target.value })}
                      placeholder="Add context for the changelog…"
                    />
                  </label>
                  <button className="button button-primary button-full" type="submit" disabled={saving || deleting}>
                    {saving ? <LoaderCircle className="spin" size={16} /> : <Check size={16} />}
                    {saving ? 'Saving rating…' : selectedRating ? 'Save rating update' : 'Publish rating'}
                  </button>
                  {selectedRating && (
                    <button
                      className="button button-danger button-full"
                      type="button"
                      onClick={deleteRating}
                      disabled={saving || deleting}
                    >
                      {deleting ? <LoaderCircle className="spin" size={16} /> : <Trash2 size={16} />}
                      {deleting ? 'Deleting rating…' : 'Delete rating'}
                    </button>
                  )}
                  <p className="helper-text">
                    {selectedRating
                      ? `Current rating: ${tierLabel(readField(selectedRating, 'tier'))}. Saving creates a changelog entry.`
                      : 'This will create a new rating and a changelog entry.'}
                  </p>
                </form>
              </>
            ) : <p className="empty-hint">Select a character to manage its tier rating.</p>}
          </section>
        </div>
      )}
    </section>
  )
}
