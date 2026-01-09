console.log("Dopamine Tracker Content Script Setup");

let scrollCount = 0;
window.addEventListener('scroll', () => {
    scrollCount++;
    if (scrollCount % 100 === 0) {
        chrome.runtime.sendMessage({ type: 'SCROLL_UPDATE', count: scrollCount });
    }
});
