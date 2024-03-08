(async function() {
    const rejectCheckbox = document.querySelector('#enable-reject');
    chrome.storage.sync.get('enable_reject', (data) => {
        rejectCheckbox.checked = data.enable_reject;
    });
    rejectCheckbox.addEventListener('change', async function() {
        await chrome.storage.sync.set({
            enable_reject: rejectCheckbox.checked,
        });
    });
    rejectCheckbox.disabled = false;
})();
