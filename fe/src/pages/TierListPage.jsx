import { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, LoaderCircle, Pencil } from "lucide-react";
import { useLocation, useNavigationType } from "react-router-dom";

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
    setLogs,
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
  const isAdmin = session?.role === "Admin";
  const [isEditMode, setIsEditMode] = useState(() => {
    if (navigationType !== "POP" || !session) return false;
    return sessionStorage.getItem(`tierListEditMode:${location.key}`) === "true";
  });
  const [showReasonPrompt, setShowReasonPrompt] = useState(() => {
    if (navigationType !== "POP" || !session) return true;
    const saved = sessionStorage.getItem(`tierListReasonPrompt:${location.key}`);
    return saved === null ? true : saved === "true";
  });
  const effectiveEditMode = Boolean(session) && isEditMode;
  const [notice, setNotice] = useState("");
  const [tierListOptionsOpen, setTierListOptionsOpen] = useState(false);

  useEffect(() => {
    const editModeKey = `tierListEditMode:${location.key}`;
    const reasonPromptKey = `tierListReasonPrompt:${location.key}`;
    if (!session) {
      sessionStorage.removeItem(editModeKey);
      sessionStorage.removeItem(reasonPromptKey);
      return;
    }
    sessionStorage.setItem(editModeKey, String(isEditMode));
    sessionStorage.setItem(reasonPromptKey, String(showReasonPrompt));
  }, [isEditMode, showReasonPrompt, location.key, session]);

  async function handleDeleteLogs(ids) {
    if (!isAdmin || !session?.token || !ids.length) return;
    setError("");
    await apiRequest("/api/tierrating/logs", {
      method: "DELETE",
      token: session.token,
      body: JSON.stringify(ids),
    });
    const deletedSet = new Set(ids.map((id) => Number(id)));
    setLogs((current) =>
      current.filter((log) => !deletedSet.has(Number(readField(log, "id")))),
    );
    refreshLogs();
  }

  async function handleUpdateLog(id, dto) {
    if (!isAdmin || !session?.token) {
      throw new Error("Admin login is required to edit change logs.");
    }
    const updatedLog = await apiRequest(`/api/tierrating/logs/${id}`, {
      method: "PUT",
      token: session.token,
      body: JSON.stringify(dto),
    });
    setLogs((current) =>
      current.map((log) =>
        Number(readField(log, "id")) === id ? updatedLog : log,
      ),
    );
  }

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
    deletingTarget,
    handleDragStart,
    handleDragEnd,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleDeleteDragOver,
    handleDeleteDragLeave,
    handleDeleteDrop,
    handleConfirmMove,
  } = useDragDrop({
    isEditMode: effectiveEditMode,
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
  const categories = useMemo(
    () => categoriesForTierList(selectedTierList),
    [selectedTierList],
  );

  const ratingsByCategory = useMemo(
    () =>
      new Map(
        categories.map((category) => [
          category.id,
          new Map(
            (ratingsByList[selectedListId] ?? [])
              .filter((rating) => ratingMatchesCategory(rating, category))
              .map((rating) => [
                String(readField(rating, "characterId")),
                tierLabel(readField(rating, "tier")),
              ]),
          ),
        ]),
      ),
    [categories, ratingsByList, selectedListId],
  );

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
          if (session) {
            sessionStorage.setItem(
              `tierListEditMode:${location.key}`,
              String(isEditMode),
            );
            sessionStorage.setItem(
              `tierListReasonPrompt:${location.key}`,
              String(showReasonPrompt),
            );
          }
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
              {effectiveEditMode && (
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
                className={`button ${effectiveEditMode ? "button-edit-active" : "button-secondary"}`}
                onClick={() => setIsEditMode((prev) => !prev)}
                title="Toggle drag and drop tier editing"
              >
                {effectiveEditMode ? (
                  <>
                    <Check size={16} /> Done Editing
                  </>
                ) : (
                  <>
                    <Pencil size={16} /> Edit Tier List
                  </>
                )}
              </button>
            </>
          ) : (
            <></>
          )}
        </div>
      </div>

      {/* Deleting status toast */}
      {deletingTarget && (
        <div className="toast-notice toast-deleting" role="status" aria-live="polite">
          <LoaderCircle size={16} className="spin" />
          <span>
            Deleting {deletingTarget.characterName} from {deletingTarget.categoryName}…
          </span>
        </div>
      )}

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

      {/* Changelog */}
      <ChangelogPanel
        selectedTierList={selectedTierList}
        logsOpen={logsOpen}
        setLogsOpen={setLogsOpen}
        logsLoaded={logsLoaded}
        logGroups={logGroups}
        characters={characters}
        error={error}
        isAdmin={isAdmin}
        onDeleteLogs={handleDeleteLogs}
        onUpdateLog={handleUpdateLog}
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
            ratingsByCategory={ratingsByCategory}
            isTierListLoaded={Object.hasOwn(ratingsByList, selectedListId)}
            isEditMode={effectiveEditMode}
            draggedCharId={draggedCharId}
            dragOverTier={dragOverTier}
            deletingTarget={deletingTarget}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onDeleteDragOver={handleDeleteDragOver}
            onDeleteDragLeave={handleDeleteDragLeave}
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
        Tier reflect community's characters guide, ranking and team.
      </p>
    </section>
  );
}
