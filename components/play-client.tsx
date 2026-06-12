"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

import { HexMapEditor } from "@/components/hex-map-editor";

type Message = {
  id: string;
  role: "USER" | "ASSISTANT";
  content: string;
  createdAt: string;
  choices: string[];
};

type CharacterState = {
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

type WorldEvent = {
  id: string;
  title: string;
  description: string;
};

type HexMapTile = {
  id: string;
  q: number;
  r: number;
  name: string;
  color: string;
  fontSize: number;
};

type SettingState = {
  customProtagonistProfile: string;
  customOtherCharacters: string;
  customWorldview: string;
  customExtraPrompt: string;
  customCharacterStates: CharacterState[];
  customHexMap: HexMapTile[];
  narrativePerspective: "FIRST_PERSON" | "THIRD_PERSON";
  selectedWorldEventIds: string[];
};

type PlayClientProps = {
  card: {
    id: string;
    title: string;
    description: string;
    protagonistName: string;
    protagonistProfile: string;
    otherCharacters: string;
    worldview: string;
    extraPrompt: string;
    opening: string;
  };
  worldEvents: WorldEvent[];
  initialMessages: Message[];
  initialSettings: SettingState;
};

const panelHeightClass = "xl:h-[calc(100vh-9rem)] xl:overflow-y-auto";

const blankCharacter = (): CharacterState => ({
  id: `local_${Math.random().toString(36).slice(2, 10)}`,
  name: "",
  level: "",
  age: "",
  gender: "",
  background: "",
  physicalStatus: "",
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
  portraitUrl: "",
  isProtagonist: false,
});

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <div className="space-y-2">
      <label className="text-sm text-mist">{label}</label>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-2xl border border-line bg-white/5 px-4 py-3 text-sm text-ink outline-none transition focus:border-accent"
        placeholder={placeholder}
      />
    </div>
  );
}

function CharacterCard({
  character,
  index,
  onChange,
  onRemove,
}: {
  character: CharacterState;
  index: number;
  onChange: (index: number, key: keyof CharacterState, value: string | boolean) => void;
  onRemove: (index: number) => void;
}) {
  const fields: Array<[keyof CharacterState, string, string]> = [
    ["name", "姓名", "角色姓名"],
    ["age", "年龄", "例如：28 岁"],
    ["gender", "性别", "例如：女"],
    ["identity", "身份", "例如：贵族密探"],
    ["relationshipToProtagonist", "与主角关系", "例如：盟友、对手"],
    ["physicalStatus", "身体状态", "例如：疲惫、轻伤"],
    ["reputation", "名誉", "例如：声名显赫"],
    ["wealth", "财富", "例如：家底丰厚"],
    ["equipment", "装备", "例如：短刀、地图"],
    ["vulvaStatus", "外阴状态", "填写"],
    ["analStatus", "肛门状态", "填写"],
    ["vaginalStatus", "阴道状态", "填写"],
    ["breastStatus", "胸部状态", "填写"],
    ["uterineStatus", "子宫状态", "填写"],
    ["intestinalStatus", "肠道状态", "填写"],
  ];
  fields.unshift(["level", "等级", "例如：1级、筑基期、见习骑士"]);

  return (
    <article className="rounded-3xl border border-line bg-dusk/60 p-4">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="overflow-hidden rounded-2xl border border-line bg-white/5">
            {character.portraitUrl ? (
              <Image src={character.portraitUrl} alt={character.name || "角色立绘"} width={92} height={120} className="h-[120px] w-[92px] object-cover" />
            ) : (
              <div className="flex h-[120px] w-[92px] items-center justify-center text-center text-xs text-mist">暂无立绘</div>
            )}
          </div>
          <div>
            <h3 className="text-lg font-medium text-ink">{character.name || `角色 ${index + 1}`}</h3>
            {character.isProtagonist ? <p className="mt-1 text-xs uppercase tracking-[0.2em] text-amber-200/80">主角</p> : null}
          </div>
        </div>
        <button type="button" onClick={() => onRemove(index)} className="rounded-2xl border border-rose-500/40 px-3 py-2 text-sm text-rose-200 transition hover:bg-rose-500/10">
          删除
        </button>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        {fields.map(([key, label, placeholder]) => (
          <Field key={key} label={label} value={String(character[key] || "")} onChange={(value) => onChange(index, key, value)} placeholder={placeholder} />
        ))}
      </div>

      <div className="mt-4 space-y-4">
        <div className="space-y-2">
          <label className="text-sm text-mist">背景</label>
          <textarea
            value={character.background}
            onChange={(event) => onChange(index, "background", event.target.value)}
            rows={4}
            className="w-full rounded-2xl border border-line bg-white/5 px-4 py-3 text-sm leading-7 text-ink outline-none transition focus:border-accent"
            placeholder="填写背景、目标、秘密等。"
          />
        </div>

        <label className="flex items-center gap-3 text-sm text-mist">
          <input type="checkbox" checked={Boolean(character.isProtagonist)} onChange={(event) => onChange(index, "isProtagonist", event.target.checked)} className="h-4 w-4 rounded border-line bg-white/5" />
          这是主角
        </label>
      </div>
    </article>
  );
}

