// 显示状态消息
function showStatus(message, isError = false) {
  const statusEl = document.getElementById('status');
  statusEl.textContent = message;
  statusEl.className = `status ${isError ? 'error' : 'success'}`;
  statusEl.style.display = 'block';
  
  // 3秒后自动隐藏
  setTimeout(() => {
    statusEl.style.display = 'none';
  }, 3000);
}

// 保存笔记本配置
function saveNotebook() {
  const name = document.getElementById('notebook-name').value.trim();
  const id = document.getElementById('notebook-id').value.trim();
  
  if (!name || !id) {
    showStatus('请填写完整的笔记本信息', true);
    return;
  }
  
  // 获取现有配置
  chrome.storage.local.get('notebooks', (result) => {
    const notebooks = result.notebooks || [];
    
    // 检查是否已存在同名笔记本
    const existingIndex = notebooks.findIndex(n => n.id === id);
    if (existingIndex >= 0) {
      notebooks[existingIndex] = { name, id };
    } else {
      notebooks.push({ name, id });
    }
    
    // 保存配置
    chrome.storage.local.set({ notebooks }, () => {
      showStatus('笔记本配置已保存');
      loadNotebooks();
      // 清空输入框
      document.getElementById('notebook-name').value = '';
      document.getElementById('notebook-id').value = '';
    });
  });
}

// 加载笔记本列表
function loadNotebooks() {
  const notebookList = document.getElementById('notebook-list');
  notebookList.innerHTML = '';
  
  chrome.storage.local.get('notebooks', (result) => {
    const notebooks = result.notebooks || [];
    
    if (notebooks.length === 0) {
      notebookList.innerHTML = '<p style="font-size: 12px; color: #666; text-align: center;">暂无保存的笔记本，请先添加</p>';
      return;
    }
    
    notebooks.forEach(notebook => {
      const button = document.createElement('button');
      button.className = 'notebook-btn';
      button.textContent = notebook.name;
      button.addEventListener('click', () => {
        uploadToNotebook(notebook.id);
      });
      notebookList.appendChild(button);
    });
  });
}

// 上传到指定笔记本
function uploadToNotebook(notebookId, format = 'txt') {
  // 检查 ID
  if (!notebookId) {
    showStatus('请先选择笔记本', true);
    return;
  }
  
  showStatus('正在提取网页内容...');
  
  // 向当前标签页注入内容脚本，提取网页内容
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs.length === 0) {
      showStatus('无法获取当前标签页', true);
      return;
    }
    
    const tabId = tabs[0].id;
    
    // 注入内容脚本提取网页内容
    chrome.scripting.executeScript({
      target: { tabId },
      files: ['content.js']
    }, (results) => {
      if (chrome.runtime.lastError) {
        showStatus('注入脚本失败: ' + chrome.runtime.lastError.message, true);
        return;
      }
      
      if (results && results[0] && results[0].result) {
        const { title, content } = results[0].result;
        
        if (!content) {
          showStatus('无法提取网页内容', true);
          return;
        }
        
        // 向 background 发送消息，执行上传操作
        chrome.runtime.sendMessage({
          action: 'uploadToNotebook',
          notebookId,
          title,
          content,
          format: format
        }, (response) => {
          if (response && response.success) {
            showStatus('上传成功！');
          } else {
            showStatus('上传失败: ' + (response ? response.error : '未知错误'), true);
          }
        });
      } else {
        showStatus('提取内容失败', true);
      }
    });
  });
}

// 初始化
function init() {
  // 加载笔记本列表
  loadNotebooks();
  
  // 绑定保存按钮事件
  document.getElementById('save-btn').addEventListener('click', saveNotebook);
}

// 加载笔记本列表
function loadNotebooks() {
  const notebookList = document.getElementById('notebook-list');
  notebookList.innerHTML = '';
  
  chrome.storage.local.get('notebooks', (result) => {
    const notebooks = result.notebooks || [];
    
    if (notebooks.length === 0) {
      notebookList.innerHTML = '<p style="font-size: 12px; color: #666; text-align: center;">暂无保存的笔记本，请先添加</p>';
      return;
    }
    
    notebooks.forEach(notebook => {
      const button = document.createElement('button');
      button.className = 'notebook-btn';
      button.textContent = notebook.name;
      button.addEventListener('click', () => {
        uploadToNotebook(notebook.id, 'txt');
      });
      notebookList.appendChild(button);
    });
  });
}

// 初始化
document.addEventListener('DOMContentLoaded', init);