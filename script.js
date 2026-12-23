/* DEEPAN E - portfolio interactions */
const $ = id => document.getElementById(id);
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ===== NETWORK BACKGROUND: nodes, links and travelling packets ===== */
const canvas = $("network");
const ctx = canvas.getContext("2d");
const REACH = 150;
let width, height, nodes = [], packets = [], mouse = null;

function setup() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    nodes = Array.from({ length: Math.min(90, Math.round(width * height / 15000)) }, () => ({
        x: Math.random() * width, y: Math.random() * height,
        vx: (Math.random() - 0.5) * 24, vy: (Math.random() - 0.5) * 24
    }));
    packets = [];
    draw(0);
}

function line(a, b, alpha) {
    ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
}

function draw(dt) {
    ctx.clearRect(0, 0, width, height);
    const links = [];

    nodes.forEach((a, i) => {
        a.x += a.vx * dt;
        a.y += a.vy * dt;
        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;

        for (let j = i + 1; j < nodes.length; j++) {
            const b = nodes[j];
            const d = Math.hypot(a.x - b.x, a.y - b.y);
            if (d < REACH) {
                line(a, b, 0.22 * (1 - d / REACH));
                links.push([a, b]);
            }
        }
        if (mouse && Math.hypot(a.x - mouse.x, a.y - mouse.y) < 200) line(a, mouse, 0.35);
        ctx.fillStyle = "rgba(255,255,255,0.55)";
        ctx.fillRect(a.x - 1.5, a.y - 1.5, 3, 3);
    });

    if (links.length && packets.length < 14 && Math.random() < dt * 8) {
        const [from, to] = links[Math.floor(Math.random() * links.length)];
        packets.push({ from, to, t: 0 });
    }
    ctx.fillStyle = "#fff";
    packets = packets.filter(p => (p.t += dt * 1.4) < 1);
    packets.forEach(p => ctx.fillRect(
        p.from.x + (p.to.x - p.from.x) * p.t - 2.5,
        p.from.y + (p.to.y - p.from.y) * p.t - 2.5, 5, 5));
}

let last = null;
function loop(time) {
    if (last !== null) draw(Math.min(time - last, 50) / 1000);
    last = time;
    requestAnimationFrame(loop);
}
setup();
let oldWidth = width;
window.addEventListener("resize", () => {
    if (window.innerWidth !== oldWidth) { oldWidth = window.innerWidth; setup(); }
});
window.addEventListener("pointermove", e => { if (e.pointerType === "mouse") mouse = { x: e.clientX, y: e.clientY }; });
document.documentElement.addEventListener("pointerleave", () => { mouse = null; });
if (!still) requestAnimationFrame(loop);

/* ===== INTERACTIVE TERMINAL ===== */
const screen = $("screen"), input = $("input");
const COMMANDS = {
    help: "Commands:\n  about     who I am\n  skills    what I work with\n  projects  what I've built\n  journey   my path so far\n  certs     credentials\n  contact   reach me\n  resume    download my resume\n  github    open my GitHub\n  linkedin  open my LinkedIn\n  clear     clear the screen",
    whoami: "Deepan E: ECE graduate exploring cybersecurity.",
    about: "Engineer by education, developer through projects,\ncybersecurity enthusiast by direction.\nB.E. ECE, CGPA 8.4/10. Tamil Nadu, India.",
    skills: "programming : Python, JavaScript, Flask, HTML5, CSS3\nnetworking  : TCP/IP, DNS, ARP, DHCP, Wireshark\nsecurity    : phishing analysis, cryptography, testing\ndatabases   : MySQL, SQL, JSON\ntools       : Linux, Windows, Git, GitHub, VS Code",
    projects: "1. PHISHIELD   email threat intelligence\n2. Library     Python + MySQL management system\n3. ReiSense    Japanese keigo checker",
    journey: "2019-2023  B.E. ECE\nNov 2026   Cisco certifications\nNow        cybersecurity & IT infrastructure",
    certs: "[✓] Python Essentials 1 & 2 (Cisco)\n[✓] Networking Basics (Cisco)\n[✓] JLPT N4",
    contact: "email    : deepane2804@gmail.com\nlinkedin : linkedin.com/in/deepane\ngithub   : github.com/Deepan-E"
};
const SECTIONS = { about: "about", skills: "skills", projects: "projects", journey: "journey", certs: "certifications", contact: "contact" };
const LINKS = { github: "https://github.com/Deepan-E", linkedin: "https://www.linkedin.com/in/deepane/" };
const history = [];
let cursor = 0;

function print(text, cls = "out") {
    const p = document.createElement("div");
    p.className = cls;
    p.textContent = text;            /* never interpreted as HTML */
    screen.appendChild(p);
    screen.scrollTop = screen.scrollHeight;
    return p;
}

