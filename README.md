# 栖忆 · A Place for Memories

一座安静的私密回忆花园：把今天轻轻放进暖绿雪屋，让情绪长成会呼吸的心情树，再用九宫格手帐把值得记住的瞬间收好。

- **GitHub Pages 公开地址**：https://hilary-yi.github.io/qiyi/
- **备用完整站点**：https://qiyi-memories-api.netlify.app
- **源码仓库**：https://github.com/HILARY-yi/qiyi

> 网站中的日记、照片、拼贴与聊天记录只保存在当前浏览器的 `localStorage` 中，不会上传到仓库，也不会写入服务器数据库。

## 主要功能

- 开屏封面、蓝粉水波过渡与私密空间入口
- 暖绿雪屋：文字或语音向「小栖」倾诉，由 AI 生成温柔回应
- 今日手记：将当天倾诉整理成第一人称日记，并生成独立的情绪与安全风险分类
- 心情花园：会呼吸的心情树、周/月情绪总结与 30 天心绪小径
- 回忆画廊：九宫格拼贴、六格手帐、照片 EXIF 清理与分享卡导出
- 温柔来信、本地 JSON 备份、账户数据导出与一键清除

## 技术栈

- React 19 + TypeScript + Vite 8 + Tailwind CSS 4
- Express（本地开发）与 Netlify Functions v2（线上 AI 接口）
- Google GenAI：`gemini-helium` 对话/日记整理、`gemini-3.5-transcribe` 语音转写
- Zod 参数校验
- GitHub Pages 托管前端，Netlify 托管无状态 AI 接口

## 本地运行

需要 Node.js 22 或更高版本。

```bash
npm ci
cp .env.example .env
# 在 .env 中填写 GEMINI_API_KEY
npm run dev
```

打开终端提示的本地地址。常用命令：

```bash
npm run lint          # TypeScript 类型检查
npm run build         # 生产构建
npm run build:netlify # Netlify 前端构建
npm run preview       # 预览 dist
npm start             # 生产模式运行本地 Express + dist
```

## 环境变量

| 变量 | 是否必填 | 说明 |
| --- | --- | --- |
| `GEMINI_API_KEY` | AI 功能必填 | 本地开发需手动配置；Netlify 使用 AI Gateway 自动注入 |
| `ALLOWED_ORIGINS` | 可选 | 允许跨域调用 AI 接口的来源，默认包含 `https://hilary-yi.github.io` |
| `VITE_BASE_PATH` | 构建时可选 | GitHub Pages 使用 `/qiyi/`，Netlify 使用 `/` |
| `VITE_API_BASE_URL` | 构建时可选 | GitHub Pages 指向 `https://qiyi-memories-api.netlify.app`；同源部署留空 |

## 部署方式

仓库内置两个 GitHub Actions 工作流：

1. **Deploy website to GitHub Pages**：每次推送 `main` 后检查类型、构建前端，并发布到 `https://hilary-yi.github.io/qiyi/`。
2. **Deploy API to Netlify**：按需手动触发，用于更新 `netlify/functions/api.ts` 与备用完整站点。仓库 Secrets 中保存 `NETLIFY_AUTH_TOKEN` 与 `NETLIFY_SITE_ID`。当前公网 AI 接口已部署在 `https://qiyi-memories-api.netlify.app`。

GitHub Pages 属于纯静态托管，不能安全保存 Gemini API Key；因此前端仍在 GitHub Pages，聊天、语音转写与日记整理通过 Netlify Function 完成。若只在 Netlify 上运行，可直接使用同源 `/api/*`，无需 `VITE_API_BASE_URL`。
