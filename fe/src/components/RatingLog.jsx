import { Link } from "react-router-dom";
import { Pencil } from "lucide-react";
import CharacterImage from "./CharacterImage";
import {
  categoryDisplayLabel,
  characterPath,
  normalizeId,
  tierDisplayLabel,
  tierLabel,
  TIERS,
} from "../constants";
import { readField } from "../utils/formatters";

export default function RatingLog({
  log,
  characters,
  selectable = false,
  selected = false,
  onToggleSelect,
  isAdmin = false,
  onEdit,
}) {
  const logId = Number(readField(log, "id"));
  const characterId = readField(log, "characterId");
  const character = characters.find(
    (item) => String(normalizeId(item)) === String(characterId),
  );
  const characterName =
    character?.name ?? character?.Name ?? `Character #${characterId}`;
  const oldTier = readField(log, "oldTier");
  const newTier = readField(log, "newTier");
  const oldTierLabel = oldTier == null ? null : tierLabel(oldTier);
  const newTierLabel = tierLabel(newTier);
  const oldCategory =
    readField(log, "oldCategoryPve") || readField(log, "oldCategoryPvp");
  const category =
    readField(log, "categoryPve") || readField(log, "categoryPvp");
  const categoryChanged = oldCategory && category && oldCategory !== category;
  const moved = oldTierLabel !== newTierLabel;
  const movedUp =
    moved && TIERS.indexOf(newTierLabel) < TIERS.indexOf(oldTierLabel);

  function handleItemClick(event) {
    if (!selectable || !onToggleSelect || !Number.isFinite(logId)) return;
    event.preventDefault();
    onToggleSelect(logId);
  }

  return (
    <li
      className={`changelog-item${selectable ? " is-selectable" : ""}${selected ? " is-selected" : ""}`}
      onClick={handleItemClick}
    >
      {selectable && (
        <input
          type="checkbox"
          className="changelog-select-checkbox"
          checked={selected}
          onChange={() => Number.isFinite(logId) && onToggleSelect?.(logId)}
          onClick={(event) => event.stopPropagation()}
          aria-label={`Select changelog entry for ${characterName}`}
        />
      )}
      {character && !selectable ? (
        <Link
          className="changelog-character-image"
          to={characterPath(character)}
          state={{ fromTierList: true }}
          aria-label={`View ${characterName}`}
        >
          <CharacterImage
            character={character}
            className="changelog-portrait"
          />
        </Link>
      ) : character ? (
        <span className="changelog-character-image" aria-hidden="true">
          <CharacterImage
            character={character}
            className="changelog-portrait"
          />
        </span>
      ) : (
        <span
          className="changelog-character-image changelog-character-fallback"
          aria-hidden="true"
        >
          {characterName.slice(0, 1).toUpperCase()}
        </span>
      )}
      <div className="changelog-entry-content">
        <div className="changelog-entry-heading">
          {character && !selectable ? (
            <Link
              className="changelog-character-name"
              to={characterPath(character)}
              state={{ fromTierList: true }}
            >
              {characterName}
            </Link>
          ) : (
            <strong className="changelog-character-name">
              {characterName}
            </strong>
          )}
          <span className="changelog-colon">:</span>
          {categoryChanged && oldTierLabel ? (
            <span className="changelog-category-tier-movement">
              <span className="changelog-category-tier">
                <span className="changelog-category">
                  {categoryDisplayLabel(oldCategory)}
                </span>
                <span
                  className={`tier-pill tier-${oldTierLabel.toLowerCase()}`}
                >
                  {tierDisplayLabel(oldTierLabel)}
                </span>
              </span>
              <span className="change-arrow">→</span>
              <span className="changelog-category-tier">
                <span className="changelog-category">
                  {categoryDisplayLabel(category)}
                </span>
                <span
                  className={`tier-pill tier-${newTierLabel.toLowerCase()}`}
                >
                  {tierDisplayLabel(newTierLabel)}
                </span>
                {moved && (
                  <span
                    className={`changelog-movement-indicator ${movedUp ? "moved-up" : "moved-down"}`}
                  >
                    {movedUp ? "↑" : "↓"}
                  </span>
                )}
              </span>
            </span>
          ) : (
            <>
              {categoryChanged ? (
                <span className="changelog-category-movement">
                  <span className="changelog-category">
                    {categoryDisplayLabel(oldCategory)}
                  </span>
                  <span className="change-arrow">→</span>
                  <span className="changelog-category">
                    {categoryDisplayLabel(category)}
                  </span>
                </span>
              ) : (
                category && (
                  <>
                    <span className="changelog-category">
                      {categoryDisplayLabel(category)}
                    </span>
                    {" "}
                  </>
                )
              )}
              {oldTierLabel ? (
                <span className="changelog-tier-movement">
                  <span
                    className={`tier-pill tier-${oldTierLabel.toLowerCase()}`}
                  >
                    {tierDisplayLabel(oldTierLabel)}
                  </span>
                  <span className="change-arrow">→</span>
                  <span
                    className={`tier-pill tier-${newTierLabel.toLowerCase()}`}
                  >
                    {tierDisplayLabel(newTierLabel)}
                  </span>
                  {moved && (
                    <span
                      className={`changelog-movement-indicator ${movedUp ? "moved-up" : "moved-down"}`}
                    >
                      {movedUp ? "↑" : "↓"}
                    </span>
                  )}
                </span>
              ) : (
                <>
                  <span className="changelog-new-tier">
                    Added as {tierDisplayLabel(newTierLabel)}
                  </span>
                  <span className="changelog-new-badge">NEW</span>
                </>
              )}
            </>
          )}
          {isAdmin && !selectable && (
            <button
              type="button"
              className="changelog-edit-trigger"
              onClick={(event) => {
                event.stopPropagation();
                onEdit?.(log);
              }}
              aria-label={`Edit changelog entry for ${characterName}`}
              title="Edit changelog entry"
            >
              <Pencil size={13} />
            </button>
          )}
        </div>
        {readField(log, "reason") && (
          <p className="changelog-reason">{readField(log, "reason")}</p>
        )}
      </div>
    </li>
  );
}
