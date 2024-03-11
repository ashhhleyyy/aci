(async function() {
    function initCheckbox(selector, configName) {
        const checkbox = document.querySelector(selector);
        chrome.storage.sync.get(configName, (data) => {
            checkbox.checked = data[configName];
        });
        checkbox.addEventListener('change', async function() {
            conf = {}
            conf[configName] = checkbox.checked;
            await chrome.storage.sync.set(conf);
        });
        checkbox.disabled = false;
    }
    initCheckbox('#enable-reject', 'enable_reject');
    initCheckbox('#enable-shrine', 'enable_shrine');
})();
