// 1. 导入 SDK
import { UapiClient } from 'https://cdn.jsdelivr.net/npm/uapi-browser-sdk@latest/dist/index.js';

// 2. 获取 DOM 元素
const displayElement = document.getElementById('saying-display');
const fetchButton = document.getElementById('fetch-button');

// 3. 初始化客户端
const client = new UapiClient('https://uapis.cn');

/**
 * 调用 API 获取语录的异步函数
 */
async function fetchRandomSaying() {
    // 禁用按钮并显示加载状态
    fetchButton.disabled = true;
    fetchButton.textContent = '正在加载中...';
    displayElement.innerHTML = '<span class="loading">正在努力寻找金句...</span>';

    try {
        // 4. 调用 API
        const data = await client.poem.getSaying();

        // 5. 成功处理
        if (data && data.text) {
            displayElement.textContent = data.text;
        } else {
            // 虽然 API 成功返回，但内容为空
            displayElement.innerHTML = '<span class="error">❌ 未获取到有效语录。</span>';
        }

    } catch (error) {
        // 6. 错误处理 (例如网络错误, 500 错误等)
        console.error("API 调用失败:", error);

        // 检查错误信息以提供更具体的提示
        let errorMessage = '🚨 无法连接到服务器或发生未知错误。';
        if (error && error.message) {
            errorMessage = error.message;
        }
        displayElement.innerHTML = `<span class="error">错误：${errorMessage}</span>`;
    } finally {
        // 无论成功失败，都恢复按钮状态
        fetchButton.disabled = false;
        fetchButton.textContent = '🔄';
    }
}

// 7. 绑定事件监听器
fetchButton.addEventListener('click', fetchRandomSaying);

// （可选）页面加载时自动获取第一句语录
document.addEventListener('DOMContentLoaded', () => {
    fetchRandomSaying();
});
