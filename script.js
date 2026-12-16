// date the countdown counts from/to (end of Masters of Crafters 4)
const COUNTDOWN_DATE = new Date('2024-10-20T00:00:00+02:00').getTime();

document.addEventListener('DOMContentLoaded', () => {
    setRandomBackground();
    startCountdown();
    initNav();
});

function setRandomBackground() {
    const project = projects[Math.floor(Math.random() * projects.length)];
    const screenshot = Math.floor(Math.random() * project.numScreenshots) + 1;
    document.getElementById('backgroundImage').style.backgroundImage = `url(./assets/screenshots/${project.id}/small/${screenshot}.webp)`;
}

function startCountdown() {
    const fields = ['days', 'hours', 'minutes', 'seconds'].map(id => document.getElementById(id));

    const update = () => {
        let delta = Math.floor(Math.abs(COUNTDOWN_DATE - Date.now()) / 1000);
        const values = [Math.floor(delta / 86400), Math.floor(delta / 3600) % 24, Math.floor(delta / 60) % 60, delta % 60];
        values.forEach((value, i) => fields[i].textContent = value);
    };

    update();
    setInterval(update, 1000);
}

function initNav() {
    const navItems = [...document.querySelectorAll('.navItem')];
    const targets = new Map(navItems.map(item => [document.querySelector(item.getAttribute('href')), item]));

    // highlight the nav item of the section that is currently in view
    const visible = new Set();
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target));
        const current = [...targets.keys()].find(target => visible.has(target));
        navItems.forEach(item => item.classList.toggle('navActive', targets.get(current) === item));
    }, { rootMargin: '-40% 0px -40% 0px' });
    targets.forEach((item, target) => observer.observe(target));

    // let the clicked season card glow shortly
    navItems.forEach(item => item.addEventListener('click', () => highlight(item.getAttribute('href'))));
    if (window.location.hash) highlight(window.location.hash);
}

function highlight(hash) {
    const target = document.getElementById(hash.substring(1));
    if (!target || !target.classList.contains('seasonCard')) return;
    target.classList.remove('glow');
    void target.offsetWidth; // restart animation
    target.classList.add('glow');
    setTimeout(() => target.classList.remove('glow'), 3000);
}
