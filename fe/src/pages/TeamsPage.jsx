import {
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ChevronDown,
  Edit3,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  UserRound,
  Users,
  X,
} from "lucide-react";
import {
  Link,
  useLocation,
  useNavigate,
  useNavigationType,
} from "react-router-dom";
import { apiRequest } from "../api";
import { useAuth } from "../auth-context";
import { TeamsScrollRestorationContext } from "../scroll-restoration-context";
import AdBanner from "../components/AdBanner";
import CharacterImage from "../components/CharacterImage";
import CharacterFilterBar from "../components/CharacterFilterBar";
import {
  CLASSES,
  ELEMENTS,
  characterPath,
  classLabel,
  elementLabel,
} from "../constants";
import { formatLastUpdated, readField } from "../utils/formatters";
import "./TeamsPage.css";

const MODES = [
  { key: "Arena", label: "Arena", slots: 4, banner: "/TierList/PVP.webp" },
  {
    key: "Guild_War",
    label: "Guild War",
    slots: 3,
    banner: "/TierList/GuildWar.webp",
  },
];

const MAX_TEAM_COUNTERS = 12;

function normalizeEnum(value) {
  return String(value ?? "")
    .replace(/[\s_-]/g, "")
    .toLowerCase();
}

function modeMatches(teamMode, mode) {
  const value = normalizeEnum(teamMode);
  if (value === "0") return mode.key === "Arena";
  if (value === "1") return mode.key === "Guild_War";
  return value === normalizeEnum(mode.key);
}

function isDefense(teamType) {
  const value = normalizeEnum(teamType);
  return value === "1" || value === "defense";
}

function teamMembers(team) {
  return (
    readField(team, "teamMemberDtos") ?? readField(team, "teamMembers") ?? []
  );
}

function teamCounters(team) {
  return (
    readField(team, "teamCounterDtos") ?? readField(team, "teamCounters") ?? []
  );
}

function CharacterIcon({ character, variant = "member" }) {
  const name = readField(character, "name") || "Character";
  const element = elementLabel(readField(character, "element"));
  const elementIcon = ELEMENTS.find((item) => item.name === element)?.icon;
  const characterClass = classLabel(readField(character, "class"));
  const classIcon = CLASSES.find((item) => item.name === characterClass)?.icon;
  const rarity = Math.max(
    0,
    Math.min(5, Number(readField(character, "rarity")) || 0),
  );

  return (
    <Link
      className={`team-character ${variant === "counter" ? "is-counter" : ""}`}
      to={characterPath(character)}
      state={{ fromTeams: true }}
      title={name}
      aria-label={`View ${name}`}
    >
      <span className="team-character-orbit">
        <CharacterImage
          character={character}
          className="team-character-portrait"
        />
        {classIcon && (
          <img
            className="character-class-icon"
            src={classIcon}
            alt={characterClass}
          />
        )}
        {elementIcon && (
          <img className="character-element" src={elementIcon} alt={element} />
        )}
        {rarity > 0 && (
          <span
            className="character-card-rarity"
            aria-label={`${rarity} stars`}
          >
            <span className="character-card-rarity-value">{rarity}</span>
            <span className="character-card-rarity-star" aria-hidden="true">
              ★
            </span>
          </span>
        )}
      </span>
      <span className="team-character-name">{name}</span>
    </Link>
  );
}

function EmptyCharacterSlot({ index }) {
  return (
    <div
      className="team-character is-empty"
      aria-label={`Member slot ${index + 1} is empty`}
    >
      <span className="team-character-orbit">
        <span className="team-empty-orbit">
          <UserRound size={23} aria-hidden="true" />
        </span>
      </span>
      <span className="team-character-name">Empty slot</span>
    </div>
  );
}

