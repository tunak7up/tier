import { LoaderCircle, Move, X } from 'lucide-react'
import CharacterImage from './CharacterImage'
import { tierDisplayLabel } from '../constants'
import { readField } from '../utils/formatters'

/**
 * Modal dialog shown after dropping a character onto a new tier.
 * Lets the admin add an optional reason before confirming the movement.
 *
 * Props:
 *   pendingMove    – { character, fromTier, toTier, reason }
 *   savingMove     – boolean
 *   onReasonChange – (newReason: string) => void
 *   onConfirm      – (event) => void  (form submit handler)
 *   onCancel       – () => void
 */
export default function TierMoveModal({
  pendingMove,
  savingMove,
  onReasonChange,
  onConfirm,
  onCancel,
}) {
  if (!pendingMove) return null

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      onClick={() => !savingMove && onCancel()}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div className="modal-title">
            <Move size={18} className="modal-icon-accent" />
            <h3>Update Character Tier</h3>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={() => !savingMove && onCancel()}
            disabled={savingMove}
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={onConfirm}>
          {/* Character preview + tier change pill */}
          <div className="modal-character-preview">
            <CharacterImage character={pendingMove.character} className="modal-char-image" />
            <div className="modal-char-info">
              <h4>{readField(pendingMove.character, 'name')}</h4>
              <span className="muted-copy">
                {pendingMove.isCategoryChange
                  ? `${pendingMove.fromCategory.name} → ${pendingMove.category.name}`
                  : pendingMove.category.name}
              </span>
              <div className="modal-tier-change">
                <span className={`tier-pill tier-${pendingMove.fromTier.toLowerCase()}`}>
                  {tierDisplayLabel(pendingMove.fromTier)}
                </span>
                <span className="change-arrow">→</span>
                <span className={`tier-pill tier-${pendingMove.toTier.toLowerCase()}`}>
                  {tierDisplayLabel(pendingMove.toTier)}
                </span>
              </div>
            </div>
          </div>

          {/* Optional reason */}
          <label className="form-field">
            <span>
              Reason for movement <small>(Optional · shown in changelog)</small>
            </span>
            <input
              type="text"
              autoFocus
              placeholder="e.g. Balance patch 2.5 damage increase, meta pick..."
              value={pendingMove.reason}
              onChange={(e) => onReasonChange(e.target.value)}
              disabled={savingMove}
            />
          </label>

          {/* Actions */}
          <div className="modal-actions">
            <button
              type="button"
              className="button button-quiet"
              onClick={onCancel}
              disabled={savingMove}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="button button-primary"
              disabled={savingMove}
            >
              {savingMove ? (
                <>
                  <LoaderCircle size={15} className="spin" /> Saving…
                </>
              ) : (
                'Confirm Movement'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
