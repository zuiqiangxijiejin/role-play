# Agent 角色扮演剧情卡网页应用

一个基于 Next.js App Router、TypeScript、Tailwind CSS、Prisma 和 SQLite 的剧情卡网页应用。用户可以注册登录、创建剧情卡、进入剧情卡游玩，并通过服务端调用 DeepSeek API 生成小说式互动剧情。

## 技术栈

- Next.js App Router
- TypeScript
- Tailwind CSS
- Prisma ORM
- SQLite
- bcryptjs
- DeepSeek OpenAI 兼容接口

## 已实现功能

- 用户注册、登录、退出登录
- `httpOnly cookie` 会话保存
- 当前登录状态展示
- 剧情卡创建、编辑、删除、详情查看
- 剧情卡广场与空状态提示
- 作者权限校验
- 用户私有游玩设定保存
- 每个用户、每个剧情卡独立对话历史
- 服务端组装 Prompt 并调用 DeepSeek API
- DeepSeek API Key 仅在服务端读取

## 环境变量

项目提供了 `.env.example`：

```env
DEEPSEEK_API_KEY=your_deepseek_api_key_here
DEEPSEEK_BASE_URL=https://api.deepseek.com
DEEPSEEK_MODEL=deepseek-v4-pro
DATABASE_URL="file:./dev.db"
SESSION_SECRET=please_change_this_secret
```

其中：

- `DEEPSEEK_API_KEY`：填写你的 DeepSeek API Key
- `DEEPSEEK_BASE_URL`：DeepSeek 接口基础地址
- `DEEPSEEK_MODEL`：默认模型名
- `DATABASE_URL`：本地 SQLite 数据库地址
- `SESSION_SECRET`：用于签名登录会话 Cookie，请修改为你自己的随机字符串

## 安装依赖

## 创建 Conda 虚拟环境

如果你希望使用 `conda` 管理本项目环境，先在项目根目录执行：

```bash
conda env create -f environment.yml
conda activate agent-roleplay-story-cards
```

`environment.yml` 里只安装 `nodejs`，通常会自带 `npm`。如果你本机里执行 `npm -v` 仍然不可用，再单独检查当前环境里的 Node 安装是否生效。

如果你已经有自己的 Node.js 环境，也可以跳过这一步。

## 安装依赖

```bash
npm install
```

## 复制环境变量

```bash
copy .env.example .env
```

或 Windows PowerShell：

```powershell
Copy-Item .env.example .env
```

## 修改 `.env`

把你的 DeepSeek API Key 填到：

```env
DEEPSEEK_API_KEY=your_real_deepseek_api_key
```

同时建议把：

```env
SESSION_SECRET=please_change_this_secret
```

改成你自己的长随机字符串。

## 初始化数据库

```bash
npx prisma generate
npx prisma db push
```

## 启动项目

```bash
npm run dev
```

## 浏览器访问

```txt
http://localhost:3000
```

## 核心目录说明

```txt
app/
  api/
    auth/
    cards/
    play/
  cards/
  login/
  play/
  register/
components/
lib/
prisma/
```

## 关键模块说明

### `lib/prisma.ts`

负责 Prisma Client 单例初始化，避免开发环境重复连接。

### `lib/auth.ts`

负责：

- 密码加密与校验
- 会话 Cookie 生成与清理
- 当前登录用户读取

### `lib/deepseek.ts`

负责：

- 从服务端环境变量读取 `DEEPSEEK_API_KEY`
- 以 OpenAI 兼容格式请求 DeepSeek
- 返回模型生成的剧情文本

### `lib/prompt.ts`

负责：

- 合并剧情卡原设定与用户私有设定
- 组装系统提示词
- 组装历史剧情与本次行动

## API 一览

### 认证

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`

### 剧情卡

- `GET /api/cards`
- `POST /api/cards`
- `GET /api/cards/[id]`
- `PUT /api/cards/[id]`
- `DELETE /api/cards/[id]`

### 游玩

- `GET /api/play/[cardId]`
- `POST /api/play/[cardId]/settings`
- `POST /api/play/[cardId]/send`
- `POST /api/play/[cardId]/clear`

## 启动报错时优先检查

1. `.env` 是否存在，并且 `DEEPSEEK_API_KEY`、`SESSION_SECRET` 已填写。
2. 是否已经执行过 `npx prisma generate` 和 `npx prisma db push`。
3. `DATABASE_URL` 是否仍为 `file:./dev.db`，并且 Prisma schema 没有被误改。
4. 依赖是否安装完成，特别是 `next`、`@prisma/client`、`prisma`、`zod`。
5. 如果剧情生成失败，先检查 DeepSeek Key、Base URL、模型名是否正确。

## 开发说明

- 游玩时如果用户第一次进入某张剧情卡，会自动创建 `Conversation`。
- 第一次保存私有设定时，会自动 `upsert`。
- 清空对话只会删除当前用户在当前剧情卡下的聊天历史，不会影响其他用户。
- 非作者不能编辑或删除剧情卡。
