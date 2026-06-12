import { NarrativePerspective } from "@prisma/client";

type PortraitLike = {
  characterName: string;
  imageUrl: string;
};

export type CharacterState = {
  id: string;
  name: string;
  level: string;
  age: string;
  gender: string;
  background: string;
  physicalStatus: string;
  vulvaStatus: string;
  analStatus: string;
  vaginalStatus: string;
  breastStatus: string;
  uterineStatus: string;
  intestinalStatus: string;
  equipment: string;
  identity: string;
  reputation: string;
  wealth: string;
  relationshipToProtagonist: string;
  portraitUrl?: string | null;
  isProtagonist?: boolean;
};

export type WorldEvent = {
  id: string;
  title: string;
  description: string;
};

export type HexMapTile = {
  id: string;
  q: number;
  r: number;
  name: string;
  color: string;
  fontSize: number;
};

export type AssistantPayload = {
  story: string;
  choices: string[];
  characterStates: CharacterState[];
};

function createId(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

function safeParse<T>(value: string | null | undefined, fallback: T): T {
  if (!value) {
    return fallback;
  }

  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function clean(value: string | null | undefined) {
  return value?.trim() || "";
}

function findPortraitUrl(name: string, portraits: PortraitLike[]) {
  return portraits.find((portrait) => portrait.characterName.trim() === name.trim())?.imageUrl || null;
}

export function normalizeCharacterStates(states: Partial<CharacterState>[], portraits: PortraitLike[]) {
  return states
    .map((state, index) => {
      const name = clean(state.name) || `角色 ${index + 1}`;
      return {
        id: clean(state.id) || createId("character"),
        name,
        level: clean(state.level),
        age: clean(state.age),
        gender: clean(state.gender),
        background: clean(state.background),
        physicalStatus: clean(state.physicalStatus),
        vulvaStatus: clean(state.vulvaStatus),
        analStatus: clean(state.analStatus),
        vaginalStatus: clean(state.vaginalStatus),
        breastStatus: clean(state.breastStatus),
        uterineStatus: clean(state.uterineStatus),
        intestinalStatus: clean(state.intestinalStatus),
        equipment: clean(state.equipment),
        identity: clean(state.identity),
        reputation: clean(state.reputation),
        wealth: clean(state.wealth),
        relationshipToProtagonist: clean(state.relationshipToProtagonist),
        portraitUrl: clean(state.portraitUrl) || findPortraitUrl(name, portraits),
        isProtagonist: Boolean(state.isProtagonist),
      };
    })
    .filter((state) => clean(state.name).length > 0);
}

export function normalizeWorldEvents(events: WorldEvent[]) {
  return events
    .map((event, index) => ({
      id: clean(event.id) || createId(`event_${index + 1}`),
      title: clean(event.title),
      description: clean(event.description),
    }))
    .filter((event) => event.title.length > 0 || event.description.length > 0);
}

export function normalizeHexMap(tiles: Partial<HexMapTile>[]) {
  const seen = new Set<string>();

  return tiles
    .map((tile, index) => {
      const q = Number.isFinite(tile.q) ? Number(tile.q) : 0;
      const r = Number.isFinite(tile.r) ? Number(tile.r) : 0;
      const key = `${q}:${r}`;
      if (seen.has(key)) {
        return null;
      }

      seen.add(key);
      const color = clean(tile.color);
      const fontSize = Number.isFinite(tile.fontSize) ? Number(tile.fontSize) : 11;

      return {
        id: clean(tile.id) || createId(`tile_${index + 1}`),
        q,
        r,
        name: clean(tile.name) || `地块 ${index + 1}`,
        color: /^#[0-9a-fA-F]{6}$/.test(color) ? color : "#7c9d96",
        fontSize: Math.min(24, Math.max(8, Math.round(fontSize))),
      };
    })
    .filter((tile): tile is HexMapTile => Boolean(tile));
}

export function getCardCharacterStates(card: {
  protagonistName: string;
  protagonistProfile: string;
  defaultCharacterStatesJson?: string | null;
  portraits: PortraitLike[];
}) {
  const saved = normalizeCharacterStates(safeParse<CharacterState[]>(card.defaultCharacterStatesJson || "[]", []), card.portraits);
  if (saved.length > 0) {
    return saved;
  }

  const protagonistPortrait = findPortraitUrl(card.protagonistName, card.portraits);
  const inferred = [
    {
      id: createId("character"),
      name: card.protagonistName,
      level: "",
      age: "",
      gender: "",
      background: card.protagonistProfile,
      physicalStatus: "身体状态稳定",
      vulvaStatus: "",
      analStatus: "",
      vaginalStatus: "",
      breastStatus: "",
      uterineStatus: "",
      intestinalStatus: "",
      equipment: "",
      identity: "",
      reputation: "",
      wealth: "",
      relationshipToProtagonist: "主角本人",
      portraitUrl: protagonistPortrait,
      isProtagonist: true,
    },
    ...card.portraits
      .filter((portrait) => portrait.characterName.trim() !== card.protagonistName.trim())
      .map((portrait) => ({
        id: createId("character"),
        name: portrait.characterName,
        level: "",
        age: "",
        gender: "",
        background: "",
        physicalStatus: "状态未知",
        vulvaStatus: "",
        analStatus: "",
        vaginalStatus: "",
        breastStatus: "",
        uterineStatus: "",
        intestinalStatus: "",
        equipment: "",
        identity: "",
        reputation: "",
        wealth: "",
        relationshipToProtagonist: "",
        portraitUrl: portrait.imageUrl,
        isProtagonist: false,
      })),
  ];

  return normalizeCharacterStates(inferred, card.portraits);
}

export function getEffectiveCharacterStates(
  card: {
    protagonistName: string;
    protagonistProfile: string;
    defaultCharacterStatesJson?: string | null;
    portraits: PortraitLike[];
  },
  setting?: { customCharacterStatesJson?: string | null } | null,
) {
  const custom = normalizeCharacterStates(safeParse<CharacterState[]>(setting?.customCharacterStatesJson, []), card.portraits);
  return custom.length > 0 ? custom : getCardCharacterStates(card);
}

export function getCardWorldEvents(card: Record<string, unknown> & { worldEventsJson?: string | null }) {
  return normalizeWorldEvents(safeParse<WorldEvent[]>(card.worldEventsJson || "[]", []));
}

export function getSelectedWorldEvents(
  card: Record<string, unknown> & { worldEventsJson?: string | null },
  setting?: { selectedWorldEventsJson?: string | null } | null,
) {
  const allEvents = getCardWorldEvents(card);
  const selectedIds = safeParse<string[]>(setting?.selectedWorldEventsJson, []);
  return allEvents.filter((event) => selectedIds.includes(event.id));
}

export function getCardHexMap(card: Record<string, unknown> & { hexMapJson?: string | null }) {
  return normalizeHexMap(safeParse<HexMapTile[]>(card.hexMapJson || "[]", []));
}

export function getEffectiveHexMap(
  card: Record<string, unknown> & { hexMapJson?: string | null },
  setting?: { customHexMapJson?: string | null } | null,
) {
  const custom = normalizeHexMap(safeParse<HexMapTile[]>(setting?.customHexMapJson, []));
  return custom.length > 0 ? custom : getCardHexMap(card);
}

export function serializeJson(value: unknown) {
  return JSON.stringify(value);
}

export function parseMessageMeta(value: string | null | undefined) {
  return safeParse<{ choices?: string[] }>(value, {});
}

function stripCodeFence(text: string) {
  const trimmed = text.trim();
  if (trimmed.startsWith("```")) {
    return trimmed.replace(/^```[a-zA-Z]*\n?/, "").replace(/\n```$/, "").trim();
  }
  return trimmed;
}

function extractJsonObject(text: string) {
  const stripped = stripCodeFence(text);
  const start = stripped.indexOf("{");
  const end = stripped.lastIndexOf("}");
  if (start >= 0 && end > start) {
    return stripped.slice(start, end + 1);
  }
  return stripped;
}

export function parseAssistantPayload(raw: string, previousStates: CharacterState[], portraits: PortraitLike[]): AssistantPayload {
  try {
    const parsed = JSON.parse(extractJsonObject(raw)) as Partial<AssistantPayload>;
    const story = clean(parsed.story);
    const choices = Array.isArray(parsed.choices)
      ? parsed.choices.map((choice) => clean(choice)).filter(Boolean).slice(0, 5)
      : [];
    const characterStates = Array.isArray(parsed.characterStates)
      ? normalizeCharacterStates(parsed.characterStates as CharacterState[], portraits)
      : previousStates;

    return {
      story: story || raw.trim(),
      choices: completeChoices(choices),
      characterStates: characterStates.length > 0 ? characterStates : previousStates,
    };
  } catch {
    return {
      story: raw.trim(),
      choices: completeChoices([]),
      characterStates: previousStates,
    };
  }
}

function completeChoices(choices: string[]) {
  const fallback = [
    "立刻采取强硬行动推进局势。",
    "主动试探并争取先手信息。",
    "保持推进，但先观察对方反应。",
    "谨慎交涉，优先稳住局面。",
    "暂缓行动，以保守方式收集线索。",
  ];

  return [...choices, ...fallback].slice(0, 5);
}

export function perspectiveLabel(perspective: NarrativePerspective | null | undefined) {
  return perspective === "THIRD_PERSON" ? "第三人称" : "第一人称";
}
