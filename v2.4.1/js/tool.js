///1 节拍器

let audioContext;
let isRunning = false;
let nextTickTime = 0;
let interval = 0;
const visual = document.getElementById('visual');
// 初始化音频环境
function initAudio() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
}
// 生成节拍声
function playTick() {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    oscillator.frequency.setValueAtTime(1000, audioContext.currentTime); // 频率
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    oscillator.start();
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
    oscillator.stop(audioContext.currentTime + 0.1);
    // 视觉反馈
    visual.style.backgroundColor = '#4CAF50';
    setTimeout(() => {
        visual.style.backgroundColor = '#f0f0f0';
    }, 50);
}
// 使用 requestAnimationFrame 实现高精度定时
function scheduleTicks() {
    if (!isRunning) return;
    const currentTime = audioContext.currentTime * 1000; // 转换为毫秒
    while (nextTickTime <= currentTime) {
        playTick();
        nextTickTime += interval;
    }
    requestAnimationFrame(scheduleTicks);
}
// 开始节拍器
function startMetronome() {
    if (isRunning) return;
    initAudio();
    const bpm = parseInt(document.getElementById('bpm').value);
    interval = 60000 / bpm; // 计算间隔时间（毫秒）
    isRunning = true;
    document.getElementById('startBtn').disabled = true;
    document.getElementById('stopBtn').disabled = false;
    nextTickTime = audioContext.currentTime * 1000; // 初始化下一拍时间
    scheduleTicks(); // 启动调度
}
// 停止节拍器
function stopMetronome() {
    isRunning = false;
    document.getElementById('startBtn').disabled = false;
    document.getElementById('stopBtn').disabled = true;
    visual.style.backgroundColor = '#f0f0f0';
}
// 输入验证
document.getElementById('bpm').addEventListener('input', function (e) {
    let value = parseInt(e.target.value);
    if (value < 1) value = 1;
    if (value > 480) value = 480;
    e.target.value = value;
});

///2 文本转语音

// 获取DOM元素
const textArea = document.getElementById('text-to-speak');
const playButton = document.getElementById('play');
const pauseButton = document.getElementById('pause');
const resumeButton = document.getElementById('resume');
const languageSelect = document.getElementById('language-select');
const volumeSlider = document.getElementById('volume-slider');
const rateSlider = document.getElementById('rate-slider');
const pitchSlider = document.getElementById('pitch-slider');
const volumeValue = document.getElementById('volume-value');
const rateValue = document.getElementById('rate-value');
const pitchValue = document.getElementById('pitch-value');
const statusMessage = document.getElementById('status-message');
const bars = document.querySelectorAll('.bar');
// 初始化语音合成
const synth = window.speechSynthesis;
let utterance;
let animationFrame;
// 更新滑块值显示
volumeSlider.addEventListener('input', () => {
    volumeValue.textContent = volumeSlider.value;
});
rateSlider.addEventListener('input', () => {
    rateValue.textContent = rateSlider.value;
});
pitchSlider.addEventListener('input', () => {
    pitchValue.textContent = pitchSlider.value;
});
// 播放语音
playButton.addEventListener('click', () => {
    if (synth.speaking) {
        synth.cancel();
    }
    const text = textArea.value;
    if (text) {
        utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = languageSelect.value;
        utterance.volume = parseFloat(volumeSlider.value);
        utterance.rate = parseFloat(rateSlider.value);
        utterance.pitch = parseFloat(pitchSlider.value);

        // 事件监听器
        utterance.onstart = () => {
            statusMessage.textContent = '播放中...';
            playButton.disabled = true;
            animateBars();
        };
        utterance.onend = () => {
            statusMessage.textContent = '播放完成';
            playButton.disabled = false;
            cancelAnimationFrame(animationFrame);
            resetBars();
        };
        utterance.onerror = (event) => {
            statusMessage.textContent = '发生错误: ' + event.error;
            playButton.disabled = false;
            cancelAnimationFrame(animationFrame);
            resetBars();
        };
        synth.speak(utterance);
    } else {
        statusMessage.textContent = '请输入要转换的文字';
    }
});
// 暂停语音
pauseButton.addEventListener('click', () => {
    if (synth.speaking && !synth.paused) {
        synth.pause();
        statusMessage.textContent = '已暂停';
        cancelAnimationFrame(animationFrame);
        resetBars();
    }
});
// 继续播放
resumeButton.addEventListener('click', () => {
    if (synth.speaking && synth.paused) {
        synth.resume();
        statusMessage.textContent = '继续播放...';
        animateBars();
    }
});
// 初始化页面时禁用暂停和继续按钮
window.onload = () => {
    pauseButton.disabled = true;
    resumeButton.disabled = true;
    // 监听语音合成状态变化
    setInterval(() => {
        if (synth.speaking) {
            pauseButton.disabled = false;
            resumeButton.disabled = synth.paused ? false : true;
        } else {
            pauseButton.disabled = true;
            resumeButton.disabled = true;
        }
    }, 100);
};

