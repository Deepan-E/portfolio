
/* =========================================
   DEEPAN E - PORTFOLIO INTERACTIONS
   ========================================= */


/* ===== BINARY RAINFALL BACKGROUND ===== */

const canvas = document.getElementById("matrix");
const ctx = canvas.getContext("2d");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Rain settings: change these to tune the look. */
const FONT_SIZE = 16;
const COLUMN_GAP = 20;
const SPEED = [190, 380];      /* pixels per second */
const TRAIL = [8, 20];         /* digits per stream */
const CHANGE_CHANCE = 0.35;    /* how often each digit flips */

let width = 0;
let height = 0;
let drops = [];

const random = (min, max) => min + Math.random() * (max - min);
const bit = () => (Math.random() > 0.5 ? "1" : "0");

function newDrop(column, firstRun) {
    return {
        column,
        y: random(-height, firstRun ? height : 0),
        speed: random(...SPEED),
        chars: Array.from({ length: Math.round(random(...TRAIL)) }, bit)
    };
}

function resizeCanvas() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    drops = Array.from(
        { length: Math.ceil(width / COLUMN_GAP) },
        (_, column) => newDrop(column, true)
    );
    drawRain(0);
}

function drawRain(seconds) {
    ctx.clearRect(0, 0, width, height);
    ctx.font = `${FONT_SIZE}px monospace`;
    ctx.textBaseline = "top";

    drops.forEach((drop, index) => {
        drop.y += drop.speed * seconds;
        /* snap to rows so digits change in place, like a terminal */
        const head = Math.floor(drop.y / FONT_SIZE) * FONT_SIZE;
        const length = drop.chars.length;

        for (let i = 0; i < length; i++) {
            if (seconds && (i === 0 || Math.random() < CHANGE_CHANCE)) {
                drop.chars[i] = bit();
            }
            const y = head - i * FONT_SIZE;
            if (y < -FONT_SIZE || y > height) continue;
            ctx.fillStyle = i === 0 ? "#ffffff" : "#e1d4fa";
            ctx.globalAlpha = i === 0 ? 1 : 0.75 * (1 - i / length);
            ctx.fillText(drop.chars[i], drop.column * COLUMN_GAP, y);
        }

        if (head - length * FONT_SIZE > height) {
            drops[index] = newDrop(drop.column, false);
        }
    });
    ctx.globalAlpha = 1;
}

let frame = null;
let lastTime = 0;

function animateRain(time) {
    frame = requestAnimationFrame(animateRain);
    const elapsed = time - lastTime;
    if (elapsed < 40) return;
    lastTime = time;
    drawRain(Math.min(elapsed, 100) / 1000);
}

resizeCanvas();

let lastWidth = width;
window.addEventListener("resize", () => {
    /* ignore height-only changes from mobile address bars */
    if (window.innerWidth === lastWidth && Math.abs(window.innerHeight - height) < 120) return;
    lastWidth = window.innerWidth;
    resizeCanvas();
});

if (!reduceMotion) frame = requestAnimationFrame(animateRain);

document.addEventListener("visibilitychange", () => {
    if (reduceMotion) return;
    cancelAnimationFrame(frame);
    if (!document.hidden) frame = requestAnimationFrame(animateRain);
});


/* ===== SKILL SOLAR SYSTEM ===== */

const solar = document.getElementById("solar");
const orbitSvg = document.getElementById("solarOrbits");
const TILT = 0.62;             /* 1 = top view, 0 = edge view */

/* radius: share of half-width, period: seconds per orbit, start: angle */
const planets = [
    { name: "python",   radius: 0.38, period: 11, start: 0.6 },
    { name: "linux",    radius: 0.52, period: 17, start: 3.5 },
    { name: "network",  radius: 0.66, period: 24, start: 1.9 },
    { name: "cloud",    radius: 0.80, period: 32, start: 5.0 },
    { name: "security", radius: 0.93, period: 42, start: 2.8 }
].map(planet => ({
    ...planet,
    element: solar.querySelector(`.planet-${planet.name}`)
}));

let orbitTime = 0;
let previousTime = null;

