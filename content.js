// 提取网页内容
function extractContent() {
  // 优先使用用户选中文本
  const selectedText = window.getSelection().toString().trim();
  if (selectedText) {
    return {
      title: document.title,
      content: selectedText
    };
  }
  
  // 使用 Readability 提取正文
  try {
    // 检查是否已加载 Readability
    if (typeof Readability !== 'undefined') {
      const reader = new Readability(document.cloneNode(true));
      const article = reader.parse();
      
      if (article) {
        return {
          title: article.title || document.title,
          content: article.textContent || ''
        };
      }
    }
  } catch (error) {
    console.error('Readability 提取失败:', error);
  }
  
  // 降级方案：手动提取正文
  return {
    title: document.title,
    content: extractManualContent()
  };
}

// 手动提取正文的降级方案
function extractManualContent() {
  // 尝试从常见的正文容器中提取
  const contentSelectors = [
    'article',
    '.article',
    '.content',
    '.main-content',
    '.post-content',
    '.article-content',
    'main',
    '#main',
    '#content',
    '.entry-content'
  ];
  
  for (const selector of contentSelectors) {
    const element = document.querySelector(selector);
    if (element) {
      // 移除脚本和样式
      element.querySelectorAll('script, style, iframe, img, video, audio').forEach(el => el.remove());
      // 获取纯文本
      return element.textContent.trim();
    }
  }
  
  // 最终降级：获取 body 文本
  const body = document.body;
  if (body) {
    // 移除脚本和样式
    body.querySelectorAll('script, style, iframe').forEach(el => el.remove());
    return body.textContent.trim();
  }
  
  return '';
}

// 处理文件下载
function handleDownloadFile(fileName, content) {
  try {
    // 创建 Blob 对象
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    
    // 创建下载链接
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.style.display = 'none';
    
    // 添加到文档并点击
    document.body.appendChild(link);
    link.click();
    
    // 清理
    setTimeout(() => {
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }, 100);
    
    return { success: true };
  } catch (error) {
    console.error('下载文件失败:', error);
    return { success: false, error: error.message };
  }
}

// 监听来自 background 的消息
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'downloadFile') {
    const { fileName, content } = message;
    const result = handleDownloadFile(fileName, content);
    sendResponse(result);
  }
});

// 主函数
(function() {
  // 提取内容
  const content = extractContent();
  // 返回结果
  return content;
})();