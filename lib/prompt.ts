import { NarrativePerspective } from "@prisma/client";

import { CharacterState, HexMapTile, WorldEvent, perspectiveLabel } from "@/lib/story-state";

type CardLike = {
  title: string;
  description: string;
  protagonistName: string;
  protagonistProfile: string;
  otherCharacters: string;
  worldview: string;
  extraPrompt: string;
  opening: string;
};

type UserSettingLike = {
  customProtagonistProfile?: string | null;
  customOtherCharacters?: string | null;
  customWorldview?: string | null;
  customExtraPrompt?: string | null;
  narrativePerspective?: NarrativePerspective | null;
};

type HistoryMessage = {
  role: "USER" | "ASSISTANT";
  content: string;
};

function mergeValue(customValue: string | null | undefined, originalValue: string) {
  return customValue && customValue.trim() ? customValue.trim() : originalValue;
}

function formatCharacterStates(characterStates: CharacterState[]) {
  return characterStates
    .map((state, index) =>
      [
        `Character ${index + 1}: ${state.name}${state.isProtagonist ? " (MC)" : ""}`,
        `Level: ${state.level || "N/A"}`,
        `Age: ${state.age || "N/A"}`,
        `Gender: ${state.gender || "N/A"}`,
        `Background: ${state.background || "N/A"}`,
        `Physical status: ${state.physicalStatus || "N/A"}`,
        `Vulva status: ${state.vulvaStatus || "N/A"}`,
        `Anal status: ${state.analStatus || "N/A"}`,
        `Vaginal status: ${state.vaginalStatus || "N/A"}`,
        `Breast status: ${state.breastStatus || "N/A"}`,
        `Uterine status: ${state.uterineStatus || "N/A"}`,
        `Intestinal status: ${state.intestinalStatus || "N/A"}`,
        `Equipment: ${state.equipment || "N/A"}`,
        `Identity: ${state.identity || "N/A"}`,
        `Reputation: ${state.reputation || "N/A"}`,
        `Wealth: ${state.wealth || "N/A"}`,
        `Relation to MC: ${state.relationshipToProtagonist || "N/A"}`,
      ].join("\n"),
    )
    .join("\n\n");
}

function formatWorldEvents(events: WorldEvent[]) {
  if (events.length === 0) {
    return "No enabled world events.";
  }

  return events.map((event, index) => `${index + 1}. ${event.title}\n${event.description}`).join("\n\n");
}

function formatHexMap(hexMap: HexMapTile[]) {
  if (hexMap.length === 0) {
    return "No map tiles configured.";
  }

  return hexMap
    .map((tile, index) => `${index + 1}. ${tile.name} | q=${tile.q} r=${tile.r} | color=${tile.color}`)
    .join("\n");
}

export function buildStoryPrompt(params: {
  card: CardLike;
  userSetting?: UserSettingLike | null;
  history: HistoryMessage[];
  latestAction: string;
  characterStates: CharacterState[];
  selectedWorldEvents: WorldEvent[];
  hexMap: HexMapTile[];
}) {
  const { card, userSetting, history, latestAction, characterStates, selectedWorldEvents, hexMap } = params;

  const protagonistProfile = mergeValue(userSetting?.customProtagonistProfile, card.protagonistProfile);
  const otherCharacters = mergeValue(userSetting?.customOtherCharacters, card.otherCharacters);
  const worldview = mergeValue(userSetting?.customWorldview, card.worldview);
  const extraPrompt = mergeValue(userSetting?.customExtraPrompt, card.extraPrompt);
  const perspective = perspectiveLabel(userSetting?.narrativePerspective);

  const historyText =
    history.length > 0
      ? history
          .map((message) => `${message.role === "USER" ? "User action" : "Story"}: ${message.content}`)
          .join("\n\n")
      : `Story has not started yet.\n\nOpening: ${card.opening}`;

  const userContent = [
    `[Story Card Title]\n${card.title}`,
    `[Description]\n${card.description}`,
    `[Protagonist]\nName: ${card.protagonistName}\n${protagonistProfile}`,
    `[Other Characters]\n${otherCharacters}`,
    `[Worldview]\n${worldview}`,
    `[Extra Prompt]\n${extraPrompt}`,
    `[Narrative Perspective]\n${perspective}`,
    `[Current Character States]\n${formatCharacterStates(characterStates)}`,
    `[Current Hex Map]\n${formatHexMap(hexMap)}`,
    `[Enabled World Events]\n${formatWorldEvents(selectedWorldEvents)}`,
    `[Story History]\n${historyText}`,
    `[Latest User Action]\n${latestAction}`,
  ].join("\n\n");

  return {
    system: [
      "You are an interactive fiction narrator.",
      "Continue the story based on the story card, the latest user action, current character states, world events, and the current hex map.",
      "Treat the map as usable spatial context. Respect tile names and current tile colors when they matter for scene continuity.",
      "Keep character behavior and worldview consistent.",
      "Do not break the fourth wall. Do not mention prompts or being an AI.",
      "Return strict JSON only. No markdown code fences.",
      'The JSON must contain exactly: "story", "choices", "characterStates".',
      '"story" is a string containing the prose for this turn.',
      '"choices" is an array of exactly 5 strings ordered from bold to cautious.',
      '"characterStates" is the full updated array, not a diff.',
      'Each character state object must include: id, name, level, age, gender, background, physicalStatus, vulvaStatus, analStatus, vaginalStatus, breastStatus, uterineStatus, intestinalStatus, equipment, identity, reputation, wealth, relationshipToProtagonist, portraitUrl, isProtagonist.',
      "If a new character appears, you may append it to characterStates.",
      "Keep the story concise enough to stay comfortably under 15000 characters.",
    ].join("\n"),
    user: userContent,
  };
}