function run(raw) {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    history.push(cmd);
    cursor = history.length;
    if (cmd === "clear") { screen.textContent = ""; return; }
    print("$ " + cmd, "cmd");

    if (Object.hasOwn(LINKS, cmd)) {
        window.open(LINKS[cmd], "_blank", "noopener");
        print("opening " + LINKS[cmd]);
    } else if (cmd === "resume") {
        const a = document.createElement("a");
        a.href = "resume.pdf";
        a.download = "";
        a.click();
        print("downloading resume.pdf ...");
    } else if (Object.hasOwn(COMMANDS, cmd)) {
        print(COMMANDS[cmd]);
        if (Object.hasOwn(SECTIONS, cmd)) {
            const link = document.createElement("a");
            link.href = "#" + SECTIONS[cmd];
            link.textContent = "→ open the " + cmd + " section";
            print("").appendChild(link);
            screen.scrollTop = screen.scrollHeight;
        }
    } else if (cmd.startsWith("sudo")) {
        print("Nice try. Permission denied.");
    } else {
        print("command not found: " + cmd + "  (try 'help')");
    }
}

$("form").addEventListener("submit", e => { e.preventDefault(); run(input.value); input.value = ""; });
document.querySelectorAll("[data-cmd]").forEach(b => b.addEventListener("click", () => run(b.dataset.cmd)));
input.addEventListener("keydown", e => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        cursor = Math.max(0, Math.min(history.length, cursor + (e.key === "ArrowUp" ? -1 : 1)));
        input.value = history[cursor] || "";
    } else if (e.key === "Tab" && !e.shiftKey && input.value) {
        const match = Object.keys({ ...COMMANDS, ...LINKS, resume: 1, clear: 1 }).find(c => c.startsWith(input.value.toLowerCase()));
        if (match && match !== input.value) { e.preventDefault(); input.value = match; }
    }
});

const BOOT = ["booting portfolio ...", "[ OK ] loading skills", "[ OK ] mounting projects", "[ OK ] connection secure", "Welcome. Type 'help' or tap a command below."];
BOOT.forEach((text, i) => still ? print(text) : setTimeout(() => print(text), 350 * i));

/* ===== DECRYPT EFFECT ON HEADINGS ===== */
function scramble(el) {
    const text = el.textContent, glyphs = "01#$%&*<>/\\[]{}";
    el.setAttribute("aria-label", text);
    let shown = 0;
    const timer = setInterval(() => {
        el.textContent = [...text].map((c, i) => i < shown || c === " " ? c : glyphs[Math.floor(Math.random() * glyphs.length)]).join("");
        shown += 0.5;
        if (shown > text.length) { clearInterval(timer); el.textContent = text; }
    }, 35);
}

/* ===== ROTATING ROLE LINE ===== */
const roles = ["Exploring the world of security.", "Building with Python.", "Learning networks and Linux.", "Curious about how systems work."];
if (!still) {
    let r = 0, n = roles[0].length, step = -1;
    (function type() {
        n += step;
        $("role").textContent = roles[r].slice(0, n);
        let wait = step > 0 ? 55 : 25;
        if (step > 0 && n === roles[r].length) { step = -1; wait = 2200; }
        else if (step < 0 && n === 0) { step = 1; r = (r + 1) % roles.length; }
        setTimeout(type, wait);
    })();
}

/* ===== REVEAL, ACTIVE NAV, MENU ===== */
const show = el => {
    el.classList.add("visible");
    const title = el.querySelector("[data-scramble]");
    if (title && !still) scramble(title);
};
if ("IntersectionObserver" in window) {
    const reveal = new IntersectionObserver(entries => entries.forEach(e => {
        if (e.isIntersecting) { show(e.target); reveal.unobserve(e.target); }
    }), { threshold: 0.08 });
    document.querySelectorAll(".reveal").forEach(el => reveal.observe(el));

    const spy = new IntersectionObserver(entries => entries.forEach(e => {
        if (e.isIntersecting) document.querySelectorAll(".links a").forEach(a =>
            a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
    }), { rootMargin: "-25% 0px -65% 0px" });
    document.querySelectorAll("main section[id]").forEach(s => spy.observe(s));
} else {
    document.querySelectorAll(".reveal").forEach(show);
}
if (!still) scramble(document.querySelector("h1"));

const menu = $("menu"), links = $("links");
function setMenu(open) { links.classList.toggle("open", open); menu.setAttribute("aria-expanded", open); }
menu.addEventListener("click", () => setMenu(!links.classList.contains("open")));
links.addEventListener("click", () => setMenu(false));
document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

$("year").textContent = new Date().getFullYear();
