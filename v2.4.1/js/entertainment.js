// 1. 定义 Iframe 的目标 URL
const iframeSrc = "//music.163.com/outchain/player?type=2&id=5264841&auto=1&height=66";

// 2. 获取 DOM 元素
const button = document.getElementById('loadButton');
const iframe = document.getElementById('music-iframe');

// 3. 监听按钮点击事件
button.addEventListener('click', function () {
    // 检查 iframe 是否已经加载过
    if (iframe.src === "") {

        // A. 核心步骤：将 src 属性设置成目标 URL
        iframe.src = iframeSrc;

        // B. 视觉反馈：加载完成后，将 iframe 显示出来
        iframe.style.display = 'block';

        // C. 禁用按钮，避免重复点击和资源浪费
        button.disabled = true;
        button.textContent = '音乐加载中...';
    }
});