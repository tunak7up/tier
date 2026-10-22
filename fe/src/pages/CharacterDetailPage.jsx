import { useEffect, useState } from 'react'
import { ArrowLeft, BookOpen, Edit3, Save, Shield, Sparkles, Swords, X } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { apiRequest, apiAssetUrl } from '../api'
import CharacterImage from '../components/CharacterImage'
import { classLabel, classValue, elementLabel, elementValue, ELEMENTS, CLASSES } from '../constants'
import { useAuth } from '../auth-context'

const STAT_FIELDS = [
  ['attack', 'Attack'],
  ['health', 'Health'],
  ['defense', 'Defense'],
  ['speed', 'Speed'],
  ['critChance', 'Critical chance'],
  ['critDamage', 'Critical damage'],
  ['effectiveness', 'Effectiveness'],
  ['effectResistance', 'Effect resistance'],
]

function readField(record, camel, pascal = camel[0].toUpperCase() + camel.slice(1)) {
  return record?.[camel] ?? record?.[pascal]
}

function readStats(character) {
  return readField(character, 'recommendStatsDto')
    ?? readField(character, 'recommendStats')
    ?? {}
}

function statValue(stats, key) {
  return stats[key] ?? stats[key[0].toUpperCase() + key.slice(1)] ?? ''
}

function createDraft(character) {
  const stats = readStats(character)
  return {
    name: readField(character, 'name') ?? '',
    rarity: Number(readField(character, 'rarity') ?? 3),
    element: elementValue(readField(character, 'element')),
    class: classValue(readField(character, 'class')),
    imageUrl: readField(character, 'imageUrl') ?? '',
    fullImageUrl: readField(character, 'fullImageUrl') ?? '',
    recommendStatsDto: Object.fromEntries(
      STAT_FIELDS.map(([key]) => [key, statValue(stats, key)]),
    ),
  }
}

