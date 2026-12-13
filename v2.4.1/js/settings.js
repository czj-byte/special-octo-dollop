/// 颜色切换
const darkModeButton = document.getElementById('darkModeButton');
const lightModeButton = document.getElementById('lightModeButton');
const textColorInput = document.getElementById('textColor');
const backgroundColorInput = document.getElementById('backgroundColor');

darkModeButton.addEventListener('click', () => {
    document.body.style.backgroundColor = '#333';
    document.body.style.color = 'white';
});

lightModeButton.addEventListener('click', () => {
    document.body.style.backgroundColor = 'white';
    document.body.style.color = '#333';
});

textColorInput.addEventListener('change', (e) => {
    document.body.style.color = e.target.value;
});

backgroundColorInput.addEventListener('change', (e) => {
    document.body.style.backgroundColor = e.target.value;
});