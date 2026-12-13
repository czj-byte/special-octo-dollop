///1 AI
const API_KEY = 'guess';
const MODEL = 'nvidia/nemotron-3-super-120b-a12b:free';
const input = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const stopBtn = document.getElementById('stopBtn');
const box = document.getElementById('responseBox');
const dot = document.getElementById('statusDot');
let abortCtrl = null;
let isStreaming = false;
let fullRaw = '';

function setStatus(s) {
    dot.className = 'status-dot' + (s === 'loading' ? ' loading' : '') + (s === 'error' ? ' error' : '');
}

// 核心：渲染内容
function renderContent(text) {
    if (!text) return '';
    let html = marked.parse(text);
    return html;
}

// 更新显示，并自动滚动
function updateDisplay(text, showCursor = true) {
    const rendered = renderContent(text);
    box.innerHTML = rendered + (showCursor ? '<span class="cursor"></span>' : '');
    box.scrollTop = box.scrollHeight;
}

// 补渲 LaTeX
function rerenderMath() {
    if (window.MathJax && window.MathJax.typesetPromise) {
        // 确保 MathJax 在内容稳定后执行
        window.MathJax.typesetPromise([box]).catch(() => { });
    }
}

// ============================================================
// 核心：流式请求 (逻辑保持不变，因为这是功能核心)
// ============================================================
async function askAI(question) {
    if (abortCtrl) { abortCtrl.abort(); abortCtrl = null; }
    abortCtrl = new AbortController();
    isStreaming = true;
    fullRaw = '';

    // UI 状态更新
    sendBtn.classList.add('loading');
    sendBtn.disabled = true;
    stopBtn.classList.add('visible');
    setStatus('loading');
    box.innerHTML = '<span style="color: #888;">⏳ AI 思考中…</span>';

    try {
        const resp = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_KEY}`
            },
            body: JSON.stringify({
                model: MODEL,
                messages: [{ role: 'user', content: question }],
                stream: true,
                max_tokens: 16384,
                temperature: 0.7,
            }),
            signal: abortCtrl.signal,
        });

        if (!resp.ok) {
            const errorBody = await resp.text();
            throw new Error(JSON.parse(errorBody)?.error?.message || `API 请求失败: ${resp.status}`);
        }

        // 流式读取逻辑
        const reader = resp.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let hasContent = false;
        box.innerHTML = ''; // 清空显示

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });

            // 逐行解析 SSE 数据
            const lines = buffer.split('\n');
            buffer = lines.pop(); // 保留未处理的末尾数据

            for (const line of lines) {
                const trimmedLine = line.trim();
                if (!trimmedLine || trimmedLine.startsWith(':') || trimmedLine === '[DONE]') continue;
                if (!trimmedLine.startsWith('data: ')) continue;

                const payload = trimmedLine.slice(5).trim();
                try {
                    const json = JSON.parse(payload);
                    const content = json.choices?.[0]?.delta?.content;
                    if (content) {
                        hasContent = true;
                        fullRaw += content;
                        updateDisplay(fullRaw, true); // 实时更新
                    }
                    if (json.choices?.[0]?.finish_reason === 'error') {
                        throw new Error('模型返回错误');
                    }
                } catch (parseErr) {
                    console.warn("JSON 解析错误:", parseErr);
                }
            }
        }

        // 流结束处理
        if (hasContent) {
            updateDisplay(fullRaw, false);
            setTimeout(rerenderMath, 100); // 渲染 LaTeX
            const tag = document.createElement('span');
            tag.className = 'done-tag';
            tag.textContent = '✓ 完成';
            box.appendChild(tag);
            setStatus('idle');
        } else {
            box.innerHTML = '<span class="error-msg">⚠️ 未收到回复</span>';
            setStatus('error');
        }

    } catch (err) {
        if (err.name === 'AbortError') {
            // 用户手动停止
            box.innerHTML = fullRaw ? renderContent(fullRaw) + '\n\n⏹ [已停止]' : '<span style="color: #888;">⏹ 已取消</span>';
            setStatus('idle');
        } else {
            // 其他错误
            box.innerHTML = `<span class="error-msg">❌ ${err.message}</span>`;
            setStatus('error');
        }
    } finally {
        isStreaming = false;
        abortCtrl = null;
        sendBtn.classList.remove('loading');
        sendBtn.disabled = false;
        stopBtn.classList.remove('visible');
        if (dot.classList.contains('loading')) setStatus('idle');
    }
}

// ============================================================
// 事件绑定 (保持简洁)
// ============================================================
function send() {
    const q = input.value.trim();
    if (!q) { box.innerHTML = '<span class="error-msg">⚠️ 输入问题</span>'; return; }
    if (isStreaming) return;
    askAI(q);
    input.value = ''; // 清空输入框
}

sendBtn.onclick = send;
stopBtn.onclick = () => { if (abortCtrl) { abortCtrl.abort(); } };

input.addEventListener('keydown', e => {
    // 快捷键发送
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        send();
    }
    // 快捷键停止
    if (e.key === 'Escape' && isStreaming) {
        stopBtn.click();
    }
});

//2 AI绘画
// DOM 元素获取
const promptInput = document.getElementById('prompt');
const modelSelect = document.getElementById('model');
const seedInput = document.getElementById('seed');
const widthInput = document.getElementById('width');
const heightInput = document.getElementById('height');
const nologoCheckbox = document.getElementById('nologo');
const enhanceCheckbox = document.getElementById('enhance');
const safeCheckbox = document.getElementById('safe');
const privateCheckbox = document.getElementById('private');
const generateBtn = document.getElementById('generateBtn');
const generatedImage = document.getElementById('generatedImage');
const downloadBtn = document.getElementById('downloadBtn');
const copyUrlBtn = document.getElementById('copyUrlBtn');
const loadingElement = document.getElementById('loading');
const placeholderText = document.getElementById('placeholderText'); // 简化反馈点

// 信息显示元素
const infoPrompt = document.getElementById('infoPrompt');
const infoModel = document.getElementById('infoModel');
const infoSize = document.getElementById('infoSize');
const infoTime = document.getElementById('infoTime');
let currentImageUrl = ''; // 存储当前生成的图片URL
let lastError = null; // 用于存储错误信息，简化消息传递

// --- 状态管理函数（代替复杂的消息系统） ---
function setUiState(loading, success, error) {
    loadingElement.style.display = loading ? 'block' : 'none';

    if (loading) {
        generateBtn.disabled = true;
        generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 生成中...';
        placeholderText.style.display = 'none';
        generatedImage.style.display = 'none';
        downloadBtn.disabled = true;
        copyUrlBtn.disabled = true;
    } else {
        generateBtn.disabled = false;
        generateBtn.innerHTML = '<i class="fas fa-magic"></i> 生成图像';
    }

    if (error) {
        // 简化反馈：将错误信息显示在预览面板上
        placeholderText.style.display = 'flex';
        placeholderText.innerHTML = `<i class="fas fa-exclamation-triangle"></i><p style="color: #e74c3c;">${error}</p>`;
        generatedImage.style.display = 'none';
        lastError = error;
    } else if (success) {
        // 简化反馈：成功后恢复默认提示
        placeholderText.style.display = 'none';
        generatedImage.style.display = 'block';
        downloadBtn.disabled = false;
        copyUrlBtn.disabled = false;
        lastError = null;
    } else {
        // 初始状态
        placeholderText.style.display = 'flex';
        placeholderText.innerHTML = `<i class="fas fa-cloud-upload-alt"></i><p>生成的图像将在这里显示</p>`;
        generatedImage.style.display = 'none';
        downloadBtn.disabled = true;
        copyUrlBtn.disabled = true;
        lastError = null;
    }
}

// 信息显示更新函数
function updateInfoDisplay() {
    const prompt = promptInput.value.trim();
    const width = widthInput.value;
    const height = heightInput.value;

    infoPrompt.textContent = prompt.length > 50 ? prompt.substring(0, 50) + '...' : prompt || '无';
    infoModel.textContent = modelSelect.value;
    infoSize.textContent = `${width || '1024'} × ${height || '1024'}`;
    infoTime.textContent = '点击生成';
}

// 监听所有输入变化，实时更新信息
promptInput.addEventListener('input', updateInfoDisplay);
modelSelect.addEventListener('change', updateInfoDisplay);
widthInput.addEventListener('input', updateInfoDisplay);
heightInput.addEventListener('input', updateInfoDisplay);

// 生成图片函数 (核心逻辑不变)
async function generateImage() {
    const prompt = promptInput.value.trim();

    if (!prompt) {
        setUiState(false, false, '请输入提示词！');
        promptInput.focus();
        return;
    }

    setUiState(true, false, null); // 设置加载状态

    // 构建URL参数
    const params = new URLSearchParams();
    params.append('prompt', encodeURIComponent(prompt));

    if (modelSelect.value) params.append('model', modelSelect.value);
    if (seedInput.value) params.append('seed', seedInput.value);
    params.append('width', widthInput.value || '1024');
    params.append('height', heightInput.value || '1024');
    if (nologoCheckbox.checked) params.append('nologo', 'true');
    if (enhanceCheckbox.checked) params.append('enhance', 'true');
    if (safeCheckbox.checked) params.append('safe', 'true');
    if (privateCheckbox.checked) params.append('private', 'true');

    const apiUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?${params.toString()}`;

    // 更新信息显示
    infoTime.textContent = new Date().toLocaleTimeString();

    try {
        const img = new Image();
        img.crossOrigin = "anonymous";

        await new Promise((resolve, reject) => {
            img.onload = () => {
                resolve();
            };
            img.onerror = () => {
                // 明确抛出错误，进入 catch 块
                reject("API调用失败或图片加载错误。请检查提示词或网络。");
            };
            img.src = apiUrl;
        });

        // 成功处理
        currentImageUrl = apiUrl;
        generatedImage.src = apiUrl;
        setUiState(false, true, null); // 成功状态

    } catch (error) {
        // 错误处理
        setUiState(false, false, error); // 失败状态
    }
}

