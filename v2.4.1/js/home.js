///1 在线时间
function updateTime() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const day = now.getDate();
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const seconds = now.getSeconds().toString().padStart(2, '0');
    const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    const weekday = weekdays[now.getDay()];
    const timeString = `${year}/${month}/${day} ${hours}:${minutes}:${seconds}
${weekday}`;
    document.getElementById('timeDisplay').textContent = timeString;
}
// 初始调用
updateTime();
// 每秒更新一次时间
setInterval(updateTime, 1000);

///2 新闻
const API_CONFIG = {
    url: 'https://api.shwgij.com/api/news/fastnews/news_rest',
    params: {
        key: '?',
        num: '15',
        filter: '0',
        threshold: '0.6'
    }
};

document.getElementById('loadBtn').onclick = loadNews;

function loadNews() {
    const btn = document.getElementById('loadBtn');
    const loading = document.getElementById('loading');
    const error = document.getElementById('error');
    const content = document.getElementById('content');

    btn.disabled = true;
    btn.textContent = '加载中...';
    loading.style.display = 'block';
    error.style.display = 'none';
    content.style.display = 'none';

    const url = buildURL();
    const xhr = new XMLHttpRequest();

    xhr.timeout = 5000;
    xhr.responseType = 'json';

    xhr.onload = function () {
        loading.style.display = 'none';

        if (xhr.status >= 200 && xhr.status < 300) {
            const res = xhr.response;
            if (res && (res.code === 201 || res.code === 200)) {
                displayNews(res.data);
                btn.style.display = 'none';
            } else {
                showError('API错误: ' + (res ? res.msg || res.code : '未知错误'));
            }
        } else {
            showError('HTTP错误: ' + xhr.status);
        }
    };

    xhr.onerror = function () {
        loading.style.display = 'none';
        showError('网络错误，请检查连接');
    };

    xhr.ontimeout = function () {
        loading.style.display = 'none';
        showError('请求超时');
    };

    xhr.open('GET', url, true);
    xhr.send();
}

function buildURL() {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(API_CONFIG.params)) {
        params.append(key, value);
    }
    return API_CONFIG.url + '?' + params.toString();
}

function displayNews(data) {
    if (!data) {
        showError('数据格式错误');
        return;
    }

    document.getElementById('newsTitle').textContent = data.title || '今日新闻';
    document.getElementById('dateInfo').textContent = data.date || new Date().toLocaleDateString();

    const newsList = document.getElementById('newsList');
    if (data.news && data.news.length > 0) {
        let newsHtml = '';
        data.news.forEach((item, i) => {
            newsHtml += `<div class="news-item">
                <span class="news-index">${i + 1}</span>${item}
            </div>`;
        });
        newsList.innerHTML = newsHtml;
    } else {
        newsList.innerHTML = '<div class="error">暂无新闻内容</div>';
    }

    const weiyuBox = document.getElementById('weiyuBox');
    if (data.weiyu) {
        weiyuBox.textContent = data.weiyu;
        weiyuBox.style.display = 'block';
    }

    document.getElementById('content').style.display = 'block';
}

function showError(msg) {
    const error = document.getElementById('error');
    const btn = document.getElementById('loadBtn');

    error.textContent = msg;
    error.style.display = 'block';
    btn.disabled = false;
    btn.textContent = '📰 重新加载新闻';
}

///3 进度
const start = new Date(2026, 5, 20, 1, 25); // 计划开始时间
const end = new Date(2027, 0, 6, 1, 25);   // 计划结束时间

function updateProgress() {
    const now = new Date();
    const elapsed = now - start;
    const totalDuration = end - start;

    if (now < start) {
        document.getElementById('status').textContent = '计划尚未开始';
        document.getElementById('progressBar').value = 0;
        document.getElementById('elapsed').textContent = '0天0小时';
        document.getElementById('percentage').textContent = '0%';
    } else if (now > end) {
        document.getElementById('status').textContent = '计划已结束';
        document.getElementById('progressBar').value = 100;
        document.getElementById('elapsed').textContent = '365天0小时';
        document.getElementById('percentage').textContent = '100%';
    } else {
        const days = Math.floor(elapsed / (24 * 60 * 60 * 1000));
        const hours = Math.floor((elapsed % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
        const percentage = (elapsed / totalDuration) * 100;

        document.getElementById('status').textContent = '计划进行中';
        document.getElementById('progressBar').value = percentage;
        document.getElementById('elapsed').textContent = `${days}天${hours}小时`;
        document.getElementById('percentage').textContent = `${percentage.toFixed(2)}%`;
    }
}

setInterval(updateProgress, 60000); // 每60秒更新一次
updateProgress(); // 页面加载时立即执行一次