export default function CharacterDetailPage() {
  const { characterId } = useParams()
  const location = useLocation()
  const { session } = useAuth()
  const [loadState, setLoadState] = useState({
    characterId: '',
    character: null,
    loading: true,
    error: '',
  })
  const [draft, setDraft] = useState(null)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [savingSkillSlot, setSavingSkillSlot] = useState(null)
  const [editingSkillSlot, setEditingSkillSlot] = useState(null)
  const [skillDraft, setSkillDraft] = useState(null)
  const [requestError, setRequestError] = useState({ characterId: '', message: '' })
  const [notice, setNotice] = useState(location.state?.notice ?? '')

  useEffect(() => {
    let active = true
    apiRequest(`/api/character/${encodeURIComponent(characterId)}`)
      .then((data) => {
        if (active) setLoadState({ characterId, character: data, loading: false, error: '' })
      })
      .catch((loadError) => {
        if (active) setLoadState({ characterId, character: null, loading: false, error: loadError.message })
      })
    return () => { active = false }
  }, [characterId])

  const loading = loadState.characterId !== characterId || loadState.loading
  const character = loadState.characterId === characterId ? loadState.character : null
  const error = requestError.characterId === characterId && requestError.message
    ? requestError.message
    : loadState.characterId === characterId ? loadState.error : ''

  async function saveChanges(event) {
    event.preventDefault()
    if (!draft) return
    setSaving(true)
    setRequestError({ characterId, message: '' })
    setNotice('')
    try {
      const updated = await apiRequest(`/api/character/${characterId}`, {
        method: 'PATCH',
        token: session.token,
        body: JSON.stringify(draft),
      })
      setLoadState((current) => ({
        ...current,
        character: { ...current.character, ...updated, ...draft },
      }))
      setEditing(false)
      setNotice('Character information saved.')
    } catch (saveError) {
      setRequestError({ characterId, message: saveError.message })
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="loading-state"><span className="spinner" /> Loading character…</div>
  if (error && !character) {
    return (
      <section className="empty-page">
        <p className="eyebrow">CHARACTER NOT FOUND</p>
        <h1>We couldn’t load this character.</h1>
        <p className="form-error">{error}</p>
        <Link className="button button-quiet" to="/"><ArrowLeft size={15} /> Back to tier list</Link>
      </section>
    )
  }
  if (!character) return null

  const name = readField(character, 'name') ?? 'Unknown character'
  const rarity = readField(character, 'rarity')
  const element = elementLabel(readField(character, 'element'))
  const characterClass = classLabel(readField(character, 'class'))
  const skills = readField(character, 'skillDtos') ?? readField(character, 'skills') ?? []
  const stats = readStats(character)

  function updateDraft(field, value) {
    setDraft((current) => ({ ...current, [field]: value }))
  }

  function updateStat(key, value) {
    setDraft((current) => ({
      ...current,
      recommendStatsDto: { ...current.recommendStatsDto, [key]: value },
    }))
  }

  function editSkill(skill) {
    setSkillDraft({
      name: readField(skill, 'name') ?? '',
      description: readField(skill, 'description') ?? '',
      upgradePriority: readField(skill, 'upgradePriority') ?? '',
      cooldown: readField(skill, 'cooldown') ?? '',
      soulBurnCost: readField(skill, 'soulBurnCost') ?? 0,
      soulBurnEffect: readField(skill, 'soulBurnEffect') ?? '',
      imageUrl: readField(skill, 'imageUrl') ?? '',
    })
    setEditingSkillSlot(readField(skill, 'slot'))
  }

  async function saveSkill(event, slot) {
    event.preventDefault()
    setSavingSkillSlot(slot)
    setRequestError({ characterId, message: '' })
    setNotice('')
    const payload = {
      ...skillDraft,
      upgradePriority: skillDraft.upgradePriority ? Number(skillDraft.upgradePriority) : null,
      cooldown: skillDraft.cooldown ? Number(skillDraft.cooldown) : null,
      soulBurnCost: Number(skillDraft.soulBurnCost) || 0,
    }
    try {
      const updated = await apiRequest(`/api/character/${characterId}/skill/${slot}`, {
        method: 'PATCH',
        token: session.token,
        body: JSON.stringify(payload),
      })
      setLoadState((current) => {
        const characterData = current.character
        const skillsKey = characterData.skillDtos ? 'skillDtos'
          : characterData.SkillDtos ? 'SkillDtos'
            : characterData.skills ? 'skills' : 'Skills'
        const currentSkills = characterData[skillsKey] ?? []
        return {
          ...current,
          character: {
            ...characterData,
            [skillsKey]: currentSkills.map((skill) => (
              readField(skill, 'slot') === slot ? { ...skill, ...updated } : skill
            )),
          },
        }
      })
      setEditingSkillSlot(null)
      setNotice('Skill information saved.')
    } catch (saveError) {
      setRequestError({ characterId, message: saveError.message })
    } finally {
      setSavingSkillSlot(null)
    }
  }

  return (
    <section className="character-detail-page">
      <Link to="/" className="back-link detail-back"><ArrowLeft size={15} /> Back to tier list</Link>
      <div className="character-detail-card">
        <div className="character-detail-art">
          <CharacterImage character={character} className="detail-portrait" />
          <div className="art-gradient" />
          <div className="art-caption">
            <span className="rarity-tag">{rarity}★ CHARACTER</span>
            <h1>{name}</h1>
          </div>
        </div>

        <div className="character-detail-body">
          <div className="detail-heading-row">
            <div>
              <p className="eyebrow">CHARACTER PROFILE</p>
              <h2>{name}</h2>
            </div>
            {session && (
              <button className="button button-quiet" onClick={() => {
                setNotice('')
                setRequestError({ characterId, message: '' })
                if (!editing) setDraft(createDraft(character))
                setEditing((value) => !value)
              }}>
                {editing ? <X size={15} /> : <Edit3 size={15} />}
                {editing ? 'Cancel' : 'Edit details'}
              </button>
            )}
          </div>
          {error && <div className="form-error" role="alert">{error}</div>}
          {notice && <div className="form-success">{notice}</div>}

          {editing && draft ? (
            <form className="detail-edit-form" onSubmit={saveChanges}>
              <div className="form-grid">
                <label className="form-field"><span>Name</span><input required value={draft.name} onChange={(event) => updateDraft('name', event.target.value)} /></label>
                <label className="form-field"><span>Rarity</span>
                  <select value={draft.rarity} onChange={(event) => updateDraft('rarity', Number(event.target.value))}>
                    {[3, 4, 5].map((value) => <option key={value} value={value}>{value} star</option>)}
                  </select>
                </label>
                <label className="form-field"><span>Element</span>
                  <select value={draft.element} onChange={(event) => updateDraft('element', Number(event.target.value))}>
                    {ELEMENTS.map((item, index) => <option key={item.name} value={index}>{item.name}</option>)}
                  </select>
                </label>
                <label className="form-field"><span>Class</span>
                  <select value={draft.class} onChange={(event) => updateDraft('class', Number(event.target.value))}>
                    {CLASSES.map((item, index) => <option key={item.name} value={index}>{item.name}</option>)}
                  </select>
                </label>
                <label className="form-field"><span>Portrait image URL</span><input value={draft.imageUrl} onChange={(event) => updateDraft('imageUrl', event.target.value)} /></label>
                <label className="form-field"><span>Full image URL</span><input value={draft.fullImageUrl} onChange={(event) => updateDraft('fullImageUrl', event.target.value)} /></label>
              </div>
              <div className="stats-section">
                <h3>Recommended stats</h3>
                <div className="form-grid stats-edit-grid">
                  {STAT_FIELDS.map(([key, label]) => (
                    <label className="form-field" key={key}>
                      <span>{label}</span>
                      <input value={draft.recommendStatsDto[key]} onChange={(event) => updateStat(key, event.target.value)} />
                    </label>
                  ))}
                </div>
              </div>
              <button className="button button-primary" type="submit" disabled={saving}>
                <Save size={15} /> {saving ? 'Saving…' : 'Save changes'}
              </button>
            </form>
          ) : (
            <>
              <div className="character-tags">
                <span className="info-tag"><Sparkles size={14} /> {rarity} star</span>
                <span className="info-tag">
                  <img src={ELEMENTS.find((item) => item.name === element)?.icon} alt="" />
                  {element}
                </span>
                <span className="info-tag">
                  <img src={CLASSES.find((item) => item.name === characterClass)?.icon} alt="" />
                  {characterClass}
                </span>
              </div>
              {readField(character, 'fullImageUrl') && (
                <a className="full-art-link" href={apiAssetUrl(readField(character, 'fullImageUrl'))} target="_blank" rel="noreferrer">
                  View full artwork
                </a>
              )}
              <div className="detail-content-grid">
                <section className="detail-section">
                  <h3><BookOpen size={16} /> Skills</h3>
                  <div className="skill-list">
                    {skills.length ? skills.slice().sort((a, b) => (readField(a, 'slot') ?? 0) - (readField(b, 'slot') ?? 0)).map((skill) => {
                      const slot = readField(skill, 'slot')
                      return editingSkillSlot === slot && skillDraft ? (
                        <form className="skill-card skill-editing" key={readField(skill, 'id') ?? slot} onSubmit={(event) => saveSkill(event, slot)}>
                          <span className="skill-slot">EDIT SKILL {slot}</span>
                          <label className="form-field"><span>Name</span><input required value={skillDraft.name} onChange={(event) => setSkillDraft((current) => ({ ...current, name: event.target.value }))} /></label>
                          <label className="form-field"><span>Description</span><textarea required rows="3" value={skillDraft.description} onChange={(event) => setSkillDraft((current) => ({ ...current, description: event.target.value }))} /></label>
                          <div className="form-grid skill-meta-grid">
                            <label className="form-field"><span>Upgrade priority</span>
                              <select value={skillDraft.upgradePriority} onChange={(event) => setSkillDraft((current) => ({ ...current, upgradePriority: event.target.value }))}>
                                <option value="">Not set</option>
                                {[1, 2, 3].map((value) => <option key={value} value={value}>{value}</option>)}
                              </select>
                            </label>
                            <label className="form-field"><span>Cooldown</span><input type="number" min="0" value={skillDraft.cooldown} onChange={(event) => setSkillDraft((current) => ({ ...current, cooldown: event.target.value }))} /></label>
                            <label className="form-field"><span>Soul burn cost</span><input type="number" min="0" value={skillDraft.soulBurnCost} onChange={(event) => setSkillDraft((current) => ({ ...current, soulBurnCost: event.target.value }))} /></label>
                          </div>
                          <label className="form-field"><span>Soul burn effect</span><input value={skillDraft.soulBurnEffect} onChange={(event) => setSkillDraft((current) => ({ ...current, soulBurnEffect: event.target.value }))} /></label>
                          <label className="form-field"><span>Image URL</span><input value={skillDraft.imageUrl} onChange={(event) => setSkillDraft((current) => ({ ...current, imageUrl: event.target.value }))} /></label>
                          <div className="skill-edit-actions">
                            <button className="button button-quiet" type="button" onClick={() => setEditingSkillSlot(null)}>Cancel</button>
                            <button className="button button-primary" type="submit" disabled={savingSkillSlot === slot}>
                              <Save size={14} /> {savingSkillSlot === slot ? 'Saving…' : 'Save skill'}
                            </button>
                          </div>
                        </form>
                      ) : (
                        <article className="skill-card" key={readField(skill, 'id') ?? slot}>
                          <div className="skill-card-title">
                            <span className="skill-slot">SKILL {slot}</span>
                            {session && <button className="skill-edit-button" onClick={() => editSkill(skill)}><Edit3 size={13} /> Edit</button>}
                          </div>
                          <h4>{readField(skill, 'name') || 'Unnamed skill'}</h4>
                          <p>{readField(skill, 'description') || 'No description available.'}</p>
                          <div className="skill-meta">
                            {readField(skill, 'cooldown') != null && <span>Cooldown {readField(skill, 'cooldown')}</span>}
                            {readField(skill, 'upgradePriority') != null && <span>Priority {readField(skill, 'upgradePriority')}</span>}
                          </div>
                        </article>
                      )
                    }) : <p className="empty-hint">No skill information is available.</p>}
                  </div>
                </section>
                <section className="detail-section">
                  <h3><Swords size={16} /> Recommended build</h3>
                  <div className="stat-grid">
                    {STAT_FIELDS.map(([key, label]) => (
                      <div className="stat-item" key={key}>
                        <span>{label}</span>
                        <strong>{statValue(stats, key) || '—'}</strong>
                      </div>
                    ))}
                  </div>
                  <div className="detail-callout"><Shield size={16} /><span>Build recommendations are maintained by the admin team.</span></div>
                </section>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