///3 日期计算器
function calculateDateDifference() {
    const startDateInput = document.getElementById('startDate').value;
    const endDateInput = document.getElementById('endDate').value;
    const resultDisplay = document.getElementById('differenceResult');

    if (!startDateInput || !endDateInput) {
        resultDisplay.innerHTML = "⚠️ 请选择起始日期和目标日期！";
        resultDisplay.style.backgroundColor = '#f8d7da';
        resultDisplay.style.borderColor = '#f5c6cb';
        resultDisplay.style.color = '#721c24';
        return;
    }

    // 1. 创建 Date 对象（关键：添加 T00:00:00 避免时区和时间影响）
    const startDate = new Date(startDateInput + 'T00:00:00');
    const endDate = new Date(endDateInput + 'T00:00:00');

    // 2. 计算毫秒差
    const timeDifference = endDate.getTime() - startDate.getTime();

    // 3. 毫秒转天数
    const oneDay = 1000 * 60 * 60 * 24;
    const differenceInDays = Math.round(timeDifference / oneDay);

    // 4. 显示结果
    let message = "";
    let className = "result";

    if (differenceInDays === 0) {
        message = "✅ 两个日期是同一天！(0天差)";
        className += " result-success";
    } else if (differenceInDays > 0) {
        message = `➡️ 目标日期是起始日期之后的 ${differenceInDays} 天。`;
        className += " result-success";
    } else {
        const absDays = Math.abs(differenceInDays);
        message = `⬅️ 目标日期是起始日期之前的 ${absDays} 天。`;
        className += " result-success";
    }

    resultDisplay.innerHTML = message;
    resultDisplay.className = `result ${className}`;
}

function calculateNDays() {
    const startDateInput = document.getElementById('startDate').value;
    const daysOffsetInput = document.getElementById('daysOffset').value;
    const resultDisplay = document.getElementById('nDaysResult');

    if (!startDateInput || isNaN(parseInt(daysOffsetInput))) {
        resultDisplay.innerHTML = "⚠️ 请选择起始日期，并输入一个有效的数字 N!";
        resultDisplay.style.backgroundColor = '#f8d7da';
        resultDisplay.style.borderColor = '#f5c6cb';
        resultDisplay.style.color = '#721c24';
        return;
    }

    const daysOffset = parseInt(daysOffsetInput);

    // 1. 创建日期对象 (关键：确保日期准确性)
    const startDate = new Date(startDateInput + 'T00:00:00');

    // 2. 使用 setDate() 进行加减法操作 (自动处理跨月跨年)
    const newDate = new Date(startDate);
    newDate.setDate(startDate.getDate() + daysOffset);

    // 3. 格式化输出日期
    const formattedDate = new Date(newDate.getTime()).toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    });

    // 4. 确定方向和显示
    let directionText = daysOffset >= 0 ? '后' : '前';
    let sign = daysOffset >= 0 ? '+' : '-';

    let message = `✨ ${daysOffset} 天 ${directionText} 的日期是：<br><strong style="font-size: 1.4em; color: #28a745;">${formattedDate}</strong>`;

    resultDisplay.innerHTML = message;
    resultDisplay.style.backgroundColor = '#d4edda';
    resultDisplay.style.borderColor = '#c3e6cb';
    resultDisplay.style.color = '#155724';
}