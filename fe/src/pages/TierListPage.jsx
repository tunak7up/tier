import { useContext, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, LogIn, Pencil, Sparkles } from "lucide-react";
import { Link, useLocation, useNavigationType } from "react-router-dom";

import { apiRequest } from "../api";
import { useAuth } from "../auth-context";
import { TierListScrollRestorationContext } from "../scroll-restoration-context";
import {
  categoriesForTierList,
  normalizeId,
  normalizeListName,
  tierLabel,
  classLabel,
  elementLabel,
  ratingMatchesCategory,
} from "../constants";
import {
  readField,
  formatChangelogDate,
  formatLastUpdated,
} from "../utils/formatters";

import { useTierData } from "../hooks/useTierData";
import { useDragDrop } from "../hooks/useDragDrop";

import ChangelogPanel from "../components/ChangelogPanel";
import CharacterFilterBar from "../components/CharacterFilterBar";
import TierBoard from "../components/TierBoard";
import TierMoveModal from "../components/TierMoveModal";

export default function TierListPage() {
  const { session } = useAuth();
  const location = useLocation();
  const navigationType = useNavigationType();
  const shouldRestoreScroll = useContext(TierListScrollRestorationContext);
  const restoredLocationKey = useRef("");
  const canSaveScrollPosition = useRef(navigationType !== "POP");

  // ── Data layer ──────────────────────────────────────────────────────────────
  const {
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
    ratingsLoading,
    error,
    setError,
    refreshLogs,
  } = useTierData();

  useLayoutEffect(() => {
    const storageKey = `tierListScroll:${location.key}`;
    canSaveScrollPosition.current = navigationType !== "POP";
    const saveScrollPosition = () => {
      if (!canSaveScrollPosition.current) return;
      sessionStorage.setItem(storageKey, String(window.scrollY));
    };

    window.addEventListener("scroll", saveScrollPosition, { passive: true });
    return () => window.removeEventListener("scroll", saveScrollPosition);
  }, [location.key, navigationType]);

  useLayoutEffect(() => {
    if (
      navigationType !== "POP" ||
      !shouldRestoreScroll ||
      loading ||
      !selectedListId ||
      !Object.hasOwn(ratingsByList, selectedListId) ||
      restoredLocationKey.current === location.key
    )
      return undefined;

    restoredLocationKey.current = location.key;
    const savedScrollPosition = Number(
      sessionStorage.getItem(`tierListScroll:${location.key}`),
    );
    if (!Number.isFinite(savedScrollPosition)) {
      canSaveScrollPosition.current = true;
      return undefined;
    }

    let frame = 0;
    let timeout;
    let expired = false;
    let observer;
    let restored = false;

    function restoreScrollPosition() {
      if (restored) return;
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll < savedScrollPosition && !expired) return;

      window.scrollTo(0, Math.min(savedScrollPosition, Math.max(0, maxScroll)));
      if (Math.abs(window.scrollY - savedScrollPosition) < 2 || expired) {
        restored = true;
        canSaveScrollPosition.current = true;
        observer?.disconnect();
        window.clearTimeout(timeout);
      }
    }

    frame = window.requestAnimationFrame(() => {
      restoreScrollPosition();
      if (restored) return;
      observer = new ResizeObserver(restoreScrollPosition);
      observer.observe(document.documentElement);
      if (document.body) observer.observe(document.body);
      timeout = window.setTimeout(() => {
        expired = true;
        restoreScrollPosition();
      }, 1500);
    });

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timeout);
      observer?.disconnect();
    };
  }, [
    location.key,
    loading,
    navigationType,
    ratingsByList,
    selectedListId,
    shouldRestoreScroll,
  ]);

  // ── Local UI state ──────────────────────────────────────────────────────────
  const [isEditMode, setIsEditMode] = useState(false);
  const [showReasonPrompt, setShowReasonPrompt] = useState(true);
  const [notice, setNotice] = useState("");
  const [tierListOptionsOpen, setTierListOptionsOpen] = useState(false);

  // ── Filter state ────────────────────────────────────────────────────────────
  const [search, setSearch] = useState("");
  const [rarity, setRarity] = useState("");
  const [elements, setElements] = useState([]);
  const [classes, setClasses] = useState([]);

  function resetFilters() {
    setSearch("");
    setRarity("");
    setElements([]);
    setClasses([]);
  }

  // ── Drag & drop ─────────────────────────────────────────────────────────────
  const {
    draggedCharId,
    dragOverTier,
    pendingMove,
    setPendingMove,
    savingMove,
    handleDragStart,
    handleDragEnd,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleDeleteDragOver,
    handleDeleteDrop,
    handleConfirmMove,
  } = useDragDrop({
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
  });

  // ── Derived data ─────────────────────────────────────────────────────────────
  const visibleCharacters = useMemo(
    () =>
      characters.filter((character) => {
        const name = String(readField(character, "name") ?? "").toLowerCase();
        const charRarity = String(readField(character, "rarity") ?? "");
        const charElement = elementLabel(readField(character, "element"));
        const charClass = classLabel(readField(character, "class"));
        return (
          (!search || name.includes(search.trim().toLowerCase())) &&
          (!rarity || charRarity === rarity) &&
          (!elements.length || elements.includes(charElement)) &&
          (!classes.length || classes.includes(charClass))
        );
      }),
    [characters, search, rarity, elements, classes],
  );

  const lastUpdated = useMemo(() => {
    const latest = (ratingsByList[selectedListId] ?? []).reduce(
      (acc, rating) => {
        const updatedAt = readField(rating, "updatedAt");
        return updatedAt && (!acc || new Date(updatedAt) > new Date(acc))
          ? updatedAt
          : acc;
      },
      null,
    );
    return formatLastUpdated(latest);
  }, [ratingsByList, selectedListId]);

  const selectedTierList = tierLists.find(
    (list) => String(normalizeId(list)) === selectedListId,
  );
  const tierListOptions = tierLists.map((list, index) => {
    const name = normalizeListName(list);
    const normalizedName = name.toLowerCase().replace(/[^a-z]/g, "");
    const categoryImage = normalizedName.includes("arena")
      ? "/TierList/PVP.webp"
      : normalizedName === "pve"
        ? "/TierList/PVE.webp"
        : normalizedName.includes("guildwar")
          ? "/TierList/GuildWar.webp"
          : undefined;
    return {
      id: String(normalizeId(list)),
      list,
      name,
      categoryImage,
      artIndex: index % 3,
    };
  });
  const selectedTierListOption = tierListOptions.find(
    (option) => option.id === selectedListId,
  );
  const categories = categoriesForTierList(selectedTierList);

  const logGroups = useMemo(() => {
    const filtered = logs
      .filter((log) => String(readField(log, "tierListId")) === selectedListId)
      .sort(
        (a, b) =>
          new Date(readField(b, "changedAt")) -
          new Date(readField(a, "changedAt")),
      );

    const groups = new Map();
    filtered.forEach((log) => {
      const date = formatChangelogDate(readField(log, "changedAt"));
      groups.set(date, [...(groups.get(date) ?? []), log]);
    });
    return [...groups.entries()];
  }, [logs, selectedListId]);

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <section
      className="tier-page"
      onClickCapture={(event) => {
        if (
          event.target instanceof Element &&
          event.target.closest('a[href^="/characters/"]')
        ) {
          sessionStorage.setItem(
            `tierListScroll:${location.key}`,
            String(window.scrollY),
          );
        }
      }}
    >
      {/* Page heading + admin controls */}
      <div className="page-heading">
        <div>
          <h1>
            Ark Re:Code <span>Tier List</span>
          </h1>
          <p className="page-subtitle">Last updated: {lastUpdated}</p>
        </div>

        <div className="heading-actions">
          {session ? (
            <>
              {isEditMode && (
                <button
                  type="button"
                  className="button button-quiet"
                  aria-pressed={showReasonPrompt}
                  onClick={() => setShowReasonPrompt((enabled) => !enabled)}
                  title="Toggle the reason prompt when moving a character"
                >
                  Reason prompt: {showReasonPrompt ? "On" : "Off"}
                </button>
              )}
              <button
                type="button"
                className={`button ${isEditMode ? "button-edit-active" : "button-secondary"}`}
                onClick={() => setIsEditMode((prev) => !prev)}
                title="Toggle drag and drop tier editing"
              >
                {isEditMode ? (
                  <>
                    <Check size={16} /> Done Editing
                  </>
                ) : (
                  <>
                    <Pencil size={16} /> Edit Tier List
                  </>
                )}
              </button>
              <Link className="button button-quiet" to="/admin/ratings">
                Manage ratings
              </Link>
            </>
          ) : (
            <></>
          )}
        </div>
      </div>

      {/* Success toast */}
      {notice && (
        <div className="form-success toast-notice">
          <Check size={16} />
          <span>{notice}</span>
          <button
            type="button"
            className="notice-close"
            onClick={() => setNotice("")}
          >
            ×
          </button>
        </div>
      )}

      {/* Edit mode guide banner */}
      {isEditMode && (
        <div className="edit-mode-guide">
          <div className="edit-guide-content">
            <span className="edit-guide-badge">
              <Sparkles size={13} /> ADMIN EDIT MODE
            </span>
            <span>
              Drag a ranked character within its category to change tiers.
              Search for a character to add it to another category.
            </span>
          </div>
        </div>
      )}

      {/* Changelog */}
      <ChangelogPanel
        selectedTierList={selectedTierList}
        logsOpen={logsOpen}
        setLogsOpen={setLogsOpen}
        logsLoaded={logsLoaded}
        logGroups={logGroups}
        characters={characters}
        error={error}
      />

      {/* Tier list selector */}
      <div className="tier-list-picker">
        {selectedTierListOption && (
          <button
            type="button"
            className={`tier-list-tab tier-list-current is-selected tab-art-${selectedTierListOption.artIndex}${selectedTierListOption.categoryImage ? " has-category-image" : ""}`}
            style={
              selectedTierListOption.categoryImage
                ? {
                    "--tier-list-image": `url("${selectedTierListOption.categoryImage}")`,
                  }
                : undefined
            }
            aria-expanded={tierListOptionsOpen}
            aria-controls="tier-list-options"
            onClick={() => setTierListOptionsOpen((open) => !open)}
          >
            <span>{selectedTierListOption.name}</span>
            <ChevronDown
              className={
                tierListOptionsOpen
                  ? "tier-list-chevron is-open"
                  : "tier-list-chevron"
              }
              size={18}
              aria-hidden="true"
            />
          </button>
        )}
        <div
          className={`tier-list-options${tierListOptionsOpen ? " is-open" : ""}`}
          id="tier-list-options"
          role="group"
          aria-label="Choose a tier list"
        >
          {tierListOptions.map(
            ({ id, list, name, categoryImage, artIndex }) => (
              <button
                key={id}
                type="button"
                aria-pressed={id === selectedListId}
                className={`tier-list-tab tier-list-option ${id === selectedListId ? "is-selected" : ""} tab-art-${artIndex}${categoryImage ? " has-category-image" : ""}`}
                style={
                  categoryImage
                    ? { "--tier-list-image": `url("${categoryImage}")` }
                    : undefined
                }
                onClick={() => {
                  setSelectedListId(id);
                  setTierListOptionsOpen(false);
                }}
              >
                <span>{name}</span>
                <small>{readField(list, "description")}</small>
              </button>
            ),
          )}
        </div>
        {!loading && tierLists.length === 0 && (
          <p className="empty-hint">No tier list categories are available.</p>
        )}
      </div>

      {/* Filters */}
      <CharacterFilterBar
        search={search}
        setSearch={setSearch}
        rarity={rarity}
        setRarity={setRarity}
        elements={elements}
        setElements={setElements}
        classes={classes}
        setClasses={setClasses}
        onReset={resetFilters}
        visibleCount={visibleCharacters.length}
      />

      {/* Errors & loading */}
      {error && !loading && <div className="error-banner">{error}</div>}
      {loading || ratingsLoading ? (
        <div className="loading-state tier-board-loading">
          <span className="spinner" /> Loading tier data…
        </div>
      ) : Object.hasOwn(ratingsByList, selectedListId) ? (
        <div className="tier-category-boards">
          <TierBoard
            visibleCharacters={visibleCharacters}
            searchActive={Boolean(search.trim())}
            categories={categories}
            ratingsByCategory={
              new Map(
                categories.map((category) => [
                  category.id,
                  new Map(
                    (ratingsByList[selectedListId] ?? [])
                      .filter((rating) =>
                        ratingMatchesCategory(rating, category),
                      )
                      .map((rating) => [
                        String(readField(rating, "characterId")),
                        tierLabel(readField(rating, "tier")),
                      ]),
                  ),
                ]),
              )
            }
            isEditMode={isEditMode}
            draggedCharId={draggedCharId}
            dragOverTier={dragOverTier}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onDeleteDragOver={handleDeleteDragOver}
            onDeleteDrop={handleDeleteDrop}
            onResetFilters={resetFilters}
          />
        </div>
      ) : null}

      {/* Tier move confirmation modal */}
      <TierMoveModal
        pendingMove={pendingMove}
        savingMove={savingMove}
        onReasonChange={(reason) => setPendingMove({ ...pendingMove, reason })}
        onConfirm={handleConfirmMove}
        onCancel={() => setPendingMove(null)}
      />

      <p className="tier-footnote">
        Ark ReCode Tier List reflect community's characters guide, ranking and
        team.
      </p>
    </section>
  );
}
