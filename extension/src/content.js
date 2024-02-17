console.log('hello');

(async function() {
    const sections = document.querySelectorAll('section[data-activities-id]')
    for (const section of sections) {
        const activityId = section.dataset.activitiesId;
        const date = section.querySelector('span.pull-right').innerText;
        const time = section.querySelector('.row:nth-child(1) > .col-md-4').innerText;
        const name = section.querySelector('.row:nth-child(2) > .col-md-4').innerText;
        const space = section.querySelector('.row:nth-child(4) > .col-md-4').innerText;
        browser.runtime.sendMessage({
            type: 'link-activity-details',
            activityId,
            date,
            time,
            name,
            space,
        });
    }
})();