// 下载图片函数 (逻辑不变)
function downloadImage() {
    const img = document.getElementById('generatedImage');
    if (!img.src || img.style.display === 'none') {
        setUiState(false, false, '没有可下载的图像');
        return;
    }

    setUiState(true, false, null); // 显示加载状态

    fetch(currentImageUrl)
        .then(response => {
            if (!response.ok) {
                throw new Error('网络响应失败');
            }
            return response.blob();
        })
        .then(blob => {
            // ... (下载逻辑保持不变) ...
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            const prompt = promptInput.value.trim().substring(0, 30).replace(/[^a-z0-9]/gi, '_').toLowerCase();
            const model = modelSelect.value;
            const timestamp = new Date().getTime();
            link.download = `ai_image_${prompt}_${model}_${timestamp}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            setUiState(false, true, null); // 下载成功，恢复 UI
        })
        .catch(error => {
            console.error('下载失败:', error);
            setUiState(false, false, `下载失败：${error.message || '请右键保存'}`);
        });
}

// 复制图片URL函数 (逻辑不变)
function copyImageUrl() {
    if (!currentImageUrl) {
        setUiState(false, false, '没有可复制的URL');
        return;
    }

    navigator.clipboard.writeText(currentImageUrl)
        .then(() => setUiState(false, true, 'URL已复制成功！')) // 简化：通过提示词展示成功
        .catch(() => {
            setUiState(false, false, '复制失败，请手动复制URL');
        });
}

// 初始化
updateInfoDisplay();
// 默认加载第一个示例提示词
promptInput.value = "A beautiful sunset over mountains with a lake in the foreground";
updateInfoDisplay();

// 事件监听
document.getElementById('generateBtn').addEventListener('click', generateImage);
document.getElementById('downloadBtn').addEventListener('click', downloadImage);
document.getElementById('copyUrlBtn').addEventListener('click', copyImageUrl);

promptInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        generateImage();
    }
});

// MathJax 配置
window.MathJax = {
    tex: { inlineMath: [['$', '$'], ['\\(', '\\)']] },
    svg: { fontCache: 'global' },
    options: { enableMenu: false }
};