function placePlanets() {
    const half = solar.clientWidth / 2;
    const middle = solar.clientHeight / 2;

    planets.forEach(planet => {
        const angle = planet.start + (orbitTime / planet.period) * Math.PI * 2;
        const depth = Math.sin(angle);             /* -1 back, 1 front */
        const x = half + Math.cos(angle) * planet.radius * half;
        const y = middle + depth * planet.radius * half * TILT;

        planet.element.style.transform =
            `translate3d(${x}px, ${y}px, 0) scale(${1 + depth * 0.18})`;
        planet.element.style.zIndex = depth > 0 ? 4 : 2;   /* sun is 3 */
    });
}

function drawOrbits() {
    const half = solar.clientWidth / 2;
    const middle = solar.clientHeight / 2;
    orbitSvg.innerHTML = planets.map(planet =>
        `<ellipse cx="${half}" cy="${middle}" rx="${planet.radius * half}" ry="${planet.radius * half * TILT}"/>`
    ).join("");
    placePlanets();
}

function animatePlanets(time) {
    if (previousTime !== null) {
        orbitTime += Math.min(time - previousTime, 100) / 1000;
        placePlanets();
    }
    previousTime = time;
    requestAnimationFrame(animatePlanets);
}

drawOrbits();
window.addEventListener("resize", drawOrbits);
if (!reduceMotion) requestAnimationFrame(animatePlanets);


/* ===== MOBILE NAVIGATION ===== */

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener(
    "click",
    () => {

        const isOpen = navLinks.classList.toggle("open");

        menuToggle.classList.toggle("active", isOpen);

        menuToggle.setAttribute(
            "aria-expanded",
            isOpen
        );
    }
);

document.querySelectorAll(
    ".nav-links a"
).forEach(link => {

    link.addEventListener(
        "click",
        () => {

            navLinks.classList.remove("open");

            menuToggle.classList.remove("active");

            menuToggle.setAttribute(
                "aria-expanded",
                "false"
            );
        }
    );
});


document.addEventListener("keydown", event => {
    if (event.key === "Escape" && navLinks.classList.contains("open")) {
        menuToggle.click();
        menuToggle.focus();
    }
});


/* ===== SCROLL PROGRESS BAR ===== */

const progress = document.getElementById("scrollProgress");

function updateProgress() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
}

window.addEventListener("scroll", updateProgress, { passive: true });
updateProgress();


/* ===== CARD SPOTLIGHT ===== */

document.querySelectorAll(
    ".skill-card, .project-card, .cert-card, .featured-project"
).forEach(card => {
    card.addEventListener("pointermove", event => {
        const box = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${event.clientX - box.left}px`);
        card.style.setProperty("--my", `${event.clientY - box.top}px`);
    });
});


/* ===== SCROLL REVEAL ANIMATION ===== */

const revealElements = document.querySelectorAll(
    ".reveal"
);

if ("IntersectionObserver" in window) {

    const observer = new IntersectionObserver(
        (entries, observer) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add(
                        "visible"
                    );

                    observer.unobserve(
                        entry.target
                    );
                }
            });

        },
        {
            threshold: 0.08
        }
    );

    revealElements.forEach(element => {

        observer.observe(element);

    });

} else {

    revealElements.forEach(element => {

        element.classList.add("visible");

    });

}


/* ===== ACTIVE NAVIGATION ===== */

const sections = document.querySelectorAll(
    "main section[id]"
);

const navigationLinks = document.querySelectorAll(
    ".nav-links a"
);

if ("IntersectionObserver" in window) {

    const sectionObserver = new IntersectionObserver(
        entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    navigationLinks.forEach(link => {

                        link.classList.remove("active");

                        if (
                            link.getAttribute("href") ===
                            `#${entry.target.id}`
                        ) {

                            link.classList.add("active");

                        }
                    });
                }

            });

        },
        {
            rootMargin: "-25% 0px -65% 0px"
        }
    );

    sections.forEach(section => {

        sectionObserver.observe(section);

    });
}


/* ===== AUTOMATIC FOOTER YEAR ===== */

document.getElementById("year").textContent =
    new Date().getFullYear();


/* ===== CONSOLE MESSAGE ===== */

console.log(
    "%cDEEPAN E | PORTFOLIO",
    "color:#c084fc;font-size:20px;font-weight:bold;"
);

console.log(
    "%cCuriosity is the beginning of security.",
    "color:#a49bb5;font-size:12px;"
);