function TeamCard({ team, slots, canEdit, isAdmin, onEdit, onToggleDisplay }) {
  const [showDisplayStatus, setShowDisplayStatus] = useState(false);
  const id = readField(team, "id");
  const name = readField(team, "name") || `Team #${id}`;
  const display = readField(team, "display") !== false;
  const defense = isDefense(readField(team, "teamType"));
  const members = teamMembers(team);
  const memberBySlot = new Map(
    members.map((member) => [Number(readField(member, "slot")), member]),
  );
  const counters = teamCounters(team);
  const visibleSlotCount = Math.max(
    slots,
    ...members.map((member) => Number(readField(member, "slot")) || 0),
  );
  const tips = readField(team, "tips");
  const counterHeading = defense ? "Weak Against" : "Strong Against";

  return (
    <article
      className={`team-card ${canEdit ? "is-editable" : ""} ${defense ? "team-card-defense" : "team-card-offense"}`}
    >
      <div className="team-card-main">
        <header className="team-card-header">
          <h2>{name}</h2>
          <div className="team-header-actions">
            <div className="team-type-label">
              <img
                className="team-type-icon"
                src={defense ? "/Team/defense.png" : "/Team/attack.png"}
                alt={defense ? "Defense" : "Offense"}
                width="32"
                height="32"
              />
              <span>{defense ? "Defense" : "Offense"}</span>
            </div>
            {canEdit && (
              <button
                className="button button-quiet team-edit-button team-edit-button-mobile"
                type="button"
                onClick={() => onEdit(team)}
                aria-label={`Edit ${name}`}
              >
                <Edit3 size={15} />
                Edit
              </button>
            )}
          </div>
        </header>

        <section className="team-section" aria-label="Team members">
          <div className="team-section-heading">
            <h3>Members</h3>
          </div>
          <div className="team-character-list">
            {Array.from({ length: visibleSlotCount }, (_, index) => {
              const member = memberBySlot.get(index + 1);
              return member ? (
                <CharacterIcon
                  key={readField(member, "characterId") ?? `member-${index}`}
                  character={member}
                />
              ) : (
                <EmptyCharacterSlot key={`empty-${index}`} index={index} />
              );
            })}
          </div>
        </section>

        <section
          className="team-section team-counter-section"
          aria-label="Counter characters"
        >
          <div className="team-section-heading">
            <h3>{counterHeading}</h3>
          </div>
          {counters.length ? (
            <div className="team-counter-list">
              {counters.map((character, index) => (
                <CharacterIcon
                  key={
                    readField(character, "characterId") ?? `counter-${index}`
                  }
                  character={character}
                  variant="counter"
                />
              ))}
            </div>
          ) : (
            <p className="team-no-counters">No counter suggestions yet.</p>
          )}
        </section>
      </div>

      <aside className="team-comments">
        <div className="team-comments-header">
          <h3>Comments</h3>
          <div className="team-card-actions">
            {isAdmin && (
              <button
                className="button button-quiet team-visibility-button"
                type="button"
                onClick={() => onToggleDisplay(team)}
                aria-label={`${display ? "Hide" : "Show"} ${name}`}
                title={display ? "Visible to users" : "Hidden from users"}
              >
                {display ? <Eye size={15} /> : <EyeOff size={15} />}
              </button>
            )}
            {canEdit && !isAdmin && (
              <button
                className="button button-quiet team-visibility-button"
                type="button"
                onClick={() => setShowDisplayStatus((shown) => !shown)}
                aria-label={
                  display
                    ? `${name} is visible to other users`
                    : `${name} is awaiting admin review`
                }
                aria-expanded={showDisplayStatus}
                aria-controls={`team-display-status-${id}`}
                title={
                  display
                    ? "Your team is visible to other users."
                    : "Your team will be visible to other users after reviewed by our Admin."
                }
              >
                {display ? <Eye size={15} /> : <EyeOff size={15} />}
              </button>
            )}
            {canEdit && (
              <button
                className="button button-quiet team-edit-button team-edit-button-desktop"
                type="button"
                onClick={() => onEdit(team)}
                aria-label={`Edit ${name}`}
              >
                <Edit3 size={15} />
                Edit
              </button>
            )}
          </div>
        </div>
        {canEdit && !isAdmin && showDisplayStatus && (
          <div
            className={`team-display-status ${display ? "is-approved" : "is-pending"}`}
            id={`team-display-status-${id}`}
            role="status"
          >
            <strong>Status: {display ? "Approved" : "Awaiting Review"}</strong>
            <span>
              {display
                ? "Your team is visible to other users."
                : "Your team will be visible to other users after reviewed by our Admin."}
            </span>
          </div>
        )}
        <p>{tips || "No comments yet."}</p>
      </aside>
    </article>
  );
}

