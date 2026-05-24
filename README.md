# 日程计划 — 简约 PWA 日程应用

一个极简的每日日程管理应用，类似 Microsoft Todo。支持 iPhone 锁屏通知，无需数据线即可安装。

## 特性

- 添加 / 完成 / 删除日程
- 自动保存到手机本地
- 锁屏通知提醒（PWA 安装后）
- 离线可用
- 纯前端，无需服务器

## 如何安装到 iPhone 14

### 方法一：GitHub Pages（推荐）

1. 将本项目上传到你的 GitHub 仓库
2. 在仓库 Settings → Pages 中启用 GitHub Pages，Source 选 `main` 分支，根目录 `/`
3. 等几分钟部署完成后，在 iPhone Safari 浏览器打开 `https://你的用户名.github.io/仓库名/`
4. 点击 Safari 底部中间的「分享」按钮（方框+箭头图标）
5. 向下滑动，点击「添加到主屏幕」
6. 点击右上角「添加」

安装后它会像原生 App 一样出现在主屏幕，锁屏也能收到通知。

### 方法二：其他静态托管

也可以部署到以下任一平台（操作类似）：
- **Vercel**：导入 GitHub 仓库，一键部署
- **Netlify**：拖拽项目文件夹即可
- **Cloudflare Pages**：连接 GitHub 仓库部署

## 项目结构

```
├── index.html       # 主页面
├── style.css        # 样式
├── app.js           # 核心逻辑
├── sw.js            # Service Worker（离线+通知）
├── manifest.json    # PWA 配置
├── icons/           # 应用图标
└── README.md
```

## 技术栈

- 原生 HTML / CSS / JavaScript
- PWA (Progressive Web App)
- Service Worker + Notification API
- localStorage 持久化存储
