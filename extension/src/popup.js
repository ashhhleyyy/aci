(async function() {
    const root = document.querySelector('#root');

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
        root.appendChild(codeTable(activity.codes));
        return root;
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

    const res = await fetch(SERVER_URL + '/api/codes').catch((e) => {
        message(`Something went wrong: ` + e);
        console.error(e);
    });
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
})();
