let project = null;     // currently shown project (see ../assets/projects.js)
let screenshotN = 1;    // screenshot slider index

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('screenshotRight').addEventListener('click', () => screenshot(1));
    document.getElementById('screenshotLeft').addEventListener('click', () => screenshot(-1));

    checkHash();
    window.addEventListener('hashchange', checkHash);
});

function checkHash() {
    // get project from url, fall back to the latest project
    const id = window.location.hash.substring(1);
    const found = projects.find(p => p.id === id);
    if (!found) {
        window.location.replace('#' + projects[projects.length - 1].id);
        return; // hashchange fires again with a valid id
    }
    project = found;

    // logo, title, download link
    document.getElementById('logoImg').src = `../assets/logos/${project.id}-512.webp`;
    document.getElementById('title').textContent = project.name;
    document.title = `${project.name} – Masters of Crafters`;
    document.getElementById('downloadButton').href = project.download;

    // background image
    const bgScreenshot = Math.floor(Math.random() * project.numScreenshots) + 1;
    document.getElementById('backgroundImage').style.backgroundImage = `url(../assets/screenshots/${project.id}/small/${bgScreenshot}.webp)`;

    // screenshot slider (start at the first screenshot of the project)
    screenshotN = 1;
    screenshot(0);

    // duration
    const dateFormat = { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Europe/Berlin' };
    document.getElementById('startDate').textContent = new Date(project.startTimestamp * 1000).toLocaleDateString('de-DE', dateFormat);
    document.getElementById('endDate').textContent = new Date(project.endTimestamp * 1000).toLocaleDateString('de-DE', dateFormat);
    document.getElementById('duration').textContent = Math.round((project.endTimestamp - project.startTimestamp) / 86400) + ' Tage';

    // players
    const { players, java, bedrock } = project.accounts;
    const total = players < 0 ? java + Math.max(bedrock, 0) : players;

    setPlayerStat('total', total);
    setPlayerStat('java', java);
    setPlayerStat('bedrock', bedrock);
    document.getElementById('totalText').textContent = players < 0 ? 'Accounts insgesamt' : 'Verschiedene Spieler';
}

// value < 0 means the edition was not supported in that project
function setPlayerStat(name, value) {
    const text = document.getElementById(`${name}Players`);
    const rect = document.getElementById(`${name}PlayersRect`);
    const supported = value >= 0;

    text.textContent = supported ? value : 'Wurde nicht unterstützt';
    text.classList.toggle('empty', !supported);
    rect.style.width = supported ? `${value + 20}px` : '0px';
}

function screenshot(direction) {
    screenshotN += direction;
    if (screenshotN > project.numScreenshots) screenshotN = 1;
    if (screenshotN < 1) screenshotN = project.numScreenshots;

    document.getElementById('screenshot').src = screenshotUrl(screenshotN);

    // preload the next screenshot so the slider feels instant
    new Image().src = screenshotUrl(screenshotN % project.numScreenshots + 1);
}

function screenshotUrl(n) {
    return `../assets/screenshots/${project.id}/large/${n}.webp`;
}
