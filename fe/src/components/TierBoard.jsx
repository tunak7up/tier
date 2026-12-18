import { Fragment } from "react";
import { LoaderCircle, Search, Trash2 } from "lucide-react";
import CharacterCard from "./CharacterCard";
import AdBanner from "./AdBanner";
import { normalizeId, tierDisplayLabel, TIERS } from "../constants";

/**
 * Renders a desktop category matrix and a vertically stacked mobile board.
 *
 * Props:
 *   visibleCharacters   – filtered character array
 *   categories          – category definitions for the selected tier list
 *   ratingsByCategory   – Map<categoryId, Map<characterId, tierLabel>>
 *   isTierListLoaded    – whether ratings for the selected tier list have loaded
 *   isEditMode          – boolean
 *   draggedCharId       – string | null
 *   dragOverTier        – string | null
 *   deletingTarget      – { characterId, categoryId, characterName, categoryName } | null
 *   onDragStart, onDragEnd, onDragOver, onDragLeave, onDrop
 *   onDeleteDragOver, onDeleteDragLeave, onDeleteDrop
 *   onResetFilters      – called when "Clear filters" is clicked
 */
export default function TierBoard({
  visibleCharacters,
  searchActive,
  categories,
  ratingsByCategory,
  isTierListLoaded,
  isEditMode,
  draggedCharId,
  dragOverTier,
  deletingTarget,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDragLeave,
  onDrop,
  onDeleteDragOver,
  onDeleteDragLeave,
  onDeleteDrop,
  onResetFilters,
}) {
  const categoryCount = categories.length;
  const unrankedCharacters = visibleCharacters.filter((character) => {
    const characterId = String(normalizeId(character));
    const hasAnyRating = categories.some((category) =>
      ratingsByCategory.get(category.id)?.has(characterId),
    );
    const hasMissingCategory = categories.some(
      (category) => !ratingsByCategory.get(category.id)?.has(characterId),
    );
    return !hasAnyRating || (isEditMode && searchActive && hasMissingCategory);
  });

  function renderCharacters(characters, tier, category, className = "", key) {
    const isTargetHover =
      isEditMode && dragOverTier === `${category?.id}:${tier}`;
    return (
      <div
        key={key}
        className={`tier-category-cell ${className} ${isTargetHover ? "tier-drop-hover" : ""}`}
        onDragOver={
          category ? (event) => onDragOver(event, tier, category) : undefined
        }
        onDragLeave={
          category ? (event) => onDragLeave(event, tier, category) : undefined
        }
        onDrop={category ? (event) => onDrop(event, tier, category) : undefined}
      >
        {characters.map((character) => {
          const charId = String(normalizeId(character));
          const isDeleting = Boolean(
            deletingTarget &&
            category &&
            deletingTarget.characterId === charId &&
            deletingTarget.categoryId === category.id,
          );
          return (
            <CharacterCard
              key={charId}
              character={character}
              tier={tier}
              isDraggable={isEditMode}
              onDragStart={(event, draggedCharacter, fromTier) =>
                onDragStart(event, draggedCharacter, fromTier, category)
              }
              onDragEnd={onDragEnd}
              isDragging={draggedCharId === charId}
              isDeleting={isDeleting}
            />
          );
        })}
        {!characters.length && isEditMode && category && (
          <span className="empty-tier">
            Drop here to rank {tierDisplayLabel(tier)}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="tier-board-scroll">
      <section
        className={`tier-board ${categoryCount === 3 ? "tier-board-three-category" : ""} ${isEditMode ? "tier-board-editing" : ""}`}
        style={{
          "--tier-category-count": categoryCount,
          "--tier-board-min-width": `${Math.max(1000, 60 + categoryCount * 240)}px`,
        }}
        aria-label="Ranked characters"
      >
        <div className="tier-board-desktop">
          <div className="tier-board-table">
            <div className="tier-board-header">
              <div className="tier-board-corner" aria-hidden="true" />
              {categories.map((category) => (
                <h2 className="tier-category-heading" key={category.id}>
                  {category.name}
                </h2>
              ))}
            </div>

            {TIERS.map((tier) => (
              <div className="tier-row" key={tier}>
                <div
                  className={`tier-row-label tier-row-${tier.toLowerCase()}`}
                >
                  <strong>{tierDisplayLabel(tier)}</strong>
                </div>
                {categories.map((category) => {
                  const tierCharacters = visibleCharacters.filter(
                    (character) =>
                      ratingsByCategory
                        .get(category.id)
                        ?.get(String(normalizeId(character))) === tier,
                  );
                  return renderCharacters(
                    tierCharacters,
                    tier,
                    category,
                    "",
                    category.id,
                  );
                })}
              </div>
            ))}
            {unrankedCharacters.length > 0 && (
              <div className="tier-row tier-row-unranked-container">
                <div className="tier-row-label tier-row-unranked">
                  <strong>—</strong>
                </div>
                {renderCharacters(
                  unrankedCharacters,
                  "Unranked",
                  null,
                  "tier-unranked-cell",
                )}
              </div>
            )}
          </div>
          {isEditMode && (
            <div
              className={`tier-delete-dropzone ${dragOverTier === "delete" ? "tier-delete-dropzone-active" : ""} ${deletingTarget ? "tier-delete-dropzone-deleting" : ""}`}
              onDragOver={onDeleteDragOver}
              onDragLeave={onDeleteDragLeave}
              onDrop={onDeleteDrop}
              aria-label="Drop a character here to remove its tier rating"
              aria-busy={Boolean(deletingTarget)}
            >
              {deletingTarget ? (
                <>
                  <LoaderCircle size={20} className="spin" />
                  <span>Deleting…</span>
                </>
              ) : (
                <>
                  <Trash2 size={20} />
                  {/* <span>Drop here to remove rating</span> */}
                </>
              )}
            </div>
          )}
        </div>

        <div className="tier-board-mobile">
          {TIERS.map((tier) => (
            <Fragment key={tier}>
              {/* Mobile Tier: zone 6138300, banner 300x50 */}
              {isTierListLoaded &&
                ["T0_5", "T1", "T1_5", "T4"].includes(tier) && (
                  <AdBanner
                    zoneId="6138300"
                    className="tier-mobile-ad"
                    adClassName="eas6a97888e10"
                    mobileOnly
                  />
                )}
              <section className="mobile-tier-section">
                <h2
                  className={`mobile-tier-label tier-row-${tier.toLowerCase()}`}
                >
                  {tierDisplayLabel(tier)}
                </h2>
                {categories.map((category) => {
                  const tierCharacters = visibleCharacters.filter(
                    (character) =>
                      ratingsByCategory
                        .get(category.id)
                        ?.get(String(normalizeId(character))) === tier,
                  );
                  return (
                    <div className="mobile-tier-category" key={category.id}>
                      <h3 className="mobile-category-heading">
                        {category.name}
                      </h3>
                      {renderCharacters(
                        tierCharacters,
                        tier,
                        category,
                        "mobile-category-cell",
                        category.id,
                      )}
                    </div>
                  );
                })}
              </section>
            </Fragment>
          ))}
          {unrankedCharacters.length > 0 && (
            <Fragment>
              {/* Mobile Tier: zone 6138300, banner 300x50 */}
              {/* {isTierListLoaded && (
                <AdBanner
                  zoneId="6138300"
                  className="tier-mobile-ad"
                  adClassName="eas6a97888e10"
                  mobileOnly
                />
              )} */}
              <section className="mobile-tier-section">
                <h2 className="mobile-tier-label tier-row-unranked">
                  Unranked
                </h2>
                {renderCharacters(
                  unrankedCharacters,
                  "Unranked",
                  null,
                  "mobile-category-cell",
                )}
              </section>
            </Fragment>
          )}
        </div>

        {!visibleCharacters.length && (
          <div className="empty-board">
            <Search size={24} />
            <strong>No characters match these filters</strong>
            <button className="button button-quiet" onClick={onResetFilters}>
              Clear filters
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