function DraftCharacterEditor({
  draft,
  onChange,
  onAdd,
}: {
  draft: CharacterState;
  onChange: (key: keyof CharacterState, value: string | boolean) => void;
  onAdd: () => void;
}) {
  return (
    <section className="rounded-[28px] border border-line bg-white/5 p-5">
      <div className="mb-4">
        <h2 className="text-xl font-medium text-ink">新增角色草稿</h2>
        <p className="mt-1 text-sm leading-7 text-mist">先填写这里，再加入当前角色列表。</p>
      </div>

      <div className="space-y-4">
        <Field label="等级" value={draft.level} onChange={(value) => onChange("level", value)} placeholder="例如：1级、筑基期、见习骑士" />
        <Field label="姓名" value={draft.name} onChange={(value) => onChange("name", value)} placeholder="角色姓名" />
        <Field label="年龄" value={draft.age} onChange={(value) => onChange("age", value)} placeholder="例如：28 岁" />
        <Field label="性别" value={draft.gender} onChange={(value) => onChange("gender", value)} placeholder="例如：女" />
        <Field label="身份" value={draft.identity} onChange={(value) => onChange("identity", value)} placeholder="例如：骑士、特工" />
        <Field label="与主角关系" value={draft.relationshipToProtagonist} onChange={(value) => onChange("relationshipToProtagonist", value)} placeholder="例如：盟友、对手" />
        <Field label="身体状态" value={draft.physicalStatus} onChange={(value) => onChange("physicalStatus", value)} placeholder="例如：疲惫、轻伤" />
        <Field label="名誉" value={draft.reputation} onChange={(value) => onChange("reputation", value)} placeholder="例如：声名显赫" />
        <Field label="财富" value={draft.wealth} onChange={(value) => onChange("wealth", value)} placeholder="例如：家底丰厚" />
        <Field label="装备" value={draft.equipment} onChange={(value) => onChange("equipment", value)} placeholder="例如：短刀、地图" />

        <div className="space-y-2">
          <label className="text-sm text-mist">背景</label>
          <textarea
            value={draft.background}
            onChange={(event) => onChange("background", event.target.value)}
            rows={4}
            className="w-full rounded-2xl border border-line bg-white/5 px-4 py-3 text-sm leading-7 text-ink outline-none transition focus:border-accent"
            placeholder="填写背景、经历、秘密等。"
          />
        </div>

        <label className="flex items-center gap-3 text-sm text-mist">
          <input type="checkbox" checked={Boolean(draft.isProtagonist)} onChange={(event) => onChange("isProtagonist", event.target.checked)} className="h-4 w-4 rounded border-line bg-white/5" />
          这是主角
        </label>

        <button type="button" onClick={onAdd} className="w-full rounded-2xl border border-line px-4 py-3 text-sm font-medium text-ink transition hover:border-white/20 hover:bg-white/5">
          添加到角色列表
        </button>
      </div>
    </section>
  );
}

