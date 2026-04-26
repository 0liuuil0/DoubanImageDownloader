
<div align="center">

# 🎬 Douban Image Downloader

**一键下载豆瓣高清图片为PNG格式的油猴脚本**

[![Version](https://img.shields.io/badge/version-4.0-blue.svg)](https://github.com/yourusername/douban-image-downloader/releases)
[![License](https://img.shields.io/badge/license-GPL--3.0-green.svg)](LICENSE)
[![Userscript](https://img.shields.io/badge/type-Tampermonkey-orange.svg)](https://www.tampermonkey.net/)
[![Stars](https://img.shields.io/github/stars/yourusername/douban-image-downloader?style=social)](https://github.com/yourusername/douban-image-downloader/stargazers)

</div>

<div align="center">

[English](#english) | [中文](#功能特性)

</div>



## ✨ 功能特性

- 🖱️ **悬浮按钮** - 鼠标悬停图片即显示下载按钮，点击即可下载
- 🔍 **智能识别** - 自动检测所有豆瓣图片（演职人员/电影海报/剧照/相册）
- 📐 **高清转换** - 缩略图自动解析并转换为高清原图
- 🖼️ **PNG导出** - 使用Canvas技术无损转换为PNG格式
- ⚡ **实时监控** - 支持动态加载和懒加载图片，无需刷新页面
- 🎨 **精美UI** - 渐变色按钮 + 弹性动画 + Toast提示
- 🌐 **全页面支持** - 适用于所有豆瓣页面类型


### 下载流程
1. 鼠标悬停 → 按钮浮现（带弹性动画）
2. 点击按钮 → 显示加载遮罩
3. 自动处理 → 高清转换 + PNG导出
4. 完成提示 → 绿色Toast通知

## 🚀 安装方法

### 方法一：在线安装（推荐）

1. 安装浏览器扩展：
   - **Chrome**: [Tampermonkey](https://chrome.google.com/webstore/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo)
   - **Firefox**: [Greasemonkey](https://addons.mozilla.org/firefox/addon/greasemonkey/)
   - **Edge**: [Violentmonkey](https://microsoftedge.microsoft.com/addons/detail/violentmonkey/jinjaccalgkegednnccohejagnlnfdag)

2. 点击下方按钮直接安装：

<p align="center">
  <a href="doubanimagedownloader.js">
    <img src="https://img.shields.io/badge/📥-Install_Userscript-brightgreen.svg?style=for-the-badge" alt="Install">
  </a>
</p>

3. 在弹出的确认窗口中点击"安装"

### 方法二：手动安装

1. 点击仓库中的 [`doubanimagedownloader.js`](doubanimagedownloader.js) 文件
2. 复制全部代码内容（`Ctrl+A` → `Ctrl+C`）
3. 点击浏览器工具栏中的油猴图标
4. 选择"添加新脚本"
5. 删除编辑器中的默认代码，粘贴复制的代码
6. 按 `Ctrl+S` 保存

## 💡 使用方法

### 支持的页面类型

✅ **演职人员照片页**

✅ **电影海报和剧照**

✅ **单张照片详情页**


✅ **其他含豆瓣图片的页面**

### 操作步骤

1. 打开任意上述豆瓣页面
2. 将鼠标移动到任意图片上
3. 图片右上角会浮现一个紫色的 **"⬇️ 下载 PNG"** 按钮
4. 点击该按钮
5. 等待处理完成（通常1-3秒）
6. 图片将以PNG格式自动下载到本地

## 🔧 核心功能详解

### 高清图片解析

脚本会自动将豆瓣缩略图URL转换为高清原图：


### 智能检测机制

脚本使用三重机制确保不遗漏任何图片：

1. **MutationObserver** - 监听DOM变化，实时捕获新增图片
2. **滚动事件监听** - 触发懒加载图片的加载和检测
3. **定时扫描** - 每2秒兜底扫描一次（防止遗漏）

## 🛠️ 技术栈

| 技术 | 用途 |
|------|------|
| JavaScript ES6+ | 核心逻辑 |
| Tampermonkey API | 跨域请求 (`GM_xmlhttpRequest`) |
| MutationObserver | DOM变化监控 |
| Canvas API | 图片格式转换 |
| CSS3 | 动画和样式 |

## 📋 浏览器兼容性

| 浏览器 | 版本要求 | 兼容性 |
|--------|---------|:------:|
| Chrome | 80+ | ✅ 完美支持 |
| Firefox | 75+ | ✅ 完美支持 |
| Edge | 80+ | ✅ 完美支持 |
| Safari | 13+ | ⚠️ 基本支持 |

## ⚙️ 配置选项

在脚本顶部可以调整以下参数：

```javascript
const CONFIG = {
    debug: true,           // 是否显示调试日志（开发时开启）
    retryDelay: 1000,      // 重试间隔（毫秒）
    maxRetries: 5,         // 最大重试次数
    scanInterval: 2000,    // 定期扫描间隔（毫秒）
};
```

## 🐛 常见问题

### Q: 悬浮按钮没有显示？

**A:** 请按以下步骤排查：
1. 按 `F12` 打开开发者工具
2. 切换到 Console（控制台）标签
3. 查看是否有 `[豆瓣下载器]` 开头的日志
4. 如果没有日志，请确认：
   - 当前页面是 `*.douban.com` 域名
   - 油猴扩展已启用且脚本已激活
   - 尝试按 `Ctrl+F5` 强制刷新页面

### Q: 点击下载按钮没有反应？

**A:** 可能的原因：
1. 网络连接问题 - 请检查网络
2. 图片URL无效 - 控制台会显示具体错误
3. 权限不足 - 请确保油猴脚本有 `GM_xmlhttpRequest` 权限

### Q: 下载的图片不是PNG格式？

**A:** 脚本默认使用PNG无损格式。如果需要JPG或其他格式，可以修改代码中的 `canvas.toBlob()` 参数。

### Q: 能否批量下载？

**A:** 当前版本支持单张下载。如需批量下载功能，欢迎提交 Issue 或 PR！

## 🤝 贡献指南

我们非常欢迎各种形式的贡献！

### 如何贡献代码

1. Fork 本仓库
2. 创建你的特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交你的修改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启一个 Pull Request

### 提交规范

- `feat:` 新功能
- `fix:` 修复bug
- `docs:` 文档更新
- `style:` 代码格式调整
- `refactor:` 代码重构
- `test:` 测试相关
- `chore:` 构建/工具相关

### Bug反馈

请使用 [Issue](https://github.com/yourusername/DoubanImageDownloader/issues) 提交bug，请包含：
- 问题描述
- 复现步骤
- 截图（如有）
- 浏览器版本和操作系统
- 控制台错误信息（如有）

## 📄 License

本项目基于 [GPL-3.0 License](LICENSE) 开源。

```
GNU GENERAL PUBLIC LICENSE
Version 3, 29 June 2007

Copyright (C) 2025 Your Name

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU General Public License for more details.

You should have received a copy of the GNU General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.
```

## 🙏 致谢

COding by: GLM-5V-Turbo， GLM-5.1
