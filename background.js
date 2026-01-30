// 监听来自 popup 的消息
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'uploadToNotebook') {
    try {
      const { notebookId, title, content } = message;
      
      // 处理文件名的非法字符
      const sanitizeFileName = (name) => {
        return name.replace(/[\/\\:*?"<>|]/g, '_');
      };
      
      // 生成安全的文件名
      const safeTitle = sanitizeFileName(title || '未命名文章');
      const fileName = `${safeTitle}.txt`;
      
      // 生成 TXT 文件内容
      const fileContent = `${title || '未命名文章'}\n\n${content || ''}`;
      
      // 在 Service Worker 中，我们使用不同的方法来处理下载
      // 我们可以通过向 content script 发送消息来触发下载
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs.length === 0) {
          sendResponse({ success: false, error: '无法获取当前标签页' });
          return;
        }
        
        const tabId = tabs[0].id;
        
        // 向 content script 发送消息，触发下载
        chrome.tabs.sendMessage(tabId, {
          action: 'downloadFile',
          fileName: fileName,
          content: fileContent
        }, (response) => {
          if (chrome.runtime.lastError) {
            console.error('向 content script 发送消息失败:', chrome.runtime.lastError);
            sendResponse({ success: false, error: '触发下载失败: ' + chrome.runtime.lastError.message });
            return;
          }
          
          if (response && response.success) {
            console.log('文件下载已触发');
            
            // 打开 NotebookLM
            openNotebookLM(notebookId, sendResponse);
          } else {
            sendResponse({ success: false, error: '下载文件失败: ' + (response ? response.error : '未知错误') });
          }
        });
      });
      
      // 保持消息通道打开，直到下载和打开标签页完成
      return true;
    } catch (error) {
      console.error('处理上传请求失败:', error);
      sendResponse({ success: false, error: '处理上传请求失败: ' + error.message });
      return true;
    }
  }
});

// 打开 NotebookLM 页面
function openNotebookLM(notebookId, sendResponse) {
  let notebookUrl;
  if (notebookId) {
    if (notebookId.startsWith('http')) {
      notebookUrl = notebookId;
    } else {
      notebookUrl = `https://notebooklm.google.com/notebook/${notebookId}`;
    }
  } else {
    notebookUrl = 'https://notebooklm.google.com';
  }
  
  chrome.tabs.create({ url: notebookUrl }, () => {
    if (chrome.runtime.lastError) {
      console.error('打开标签页失败:', chrome.runtime.lastError);
      sendResponse({ success: false, error: '打开 NotebookLM 失败: ' + chrome.runtime.lastError.message });
    } else {
      sendResponse({ success: true });
    }
  });
}

// 回退到 TXT 格式
function fallbackToTxt(title, content, notebookId, sendResponse) {
  console.log('PDF 生成失败，回退到 TXT 格式');
  
  // 处理文件名的非法字符
  const sanitizeFileName = (name) => {
    return name.replace(/[\/\\:*?"<>|]/g, '_');
  };
  
  // 生成安全的文件名
  const safeTitle = sanitizeFileName(title || '未命名文章');
  const fileName = `${safeTitle}.txt`;
  
  // 生成文件内容
  const fileContent = `${title || '未命名文章'}\n\n${content || ''}`;
  
  // 向 content script 发送消息，触发下载
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs.length === 0) {
      sendResponse({ success: false, error: '无法获取当前标签页' });
      return;
    }
    
    const tabId = tabs[0].id;
    
    chrome.tabs.sendMessage(tabId, {
      action: 'downloadFile',
      fileName: fileName,
      content: fileContent
    }, (response) => {
      if (chrome.runtime.lastError) {
        console.error('向 content script 发送消息失败:', chrome.runtime.lastError);
        sendResponse({ success: false, error: '触发下载失败: ' + chrome.runtime.lastError.message });
        return;
      }
      
      if (response && response.success) {
        console.log('TXT 文件下载已触发');
        
        // 打开 NotebookLM
        openNotebookLM(notebookId, sendResponse);
      } else {
        sendResponse({ success: false, error: '下载文件失败: ' + (response ? response.error : '未知错误') });
      }
    });
  });
}