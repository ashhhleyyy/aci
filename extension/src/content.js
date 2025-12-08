console.log('hello');

(async function() {
    const sections = document.querySelectorAll('section[data-activities-id]')
    for (const section of sections) {
        const activityId = section.dataset.activitiesId;
        const date = section.querySelector('span.pull-right').innerText;
        const time = section.querySelector('.row:nth-child(1) > .col-md-4').innerText;
        const name = section.querySelector('.row:nth-child(2) > .col-md-4').innerText;
        const space = section.querySelector('.row:nth-child(4) > .col-md-4').innerText;

        chrome.runtime.sendMessage({
            type: 'link-activity-details',
            activityId,
            date,
            time,
            name,
            space,
        });

        const submitButton = section.querySelector('.selfregistration-changestatus');
        if (!submitButton) continue;
        submitButton.addEventListener('click', async function(event) {
            const params = new URLSearchParams({
                date,
                time,
                activity: name,
                space,
            });
            chrome.runtime.sendMessage({
                type: 'create-popup',
                create: {
                    url: chrome.runtime.getURL('src/popup.html') + '#' + params.toString(),
                    width: 360,
                    height: 480,
                    type: 'popup',
                },
            });
        });
    }
})();

function autofillCode(code) {
    const input = document.querySelector('#notie-input-field');
    if (input.value === '') {
        input.value = code;
    }
}

function handleMessage(message) {
    if (message['type'] === 'autofill-code') {
        console.log('i am autofill', message);
        const { code } = message;
        autofillCode(code);
    }
}

chrome.runtime.onMessage.addListener(handleMessage);
