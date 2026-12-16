// date the countdown counts from/to (end of Masters of Crafters 4)
const COUNTDOWN_DATE = new Date('2024-10-20T00:00:00+02:00').getTime();

document.addEventListener('DOMContentLoaded', () => {
    setRandomBackground();
    startCountdown();

    document.addEventListener('scroll', updateActiveNav, { passive: true });

    if (window.location.hash) {
        const navItem = document.querySelector(`.navItem[href="${CSS.escape(window.location.hash)}"]`);
        if (navItem) navClick(navItem);
    }
});

function setRandomBackground() {
    const project = projects[Math.floor(Math.random() * projects.length)];
    const screenshot = Math.floor(Math.random() * project.numScreenshots) + 1;
    document.getElementById('backgroundImage').style.backgroundImage = `url(./assets/screenshots/${project.id}/small/${screenshot}.webp)`;
}

function startCountdown() {
    const fields = {
        days: document.getElementById('days'),
        hours: document.getElementById('hours'),
        minutes: document.getElementById('minutes'),
        seconds: document.getElementById('seconds'),
    };

    const update = () => {
        let delta = Math.floor(Math.abs(COUNTDOWN_DATE - Date.now()) / 1000);

        fields.days.textContent = Math.floor(delta / 86400);
        delta %= 86400;
        fields.hours.textContent = Math.floor(delta / 3600);
        delta %= 3600;
        fields.minutes.textContent = Math.floor(delta / 60);
        fields.seconds.textContent = delta % 60;
    };

    update();
    setInterval(update, 1000);
}

function updateActiveNav() {
    for (const navItem of document.getElementsByClassName('navItem')) {
        const hash = navItem.getAttribute('href');
        const target = hash === '#' ? document.getElementById('backgroundImage') : document.querySelector(hash);
        if (!target) continue;

        const rect = target.getBoundingClientRect();
        navItem.classList.toggle('navActive', rect.top >= 0 && rect.top <= window.innerHeight);
    }
}

function scrollHint() { // scroll to content
    window.scrollTo({
        top: document.getElementById('content').offsetTop,
        behavior: 'smooth'
    });
}

function navClick(element) {
    for (const navItem of document.getElementsByClassName('navItem')) {
        navItem.classList.remove('navActive');
    }
    element.classList.add('navActive');

    const hash = element.getAttribute('href');
    if (hash !== '#' && hash !== '#infoDiv') {
        const target = document.querySelector(hash);
        if (!target) return;
        target.classList.add('glow');
        setTimeout(() => target.classList.remove('glow'), 3000);
    }
}
