import { z } from "zod";

const characterStateSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, "角色姓名不能为空。").max(50, "角色姓名不能超过 50 个字符。"),
  level: z.string().trim().max(30, "等级字段不能超过 30 个字符。").optional().default(""),
  age: z.string().trim().max(30, "年龄字段不能超过 30 个字符。").optional().default(""),
  gender: z.string().trim().max(30, "性别字段不能超过 30 个字符。").optional().default(""),
  background: z.string().trim().max(2000, "背景字段不能超过 2000 个字符。").optional().default(""),
  physicalStatus: z.string().trim().max(500, "身体状况不能超过 500 个字符。").optional().default(""),
  vulvaStatus: z.string().trim().max(300, "外阴状态不能超过 300 个字符。").optional().default(""),
  analStatus: z.string().trim().max(300, "肛门状态不能超过 300 个字符。").optional().default(""),
  vaginalStatus: z.string().trim().max(300, "阴道状态不能超过 300 个字符。").optional().default(""),
  breastStatus: z.string().trim().max(300, "胸部状态不能超过 300 个字符。").optional().default(""),
  uterineStatus: z.string().trim().max(300, "子宫状态不能超过 300 个字符。").optional().default(""),
  intestinalStatus: z.string().trim().max(300, "肠道状态不能超过 300 个字符。").optional().default(""),
  equipment: z.string().trim().max(1000, "装备字段不能超过 1000 个字符。").optional().default(""),
  identity: z.string().trim().max(500, "身份字段不能超过 500 个字符。").optional().default(""),
  reputation: z.string().trim().max(500, "名誉字段不能超过 500 个字符。").optional().default(""),
  wealth: z.string().trim().max(500, "财产字段不能超过 500 个字符。").optional().default(""),
  relationshipToProtagonist: z.string().trim().max(500, "与主角的关系不能超过 500 个字符。").optional().default(""),
  portraitUrl: z.string().trim().max(500, "立绘地址过长。").optional().nullable().default(""),
  isProtagonist: z.boolean().optional().default(false),
});

const worldEventSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(1, "事件标题不能为空。").max(80, "事件标题不能超过 80 个字符。"),
  description: z.string().trim().min(1, "事件描述不能为空。").max(3000, "事件描述不能超过 3000 个字符。"),
});

const hexMapTileSchema = z.object({
  id: z.string().optional(),
  q: z.number().int().min(-99).max(99),
  r: z.number().int().min(-99).max(99),
  name: z.string().trim().min(1, "地块名称不能为空。").max(40, "地块名称不能超过 40 个字符。"),
  color: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, "地块颜色必须是 #RRGGBB 格式。"),
  fontSize: z.number().int().min(8).max(24).optional().default(11),
});

export const authSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "用户名至少 3 个字符。")
    .max(24, "用户名不能超过 24 个字符。")
    .regex(/^[a-zA-Z0-9_\-\u4e00-\u9fa5]+$/, "用户名仅支持中英文、数字、下划线和短横线。"),
  password: z.string().min(6, "密码至少 6 位。").max(64, "密码不能超过 64 位。"),
});

export const portraitSchema = z.object({
  id: z.string().optional(),
  characterName: z.string().trim().min(1, "角色名称不能为空。").max(50, "角色名称不能超过 50 个字符。"),
  imageUrl: z.string().trim().min(1, "请先上传立绘图片。").max(500, "图片地址过长。"),
  sortOrder: z.number().int().min(0).max(999).optional().default(0),
});

export const cardSchema = z.object({
  title: z.string().trim().min(1, "标题不能为空。").max(80, "标题不能超过 80 个字符。"),
  description: z.string().trim().min(1, "简介不能为空。").max(1000, "简介不能超过 1000 个字符。"),
  protagonistName: z.string().trim().min(1, "主角姓名不能为空。").max(40, "主角姓名不能超过 40 个字符。"),
  protagonistProfile: z.string().trim().min(1, "主角设定不能为空。").max(5000, "主角设定不能超过 5000 个字符。"),
  otherCharacters: z.string().trim().min(1, "其他角色设定不能为空。").max(5000, "其他角色设定不能超过 5000 个字符。"),
  worldview: z.string().trim().min(1, "世界观不能为空。").max(5000, "世界观不能超过 5000 个字符。"),
  extraPrompt: z.string().trim().min(1, "辅助提示词不能为空。").max(5000, "辅助提示词不能超过 5000 个字符。"),
  opening: z.string().trim().min(1, "开场剧情不能为空。").max(5000, "开场剧情不能超过 5000 个字符。"),
  portraits: z.array(portraitSchema).max(20, "单张剧情卡最多添加 20 张角色立绘。").optional().default([]),
  characterStates: z.array(characterStateSchema).max(50, "单张剧情卡最多添加 50 个角色状态栏。").optional().default([]),
  hexMap: z.array(hexMapTileSchema).max(200, "单张剧情卡最多添加 200 个地图地块。").optional().default([]),
  worldEvents: z.array(worldEventSchema).max(30, "单张剧情卡最多添加 30 个世界事件。").optional().default([]),
});

export const playSettingsSchema = z.object({
  customProtagonistProfile: z.string().max(5000, "主角私有设定不能超过 5000 个字符。").optional().default(""),
  customOtherCharacters: z.string().max(5000, "其他角色私有设定不能超过 5000 个字符。").optional().default(""),
  customWorldview: z.string().max(5000, "世界观私有设定不能超过 5000 个字符。").optional().default(""),
  customExtraPrompt: z.string().max(5000, "补充提示词不能超过 5000 个字符。").optional().default(""),
  customCharacterStates: z.array(characterStateSchema).max(80, "私有角色状态栏最多 80 个。").optional().default([]),
  customHexMap: z.array(hexMapTileSchema).max(200, "你的私有地图最多包含 200 个地块。").optional().default([]),
  selectedWorldEventIds: z.array(z.string()).max(30, "最多同时启用 30 个世界事件。").optional().default([]),
  narrativePerspective: z.enum(["FIRST_PERSON", "THIRD_PERSON"]).optional().default("FIRST_PERSON"),
});

export const sendActionSchema = z.object({
  action: z.string().trim().min(1, "行动内容不能为空。").max(2000, "行动内容不能超过 2000 个字符。"),
});
