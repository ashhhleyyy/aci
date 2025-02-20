chrome.storage.sync.get([
    'enable_reject',
    'enable_shrine'
], async function(config) {
    const root = document.querySelector('#root');

    function mergeCodes(activity, extraActivity) {
        for (const code of extraActivity.codes) {
            let found = false;
            for (const code2 of activity.codes) {
                if (code.code === code2.code) {
                    code2.score += code.score;
                    found = true;
                    break;
                }
            }
            if (!found) {
                activity.codes.push(code);
            }
        }
    }

    function codeTable(codes) {
        const table = document.createElement('table');
        table.innerHTML = '<thead><tr><th>Code</th><th>Score</th></tr></thead>';
        const body = document.createElement('tbody');
        for (const { code, score } of codes) {
            const row = document.createElement('tr');
            const codeEle = document.createElement('td');
            if (score <= 0) {
                row.classList.add('code-bad');
                codeEle.classList.add('code-bad');
            }
            codeEle.innerText = code;
            row.appendChild(codeEle);
            const scoreEle = document.createElement('td');
            scoreEle.innerText = score.toString();
            row.appendChild(scoreEle);
            body.appendChild(row);
        }
        table.appendChild(body);
        return table;
    }
    function dataRow(label, value) {
        const ele = document.createElement('p');
        ele.innerText = value;
        const labelEle = document.createElement('b');
        labelEle.innerText = label + ': ';
        ele.insertBefore(labelEle, ele.firstChild);
        return ele;
    }
    function activityEle(activity) {
        const root = document.createElement('div');
        const title = document.createElement('h2');
        title.innerText = activity.activity;
        root.appendChild(title);
        const details = document.createElement('p');
        details.innerHTML += dataRow('Time', activity.time).innerHTML;
        details.innerHTML += '<br>';
        details.innerHTML += dataRow('Location', activity.space).innerHTML;
        root.appendChild(details);
        activity.codes.sort(code => -code.score);
        root.appendChild(codeTable(activity.codes));
        return root;
    }

    function simpleButton(text, clickHandler, type) {
        const button = document.createElement('button');
        button.onclick = clickHandler;
        button.classList.add('button');
        button.classList.add(type);
        button.innerText = text;
        return button;
    }

    function submitButtons(code, tabId) {
        const buttonContainer = document.createElement('div');
        buttonContainer.classList.add('button-container');
        const cancelButton = simpleButton('Cancel', function() {
            window.close();
        }, 'warning');
        const submitButton = simpleButton(`Autofill ${code}`, function () {
            chrome.runtime.sendMessage({
                type: 'autofill-code',
                code,
                tabId,
            });
            window.close();
        }, 'confirm');
        buttonContainer.appendChild(cancelButton);
        buttonContainer.appendChild(submitButton);
        return buttonContainer;
    }

    function message(message, error = false) {
        const ele = document.createElement('p');
        if (error) {
            ele.classList.add('error');
            const s = document.createElement('span');
            s.innerText = message;
            ele.appendChild(s);
        } else {
            ele.innerText = message;
        }
        root.appendChild(ele);
    }

    function removeLoading() {
        document.querySelector('#loading').remove();
    }

    if (window.location.hash.length >= 2) {
        const query = window.location.hash.substring(1);
        const queryParams = new URLSearchParams(query);
        const res = await fetch(SERVER_URL + '/api/codes/query?' + query, { headers: { 'user-agent': USER_AGENT } }).catch((e) => {
            message(`Something went wrong: ${e}`);
            console.error(e);
        });
        if (!res.ok) {
            removeLoading();
            message('Server returned error code ' + res.status + ': ' + res.statusText, true);
            return;
        }
        const activity = await res.json();

        if (config.enable_reject) {
            const rejectRes = await fetch(SERVER_URL + '/3p-proxy/reject?' + query, { headers: { 'user-agent': USER_AGENT } }).catch((e) => {
                message(`Something went wrong: ${e}`);
                console.error(e);
            });
            if (!rejectRes.ok) {
                message('Warning: failed to fetch codes from reject');
            } else {
                const extraActivity = await rejectRes.json();
                mergeCodes(activity, extraActivity);
            }
        }

        if (config.enable_shrine) {
            const shrineRes = await fetch(SERVER_URL + '/3p-proxy/shrine-checkout?' + query, { headers: { 'user-agent': USER_AGENT } }).catch((e) => {
                message(`Something went wrong: ${e}`);
                console.error(e);
            });
            if (!shrineRes.ok) {
                message('Warning: failed to fetch codes from checkout.theshrine.net');
            } else {
                const extraActivity = await shrineRes.json();
                mergeCodes(activity, extraActivity);
            }
        }

        removeLoading();
        if (activity.codes.length === 0) {
            message('No codes are available right now :/');
        } else {
            root.appendChild(activityEle(activity));

            const topCode = activity.codes[0];
            if (topCode.score >= -1) {
                root.appendChild(submitButtons(topCode.code, parseInt(queryParams.get('tabId'))));
                root.classList.add('with-buttons');
            }
        }
    } else {
        const res = await fetch(SERVER_URL + '/api/codes', { headers: { 'user-agent': USER_AGENT } }).catch((e) => {
            message(`Something went wrong: ${e}`);
            console.error(e);
        });
        removeLoading();
        if (!res.ok) {
            message('Server returned error code ' + res.status + ': ' + res.statusText, true);
            return;
        }
        const { activities } = await res.json();
        if (activities.length === 0) {
            message('No codes are available right now :/');
        } else {
            activities.sort(activity => activity.time);
            for (const activity of activities) {
                root.appendChild(activityEle(activity));
            }
        }
    }
});
