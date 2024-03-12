console.log('i am a background script');

const datastore = new Map();

function attachActivityDetails(activityId, date, time, name, space) {
    if (datastore.has(activityId)) {
        const activity = datastore.get(activityId);
        activity.name = name;
        activity.date = date;
        activity.time = time;
        activity.space = space;
    } else {
        datastore.set(activityId, {
            date,
            time,
            name,
            space,
            code: null,
        });
    }
}

function extractActivityId(url) {
    const m = url.match(/^https:\/\/checkin\.york\.ac\.uk\/api\/selfregistration\/([0-9]+)\/present$/m);
    return m[1];
}

function interceptSubmit(details) {
    const activityId = extractActivityId(details.url);
    const codeCorrect = details.statusCode >= 200 && details.statusCode <= 299;
    if (!datastore.has(activityId)) {
        console.error('we do not have information about the activity', activityId);
        return;
    }
    const activity = datastore.get(activityId);
    if (!activity.date || !activity.time || !activity.name || !activity.space || !activity.code) {
        console.error('we do not have all the information about the activity', activityId);
        return;
    }

    console.log('request for activity', activityId, 'the code', activity.code, 'was', codeCorrect ? 'correct' : 'incorrect');

    const query = new URLSearchParams({
        date: activity.date,
        time: activity.time,
        activity: activity.name,
        space: activity.space,
    });

    fetch('https://aci-api.ashhhleyyy.dev/api/codes?' + query, {
        method: 'POST',
        headers: {
            'content-type': 'application/json',
            'user-agent': 'Mozilla/5.0 (compatible) aci-extension/1.0 (+https://git.ashhhleyyy.dev/ash/aci)',
        },
        body: JSON.stringify({
            code: activity.code,
            success: codeCorrect,
        }),
    }).then(res => console.log('submitted code: ', res)).catch(e => console.error('failed to submit code', e));
}

function interceptCode(details) {
    const activityId = extractActivityId(details.url);
    const body = details.requestBody;
    if (body.error) {
        console.error('failed to obtain request body', body.error);
        return;
    }
    if (!body.formData) {
        console.error('request body did not have form data');
        return;
    }
    if (!body.formData['code']) {
        console.error('request did not contain a code');
        return;
    }
    const code = body.formData['code'][0];
    if (datastore.has(activityId)) {
        datastore.get(activityId).code = code;
    } else {
        datastore.set(activityId, {
            date: null,
            time: null,
            name: null,
            space: null,
            code,
        });
    }
}

function handleMessage(message, sender) {
    if (message['type'] === 'link-activity-details') {
        const { activityId, date, time, name, space } = message;
        attachActivityDetails(activityId, date, time, name, space);
    } else if (message['type'] === 'create-popup') {
        const create = message['create'];
        create.url += '&tabId=' + sender.tab.id;
        chrome.windows.create(create);
    } else if (message['type'] === 'autofill-code') {
        chrome.tabs.sendMessage(message['tabId'], {
            type: 'autofill-code',
            code: message['code'],
        });
    } else {
        console.warn('recieved unknown message:', message);
    }
}

chrome.webRequest.onBeforeRequest.addListener(interceptCode, {
    urls: ['https://checkin.york.ac.uk/api/selfregistration/*/present'],
}, ['requestBody']);
chrome.webRequest.onCompleted.addListener(interceptSubmit, {
    urls: ['https://checkin.york.ac.uk/api/selfregistration/*/present'],
});

chrome.runtime.onMessage.addListener(handleMessage)