export function PlayClient({ card, worldEvents, initialMessages, initialSettings }: PlayClientProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [settings, setSettings] = useState<SettingState>(initialSettings);
  const [draftCharacter, setDraftCharacter] = useState<CharacterState>(blankCharacter());
  const [input, setInput] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [settingsNotice, setSettingsNotice] = useState("");
  const [mapOpen, setMapOpen] = useState(false);

  const activeWorldEvents = useMemo(
    () => worldEvents.filter((event) => settings.selectedWorldEventIds.includes(event.id)),
    [settings.selectedWorldEventIds, worldEvents],
  );

  function patchSetting(
    key: keyof Pick<SettingState, "customWorldview" | "customExtraPrompt" | "narrativePerspective">,
    value: string,
  ) {
    setSettings((current) => ({ ...current, [key]: value }));
  }

  function patchCharacter(index: number, key: keyof CharacterState, value: string | boolean) {
    setSettings((current) => ({
      ...current,
      customCharacterStates: current.customCharacterStates.map((character, currentIndex) =>
        currentIndex === index ? { ...character, [key]: value } : character,
      ),
    }));
  }

  function removeCharacter(index: number) {
    setSettings((current) => ({
      ...current,
      customCharacterStates: current.customCharacterStates.filter((_, currentIndex) => currentIndex !== index),
    }));
  }

  function patchDraftCharacter(key: keyof CharacterState, value: string | boolean) {
    setDraftCharacter((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function addDraftCharacterToLeft() {
    if (!draftCharacter.name.trim()) {
      setError("请先填写姓名，再添加角色。");
      return;
    }

    setError("");
    setSettings((current) => ({
      ...current,
      customCharacterStates: [
        ...current.customCharacterStates,
        {
          ...draftCharacter,
          id: draftCharacter.id || `local_${Math.random().toString(36).slice(2, 10)}`,
        },
      ],
    }));
    setDraftCharacter(blankCharacter());
  }

  function toggleWorldEvent(eventId: string) {
    setSettings((current) => ({
      ...current,
      selectedWorldEventIds: current.selectedWorldEventIds.includes(eventId)
        ? current.selectedWorldEventIds.filter((id) => id !== eventId)
        : [...current.selectedWorldEventIds, eventId],
    }));
  }

  async function saveSettings() {
    setSavingSettings(true);
    setSettingsNotice("");
    setError("");

    try {
      const response = await fetch(`/api/play/${card.id}/settings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });

      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(data.error || "保存私有设定失败。");
        return;
      }

      setSettingsNotice("私有设定已保存，只影响你当前这局游玩。");
    } catch {
      setError("保存私有设定失败，网络异常。");
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleSend() {
    const trimmed = input.trim();
    if (!trimmed) {
      return;
    }

    setSending(true);
    setError("");

    try {
      const response = await fetch(`/api/play/${card.id}/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: trimmed }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        userMessage?: Message;
        assistantMessage?: Message;
        characterStates?: CharacterState[];
      };

      if (!response.ok || !data.userMessage || !data.assistantMessage) {
        setError(data.error || "发送行动失败。");
        return;
      }

      const userMessage = data.userMessage;
      const assistantMessage = data.assistantMessage;

      setMessages((current) => [
        ...current,
        { ...userMessage, choices: [] },
        { ...assistantMessage, choices: assistantMessage.choices || [] },
      ]);

      if (data.characterStates) {
        setSettings((current) => ({
          ...current,
          customCharacterStates: data.characterStates || current.customCharacterStates,
        }));
      }

      setInput("");
    } catch {
      setError("发送行动失败，网络异常。");
    } finally {
      setSending(false);
    }
  }

  async function clearConversation() {
    if (!window.confirm("确定清空你当前这局的剧情历史吗？")) {
      return;
    }

    setError("");
    try {
      const response = await fetch(`/api/play/${card.id}/clear`, {
        method: "POST",
      });

      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(data.error || "清空历史失败。");
        return;
      }

      setMessages([]);
    } catch {
      setError("清空历史失败，网络异常。");
    }
  }

  function applyChoice(choice: string) {
    setInput((current) => (current.trim() ? `${current.trim()}\n${choice}` : choice));
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)_400px]">
      <aside className={`space-y-6 rounded-[28px] border border-line bg-white/5 p-5 ${panelHeightClass}`}>
        <div>
          <h2 className="text-xl font-medium text-ink">角色状态</h2>
          <p className="mt-1 text-sm leading-7 text-mist">这里的改动只影响你当前这局游玩。</p>
        </div>

        <div className="space-y-4">
          {settings.customCharacterStates.map((character, index) => (
            <CharacterCard key={character.id} character={character} index={index} onChange={patchCharacter} onRemove={removeCharacter} />
          ))}
        </div>
      </aside>

      <section className="rounded-[28px] border border-line bg-white/5 p-5 shadow-glow">
        <div className="mb-5 flex flex-col gap-3 border-b border-line pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-ink">{card.title}</h1>
            <p className="mt-2 text-sm leading-6 text-mist">{card.opening}</p>
            {activeWorldEvents.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {activeWorldEvents.map((event) => (
                  <span key={event.id} className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs text-amber-100">
                    已启用事件：{event.title}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
          <button type="button" onClick={clearConversation} className="rounded-2xl border border-line px-4 py-2 text-sm text-mist transition hover:border-white/20 hover:text-ink">
            清空对话
          </button>
        </div>

        <div className="space-y-4">
          {messages.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-line bg-dusk/60 p-6">
              <p className="text-sm leading-7 text-mist">剧情还没有推进。输入主角接下来的行动即可继续故事。</p>
            </div>
          ) : null}

          {messages.map((message) => (
            <article key={message.id} className={message.role === "USER" ? "rounded-3xl border border-accent/30 bg-accent/10 p-5" : "rounded-3xl border border-line bg-dusk/70 p-5"}>
              <p className="mb-3 text-xs uppercase tracking-[0.2em] text-mist">{message.role === "USER" ? "你的行动" : "剧情"}</p>
              <p className="whitespace-pre-wrap text-sm leading-8 text-ink">{message.content}</p>
              {message.role === "ASSISTANT" && message.choices.length > 0 ? (
                <div className="mt-5 space-y-2">
                  <p className="text-xs uppercase tracking-[0.2em] text-mist">建议行动</p>
                  <div className="grid gap-2">
                    {message.choices.map((choice, index) => (
                      <button key={`${message.id}-${index}`} type="button" onClick={() => applyChoice(choice)} className="rounded-2xl border border-line bg-white/5 px-4 py-3 text-left text-sm leading-6 text-ink transition hover:border-white/20 hover:bg-white/10">
                        {index + 1}. {choice}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </article>
          ))}
        </div>

        <div className="mt-6 space-y-3 border-t border-line pt-5">
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            rows={5}
            placeholder="输入主角接下来的行动..."
            className="w-full rounded-3xl border border-line bg-dusk/60 px-4 py-3 text-sm leading-7 text-ink outline-none transition focus:border-accent"
          />
          {error ? <p className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">{error}</p> : null}
          <div className="flex justify-end">
            <button type="button" onClick={handleSend} disabled={sending} className="rounded-2xl bg-accent px-6 py-3 font-medium text-dusk transition hover:bg-accentSoft disabled:cursor-not-allowed disabled:opacity-60">
              {sending ? "生成中..." : "发送行动"}
            </button>
          </div>
        </div>
      </section>

      <aside className={`space-y-4 rounded-[28px] border border-line bg-white/5 p-5 ${panelHeightClass}`}>
        <div className="rounded-3xl border border-line bg-dusk/60 p-4">
          <p className="mb-3 text-xs uppercase tracking-[0.2em] text-mist">剧情卡摘要</p>
          <p className="whitespace-pre-wrap text-sm leading-7 text-ink">{`标题：${card.title}\n简介：${card.description}\n主角：${card.protagonistName}`}</p>
        </div>

        <button type="button" onClick={() => setMapOpen((current) => !current)} className="w-full rounded-2xl border border-line px-4 py-3 text-sm font-medium text-ink transition hover:border-white/20 hover:bg-white/5">
          {mapOpen ? "收起地图边栏" : "打开地图边栏"}
        </button>

        {mapOpen ? (
          <HexMapEditor
            title="当前地图"
            description="你可以修改本局每个地块的名称和颜色。布局保持作者原始地图不变。"
            tiles={settings.customHexMap}
            onChange={(tiles) => setSettings((current) => ({ ...current, customHexMap: tiles }))}
            layoutEditable={false}
          />
        ) : null}

        <div className="space-y-2">
          <label className="text-sm text-mist">叙事视角</label>
          <select
            value={settings.narrativePerspective}
            onChange={(event) => patchSetting("narrativePerspective", event.target.value)}
            className="w-full rounded-2xl border border-line bg-dusk/60 px-4 py-3 text-sm text-ink outline-none transition focus:border-accent"
          >
            <option value="FIRST_PERSON">第一人称</option>
            <option value="THIRD_PERSON">第三人称</option>
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm text-mist">私有世界观备注</label>
          <textarea
            value={settings.customWorldview}
            onChange={(event) => patchSetting("customWorldview", event.target.value)}
            rows={5}
            className="w-full rounded-2xl border border-line bg-dusk/60 px-4 py-3 text-sm leading-7 text-ink outline-none transition focus:border-accent"
            placeholder="填写这一局的规则、气氛或限制。"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm text-mist">补充提示备注</label>
          <textarea
            value={settings.customExtraPrompt}
            onChange={(event) => patchSetting("customExtraPrompt", event.target.value)}
            rows={5}
            className="w-full rounded-2xl border border-line bg-dusk/60 px-4 py-3 text-sm leading-7 text-ink outline-none transition focus:border-accent"
            placeholder="填写这一局的风格偏好等说明。"
          />
        </div>

        <DraftCharacterEditor draft={draftCharacter} onChange={patchDraftCharacter} onAdd={addDraftCharacterToLeft} />

        <section className="rounded-[28px] border border-line bg-white/5 p-5">
          <h2 className="text-xl font-medium text-ink">世界事件</h2>
          <p className="mt-1 text-sm leading-7 text-mist">点击即可把预设事件加入或移出当前故事线。</p>
          <div className="mt-4 space-y-3">
            {worldEvents.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-line bg-dusk/40 p-4 text-sm text-mist">作者还没有配置世界事件。</div>
            ) : (
              worldEvents.map((event) => {
                const active = settings.selectedWorldEventIds.includes(event.id);
                return (
                  <button
                    key={event.id}
                    type="button"
                    onClick={() => toggleWorldEvent(event.id)}
                    className={`w-full rounded-2xl border px-4 py-3 text-left transition ${
                      active ? "border-amber-500/40 bg-amber-500/10 text-amber-100" : "border-line bg-dusk/40 text-ink hover:border-white/20"
                    }`}
                  >
                    <p className="font-medium">{event.title}</p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-mist">{event.description}</p>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {settingsNotice ? <p className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{settingsNotice}</p> : null}

        <button type="button" onClick={saveSettings} disabled={savingSettings} className="w-full rounded-2xl border border-line px-4 py-3 text-sm font-medium text-ink transition hover:border-white/20 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-60">
          {savingSettings ? "保存中..." : "保存私有设定"}
        </button>
      </aside>
    </div>
  );
}
