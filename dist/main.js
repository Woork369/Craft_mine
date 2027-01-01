"use strict";
// =====================================================
//  WEBM — Browser Edition (TypeScript)
// =====================================================
const SPLASHES = [
    "Made in TypeScript!",
    "WEBM = Web Blocks!",
    "100% pure pixels!",
    "Блочно и бесплатно!",
    "Осторожно: крипперы!",
    "Digging is fun!",
    "Не забудь про табличку!",
    "WebGL inside!",
    "Creeper? Aw man…",
    "0% модов, 100% души!",
    "Работает даже без интернета!",
    "Копать — это весело!",
    "Larger than Earth!",
];
const LOADING_STEPS = [
    "Загрузка ресурсов...",
    "Генерация текстур...",
    "Инициализация блоков...",
    "Подготовка чанков...",
    "Почти готово...",
];
class PanoramaRenderer {
    constructor(canvas) {
        this.width = 0;
        this.height = 0;
        this.startTime = performance.now();
        this.rafId = 0;
        this.cols = 34;
        this.rows = 24;
        this.heights = [];
        this.canvas = canvas;
        const ctx = canvas.getContext("2d");
        if (!ctx)
            throw new Error("2D context not available");
        this.ctx = ctx;
        this.generateHeightmap();
        this.resize();
        window.addEventListener("resize", () => this.resize());
    }
    generateHeightmap() {
        for (let z = 0; z < this.rows; z++) {
            const row = [];
            for (let x = 0; x < this.cols; x++) {
                const dx = (x - this.cols / 2) / 6;
                const dz = (z - this.rows / 2) / 6;
                const edgeHill = Math.pow(Math.abs(dx), 1.7) * 2.2 + Math.pow(Math.abs(dz), 1.5) * 1.2;
                const noise = Math.sin(x * 0.45 + z * 0.3) * 0.9 +
                    Math.cos(x * 0.25 - z * 0.5) * 0.7;
                const h = Math.max(0, Math.floor(edgeHill + noise + 1.5));
                row.push(h);
            }
            this.heights.push(row);
        }
    }
    resize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
    }
    start() {
        const loop = (now) => {
            this.render((now - this.startTime) / 1000);
            this.rafId = requestAnimationFrame(loop);
        };
        this.rafId = requestAnimationFrame(loop);
    }
    render(t) {
        const ctx = this.ctx;
        const w = this.width;
        const h = this.height;
        const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.75);
        skyGrad.addColorStop(0, "#6ea3ff");
        skyGrad.addColorStop(0.65, "#a9ccff");
        skyGrad.addColorStop(1, "#d8e8ff");
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, w, h);
        const sunX = w * 0.72 + Math.sin(t * 0.15) * 20;
        const sunY = h * 0.2;
        ctx.fillStyle = "rgba(255, 255, 210, 0.35)";
        ctx.fillRect(sunX - 48, sunY - 48, 96, 96);
        ctx.fillStyle = "#ffffe0";
        ctx.fillRect(sunX - 28, sunY - 28, 56, 56);
        ctx.fillStyle = "rgba(255, 255, 255, 0.82)";
        const cloudOffset = (t * 8) % (w + 300);
        for (let i = 0; i < 6; i++) {
            const cx = ((i * 340 + cloudOffset) % (w + 300)) - 150;
            const cy = h * (0.12 + (i % 3) * 0.07);
            ctx.fillRect(cx, cy, 140, 22);
            ctx.fillRect(cx + 22, cy - 14, 96, 16);
            ctx.fillRect(cx + 46, cy - 26, 48, 14);
        }
        const yaw = Math.sin(t * 0.18) * 2.2;
        const blocks = [];
        const scale = Math.max(w, h) / 26;
        for (let z = 0; z < this.rows; z++) {
            for (let x = 0; x < this.cols; x++) {
                const hVal = this.heights[z][x];
                const wx = (x - this.cols / 2) * scale;
                const wz = (z - 8) * scale * 0.55;
                const rotX = wx * Math.cos(yaw) - wz * Math.sin(yaw);
                const rotZ = wx * Math.sin(yaw) + wz * Math.cos(yaw);
                const depth = rotZ + 900;
                if (depth < 120)
                    continue;
                const persp = 520 / depth;
                const screenX = w * 0.5 + rotX * persp;
                const baseY = h * 0.68 - (hVal * scale * 0.22) * persp;
                const blockSize = scale * 0.42 * persp;
                blocks.push({
                    x: screenX,
                    y: baseY,
                    z: depth,
                    depth,
                    h: hVal,
                    size: blockSize,
                });
            }
        }
        blocks.sort((a, b) => b.depth - a.depth);
        for (const b of blocks) {
            const size = b.size;
            if (size < 2)
                continue;
            const sx = b.x;
            const sy = b.y;
            ctx.fillStyle = "#8b5a2b";
            ctx.fillRect(sx - size / 2, sy, size, size * 1.15);
            ctx.fillStyle = "#6e4420";
            ctx.fillRect(sx - size / 2, sy + size * 0.8, size, size * 0.35);
            ctx.fillStyle = "#6cb83f";
            ctx.fillRect(sx - size / 2, sy - size * 0.28, size, size * 0.34);
            ctx.fillStyle = "#83d152";
            ctx.fillRect(sx - size / 2, sy - size * 0.28, size, size * 0.12);
            if (b.h >= 3 && ((Math.floor(sx) + Math.floor(sy)) % 7 === 0) && size > 8) {
                const tw = size * 0.25;
                const th = size * 0.9;
                ctx.fillStyle = "#5a3a1e";
                ctx.fillRect(sx - tw / 2, sy - th, tw, th);
                ctx.fillStyle = "#3d8b2f";
                ctx.fillRect(sx - size * 0.55, sy - th - size * 0.45, size * 1.1, size * 0.5);
                ctx.fillStyle = "#4da33c";
                ctx.fillRect(sx - size * 0.4, sy - th - size * 0.65, size * 0.8, size * 0.3);
            }
        }
        const botGrad = ctx.createLinearGradient(0, h * 0.45, 0, h);
        botGrad.addColorStop(0, "rgba(0,0,0,0)");
        botGrad.addColorStop(1, "rgba(0,0,0,0.45)");
        ctx.fillStyle = botGrad;
        ctx.fillRect(0, h * 0.45, w, h * 0.55);
    }
}
class SoundFX {
    constructor() {
        this.ctx = null;
    }
    ensure() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext ||
                window.webkitAudioContext;
            if (AudioCtx) {
                this.ctx = new AudioCtx();
            }
        }
        if (this.ctx && this.ctx.state === "suspended") {
            void this.ctx.resume();
        }
        return this.ctx;
    }
    playClick() {
        const ctx = this.ensure();
        if (!ctx)
            return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(220, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.06);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.08);
    }
    playHover() {
        const ctx = this.ensure();
        if (!ctx)
            return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(520, ctx.currentTime);
        gain.gain.setValueAtTime(0.03, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.03);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.035);
    }
}
function runLoadingScreen(onComplete) {
    const fillEl = document.getElementById("progress-fill");
    const statusEl = document.getElementById("loading-status");
    const loadingScreen = document.getElementById("loading-screen");
    if (!fillEl || !statusEl || !loadingScreen) {
        onComplete();
        return;
    }
    let progress = 0;
    const interval = window.setInterval(() => {
        progress += Math.random() * 7 + 2;
        if (progress > 100)
            progress = 100;
        fillEl.style.width = `${progress}%`;
        const stepIdx = Math.min(LOADING_STEPS.length - 1, Math.floor((progress / 100) * LOADING_STEPS.length));
        statusEl.textContent = LOADING_STEPS[stepIdx];
        if (progress >= 100) {
            clearInterval(interval);
            setTimeout(() => {
                loadingScreen.classList.add("hidden");
                onComplete();
            }, 350);
        }
    }, 120);
}
function showModal(title, text) {
    const overlay = document.getElementById("modal-overlay");
    const titleEl = document.getElementById("modal-title");
    const textEl = document.getElementById("modal-text");
    if (!overlay || !titleEl || !textEl)
        return;
    titleEl.textContent = title;
    textEl.textContent = text;
    overlay.classList.remove("hidden");
}
function closeModal() {
    document.getElementById("modal-overlay")?.classList.add("hidden");
}
function initMainMenu() {
    const menu = document.getElementById("main-menu");
    if (!menu)
        return;
    menu.classList.remove("hidden");
    const splashEl = document.getElementById("splash");
    if (splashEl) {
        splashEl.textContent = SPLASHES[Math.floor(Math.random() * SPLASHES.length)];
    }
    const canvas = document.getElementById("panorama-canvas");
    if (canvas) {
        const pano = new PanoramaRenderer(canvas);
        pano.start();
    }
    const sfx = new SoundFX();
    const allButtons = document.querySelectorAll(".mc-btn");
    allButtons.forEach((btn) => {
        btn.addEventListener("mouseenter", () => {
            if (!btn.disabled)
                sfx.playHover();
        });
        btn.addEventListener("click", () => {
            if (btn.disabled)
                return;
            sfx.playClick();
        });
    });
    document.getElementById("btn-singleplayer")?.addEventListener("click", () => {
        showModal("Одиночная игра", "Следующий шаг: экран выбора мира и генерация чанков.");
    });
    document.getElementById("btn-multiplayer")?.addEventListener("click", () => {
        showModal("Сетевая игра", "Мультиплеер появится позже.");
    });
    document.getElementById("btn-realms")?.addEventListener("click", () => {
        showModal("WEBM Realms", "Облачные миры WEBM Realms в разработке!");
    });
    document.getElementById("btn-options")?.addEventListener("click", () => {
        showModal("Настройки", "Здесь будут: дальность прорисовки, чувствительность мыши, громкость.");
    });
    document.getElementById("btn-lang")?.addEventListener("click", () => {
        showModal("Язык", "Доступные языки: Русский, English (скоро).");
    });
    document.getElementById("btn-access")?.addEventListener("click", () => {
        showModal("Специальные возможности", "Настройки контраста и управления (скоро).");
    });
    document.getElementById("btn-quit")?.addEventListener("click", () => {
        document.body.innerHTML =
            '<div style="color:#fff;font-family:monospace;padding:40px;font-size:16px;background:#111;height:100vh;">' +
                "Спасибо за игру в WEBM! Закрой вкладку, чтобы выйти.</div>";
    });
    document.getElementById("modal-close")?.addEventListener("click", () => {
        sfx.playClick();
        closeModal();
    });
}
window.addEventListener("DOMContentLoaded", () => {
    console.log("[WEBM] Запуск WEBM Browser Edition 0.1.0-alpha");
    runLoadingScreen(() => {
        initMainMenu();
    });
});
