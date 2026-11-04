import { useState } from 'react'
import { ArrowLeft, ImagePlus, LoaderCircle, Plus, Save, Upload } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { apiRequest, apiAssetUrl, uploadImage as uploadImageFile } from '../api'
import { characterPath, CLASSES, ELEMENTS } from '../constants'
import { useAuth } from '../auth-context'
import { getPastedImageFile } from '../utils/clipboard'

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

function emptySkill(slot) {
  return {
    slot,
    name: '',
    description: '',
    upgradePriority: '',
    cooldown: '',
    soulBurnCost: 0,
    soulBurnEffect: '',
    imageUrl: '',
  }
}

const EMPTY_STATS = Object.fromEntries(STAT_FIELDS.map(([key]) => [key, '']))

export default function CharacterCreatePage() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '',
    rarity: '5',
    element: '0',
    class: '0',
    imageUrl: '',
    usage: '',
    recommendStatsDto: EMPTY_STATS,
    skillDtos: [1, 2, 3].map(emptySkill),
  })
  const [uploading, setUploading] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function setField(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function setSkill(index, field, value) {
    setForm((current) => ({
      ...current,
      skillDtos: current.skillDtos.map((skill, skillIndex) => (
        skillIndex === index ? { ...skill, [field]: value } : skill
      )),
    }))
  }

  function setStat(field, value) {
    setForm((current) => ({
      ...current,
      recommendStatsDto: { ...current.recommendStatsDto, [field]: value },
    }))
  }

  async function uploadImage(field, file) {
    if (!file) return
    setError('')
    setUploading(field)
    try {
      const result = await uploadImageFile(file, 'portrait')
      setField(field, result.url ?? result.Url)
    } catch (uploadError) {
      setError(uploadError.message)
    } finally {
      setUploading('')
    }
  }

  async function uploadSkillImage(index, file) {
    if (!file) return
    setError('')
    setUploading(`skill-${index}`)
    try {
      const result = await uploadImageFile(file, 'skill')
      setSkill(index, 'imageUrl', result.url ?? result.Url)
    } catch (uploadError) {
      setError(uploadError.message)
    } finally {
      setUploading('')
    }
  }

  function pasteImage(event, upload) {
    const file = getPastedImageFile(event)
    if (file) upload(file)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    const payload = {
      name: form.name.trim(),
      rarity: Number(form.rarity),
      element: Number(form.element),
      class: Number(form.class),
      imageUrl: form.imageUrl || null,
      usage: form.usage.trim() || null,
      skillDtos: form.skillDtos.map((skill) => ({
        ...skill,
        upgradePriority: skill.upgradePriority ? Number(skill.upgradePriority) : null,
        cooldown: skill.cooldown ? Number(skill.cooldown) : null,
        soulBurnCost: Number(skill.soulBurnCost) || 0,
      })),
      recommendStatsDto: form.recommendStatsDto,
    }

    try {
      const created = await apiRequest('/api/character', {
        method: 'POST',
        token: session.token,
        body: JSON.stringify(payload),
      })
      navigate(created?.name || created?.Name ? characterPath(created) : '/', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="admin-page">
      <Link to="/" className="back-link detail-back"><ArrowLeft size={15} /> Back to tier list</Link>
      <div className="page-heading">
        <div>
          <p className="eyebrow">ADMIN WORKSPACE</p>
          <h1>Add a <span>character</span></h1>
          <p className="page-subtitle">Create a profile with core attributes and all three skills.</p>
        </div>
        <span className="admin-chip"><Plus size={14} /> NEW PROFILE</span>
      </div>

      {error && <div className="error-banner" role="alert">{error}</div>}
      <form className="character-create-form" onSubmit={handleSubmit}>
        <section className="form-panel">
          <div className="form-panel-heading">
            <div><p className="eyebrow">01 / PROFILE</p><h2>Character details</h2></div>
            <ImagePlus size={19} />
          </div>
          <div className="form-grid">
            <label className="form-field"><span>Name</span><input required value={form.name} onChange={(event) => setField('name', event.target.value)} placeholder="Character name" /></label>
            <label className="form-field"><span>Rarity</span>
              <select value={form.rarity} onChange={(event) => setField('rarity', event.target.value)}>
                {[3, 4, 5].map((value) => <option key={value} value={value}>{value} star</option>)}
              </select>
            </label>
            <label className="form-field"><span>Element</span>
              <select value={form.element} onChange={(event) => setField('element', event.target.value)}>
                {ELEMENTS.map((item, index) => <option key={item.name} value={index}>{item.name}</option>)}
              </select>
            </label>
            <label className="form-field"><span>Class</span>
              <select value={form.class} onChange={(event) => setField('class', event.target.value)}>
                {CLASSES.map((item, index) => <option key={item.name} value={index}>{item.name}</option>)}
              </select>
            </label>
          </div>
          <label className="form-field character-usage-field">
            <span>Usage <small>Optional</small></span>
            <textarea
              rows="4"
              value={form.usage}
              onChange={(event) => setField('usage', event.target.value)}
              placeholder="Describe recommended uses, team compositions, or battle strategy."
            />
          </label>
          <div className="upload-grid">
            {[
              ['imageUrl', 'Character portrait'],
            ].map(([field, label]) => (
              <div
                className="upload-card"
                key={field}
                tabIndex={0}
                aria-label={`Paste ${label.toLowerCase()} here or choose a file`}
                onPaste={(event) => pasteImage(event, (file) => uploadImage(field, file))}
              >
                <div className="upload-preview">
                  {form[field] ? <img src={apiAssetUrl(form[field])} alt={label} /> : <ImagePlus size={24} />}
                </div>
                <div className="upload-info">
                  <strong>{label}</strong>
                  <span>PNG, JPG or WebP · Max 5 MB · Click here and press Ctrl+V</span>
                  <label className="button button-quiet upload-button">
                    {uploading === field ? <LoaderCircle className="spin" size={14} /> : <Upload size={14} />}
                    {uploading === field ? 'Uploading…' : 'Choose image'}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      disabled={Boolean(uploading)}
                      onChange={(event) => {
                        uploadImage(field, event.target.files?.[0])
                        event.target.value = ''
                      }}
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="form-panel">
          <div className="form-panel-heading">
            <div>
              <p className="eyebrow">02 / ABILITIES</p>
              <h2>Skills <small>Details can be added later</small></h2>
            </div>
          </div>
          <div className="skills-form-grid">
            {form.skillDtos.map((skill, index) => (
              <article className="skill-form-card" key={skill.slot}>
                <div className="skill-form-heading"><span>SKILL {skill.slot}</span><small>Slot {skill.slot} / 3</small></div>
                <label className="form-field"><span>Skill name <small>Optional</small></span><input value={skill.name} onChange={(event) => setSkill(index, 'name', event.target.value)} /></label>
                <label className="form-field"><span>Description <small>Optional</small></span><textarea rows="3" value={skill.description} onChange={(event) => setSkill(index, 'description', event.target.value)} /></label>
                <div className="form-grid skill-meta-grid">
                  <label className="form-field"><span>Upgrade priority</span>
                    <select value={skill.upgradePriority} onChange={(event) => setSkill(index, 'upgradePriority', event.target.value)}>
                      <option value="">Not set</option>
                      {[1, 2, 3].map((value) => <option key={value} value={value}>{value}</option>)}
                    </select>
                  </label>
                  <label className="form-field"><span>Cooldown</span><input type="number" min="0" value={skill.cooldown} onChange={(event) => setSkill(index, 'cooldown', event.target.value)} /></label>
                  <label className="form-field"><span>Soul burn cost</span><input type="number" min="0" value={skill.soulBurnCost} onChange={(event) => setSkill(index, 'soulBurnCost', event.target.value)} /></label>
                </div>
                <label className="form-field"><span>Soul burn effect</span><input value={skill.soulBurnEffect} onChange={(event) => setSkill(index, 'soulBurnEffect', event.target.value)} /></label>
                <div
                  className="skill-image-upload"
                  tabIndex={0}
                  aria-label={`Paste skill ${skill.slot} image here or choose a file`}
                  onPaste={(event) => pasteImage(event, (file) => uploadSkillImage(index, file))}
                >
                  {skill.imageUrl && <img className="skill-image-preview" src={apiAssetUrl(skill.imageUrl)} alt={`Skill ${skill.slot}`} />}
                  <div className="skill-image-upload-actions">
                    <label className="button button-quiet upload-button">
                      {uploading === `skill-${index}` ? <LoaderCircle className="spin" size={14} /> : <Upload size={14} />}
                      {uploading === `skill-${index}` ? 'Uploading…' : 'Upload skill image'}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        disabled={Boolean(uploading)}
                        onChange={(event) => {
                          uploadSkillImage(index, event.target.files?.[0])
                          event.target.value = ''
                        }}
                      />
                    </label>
                    <span>Or click here and press Ctrl+V</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="form-panel">
          <div className="form-panel-heading">
            <div><p className="eyebrow">03 / BUILD DATA</p><h2>Recommended stats <small>Optional</small></h2></div>
        </div>
          <div className="form-grid stats-edit-grid">
            {STAT_FIELDS.map(([key, label]) => (
              <label className="form-field" key={key}><span>{label}</span><input value={form.recommendStatsDto[key]} onChange={(event) => setStat(key, event.target.value)} placeholder="—" /></label>
            ))}
          </div>
        </section>

        <div className="form-actions">
          <Link className="button button-quiet" to="/">Cancel</Link>
          <button className="button button-primary" type="submit" disabled={saving || Boolean(uploading)}>
            {saving ? <LoaderCircle className="spin" size={16} /> : <Save size={16} />}
            {saving ? 'Creating profile…' : 'Create character'}
          </button>
        </div>
      </form>
    </section>
  )
}