function createTeamDraft(team, defaultMode) {
  const teamMode = team ? readField(team, "mode") : defaultMode;
  const mode =
    normalizeEnum(teamMode) === "1" || normalizeEnum(teamMode) === "guildwar"
      ? "Guild_War"
      : "Arena";
  const slotCount = MODES.find((option) => option.key === mode)?.slots ?? 4;
  const slots = Array(slotCount).fill(null);

  if (team) {
    for (const member of teamMembers(team)) {
      const slot = Number(readField(member, "slot"));
      const characterId = Number(readField(member, "characterId"));
      if (
        Number.isInteger(slot) &&
        slot >= 1 &&
        slot <= slotCount &&
        Number.isInteger(characterId)
      ) {
        slots[slot - 1] = characterId;
      }
    }
  }

  return {
    id: team ? Number(readField(team, "id")) : null,
    name: team ? readField(team, "name") || "" : "",
    mode,
    teamType:
      team && isDefense(readField(team, "teamType")) ? "Defense" : "Offense",
    tips: team ? readField(team, "tips") || "" : "",
    slots,
    counterIds: team
      ? teamCounters(team)
          .map((character) => Number(readField(character, "characterId")))
          .filter(Number.isInteger)
      : [],
  };
}

function TeamEditorModal({
  draft,
  setDraft,
  characters,
  characterLoading,
  saving,
  error,
  onClose,
  onSave,
  onDelete,
  onError,
}) {
  const [picker, setPicker] = useState(null);
  const [pickerSearch, setPickerSearch] = useState("");
  const [pickerElements, setPickerElements] = useState([]);
  const [pickerClasses, setPickerClasses] = useState([]);
  const tipsTextareaRef = useRef(null);
  const mode = MODES.find((option) => option.key === draft.mode) ?? MODES[0];
  const counterHeading =
    draft.teamType === "Defense" ? "Weak Against" : "Strong Against";
  const counterLimitReached = draft.counterIds.length >= MAX_TEAM_COUNTERS;
  const availableSlots = mode.slots;
  const query = pickerSearch.trim().toLocaleLowerCase();
  const availableCharacters = characters.filter((character) => {
    const name = String(readField(character, "name") || "").toLocaleLowerCase();
    const element = elementLabel(readField(character, "element"));
    const characterClass = classLabel(readField(character, "class"));
    if (query && !name.includes(query)) return false;
    if (pickerElements.length && !pickerElements.includes(element))
      return false;
    if (pickerClasses.length && !pickerClasses.includes(characterClass))
      return false;
    if (picker?.kind === "member") {
      const id = Number(readField(character, "id"));
      return !draft.slots.includes(id) || draft.slots[picker.slotIndex] === id;
    }
    return true;
  });

  useLayoutEffect(() => {
    const textarea = tipsTextareaRef.current;
    if (!textarea) return;

    textarea.style.height = "auto";
    textarea.style.height = `${textarea.scrollHeight}px`;
  }, [draft.tips]);

  function changeMode(nextMode) {
    const nextSlotCount =
      MODES.find((option) => option.key === nextMode)?.slots ?? 4;
    if (
      draft.slots
        .slice(nextSlotCount)
        .some((characterId) => characterId !== null)
    ) {
      onError(
        `Remove the member from slot ${nextSlotCount + 1} before switching to ${nextMode === "Guild_War" ? "Guild War" : "Arena"}.`,
      );
      return;
    }
    onError("");
    const nextSlots = Array(nextSlotCount).fill(null);
    draft.slots.forEach((characterId, index) => {
      if (index < nextSlots.length) nextSlots[index] = characterId;
    });
    setDraft({ ...draft, mode: nextMode, slots: nextSlots });
  }

  function selectCharacter(character) {
    const characterId = Number(readField(character, "id"));
    if (!Number.isInteger(characterId)) return;

    if (picker.kind === "member") {
      const slots = [...draft.slots];
      slots[picker.slotIndex] = characterId;
      setDraft({ ...draft, slots });
      onError("");
      closePicker();
      return;
    }

    const alreadySelected = draft.counterIds.includes(characterId);
    if (!alreadySelected && counterLimitReached) return;

    const selected = alreadySelected
      ? draft.counterIds.filter((id) => id !== characterId)
      : [...draft.counterIds, characterId];
    setDraft({ ...draft, counterIds: selected });
  }

  function openPicker(nextPicker) {
    setPicker(nextPicker);
    setPickerSearch("");
    setPickerElements([]);
    setPickerClasses([]);
  }

  function closePicker() {
    setPicker(null);
    setPickerSearch("");
    setPickerElements([]);
    setPickerClasses([]);
  }

  return (
    <div
      className="team-editor-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <section
        className="team-editor"
        role="dialog"
        aria-modal="true"
        aria-labelledby="team-editor-title"
      >
        <header className="team-editor-header">
          <div>
            <p className="eyebrow">{draft.id ? "TEAM SETTINGS" : "NEW TEAM"}</p>
            <h2 id="team-editor-title">
              {draft.id ? "Edit team" : "Add team"}
            </h2>
          </div>
          <button
            className="button button-quiet team-editor-close"
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close editor"
          >
            <X size={18} />
          </button>
        </header>

        <div className="team-editor-fields">
          <label>
            Team name
            <input
              autoFocus
              maxLength={100}
              value={draft.name}
              onChange={(event) =>
                setDraft({ ...draft, name: event.target.value })
              }
              placeholder="Enter a team name"
            />
          </label>
          <div className="team-editor-field-row">
            <label>
              Mode
              <select
                value={draft.mode}
                onChange={(event) => changeMode(event.target.value)}
              >
                {MODES.map((option) => (
                  <option key={option.key} value={option.key}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Team type
              <select
                value={draft.teamType}
                onChange={(event) =>
                  setDraft({ ...draft, teamType: event.target.value })
                }
              >
                <option value="Offense">Offense</option>
                <option value="Defense">Defense</option>
              </select>
            </label>
          </div>
          <label>
            Tips
            <textarea
              ref={tipsTextareaRef}
              className="team-editor-tips"
              rows={3}
              value={draft.tips}
              onChange={(event) =>
                setDraft({ ...draft, tips: event.target.value })
              }
              placeholder="Add team tips or comments"
            />
          </label>
        </div>

        <section className="team-editor-section">
          <div className="team-editor-section-heading">
            <div>
              <h3>Members</h3>
              <p>
                {mode.label} uses {availableSlots} member slots.
              </p>
            </div>
          </div>
          <div className="team-editor-member-slots">
            {draft.slots.map((characterId, index) => {
              const character = characters.find(
                (item) => Number(readField(item, "id")) === characterId,
              );
              return (
                <div
                  className={`team-editor-slot ${character ? "has-character" : ""}`}
                  key={`member-slot-${index + 1}`}
                >
                  <button
                    className="team-editor-slot-select"
                    type="button"
                    onClick={() =>
                      openPicker({ kind: "member", slotIndex: index })
                    }
                    aria-label={
                      character
                        ? `Replace slot ${index + 1} character`
                        : `Add character to slot ${index + 1}`
                    }
                  >
                    {character ? (
                      <>
                        <CharacterImage
                          character={character}
                          className="team-editor-portrait"
                        />
                        <span className="team-editor-slot-name">
                          {readField(character, "name")}
                        </span>
                        <span className="team-editor-slot-action">
                          <Edit3 size={14} />
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="team-editor-empty-icon">
                          <Plus size={19} />
                        </span>
                        <span className="team-editor-slot-name">
                          Slot {index + 1}
                        </span>
                      </>
                    )}
                  </button>
                  {character && (
                    <button
                      className="team-editor-slot-remove"
                      type="button"
                      onClick={() => {
                        const nextSlots = [...draft.slots];
                        nextSlots[index] = null;
                        setDraft({ ...draft, slots: nextSlots });
                        onError("");
                      }}
                      aria-label={`Remove slot ${index + 1} character`}
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section className="team-editor-section">
          <div className="team-editor-section-heading">
            <div>
              <h3>{counterHeading}</h3>
            </div>
            <button
              className="button button-quiet"
              type="button"
              onClick={() => openPicker({ kind: "counter" })}
            >
              <Plus size={15} /> Add characters
            </button>
          </div>
          {draft.counterIds.length > 0 && (
            <div className="team-editor-counter-list">
              {draft.counterIds.map((characterId) => {
                const character = characters.find(
                  (item) => Number(readField(item, "id")) === characterId,
                );
                return (
                  <span className="team-editor-counter-chip" key={characterId}>
                    {character && (
                      <CharacterImage
                        character={character}
                        className="team-editor-counter-portrait"
                      />
                    )}
                    <span>
                      {character?.name ?? `Character #${characterId}`}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          counterIds: draft.counterIds.filter(
                            (id) => id !== characterId,
                          ),
                        })
                      }
                      aria-label={`Remove ${character?.name ?? "counter"}`}
                    >
                      <X size={13} />
                    </button>
                  </span>
                );
              })}
            </div>
          )}
        </section>

        {characterLoading && (
          <p className="team-editor-status" role="status">
            Loading characters...
          </p>
        )}
        {error && (
          <div className="error-banner" role="alert">
            {error}
          </div>
        )}
        <footer className="team-editor-footer">
          {draft.id && (
            <button
              className="button button-danger"
              type="button"
              onClick={onDelete}
              disabled={saving}
            >
              <Trash2 size={15} /> Delete
            </button>
          )}
          <button
            className="button button-quiet"
            type="button"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>
          <button
            className="button button-primary"
            type="button"
            onClick={onSave}
            disabled={saving || characterLoading}
          >
            {saving ? "Saving..." : draft.id ? "Save changes" : "Add team"}
          </button>
        </footer>

        {picker && (
          <div
            className="team-picker-backdrop"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closePicker();
            }}
          >
            <section
              className="team-picker"
              role="dialog"
              aria-modal="true"
              aria-labelledby="team-picker-title"
            >
              <header className="team-picker-header">
                <h3 id="team-picker-title">
                  {picker.kind === "member"
                    ? `Select slot ${picker.slotIndex + 1} character`
                    : "Select counters"}
                </h3>
                <button
                  className="button button-quiet"
                  type="button"
                  onClick={closePicker}
                  aria-label="Close character picker"
                >
                  <X size={17} />
                </button>
              </header>
              <CharacterFilterBar
                search={pickerSearch}
                setSearch={setPickerSearch}
                elements={pickerElements}
                setElements={setPickerElements}
                classes={pickerClasses}
                setClasses={setPickerClasses}
                onReset={() => {
                  setPickerSearch("");
                  setPickerElements([]);
                  setPickerClasses([]);
                }}
                showCharacterFilters={false}
                showElementFilter
                showClassFilter
                filterLabel="Filter characters"
                searchLabel="Search characters"
                searchPlaceholder="Search characters..."
              />
              <div className="team-picker-list">
                {availableCharacters.map((character) => {
                  const characterId = Number(readField(character, "id"));
                  const selected =
                    picker.kind === "counter" &&
                    draft.counterIds.includes(characterId);
                  return (
                    <button
                      className={`team-picker-character ${selected ? "is-selected" : ""}`}
                      key={characterId}
                      type="button"
                      disabled={
                        picker.kind === "counter" &&
                        !selected &&
                        counterLimitReached
                      }
                      onClick={() => selectCharacter(character)}
                    >
                      <CharacterImage
                        character={character}
                        className="team-picker-portrait"
                      />
                      <span>{readField(character, "name")}</span>
                      {selected && (
                        <span className="team-picker-check">Selected</span>
                      )}
                    </button>
                  );
                })}
                {!characterLoading && availableCharacters.length === 0 && (
                  <p className="team-editor-status">No characters found.</p>
                )}
              </div>
              {picker.kind === "counter" && counterLimitReached && (
                <p className="team-editor-status" role="status">
                  Maximum of {MAX_TEAM_COUNTERS} counters selected. Remove a
                  selected counter to choose another.
                </p>
              )}
              {picker.kind === "counter" && (
                <footer className="team-editor-footer">
                  <button
                    className="button button-primary"
                    type="button"
                    onClick={closePicker}
                  >
                    Done
                  </button>
                </footer>
              )}
            </section>
          </div>
        )}
      </section>
    </div>
  );
}

export default function TeamsPage() {
  const { session } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const navigationType = useNavigationType();
  const shouldRestoreScroll = useContext(TeamsScrollRestorationContext);
  const restoredLocationKey = useRef("");
  const openedAddTeamLocation = useRef("");
  const canSaveScrollPosition = useRef(navigationType !== "POP");
  const [teams, setTeams] = useState([]);
  const [teamsSessionToken, setTeamsSessionToken] = useState(null);
  const [activeMode, setActiveMode] = useState(() => {
    if (navigationType === "POP") {
      const savedMode = sessionStorage.getItem(`teamsMode:${location.key}`);
      if (MODES.some((option) => option.key === savedMode)) return savedMode;
    }
    return MODES[0].key;
  });
  const [modeOptionsOpen, setModeOptionsOpen] = useState(false);
  const [activeType, setActiveType] = useState("all");
  const [sortOrder, setSortOrder] = useState("latest");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [characters, setCharacters] = useState([]);
  const [characterLoading, setCharacterLoading] = useState(false);
  const [draft, setDraft] = useState(null);
  const [editorError, setEditorError] = useState("");
  const [saving, setSaving] = useState(false);

  useLayoutEffect(() => {
    const storageKey = `teamsScroll:${location.key}`;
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
      restoredLocationKey.current === location.key
    )
      return undefined;

    restoredLocationKey.current = location.key;
    const savedScrollPosition = Number(
      sessionStorage.getItem(`teamsScroll:${location.key}`),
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
  }, [location.key, loading, navigationType, shouldRestoreScroll]);

  useEffect(() => {
    let active = true;
    const requestSessionToken = session?.token ?? null;
    apiRequest("/api/team", { token: session?.token })
      .then((teamList) => {
        if (!Array.isArray(teamList)) {
          throw new Error("The Teams response from the server is invalid.");
        }
        if (active) {
          setTeams(teamList);
          setTeamsSessionToken(requestSessionToken);
          setError("");
        }
      })
      .catch((requestError) => {
        if (active) {
          setTeams([]);
          setError(requestError.message);
          setTeamsSessionToken(requestSessionToken);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [session?.token]);

  const teamsReadyForSession = teamsSessionToken === (session?.token ?? null);
  const teamsForSession = useMemo(
    () => (teamsReadyForSession ? teams : []),
    [teams, teamsReadyForSession],
  );
  const mode = MODES.find((option) => option.key === activeMode) ?? MODES[0];
  const lastUpdated = formatLastUpdated(
    readField(teamsForSession.at(-1), "updatedAt"),
  );
  const modeTeams = useMemo(
    () =>
      teamsForSession.filter((team) =>
        modeMatches(readField(team, "mode"), mode),
      ),
    [teamsForSession, mode],
  );
  const visibleTeams = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return modeTeams
      .filter((team) => {
        const defense = isDefense(readField(team, "teamType"));
        if (activeType === "offense" && defense) return false;
        if (activeType === "defense" && !defense) return false;
        if (!query) return true;

        const searchableText = [
          readField(team, "name"),
          readField(team, "tips"),
          readField(team, "createdBy"),
          ...teamMembers(team).map((character) => readField(character, "name")),
          ...teamCounters(team).map((character) =>
            readField(character, "name"),
          ),
        ]
          .join(" ")
          .toLocaleLowerCase();
        return searchableText.includes(query);
      })
      .sort((left, right) => {
        const leftUpdated = new Date(
          readField(left, "updatedAt") || 0,
        ).getTime();
        const rightUpdated = new Date(
          readField(right, "updatedAt") || 0,
        ).getTime();
        return sortOrder === "oldest"
          ? leftUpdated - rightUpdated
          : rightUpdated - leftUpdated;
      });
  }, [modeTeams, activeType, search, sortOrder]);

  const openEditor = useCallback(
    async (team = null) => {
      setDraft(createTeamDraft(team, activeMode));
      setEditorError("");
      setCharacterLoading(true);
      try {
        const characterList = await apiRequest("/api/character");
        if (!Array.isArray(characterList)) {
          throw new Error("The character response from the server is invalid.");
        }
        setCharacters(characterList);
      } catch (requestError) {
        setEditorError(requestError.message);
      } finally {
        setCharacterLoading(false);
      }
    },
    [activeMode],
  );

  useEffect(() => {
    if (
      !session ||
      location.state?.openAddTeam !== true ||
      openedAddTeamLocation.current === location.key
    ) {
      return;
    }

    openedAddTeamLocation.current = location.key;
    navigate("/teams", { replace: true });
    openEditor();
  }, [location.key, location.state, navigate, openEditor, session]);

  async function saveTeam() {
    if (!draft || saving) return;
    if (!draft.name.trim()) {
      setEditorError("Team name is required.");
      return;
    }
    if (!draft.slots.some((characterId) => characterId !== null)) {
      setEditorError("Add at least one member to the team.");
      return;
    }

    setSaving(true);
    setEditorError("");
    try {
      const payload = {
        name: draft.name.trim(),
        mode: draft.mode === "Guild_War" ? 1 : 0,
        teamType: draft.teamType === "Defense" ? 1 : 0,
        tips: draft.tips.trim() || null,
        memberSlots: draft.slots.flatMap((characterId, index) =>
          characterId === null ? [] : [{ slot: index + 1, characterId }],
        ),
        counterIds: draft.counterIds,
      };
      const savedTeam = await apiRequest(
        draft.id ? `/api/team/${draft.id}` : "/api/team",
        {
          method: draft.id ? "PATCH" : "POST",
          token: session.token,
          body: JSON.stringify(payload),
        },
      );
      setTeams((current) =>
        draft.id
          ? current.map((team) =>
              Number(readField(team, "id")) === draft.id ? savedTeam : team,
            )
          : [...current, savedTeam],
      );
      setDraft(null);
    } catch (requestError) {
      setEditorError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteTeam() {
    if (!draft?.id || saving) return;
    if (!window.confirm("Delete this team? This action cannot be undone."))
      return;

    setSaving(true);
    setEditorError("");
    try {
      await apiRequest(`/api/team/${draft.id}`, {
        method: "DELETE",
        token: session.token,
      });
      setTeams((current) =>
        current.filter((team) => Number(readField(team, "id")) !== draft.id),
      );
      setDraft(null);
    } catch (requestError) {
      setEditorError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleTeamDisplay(team) {
    if (!isAdmin) return;
    const teamId = Number(readField(team, "id"));
    const display = readField(team, "display") !== false;
    try {
      const updatedTeam = await apiRequest(`/api/team/${teamId}`, {
        method: "PATCH",
        token: session.token,
        body: JSON.stringify({ display: !display }),
      });
      setTeams((current) =>
        current.map((item) =>
          Number(readField(item, "id")) === teamId ? updatedTeam : item,
        ),
      );
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  const isAdmin = session?.role === "Admin";

  return (
    <div
      className="teams-page"
      onClickCapture={(event) => {
        if (
          event.target instanceof Element &&
          event.target.closest('a[href^="/characters/"]')
        ) {
          sessionStorage.setItem(
            `teamsScroll:${location.key}`,
            String(window.scrollY),
          );
          sessionStorage.setItem(`teamsMode:${location.key}`, activeMode);
        }
      }}
    >
      <div className="page-heading teams-page-heading">
        <div>
          <h1>Team</h1>
          <p className="page-subtitle">Last updated: {lastUpdated}</p>
        </div>
        <button
          className="button button-primary"
          type="button"
          onClick={() => {
            if (session) {
              openEditor();
            } else {
              navigate("/login", { state: { openAddTeam: true } });
            }
          }}
        >
          <Plus size={16} /> Add team
        </button>
      </div>

      <div className="teams-mode-tabs" aria-label="Team modes">
        {MODES.map((option) => {
          const selected = option.key === activeMode;
          return (
            <button
              className={`teams-mode-tab ${selected ? "is-selected" : ""}`}
              key={option.key}
              type="button"
              aria-pressed={selected}
              style={{ "--teams-mode-banner": `url("${option.banner}")` }}
              onClick={() => setActiveMode(option.key)}
            >
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>

      <div className="tier-list-picker teams-mode-mobile-picker">
        <button
          type="button"
          className="tier-list-tab tier-list-current is-selected has-category-image"
          style={{ "--tier-list-image": `url("${mode.banner}")` }}
          aria-expanded={modeOptionsOpen}
          aria-controls="teams-mode-options"
          onClick={() => setModeOptionsOpen((open) => !open)}
        >
          <span>{mode.label}</span>
          <ChevronDown
            className={`tier-list-chevron${modeOptionsOpen ? " is-open" : ""}`}
            size={18}
            aria-hidden="true"
          />
        </button>
        <div
          className={`tier-list-options${modeOptionsOpen ? " is-open" : ""}`}
          id="teams-mode-options"
          role="group"
          aria-label="Choose a team mode"
        >
          {MODES.filter((option) => option.key !== activeMode).map((option) => (
            <button
              className="tier-list-tab tier-list-option has-category-image"
              key={option.key}
              type="button"
              style={{ "--tier-list-image": `url("${option.banner}")` }}
              onClick={() => {
                setActiveMode(option.key);
                setModeOptionsOpen(false);
              }}
            >
              <span>{option.label}</span>
            </button>
          ))}
        </div>
      </div>

      <CharacterFilterBar
        search={search}
        setSearch={setSearch}
        teamType={activeType}
        setTeamType={setActiveType}
        sortOrder={sortOrder}
        onToggleSortOrder={() =>
          setSortOrder((current) =>
            current === "latest" ? "oldest" : "latest",
          )
        }
        showCharacterFilters={false}
        filterLabel="Team filters"
        searchLabel="Search teams"
        searchPlaceholder="Search teams, characters, or tips..."
        summaryLabel="teams"
        visibleCount={visibleTeams.length}
        onReset={() => {
          setSearch("");
          setActiveType("all");
          setSortOrder("latest");
        }}
      />

      {teamsReadyForSession && error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}

      {loading || !teamsReadyForSession ? (
        <div className="loading-state" role="status">
          Loading teams...
        </div>
      ) : error ? null : visibleTeams.length ? (
        <div className="teams-grid">
          {visibleTeams.map((team, index) => (
            <Fragment
              key={
                readField(team, "id") ?? `${readField(team, "name")}-${index}`
              }
            >
              <TeamCard
                team={team}
                slots={mode.slots}
                canEdit={readField(team, "canManage") === true}
                isAdmin={isAdmin}
                onEdit={openEditor}
                onToggleDisplay={toggleTeamDisplay}
              />
              {index % 4 === 1 && index < visibleTeams.length - 1 && (
                // PC Team: zone 6138242, banner 900x250
                // <AdBanner
                //   zoneId="6138242"
                  // className="teams-grid-ad"
                  // desktopOnly
                  // desktopMinWidth={960}
                // />
                <iframe 
                  className="teams-grid-ad"
                  desktopOnly
                  desktopMinWidth={960} 
                  frameborder="0" 
                  src="https://www.ero-labs.com/adIframe/?code=promotion&lang=vi&adType=3&gameId=32&url=https://game.erolabsshare.live/app/fd4db4c8/Ark_Re_Code&type=ad" 
                  width="500" 
                  height="500">
                </iframe>
              )}
              {index % 3 === 1 && index < visibleTeams.length - 1 && (
                <>
                  {/* Mobile Team: zone 6138298, banner 300x100 */}
                  <AdBanner
                    zoneId="6138298"
                    className="teams-grid-mobile-ad"
                    adClassName="eas6a97888e10"
                    mobileOnly
                    desktopMinWidth={960}
                  />
                </>
              )}
            </Fragment>
          ))}
        </div>
      ) : (
        <div className="teams-empty">
          <Users size={27} aria-hidden="true" />
          <h2>
            {search || activeType !== "all"
              ? "No teams found"
              : `No ${mode.label} teams yet`}
          </h2>
          <p>
            {search || activeType !== "all"
              ? "Try changing your search or filters."
              : "Teams for this mode will appear here."}
          </p>
        </div>
      )}
      {draft && (
        <TeamEditorModal
          draft={draft}
          setDraft={setDraft}
          characters={characters}
          characterLoading={characterLoading}
          saving={saving}
          error={editorError}
          onClose={() => {
            if (!saving) setDraft(null);
          }}
          onSave={saveTeam}
          onDelete={deleteTeam}
          onError={setEditorError}
        />
      )}
    </div>
  );
}
