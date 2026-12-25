import { useState } from 'react'
import { LoaderCircle, Pencil, X } from 'lucide-react'
import {
  CATEGORY_PVE,
  CATEGORY_PVP,
  TIERS,
  categoryDisplayLabel,
  tierLabel,
} from '../constants'
import { readField } from '../utils/formatters'

function enumIndex(value, options) {
  if (value == null || value === '') return ''
  if (typeof value === 'number' || /^\d+$/.test(String(value))) {
    const index = Number(value)
    return index >= 0 && index < options.length ? String(index) : ''
  }

  const normalized = String(value).replaceAll('_', '-').toLowerCase()
  const index = options.findIndex(
    (option) => option.replaceAll('_', '-').toLowerCase() === normalized,
  )
  return index < 0 ? '' : String(index)
}

export default function EditRatingLogModal({
  log,
  isPve,
  onSave,
  onClose,
}) {
  const categoryOptions = isPve ? CATEGORY_PVE : CATEGORY_PVP
  const categoryField = isPve ? 'categoryPve' : 'categoryPvp'
  const oldCategoryField = isPve ? 'oldCategoryPve' : 'oldCategoryPvp'
  const oldTierValue = readField(log, 'oldTier')
  const [oldTier, setOldTier] = useState(
    oldTierValue == null ? '' : enumIndex(tierLabel(oldTierValue), TIERS),
  )
  const [newTier, setNewTier] = useState(
    enumIndex(tierLabel(readField(log, 'newTier')), TIERS),
  )
  const [oldCategory, setOldCategory] = useState(
    enumIndex(readField(log, oldCategoryField), categoryOptions),
  )
  const [category, setCategory] = useState(
    enumIndex(readField(log, categoryField), categoryOptions),
  )
  const [reason, setReason] = useState(readField(log, 'reason') ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      await onSave(Number(readField(log, 'id')), {
        oldTier: oldTier === '' ? null : Number(oldTier),
        newTier: Number(newTier),
        oldCategoryPve:
          isPve && oldTier !== '' && oldCategory !== ''
            ? Number(oldCategory)
            : null,
        oldCategoryPvp:
          !isPve && oldTier !== '' && oldCategory !== ''
            ? Number(oldCategory)
            : null,
        categoryPve: isPve ? Number(category) : null,
        categoryPvp: isPve ? null : Number(category),
        reason: reason.trim() || null,
      })
      onClose()
    } catch (requestError) {
      setError(requestError.message || 'Failed to update change log.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-rating-log-title"
      onClick={() => !saving && onClose()}
    >
      <div
        className="modal-card changelog-edit-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-title">
            <Pencil size={18} className="modal-icon-accent" />
            <h3 id="edit-rating-log-title">Edit changelog entry</h3>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            disabled={saving}
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="changelog-edit-fields">
            <label className="form-field">
              <span>Previous tier</span>
              <select
                value={oldTier}
                onChange={(event) => {
                  setOldTier(event.target.value)
                  if (!event.target.value) setOldCategory('')
                }}
                disabled={saving}
              >
                <option value="">No previous rating</option>
                {TIERS.map((tier, index) => (
                  <option key={tier} value={index}>{tier.replace('_', '.')}</option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span>Previous category</span>
              <select
                value={oldCategory}
                onChange={(event) => setOldCategory(event.target.value)}
                disabled={saving || oldTier === ''}
                required={oldTier !== ''}
              >
                <option value="">Select category</option>
                {categoryOptions.map((option, index) => (
                  <option key={option} value={index}>
                    {categoryDisplayLabel(option)}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span>New tier</span>
              <select
                value={newTier}
                onChange={(event) => setNewTier(event.target.value)}
                required
                disabled={saving}
              >
                <option value="">Select tier</option>
                {TIERS.map((tier, index) => (
                  <option key={tier} value={index}>{tier.replace('_', '.')}</option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span>New category</span>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                required
                disabled={saving}
              >
                <option value="">Select category</option>
                {categoryOptions.map((option, index) => (
                  <option key={option} value={index}>
                    {categoryDisplayLabel(option)}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field changelog-edit-reason">
              <span>Reason</span>
              <input
                type="text"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                disabled={saving}
              />
            </label>
          </div>

          {error && <div className="inline-error">{error}</div>}

          <div className="modal-actions">
            <button
              type="button"
              className="button button-quiet"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="button button-primary"
              disabled={saving}
            >
              {saving ? (
                <>
                  <LoaderCircle size={15} className="spin" /> Saving…
                </>
              ) : (
                'Save changes'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
