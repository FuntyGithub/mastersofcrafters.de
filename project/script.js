let project = null;     // currently shown project (see ../assets/projects.js)
let screenshotN = 1;    // screenshot slider index

document.addEventListener('DOMContentLoaded', () => {
    buildProjectNav();
    initSlider();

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
    const total = Math.max(java, 0) + Math.max(bedrock, 0);
    const max = Math.max(total, 1);

    setPlayerStat('total', total, max);
    setPlayerStat('java', java, max);
    setPlayerStat('bedrock', bedrock, max);

    // distinct players were only tracked from MoC4 on
    const uniquePlayers = document.getElementById('uniquePlayers');
    uniquePlayers.textContent = players < 0 ? 'Nicht erfasst' : players;
    uniquePlayers.classList.toggle('empty', players < 0);
    document.getElementById('uniquePlayersNote').hidden = players < 0 || players >= total;

    // mark current project in the project navigation
    document.querySelectorAll('#projectLinks a').forEach(link => {
        const current = link.hash === '#' + project.id;
        link.classList.toggle('current', current);
        if (current) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// value < 0 means the edition was not supported in that project
function setPlayerStat(name, value, max) {
    const text = document.getElementById(`${name}Players`);
    const bar = document.getElementById(`${name}PlayersRect`);
    const supported = value >= 0;

    text.textContent = supported ? value : 'Wurde nicht unterstützt';
    text.classList.toggle('empty', !supported);
    // set width after the next paint so the bar animates
    requestAnimationFrame(() => requestAnimationFrame(() => {
        bar.style.width = supported ? `${(value / max) * 100}%` : '0%';
    }));
}

function buildProjectNav() {
    const container = document.getElementById('projectLinks');
    // newest project first, like on the landing page
    [...projects].reverse().forEach(p => {
        const link = document.createElement('a');
        link.href = '#' + p.id;
        link.className = 'projectLink';
        link.innerHTML = `<img src="../assets/logos/${p.id}-128.webp" alt="" width="128" height="128" loading="lazy"><span></span>`;
        link.querySelector('span').textContent = p.name;
        container.append(link);
    });
}

function initSlider() {
    document.getElementById('screenshotRight').addEventListener('click', () => screenshot(1));
    document.getElementById('screenshotLeft').addEventListener('click', () => screenshot(-1));

    // arrow keys
    document.addEventListener('keydown', event => {
        if (event.target.closest('input, textarea')) return;
        if (event.key === 'ArrowRight') screenshot(1);
        if (event.key === 'ArrowLeft') screenshot(-1);
    });

    // swipe on touch screens
    const slider = document.getElementById('slider');
    let touchStartX = null;
    slider.addEventListener('touchstart', event => touchStartX = event.touches[0].clientX, { passive: true });
    slider.addEventListener('touchend', event => {
        if (touchStartX === null) return;
        const deltaX = event.changedTouches[0].clientX - touchStartX;
        if (Math.abs(deltaX) > 40) screenshot(deltaX < 0 ? 1 : -1);
        touchStartX = null;
    });
}

function screenshot(direction) {
    screenshotN += direction;
    if (screenshotN > project.numScreenshots) screenshotN = 1;
    if (screenshotN < 1) screenshotN = project.numScreenshots;

    document.getElementById('screenshot').src = screenshotUrl(screenshotN, 'large');
    document.getElementById('screenshotLink').href = screenshotUrl(screenshotN, 'original');
    document.getElementById('screenshotCounter').textContent = `${screenshotN} / ${project.numScreenshots}`;

    // preload the next screenshot so the slider feels instant
    new Image().src = screenshotUrl(screenshotN % project.numScreenshots + 1, 'large');
}

function screenshotUrl(n, size) {
    const folder = size === 'original' ? '' : size + '/';
    return `../assets/screenshots/${project.id}/${folder}${n}.webp`;
}
