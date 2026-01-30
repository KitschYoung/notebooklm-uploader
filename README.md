# NotebookLM Uploader

一个 Chrome 浏览器插件，用于将当前网页的文章内容一键提取并下载为 TXT 文件，然后打开 Google NotebookLM 以便上传。

## 功能特性

- **内容提取**：使用 Mozilla Readability 算法提取网页正文，去除广告和导航栏
- **TXT 下载**：将提取的内容保存为 TXT 文件，方便上传到 NotebookLM
- **自动跳转**：下载完成后自动打开 Google NotebookLM，节省操作步骤
- **笔记本管理**：支持添加和管理多个 NotebookLM 笔记本配置

## 安装方法

1. **克隆或下载**：将本项目下载到本地
2. **打开扩展管理**：在 Chrome 浏览器中打开 `chrome://extensions/`
3. **启用开发者模式**：点击页面右上角的 "开发者模式" 开关
4. **加载扩展**：点击 "加载已解压的扩展程序"，选择本项目的根目录
5. **完成安装**：插件图标应该会出现在浏览器工具栏中

## 使用方法

1. **添加笔记本**：
   - 点击插件图标，在弹出窗口的 "笔记本管理" 部分填写笔记本信息
   - `Notebook Name`：笔记本名称
   - `Notebook ID`：笔记本 ID（从 NotebookLM URL 中获取，例如 `62fd3a34-...`）
   - 点击 "保存" 按钮

2. **提取并下载内容**：
   - 导航到要提取内容的网页
   - 点击插件图标
   - 点击 "下载 TXT 文件" 按钮
   - 插件会提取网页内容并下载为 TXT 文件
   - 下载完成后，插件会自动打开 NotebookLM 页面

3. **手动上传**：
   - 在打开的 NotebookLM 页面中，手动上传下载的 TXT 文件

## 技术实现

- **Manifest V3**：使用最新的 Chrome 插件架构
- **Content Script**：注入到网页中提取内容
- **Background Service Worker**：处理消息传递和文件下载
- **Mozilla Readability**：用于提取网页正文
- **Chrome APIs**：使用 `chrome.downloads`, `chrome.tabs`, `chrome.storage` 等 API

## 文件结构

```
NotebookLM Uploader/
├── manifest.json        # 插件配置文件
├── popup.html           # 弹出界面 HTML
├── popup.js             # 弹出界面逻辑
├── background.js        # 后台服务工作线程
├── content.js           # 内容脚本
├── readability.js       # Mozilla Readability 库
└── README.md            # 项目说明文档
```

## 注意事项

- 插件需要 `downloads` 权限来触发文件下载
- 插件需要 `activeTab` 和 `scripting` 权限来提取网页内容
- 插件需要 `storage` 权限来保存笔记本配置
- 由于浏览器安全限制，插件无法直接上传文件到 NotebookLM，需要用户手动上传

## 贡献

欢迎提交 Issue 和 Pull Request 来改进这个插件！

## 许可证

本项目采用 MIT 许可证 - 详见 LICENSE 文件

## 致谢

- [Mozilla Readability](https://github.com/mozilla/readability) - 用于提取网页正文
- [Google NotebookLM](https://notebooklm.google.com/) - 提供强大的笔记和摘要功能
