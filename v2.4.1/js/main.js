/////

//作者注：

//大部分都为AI生成代码（尤其是JavaScript的），对此深感歉意。。。

/////

// js/main.js

// ==================== JavaScript 逻辑 (懒加载模式) ====================

const navButtons = document.querySelectorAll('.nav-btn');
const sections = document.querySelectorAll('.section');

/**
 * 动态加载外部 JavaScript 文件
 * @param {string} sectionId - 对应的 Section ID (例如 'features')
 */
function loadScript(sectionId) {
    // 假设您的 JS 文件都放在 'js/' 文件夹中，文件名与 ID 一致
    const scriptPath = `js/${sectionId}.js`;

    // 检查文件是否存在 (这是一个简单的模拟，实际生产环境需要更复杂的错误处理)
    // 假设我们知道某些ID没有对应的JS文件
    // 避免重复加载相同的脚本（如果用户频繁切换）
    if (document.querySelector(`script[src="${scriptPath}"]`)) {
        console.log(`[LazyLoad] Script for ${sectionId} already loaded.`);
        return;
    }

    console.log(`[LazyLoad] Loading script for: ${sectionId}`);

    // 1. 创建一个新的 script 元素
    const script = document.createElement('script');

    // 2. 设置其来源 (Source)
    script.src = scriptPath;

    // 3. 添加到文档体中，触发加载和执行
    document.body.appendChild(script);
}


/**
 * 严格切换视图函数 (包含懒加载逻辑)
 * @param {string} targetId - 目标 section 的 ID
 */
function switchView(targetId) {
    // 1. 移除所有区块的 active 类 (隐藏所有)
    sections.forEach(section => {
        section.classList.remove('active');
    });

    // 2. 激活目标 Section (显示目标)
    const targetSection = document.getElementById(targetId);
    if (targetSection) {
        targetSection.classList.add('active');

        // 3. 【核心修改】加载目标视图对应的 JS 脚本
        loadScript(targetId);
    }

    // 4. 更新按钮的 active 状态
    navButtons.forEach(button => {
        button.classList.remove('active');
        if (button.dataset.sectionId === targetId) {
            button.classList.add('active');
        }
    });
}

// 按钮点击事件监听
navButtons.forEach(button => {
    button.addEventListener('click', (e) => {
        const targetId = e.currentTarget.dataset.sectionId;
        switchView(targetId);
    });
});

// 初始化：确保页面加载时，主页视图是激活的，并且加载它的初始JS (如果需要的话)
document.addEventListener('DOMContentLoaded', () => {
    // 确保主页（home）被初始化为 active
    const initialTargetId = 'home';
    switchView(initialTargetId);
    // 如果主页有JS，这里也会触发 loadScript('home')
    // *** 关键修改在这里 ***
    // 如果主页有JS，请在此手动触发加载
    loadScript('home'); 
});


/// 超链接
document.querySelectorAll('a').forEach((a) => { a.target = '_blank'; });