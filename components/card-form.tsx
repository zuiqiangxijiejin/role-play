"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

import { HexMapEditor } from "@/components/hex-map-editor";

export type PortraitFormValue = {
  id?: string;
  characterName: string;
  imageUrl: string;
  sortOrder: number;
};

export type CharacterStateFormValue = {
  id?: string;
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

export type WorldEventFormValue = {
  id?: string;
  title: string;
  description: string;
};

export type HexMapTileFormValue = {
  id: string;
  q: number;
  r: number;
  name: string;
  color: string;
  fontSize: number;
};

export type CardFormValues = {
  title: string;
  description: string;
  protagonistName: string;
  protagonistProfile: string;
  otherCharacters: string;
  worldview: string;
  extraPrompt: string;
  opening: string;
  portraits: PortraitFormValue[];
  characterStates: CharacterStateFormValue[];
  hexMap: HexMapTileFormValue[];
  worldEvents: WorldEventFormValue[];
};

type CardFormProps = {
  mode: "create" | "edit";
  cardId?: string;
  initialValues?: CardFormValues;
};

const characterFields: Array<{
  key: keyof CharacterStateFormValue;
  label: string;
  placeholder: string;
}> = [
  { key: "name", label: "姓名", placeholder: "角色姓名" },
  { key: "age", label: "年龄", placeholder: "例如：28 岁" },
  { key: "gender", label: "性别", placeholder: "例如：女" },
  { key: "identity", label: "身份", placeholder: "例如：贵族密探" },
  { key: "relationshipToProtagonist", label: "与主角关系", placeholder: "例如：盟友、对手" },
  { key: "physicalStatus", label: "身体状态", placeholder: "例如：疲惫、轻伤" },
  { key: "reputation", label: "名誉", placeholder: "例如：声名显赫" },
  { key: "wealth", label: "财富", placeholder: "例如：家底丰厚" },
  { key: "equipment", label: "装备", placeholder: "例如：短刀、地图" },
  { key: "vulvaStatus", label: "外阴状态", placeholder: "填写" },
  { key: "analStatus", label: "肛门状态", placeholder: "填写" },
  { key: "vaginalStatus", label: "阴道状态", placeholder: "填写" },
  { key: "breastStatus", label: "胸部状态", placeholder: "填写" },
  { key: "uterineStatus", label: "子宫状态", placeholder: "填写" },
  { key: "intestinalStatus", label: "肠道状态", placeholder: "填写" },
];

characterFields.unshift({
  key: "level",
  label: "等级",
  placeholder: "例如：1级、筑基期、见习骑士",
});

const emptyCharacterState = (): CharacterStateFormValue => ({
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

const emptyEvent = (): WorldEventFormValue => ({
  title: "",
  description: "",
});

const emptyValues: CardFormValues = {
  title: "",
  description: "",
  protagonistName: "",
  protagonistProfile: "",
  otherCharacters: "",
  worldview: "",
  extraPrompt: "",
  opening: "",
  portraits: [],
  characterStates: [],
  hexMap: [],
  worldEvents: [],
};

function formatCharacterSummary(state: CharacterStateFormValue) {
  return [
    `姓名：${state.name || "未设定"}`,
    `等级：${state.level || "未设定"}`,
    `年龄：${state.age || "未设定"}`,
    `性别：${state.gender || "未设定"}`,
    `身份：${state.identity || "未设定"}`,
    `与主角关系：${state.relationshipToProtagonist || (state.isProtagonist ? "主角本人" : "未设定")}`,
    `背景：${state.background || "未设定"}`,
    `身体状态：${state.physicalStatus || "未设定"}`,
    `外阴状态：${state.vulvaStatus || "未设定"}`,
    `肛门状态：${state.analStatus || "未设定"}`,
    `阴道状态：${state.vaginalStatus || "未设定"}`,
    `胸部状态：${state.breastStatus || "未设定"}`,
    `子宫状态：${state.uterineStatus || "未设定"}`,
    `肠道状态：${state.intestinalStatus || "未设定"}`,
    `装备：${state.equipment || "未设定"}`,
    `名誉：${state.reputation || "未设定"}`,
    `财富：${state.wealth || "未设定"}`,
  ].join("\n");
}

function TextareaField({
  label,
  value,
  onChange,
  placeholder,
  rows = 6,
  required = true,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  rows?: number;
  required?: boolean;
}) {
  return (
    <div className="space-y-2">
      <label className="text-sm text-mist">{label}</label>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={rows}
        required={required}
        className="w-full rounded-2xl border border-line bg-white/5 px-4 py-3 text-sm leading-7 text-ink outline-none transition focus:border-accent"
        placeholder={placeholder}
      />
    </div>
  );
}

function InputField({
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

export function CardForm({ mode, cardId, initialValues }: CardFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<CardFormValues>(initialValues || emptyValues);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);

  function patchValue<K extends keyof CardFormValues>(key: K, value: CardFormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function patchPortrait(index: number, key: keyof PortraitFormValue, value: string | number) {
    setValues((current) => ({
      ...current,
      portraits: current.portraits.map((portrait, currentIndex) =>
        currentIndex === index ? { ...portrait, [key]: value } : portrait,
      ),
    }));
  }

  function patchCharacter(index: number, key: keyof CharacterStateFormValue, value: string | boolean) {
    setValues((current) => ({
      ...current,
      characterStates: current.characterStates.map((state, currentIndex) =>
        currentIndex === index ? { ...state, [key]: value } : state,
      ),
    }));
  }

  function patchEvent(index: number, key: keyof WorldEventFormValue, value: string) {
    setValues((current) => ({
      ...current,
      worldEvents: current.worldEvents.map((event, currentIndex) =>
        currentIndex === index ? { ...event, [key]: value } : event,
      ),
    }));
  }

  function addPortrait() {
    patchValue("portraits", [
      ...values.portraits,
      {
        characterName: "",
        imageUrl: "",
        sortOrder: values.portraits.length,
      },
    ]);
  }

  function removePortrait(index: number) {
    patchValue(
      "portraits",
      values.portraits
        .filter((_, currentIndex) => currentIndex !== index)
        .map((portrait, currentIndex) => ({ ...portrait, sortOrder: currentIndex })),
    );
  }

  function addCharacterState(isProtagonist = false) {
    patchValue("characterStates", [
      ...values.characterStates,
      {
        ...emptyCharacterState(),
        name: isProtagonist ? values.protagonistName : "",
        relationshipToProtagonist: isProtagonist ? "主角本人" : "",
        isProtagonist,
      },
    ]);
  }

  function removeCharacterState(index: number) {
    patchValue("characterStates", values.characterStates.filter((_, currentIndex) => currentIndex !== index));
  }

  function addWorldEvent() {
    patchValue("worldEvents", [...values.worldEvents, emptyEvent()]);
  }

  function removeWorldEvent(index: number) {
    patchValue("worldEvents", values.worldEvents.filter((_, currentIndex) => currentIndex !== index));
  }

  async function handleUpload(index: number, file?: File | null) {
    if (!file) {
      return;
    }

    setError("");
    setUploadingIndex(index);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/uploads/portraits", {
        method: "POST",
        body: formData,
      });

      const data = (await response.json().catch(() => ({}))) as { error?: string; imageUrl?: string };
      if (!response.ok || !data.imageUrl) {
        setError(data.error || "上传失败。");
        return;
      }

      patchPortrait(index, "imageUrl", data.imageUrl);
    } catch {
      setError("上传失败，网络异常。");
    } finally {
      setUploadingIndex(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const normalizedCharacterStates = values.characterStates.map((state) => {
        const portraitUrl =
          values.portraits.find((portrait) => portrait.characterName.trim() === state.name.trim())?.imageUrl ||
          state.portraitUrl ||
          "";

        return {
          ...state,
          portraitUrl,
        };
      });

      const protagonistStates = normalizedCharacterStates.filter((state) => state.isProtagonist);
      const otherStates = normalizedCharacterStates.filter((state) => !state.isProtagonist);

      const payload = {
        ...values,
        protagonistProfile:
          protagonistStates.length > 0
            ? protagonistStates.map((state) => formatCharacterSummary(state)).join("\n\n")
            : values.protagonistProfile,
        otherCharacters:
          otherStates.length > 0
            ? otherStates.map((state) => formatCharacterSummary(state)).join("\n\n")
            : values.otherCharacters,
        portraits: values.portraits.map((portrait, index) => ({
          ...portrait,
          sortOrder: index,
        })),
        characterStates: normalizedCharacterStates,
      };

      const response = await fetch(mode === "create" ? "/api/cards" : `/api/cards/${cardId}`, {
        method: mode === "create" ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json().catch(() => ({}))) as { error?: string; card?: { id: string } };
      if (!response.ok || !data.card) {
        setError(data.error || "保存失败。");
        return;
      }

      router.push(`/cards/${data.card.id}`);
      router.refresh();
    } catch {
      setError("保存失败，网络异常。");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!cardId || !window.confirm("确定删除这张剧情卡吗？相关私有设定和历史记录也会一起删除。")) {
      return;
    }

    setError("");
    setLoading(true);

    try {
      const response = await fetch(`/api/cards/${cardId}`, {
        method: "DELETE",
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(data.error || "删除失败。");
        return;
      }

      router.push("/cards");
      router.refresh();
    } catch {
      setError("删除失败，网络异常。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <InputField label="剧情卡标题" value={values.title} onChange={(value) => patchValue("title", value)} placeholder="请输入标题" />
        <InputField label="主角姓名" value={values.protagonistName} onChange={(value) => patchValue("protagonistName", value)} placeholder="请输入主角姓名" />
      </div>

      <TextareaField label="简介" value={values.description} onChange={(value) => patchValue("description", value)} placeholder="简要介绍这张剧情卡。" rows={4} />
      <TextareaField label="主角设定" value={values.protagonistProfile} onChange={(value) => patchValue("protagonistProfile", value)} placeholder="填写主角详细设定。" rows={5} />
      <TextareaField label="其他角色设定" value={values.otherCharacters} onChange={(value) => patchValue("otherCharacters", value)} placeholder="填写其他角色或阵营信息。" rows={5} />
      <TextareaField label="世界观" value={values.worldview} onChange={(value) => patchValue("worldview", value)} placeholder="填写世界规则与背景。" />
      <TextareaField label="辅助提示词" value={values.extraPrompt} onChange={(value) => patchValue("extraPrompt", value)} placeholder="填写风格、规则或限制。" rows={5} />
      <TextareaField label="开场剧情" value={values.opening} onChange={(value) => patchValue("opening", value)} placeholder="填写故事开场。" rows={7} />

      <section className="space-y-4 rounded-[28px] border border-line bg-white/[0.03] p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-medium text-ink">角色立绘</h2>
            <p className="mt-1 text-sm leading-7 text-mist">上传角色图片。名称一致时会自动关联到角色状态栏。</p>
          </div>
          <button type="button" onClick={addPortrait} className="rounded-2xl border border-line px-4 py-2 text-sm text-mist transition hover:border-white/20 hover:text-ink">
            添加立绘
          </button>
        </div>

        {values.portraits.length === 0 ? <div className="rounded-2xl border border-dashed border-line bg-dusk/40 p-5 text-sm leading-7 text-mist">还没有立绘。</div> : null}

        <div className="space-y-4">
          {values.portraits.map((portrait, index) => (
            <div key={portrait.id || `portrait-${index}`} className="grid gap-4 rounded-3xl border border-line bg-dusk/50 p-4 lg:grid-cols-[180px_minmax(0,1fr)]">
              <div className="overflow-hidden rounded-2xl border border-line bg-white/5">
                {portrait.imageUrl ? (
                  <Image src={portrait.imageUrl} alt={portrait.characterName || "角色立绘"} width={360} height={540} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-[240px] items-center justify-center px-4 text-center text-sm text-mist">上传后会在这里预览。</div>
                )}
              </div>

              <div className="space-y-4">
                <InputField label="角色名称" value={portrait.characterName} onChange={(value) => patchPortrait(index, "characterName", value)} placeholder="请输入角色名称" />
                <div className="space-y-2">
                  <label className="text-sm text-mist">上传图片</label>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(event) => handleUpload(index, event.target.files?.[0])}
                    className="block w-full text-sm text-mist file:mr-4 file:rounded-full file:border-0 file:bg-accent file:px-4 file:py-2 file:text-sm file:font-medium file:text-dusk hover:file:bg-accentSoft"
                  />
                  <p className="text-xs text-mist">{uploadingIndex === index ? "上传中..." : portrait.imageUrl ? `当前图片：${portrait.imageUrl}` : "请选择一张图片上传。"}</p>
                </div>
                <button type="button" onClick={() => removePortrait(index)} className="rounded-2xl border border-rose-500/40 px-4 py-2 text-sm text-rose-200 transition hover:bg-rose-500/10">
                  删除立绘
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4 rounded-[28px] border border-line bg-white/[0.03] p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-medium text-ink">角色状态栏模板</h2>
            <p className="mt-1 text-sm leading-7 text-mist">这些状态会作为新玩家进入时的默认状态栏。</p>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => addCharacterState(true)} className="rounded-2xl border border-line px-4 py-2 text-sm text-mist transition hover:border-white/20 hover:text-ink">
              添加主角
            </button>
            <button type="button" onClick={() => addCharacterState(false)} className="rounded-2xl border border-line px-4 py-2 text-sm text-mist transition hover:border-white/20 hover:text-ink">
              添加其他角色
            </button>
          </div>
        </div>

        {values.characterStates.length === 0 ? <div className="rounded-2xl border border-dashed border-line bg-dusk/40 p-5 text-sm leading-7 text-mist">还没有角色状态栏模板。</div> : null}

        <div className="space-y-5">
          {values.characterStates.map((state, index) => (
            <div key={state.id || `character-${index}`} className="rounded-3xl border border-line bg-dusk/50 p-4">
              <div className="mb-4 flex items-center justify-between gap-4">
                <h3 className="text-lg font-medium text-ink">{state.name || `角色 ${index + 1}`}</h3>
                <button type="button" onClick={() => removeCharacterState(index)} className="rounded-2xl border border-rose-500/40 px-4 py-2 text-sm text-rose-200 transition hover:bg-rose-500/10">
                  删除角色
                </button>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                {characterFields.map((field) => (
                  <InputField
                    key={field.key}
                    label={field.label}
                    value={String(state[field.key] || "")}
                    onChange={(value) => patchCharacter(index, field.key, value)}
                    placeholder={field.placeholder}
                  />
                ))}
              </div>

              <div className="mt-4 space-y-4">
                <TextareaField label="背景" value={state.background} onChange={(value) => patchCharacter(index, "background", value)} placeholder="填写背景、目标、秘密等。" rows={4} required={false} />
                <label className="flex items-center gap-3 text-sm text-mist">
                  <input type="checkbox" checked={Boolean(state.isProtagonist)} onChange={(event) => patchCharacter(index, "isProtagonist", event.target.checked)} className="h-4 w-4 rounded border-line bg-white/5" />
                  这是主角
                </label>
              </div>
            </div>
          ))}
        </div>
      </section>

      <HexMapEditor
        title="六边形地图"
        description="搭建由六边形组成的地图。每个地块都可以命名和改颜色。"
        tiles={values.hexMap}
        onChange={(tiles) => patchValue("hexMap", tiles)}
      />

      <section className="space-y-4 rounded-[28px] border border-line bg-white/[0.03] p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-medium text-ink">世界事件</h2>
            <p className="mt-1 text-sm leading-7 text-mist">预设可选事件，玩家游玩时可以启用。</p>
          </div>
          <button type="button" onClick={addWorldEvent} className="rounded-2xl border border-line px-4 py-2 text-sm text-mist transition hover:border-white/20 hover:text-ink">
            添加世界事件
          </button>
        </div>

        {values.worldEvents.length === 0 ? <div className="rounded-2xl border border-dashed border-line bg-dusk/40 p-5 text-sm leading-7 text-mist">还没有世界事件。</div> : null}

        <div className="space-y-4">
          {values.worldEvents.map((event, index) => (
            <div key={event.id || `event-${index}`} className="rounded-3xl border border-line bg-dusk/50 p-4">
              <div className="mb-4 flex items-center justify-between gap-4">
                <h3 className="text-lg font-medium text-ink">{event.title || `事件 ${index + 1}`}</h3>
                <button type="button" onClick={() => removeWorldEvent(index)} className="rounded-2xl border border-rose-500/40 px-4 py-2 text-sm text-rose-200 transition hover:bg-rose-500/10">
                  删除事件
                </button>
              </div>
              <div className="space-y-4">
                <InputField label="事件标题" value={event.title} onChange={(value) => patchEvent(index, "title", value)} placeholder="请输入事件标题" />
                <TextareaField label="事件描述" value={event.description} onChange={(value) => patchEvent(index, "description", value)} placeholder="描述事件背景、影响和触发方式。" rows={4} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {error ? <p className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">{error}</p> : null}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="submit" disabled={loading || uploadingIndex !== null} className="rounded-2xl bg-accent px-6 py-3 font-medium text-dusk transition hover:bg-accentSoft disabled:cursor-not-allowed disabled:opacity-60">
          {loading ? "保存中..." : mode === "create" ? "创建剧情卡" : "保存修改"}
        </button>

        {mode === "edit" ? (
          <button type="button" onClick={handleDelete} disabled={loading} className="rounded-2xl border border-rose-500/40 px-6 py-3 text-rose-200 transition hover:bg-rose-500/10 disabled:cursor-not-allowed disabled:opacity-60">
            删除剧情卡
          </button>
        ) : null}
      </div>
    </form>
  );
}
