// ============================================================
//  LvlUp Pro — GAMES LIBRARY
//  Add, remove, or edit games here.
//
//  HOW TO ADD A GAME
//  -----------------
//  There are two types of games:
//
//  1. REMOTE  — loads an external website in an iframe.
//               Just give it a URL. Great for adding any
//               unblocked game site link.
//
//  2. INTERNAL — a game coded directly in JavaScript using
//               the canvas. More work, but no external site needed.
//
//  REMOTE GAME TEMPLATE (easiest — just paste a URL):
//
//    myGameKey: {
//        title: "My Game Title",      // shown in the header
//        type: "remote",
//        xpMultiplier: 10,            // XP awarded when the player exits
//        emoji: "🎮",                 // shown on the card thumbnail
//        color: "linear-gradient(135deg, #1a1a2e, #16213e)",  // card bg
//        url: "https://example.com/game"   // the game URL
//    },
//
//  INTERNAL GAME TEMPLATE (canvas-based):
//
//    myGameKey: {
//        title: "My Game Title",
//        type: "internal",
//        xpMultiplier: 10,
//        emoji: "🕹️",
//        color: "linear-gradient(135deg, #0f0c29, #302b63)",
//        init: function(canvas, ctx, onGameOver) {
//            // canvas — the <canvas> element
//            // ctx    — the 2D drawing context
//            // onGameOver(score) — call this when the game ends,
//            //                     passing the player's score
//            //
//            // Write your game loop here using requestAnimationFrame.
//            // Call onGameOver(score) when the player loses/wins.
//        }
//    },
//
//  AFTER ADDING A GAME:
//  1. Add a sidebar entry in index.html (search "Core Games")
//  2. Add a button in the overlay grid (search "game-grid-overlay")
//  3. Add a card in the Game Library grid (search "card-grid")
//  See the comments in the HTML for exact copy-paste snippets.
// ============================================================

const GamesLib = {

    dodger: {
        title: "NEON DODGER",
        type: "internal",
        xpMultiplier: 10,
        emoji: "🔷",
        color: "linear-gradient(135deg, #1e1b4b, #312e81)",
        init: function(canvas, ctx, onGameOver) {
            let running = true;
            let score = 0;
            let player = { x: 400, y: 250, r: 15, speed: 7 };
            let enemies = [];
            const keys = {};

            window._gameCleanup = () => { running = false; };

            window.onkeydown = e => keys[e.code] = true;
            window.onkeyup = e => keys[e.code] = false;

            function update() {
                if (!running) return;
                ctx.fillStyle = 'rgba(11, 15, 26, 0.2)';
                ctx.fillRect(0, 0, canvas.width, canvas.height);

                if ((keys['KeyW'] || keys['ArrowUp']) && player.y > player.r) player.y -= player.speed;
                if ((keys['KeyS'] || keys['ArrowDown']) && player.y < canvas.height - player.r) player.y += player.speed;
                if ((keys['KeyA'] || keys['ArrowLeft']) && player.x > player.r) player.x -= player.speed;
                if ((keys['KeyD'] || keys['ArrowRight']) && player.x < canvas.width - player.r) player.x += player.speed;

                ctx.shadowBlur = 15;
                ctx.shadowColor = '#6366f1';
                ctx.fillStyle = '#6366f1';
                ctx.beginPath();
                ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowBlur = 0;

                if (Math.random() < 0.04) {
                    enemies.push({ x: Math.random() * canvas.width, y: -20, s: 20, spd: 4 + Math.random() * 4 });
                }

                enemies.forEach((en, i) => {
                    en.y += en.spd;
                    ctx.fillStyle = '#ef4444';
                    ctx.fillRect(en.x, en.y, en.s, en.s);
                    let dx = player.x - (en.x + en.s / 2);
                    let dy = player.y - (en.y + en.s / 2);
                    if (Math.sqrt(dx * dx + dy * dy) < player.r + en.s / 2) {
                        running = false;
                        onGameOver(score);
                    }
                    if (en.y > canvas.height) { enemies.splice(i, 1); score++; }
                });

                ctx.fillStyle = "white";
                ctx.font = "bold 18px 'Share Tech Mono'";
                ctx.fillText(`SCORE: ${score}`, 20, 34);

                if (running) requestAnimationFrame(update);
            }
            update();
        }
    },

    zombie: {
        title: "DEAD ZONE",
        type: "internal",
        xpMultiplier: 5,
        emoji: "🧟",
        color: "linear-gradient(135deg, #1f0000, #4c0000)",
        init: function(canvas, ctx, onGameOver) {
            const arena = canvas.parentElement;
            let state = {
                hp: 100, score: 0, wave: 1, active: true,
                player: { x: 50, y: 50 }, zombies: [], keys: {}
            };

            window._gameCleanup = () => {
                state.active = false;
                document.querySelectorAll('.z-mob, .z-player').forEach(el => el.remove());
                window.removeEventListener('keydown', handleDown);
                window.removeEventListener('keyup', handleUp);
            };

            if (!document.getElementById('z-styles')) {
                const style = document.createElement('style');
                style.id = 'z-styles';
                style.textContent = `
                    .z-mob { position: absolute; width: 32px; height: 32px; background: #116622; border: 1px solid #22cc44; border-radius: 4px; transform: translate(-50%, -50%); display: flex; align-items: center; justify-content: center; z-index: 5; font-size: 16px; pointer-events:none; }
                    .z-player { position: absolute; width: 36px; height: 36px; background: #3399ff; border-radius: 50%; transform: translate(-50%, -50%); display: flex; align-items: center; justify-content: center; z-index: 10; font-size: 18px; pointer-events:none; }
                    .z-hit { background: #cc2200 !important; box-shadow: 0 0 20px #cc2200; }
                `;
                document.head.appendChild(style);
            }

            const pEl = document.createElement('div');
            pEl.className = "z-player"; pEl.innerHTML = "🧑";
            arena.appendChild(pEl);

            const handleDown = (e) => state.keys[e.code] = true;
            const handleUp = (e) => state.keys[e.code] = false;
            window.addEventListener('keydown', handleDown);
            window.addEventListener('keyup', handleUp);

            canvas.onclick = (e) => {
                if (!state.active) return;
                const rect = canvas.getBoundingClientRect();
                const cx = ((e.clientX - rect.left) / rect.width) * 100;
                const cy = ((e.clientY - rect.top) / rect.height) * 100;
                state.zombies.forEach((z, i) => {
                    if (Math.hypot(z.x - cx, z.y - cy) < 8) {
                        z.el.remove();
                        state.zombies.splice(i, 1);
                        state.score += 10;
                    }
                });
            };

            function spawn() {
                if (!state.active) return;
                const side = Math.floor(Math.random() * 4);
                let x, y;
                if (side === 0) { x = Math.random() * 100; y = -5; }
                else if (side === 1) { x = 105; y = Math.random() * 100; }
                else if (side === 2) { x = Math.random() * 100; y = 105; }
                else { x = -5; y = Math.random() * 100; }
                const el = document.createElement('div');
                el.className = "z-mob"; el.innerHTML = "🧟";
                arena.appendChild(el);
                state.zombies.push({ el, x, y, speed: 0.15 + (state.wave * 0.05) });
                setTimeout(spawn, Math.max(400, 1800 - (state.wave * 150)));
            }

            function loop() {
                if (!state.active) return;
                ctx.fillStyle = "#0e0e0e";
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                const pSpd = 0.8;
                if (state.keys['KeyW']) state.player.y = Math.max(2, state.player.y - pSpd);
                if (state.keys['KeyS']) state.player.y = Math.min(98, state.player.y + pSpd);
                if (state.keys['KeyA']) state.player.x = Math.max(2, state.player.x - pSpd);
                if (state.keys['KeyD']) state.player.x = Math.min(98, state.player.x + pSpd);
                pEl.style.left = state.player.x + "%";
                pEl.style.top = state.player.y + "%";
                state.zombies.forEach(z => {
                    const angle = Math.atan2(state.player.y - z.y, state.player.x - z.x);
                    z.x += Math.cos(angle) * z.speed;
                    z.y += Math.sin(angle) * z.speed;
                    z.el.style.left = z.x + "%";
                    z.el.style.top = z.y + "%";
                    if (Math.hypot(state.player.x - z.x, state.player.y - z.y) < 4) {
                        state.hp -= 0.4;
                        pEl.classList.add('z-hit');
                        setTimeout(() => pEl.classList.remove('z-hit'), 50);
                    }
                });
                ctx.fillStyle = "white";
                ctx.font = "bold 18px 'Share Tech Mono'";
                ctx.fillText(`STABILITY: ${Math.ceil(state.hp)}%`, 20, 40);
                ctx.fillText(`KILLS: ${state.score / 10}`, 20, 68);
                if (state.hp <= 0) {
                    state.active = false;
                    pEl.remove();
                    state.zombies.forEach(z => z.el.remove());
                    window.removeEventListener('keydown', handleDown);
                    window.removeEventListener('keyup', handleUp);
                    onGameOver(state.score);
                } else {
                    requestAnimationFrame(loop);
                }
            }
            spawn();
            loop();
        }
    },

    snake: {
        title: "NEON SNAKE",
        type: "internal",
        xpMultiplier: 8,
        emoji: "🐍",
        color: "linear-gradient(135deg, #052e16, #14532d)",
        init: function(canvas, ctx, onGameOver) {
            const CELL = 20;
            const COLS = canvas.width / CELL;
            const ROWS = canvas.height / CELL;

            let snake = [{ x: 10, y: 12 }, { x: 9, y: 12 }, { x: 8, y: 12 }];
            let dir = { x: 1, y: 0 };
            let nextDir = { x: 1, y: 0 };
            let food = spawnFood();
            let score = 0;
            let running = true;
            let frameCount = 0;

            window._gameCleanup = () => {
                running = false;
                window.removeEventListener('keydown', handleKey);
            };

            function spawnFood() {
                let pos;
                do {
                    pos = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) };
                } while (snake.some(s => s.x === pos.x && s.y === pos.y));
                return pos;
            }

            const handleKey = (e) => {
                if (!running) return;
                if ((e.code === 'ArrowUp' || e.code === 'KeyW') && dir.y !== 1) nextDir = { x: 0, y: -1 };
                if ((e.code === 'ArrowDown' || e.code === 'KeyS') && dir.y !== -1) nextDir = { x: 0, y: 1 };
                if ((e.code === 'ArrowLeft' || e.code === 'KeyA') && dir.x !== 1) nextDir = { x: -1, y: 0 };
                if ((e.code === 'ArrowRight' || e.code === 'KeyD') && dir.x !== -1) nextDir = { x: 1, y: 0 };
            };
            window.addEventListener('keydown', handleKey);

            function drawGrid() {
                ctx.fillStyle = '#080c17';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.strokeStyle = 'rgba(99,102,241,0.04)';
                ctx.lineWidth = 1;
                for (let x = 0; x <= canvas.width; x += CELL) {
                    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
                }
                for (let y = 0; y <= canvas.height; y += CELL) {
                    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
                }
            }

            function drawFood() {
                const fx = food.x * CELL + CELL / 2;
                const fy = food.y * CELL + CELL / 2;
                const pulse = 0.7 + 0.3 * Math.sin(frameCount * 0.15);
                ctx.shadowBlur = 20 * pulse;
                ctx.shadowColor = '#ef4444';
                ctx.fillStyle = '#ef4444';
                ctx.beginPath();
                ctx.arc(fx, fy, (CELL / 2 - 3) * pulse, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowBlur = 0;
            }

            function roundRect(ctx, x, y, w, h, r) {
                ctx.beginPath();
                ctx.moveTo(x + r, y);
                ctx.lineTo(x + w - r, y);
                ctx.quadraticCurveTo(x + w, y, x + w, y + r);
                ctx.lineTo(x + w, y + h - r);
                ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
                ctx.lineTo(x + r, y + h);
                ctx.quadraticCurveTo(x, y + h, x, y + h - r);
                ctx.lineTo(x, y + r);
                ctx.quadraticCurveTo(x, y, x + r, y);
                ctx.closePath();
                ctx.fill();
            }

            function drawSnake() {
                snake.forEach((seg, i) => {
                    const isHead = i === 0;
                    const t = 1 - (i / snake.length) * 0.6;
                    const r = Math.floor(99 * t);
                    const g = Math.floor(102 * t);
                    const b = Math.floor(241 * t);
                    const pad = isHead ? 1 : 3;
                    const cornerR = isHead ? 6 : 4;
                    ctx.shadowBlur = isHead ? 18 : 8;
                    ctx.shadowColor = `rgba(${r},${g},${b},0.8)`;
                    ctx.fillStyle = isHead ? '#a5b4fc' : `rgb(${r},${g},${b})`;
                    roundRect(ctx, seg.x * CELL + pad, seg.y * CELL + pad, CELL - pad * 2, CELL - pad * 2, cornerR);
                    ctx.shadowBlur = 0;
                    if (isHead) {
                        ctx.fillStyle = '#080c17';
                        const ex = dir.x, ey = dir.y;
                        const cx = seg.x * CELL + CELL / 2;
                        const cy = seg.y * CELL + CELL / 2;
                        const offPerp = 4, offFwd = 4;
                        const e1x = cx + ey * offPerp + ex * offFwd;
                        const e1y = cy - ex * offPerp + ey * offFwd;
                        const e2x = cx - ey * offPerp + ex * offFwd;
                        const e2y = cy + ex * offPerp + ey * offFwd;
                        ctx.beginPath(); ctx.arc(e1x, e1y, 2, 0, Math.PI * 2); ctx.fill();
                        ctx.beginPath(); ctx.arc(e2x, e2y, 2, 0, Math.PI * 2); ctx.fill();
                    }
                });
            }

            function drawHUD() {
                ctx.fillStyle = 'rgba(8,12,23,0.7)';
                ctx.fillRect(0, 0, canvas.width, 36);
                ctx.fillStyle = '#f1f5f9';
                ctx.font = "bold 14px 'Share Tech Mono'";
                ctx.fillText(`SCORE: ${score}`, 16, 23);
                ctx.fillStyle = '#6366f1';
                ctx.fillText(`LENGTH: ${snake.length}`, 160, 23);
                const lvl = Math.floor(score / 5) + 1;
                ctx.fillStyle = '#10b981';
                ctx.fillText(`LVL: ${lvl}`, 320, 23);
                ctx.fillStyle = '#94a3b8';
                ctx.font = "12px 'Share Tech Mono'";
                ctx.fillText('WASD / ARROWS', canvas.width - 170, 23);
            }

            function loop() {
                if (!running) return;
                frameCount++;
                const currentSpeed = Math.max(4, 8 - Math.floor(score / 5));
                if (frameCount % currentSpeed === 0) {
                    dir = { ...nextDir };
                    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
                    if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS) {
                        running = false;
                        window.removeEventListener('keydown', handleKey);
                        onGameOver(score);
                        return;
                    }
                    if (snake.some(s => s.x === head.x && s.y === head.y)) {
                        running = false;
                        window.removeEventListener('keydown', handleKey);
                        onGameOver(score);
                        return;
                    }
                    snake.unshift(head);
                    if (head.x === food.x && head.y === food.y) {
                        score++;
                        food = spawnFood();
                    } else {
                        snake.pop();
                    }
                }
                drawGrid();
                drawFood();
                drawSnake();
                drawHUD();
                requestAnimationFrame(loop);
            }
            loop();
        }
    },

    warzone: {
        title: "VOID WARZONE",
        type: "internal",
        xpMultiplier: 12,
        emoji: "🎯",
        color: "linear-gradient(135deg, #1c0505, #450a0a)",
        init: function(canvas, ctx, onGameOver) {
            let running = true;
            let score = 0;
            let wave = 1;
            let frameCount = 0;
            let waveSpawned = 0;
            let waveTotal = 6;
            let betweenWaves = false;
            let betweenTimer = 0;

            const player = {
                x: canvas.width / 2, y: canvas.height / 2,
                r: 14, speed: 3.5, hp: 100, maxHp: 100,
                angle: 0, fireRate: 12, fireCooldown: 0,
                invincible: 0
            };

            let bullets = [];
            let enemies = [];
            let particles = [];
            const keys = {};
            let mouseX = canvas.width / 2, mouseY = canvas.height / 2;

            const handleKey = e => keys[e.code] = true;
            const handleKeyUp = e => keys[e.code] = false;
            const handleMove = e => {
                const rect = canvas.getBoundingClientRect();
                mouseX = (e.clientX - rect.left) * (canvas.width / rect.width);
                mouseY = (e.clientY - rect.top) * (canvas.height / rect.height);
            };
            const handleClick = e => { if (!running) return; shoot(); };

            window.addEventListener('keydown', handleKey);
            window.addEventListener('keyup', handleKeyUp);
            canvas.addEventListener('mousemove', handleMove);
            canvas.addEventListener('click', handleClick);

            function cleanup() {
                running = false;
                window.removeEventListener('keydown', handleKey);
                window.removeEventListener('keyup', handleKeyUp);
                canvas.removeEventListener('mousemove', handleMove);
                canvas.removeEventListener('click', handleClick);
                clearInterval(spawnInterval);
            }

            window._gameCleanup = cleanup;

            function shoot() {
                if (player.fireCooldown > 0) return;
                const angle = Math.atan2(mouseY - player.y, mouseX - player.x);
                bullets.push({
                    x: player.x + Math.cos(angle) * 20,
                    y: player.y + Math.sin(angle) * 20,
                    vx: Math.cos(angle) * 9,
                    vy: Math.sin(angle) * 9,
                    r: 4, life: 80
                });
                player.fireCooldown = player.fireRate;
                for (let i = 0; i < 5; i++) {
                    const a = angle + (Math.random() - 0.5) * 0.6;
                    particles.push({ x: player.x + Math.cos(angle) * 20, y: player.y + Math.sin(angle) * 20, vx: Math.cos(a) * 3, vy: Math.sin(a) * 3, life: 12, color: '#a5b4fc', r: 2 });
                }
            }

            const ENEMY_TYPES = {
                basic: { r: 13, speed: 1.2, hp: 1, color: '#ef4444', glow: '#ef4444', score: 1 },
                fast:  { r: 9,  speed: 2.4, hp: 1, color: '#f59e0b', glow: '#f59e0b', score: 2 },
                tank:  { r: 20, speed: 0.7, hp: 4, color: '#10b981', glow: '#10b981', score: 5 },
                drone: { r: 11, speed: 1.8, hp: 2, color: '#8b5cf6', glow: '#c4b5fd', score: 3 }
            };

            function spawnEnemy() {
                const side = Math.floor(Math.random() * 4);
                let x, y;
                const pad = 30;
                if (side === 0) { x = Math.random() * canvas.width; y = -pad; }
                else if (side === 1) { x = canvas.width + pad; y = Math.random() * canvas.height; }
                else if (side === 2) { x = Math.random() * canvas.width; y = canvas.height + pad; }
                else { x = -pad; y = Math.random() * canvas.height; }
                let type = 'basic';
                const r = Math.random();
                if (wave >= 3 && r < 0.15) type = 'tank';
                else if (wave >= 2 && r < 0.35) type = 'fast';
                else if (wave >= 4 && r < 0.5) type = 'drone';
                const t = ENEMY_TYPES[type];
                enemies.push({ x, y, r: t.r, speed: t.speed + wave * 0.08, hp: t.hp, maxHp: t.hp, color: t.color, glow: t.glow, score: t.score, type, angle: 0 });
                waveSpawned++;
            }

            function spawnParticles(x, y, color, count) {
                for (let i = 0; i < count; i++) {
                    const a = Math.random() * Math.PI * 2;
                    const spd = 1 + Math.random() * 4;
                    particles.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: 20 + Math.random() * 20, color, r: 2 + Math.random() * 3 });
                }
            }

            function drawBg() {
                ctx.fillStyle = '#06080f';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.strokeStyle = 'rgba(99,102,241,0.05)';
                ctx.lineWidth = 1;
                const gs = 40;
                for (let x = 0; x < canvas.width; x += gs) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke(); }
                for (let y = 0; y < canvas.height; y += gs) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke(); }
            }

            function drawPlayer() {
                player.angle = Math.atan2(mouseY - player.y, mouseX - player.x);
                ctx.save();
                ctx.translate(player.x, player.y);
                ctx.rotate(player.angle);
                const flash = player.invincible > 0 && Math.floor(player.invincible / 3) % 2 === 0;
                ctx.shadowBlur = 20;
                ctx.shadowColor = '#6366f1';
                ctx.fillStyle = flash ? '#fff' : '#6366f1';
                ctx.beginPath();
                ctx.arc(0, 0, player.r, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#a5b4fc';
                ctx.fillRect(6, -3, 14, 6);
                ctx.fillStyle = '#fff';
                ctx.beginPath();
                ctx.arc(0, 0, 5, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowBlur = 0;
                ctx.restore();
            }

            function drawEnemies() {
                enemies.forEach(en => {
                    ctx.save();
                    ctx.translate(en.x, en.y);
                    en.angle = Math.atan2(player.y - en.y, player.x - en.x);
                    ctx.rotate(en.angle);
                    ctx.shadowBlur = 15;
                    ctx.shadowColor = en.glow;
                    ctx.fillStyle = en.color;
                    if (en.type === 'tank') {
                        ctx.fillRect(-en.r, -en.r * 0.7, en.r * 2, en.r * 1.4);
                        ctx.fillStyle = '#064e3b';
                        ctx.fillRect(0, -4, en.r + 6, 8);
                    } else if (en.type === 'drone') {
                        ctx.beginPath();
                        ctx.moveTo(en.r, 0);
                        ctx.lineTo(-en.r * 0.6, -en.r * 0.8);
                        ctx.lineTo(-en.r * 0.3, 0);
                        ctx.lineTo(-en.r * 0.6, en.r * 0.8);
                        ctx.closePath();
                        ctx.fill();
                    } else {
                        ctx.beginPath();
                        ctx.arc(0, 0, en.r, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.fillStyle = 'rgba(0,0,0,0.4)';
                        ctx.beginPath();
                        ctx.arc(0, 0, en.r * 0.4, 0, Math.PI * 2);
                        ctx.fill();
                    }
                    ctx.shadowBlur = 0;
                    ctx.restore();
                    if (en.maxHp > 1) {
                        const bw = en.r * 2.5;
                        ctx.fillStyle = 'rgba(0,0,0,0.6)';
                        ctx.fillRect(en.x - bw / 2, en.y - en.r - 10, bw, 4);
                        ctx.fillStyle = en.color;
                        ctx.fillRect(en.x - bw / 2, en.y - en.r - 10, bw * (en.hp / en.maxHp), 4);
                    }
                });
            }

            function drawBullets() {
                bullets.forEach(b => {
                    ctx.shadowBlur = 12;
                    ctx.shadowColor = '#a5b4fc';
                    ctx.fillStyle = '#e0e7ff';
                    ctx.beginPath();
                    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.shadowBlur = 0;
                });
            }

            function drawParticles() {
                particles.forEach(p => {
                    ctx.globalAlpha = p.life / 40;
                    ctx.fillStyle = p.color;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                    ctx.fill();
                });
                ctx.globalAlpha = 1;
            }

            function drawHUD() {
                ctx.fillStyle = 'rgba(6,8,15,0.8)';
                ctx.fillRect(0, 0, canvas.width, 44);
                const hpW = 180;
                ctx.fillStyle = 'rgba(255,255,255,0.1)';
                ctx.fillRect(16, 12, hpW, 14);
                const hpColor = player.hp > 50 ? '#10b981' : player.hp > 25 ? '#f59e0b' : '#ef4444';
                ctx.fillStyle = hpColor;
                ctx.fillRect(16, 12, hpW * (player.hp / player.maxHp), 14);
                ctx.fillStyle = '#fff';
                ctx.font = "bold 10px 'Share Tech Mono'";
                ctx.fillText(`HP ${Math.ceil(player.hp)}`, 20, 23);
                ctx.fillStyle = '#f1f5f9';
                ctx.font = "bold 14px 'Share Tech Mono'";
                ctx.fillText(`KILLS: ${score}`, 220, 28);
                ctx.fillStyle = '#6366f1';
                ctx.fillText(`WAVE: ${wave}`, 360, 28);
                ctx.fillStyle = '#ef4444';
                ctx.fillText(`ENEMIES: ${enemies.length}`, 480, 28);
                ctx.fillStyle = '#94a3b8';
                ctx.font = "11px 'Share Tech Mono'";
                ctx.fillText('WASD + CLICK TO SHOOT', canvas.width - 200, 28);
                if (betweenWaves) {
                    ctx.fillStyle = 'rgba(6,8,15,0.7)';
                    ctx.fillRect(0, canvas.height / 2 - 40, canvas.width, 80);
                    ctx.fillStyle = '#6366f1';
                    ctx.font = "bold 28px 'Syne', sans-serif";
                    ctx.textAlign = 'center';
                    ctx.fillText(`WAVE ${wave} INCOMING`, canvas.width / 2, canvas.height / 2 + 10);
                    ctx.textAlign = 'left';
                }
            }

            let spawnInterval = null;
            function startWave() {
                waveSpawned = 0;
                waveTotal = 6 + wave * 3;
                betweenWaves = false;
                const rate = Math.max(400, 1400 - wave * 100);
                spawnInterval = setInterval(() => {
                    if (!running) { clearInterval(spawnInterval); return; }
                    if (waveSpawned < waveTotal) spawnEnemy();
                }, rate);
            }

            function checkWaveComplete() {
                if (!betweenWaves && waveSpawned >= waveTotal && enemies.length === 0) {
                    betweenWaves = true;
                    betweenTimer = 120;
                    clearInterval(spawnInterval);
                    wave++;
                    player.hp = Math.min(player.maxHp, player.hp + 30);
                }
            }

            startWave();

            function loop() {
                if (!running) return;
                frameCount++;
                if (betweenWaves) { betweenTimer--; if (betweenTimer <= 0) startWave(); }
                if (keys['KeyW'] || keys['ArrowUp'])    player.y = Math.max(player.r, player.y - player.speed);
                if (keys['KeyS'] || keys['ArrowDown'])  player.y = Math.min(canvas.height - player.r, player.y + player.speed);
                if (keys['KeyA'] || keys['ArrowLeft'])  player.x = Math.max(player.r, player.x - player.speed);
                if (keys['KeyD'] || keys['ArrowRight']) player.x = Math.min(canvas.width - player.r, player.x + player.speed);
                if (keys['Space']) shoot();
                if (player.fireCooldown > 0) player.fireCooldown--;
                if (player.invincible > 0) player.invincible--;
                bullets.forEach(b => { b.x += b.vx; b.y += b.vy; b.life--; });
                bullets = bullets.filter(b => b.life > 0 && b.x > -10 && b.x < canvas.width + 10 && b.y > -10 && b.y < canvas.height + 10);
                enemies.forEach(en => {
                    const a = Math.atan2(player.y - en.y, player.x - en.x);
                    en.x += Math.cos(a) * en.speed;
                    en.y += Math.sin(a) * en.speed;
                });
                bullets.forEach((b, bi) => {
                    enemies.forEach((en, ei) => {
                        if (Math.hypot(b.x - en.x, b.y - en.y) < b.r + en.r) {
                            bullets.splice(bi, 1);
                            en.hp--;
                            spawnParticles(en.x, en.y, en.color, 5);
                            if (en.hp <= 0) {
                                spawnParticles(en.x, en.y, en.color, 18);
                                score += en.score;
                                enemies.splice(ei, 1);
                            }
                        }
                    });
                });
                if (player.invincible <= 0) {
                    enemies.forEach(en => {
                        if (Math.hypot(player.x - en.x, player.y - en.y) < player.r + en.r) {
                            player.hp -= 0.5;
                            player.invincible = 20;
                        }
                    });
                }
                particles.forEach(p => { p.x += p.vx; p.y += p.vy; p.life--; p.vx *= 0.92; p.vy *= 0.92; });
                particles = particles.filter(p => p.life > 0);
                checkWaveComplete();
                if (player.hp <= 0) {
                    cleanup();
                    onGameOver(score);
                    return;
                }
                drawBg();
                drawParticles();
                drawBullets();
                drawEnemies();
                drawPlayer();
                drawHUD();
                requestAnimationFrame(loop);
            }
            loop();
        }
    },

    pingpong: {
        title: "PING PONG",
        type: "internal",
        xpMultiplier: 8,
        emoji: "🏓",
        color: "linear-gradient(135deg, #0f0c29, #302b63)",
        init: function(canvas, ctx, onGameOver) {
            const W = canvas.width, H = canvas.height;
            const PADDLE_W = 12, PADDLE_H = 90, BALL_SIZE = 10, SPEED = 5;

            let running = true;
            let playerScore = 0, aiScore = 0;
            const WIN_SCORE = 7;

            const player = { x: 30, y: H / 2 - PADDLE_H / 2, w: PADDLE_W, h: PADDLE_H, speed: 6 };
            const ai     = { x: W - 30 - PADDLE_W, y: H / 2 - PADDLE_H / 2, w: PADDLE_W, h: PADDLE_H, speed: 4 };
            const ball   = { x: W / 2, y: H / 2, vx: SPEED, vy: SPEED * (Math.random() > 0.5 ? 1 : -1), r: BALL_SIZE };

            const keys = {};
            const handleKey = e => keys[e.code] = true;
            const handleKeyUp = e => keys[e.code] = false;
            window.addEventListener('keydown', handleKey);
            window.addEventListener('keyup', handleKeyUp);

            window._gameCleanup = () => {
                running = false;
                window.removeEventListener('keydown', handleKey);
                window.removeEventListener('keyup', handleKeyUp);
            };

            function resetBall(dir) {
                ball.x = W / 2; ball.y = H / 2;
                ball.vx = SPEED * dir;
                ball.vy = SPEED * (Math.random() > 0.5 ? 1 : -1);
            }

            function drawPaddle(p) {
                ctx.fillStyle = '#6366f1';
                ctx.shadowBlur = 12;
                ctx.shadowColor = '#6366f1';
                ctx.beginPath();
                ctx.roundRect(p.x, p.y, p.w, p.h, 6);
                ctx.fill();
                ctx.shadowBlur = 0;
            }

            function drawBall() {
                ctx.fillStyle = '#fff';
                ctx.shadowBlur = 16;
                ctx.shadowColor = '#a5b4fc';
                ctx.beginPath();
                ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowBlur = 0;
            }

            function drawNet() {
                ctx.setLineDash([10, 14]);
                ctx.strokeStyle = 'rgba(255,255,255,0.1)';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(W / 2, 0);
                ctx.lineTo(W / 2, H);
                ctx.stroke();
                ctx.setLineDash([]);
            }

            function drawScore() {
                ctx.fillStyle = 'rgba(255,255,255,0.08)';
                ctx.fillRect(0, 0, W, 48);
                ctx.fillStyle = '#f1f5f9';
                ctx.font = "bold 28px 'Share Tech Mono'";
                ctx.textAlign = 'center';
                ctx.fillText(playerScore, W / 2 - 80, 34);
                ctx.fillText(aiScore, W / 2 + 80, 34);
                ctx.fillStyle = '#64748b';
                ctx.font = "11px 'Share Tech Mono'";
                ctx.fillText('YOU', W / 2 - 80, 16);
                ctx.fillText('CPU', W / 2 + 80, 16);
                ctx.fillStyle = '#334155';
                ctx.font = "20px 'Share Tech Mono'";
                ctx.fillText(':', W / 2, 34);
                ctx.textAlign = 'left';
            }

            function loop() {
                if (!running) return;
                ctx.fillStyle = '#06080f';
                ctx.fillRect(0, 0, W, H);
                drawNet();
                if ((keys['ArrowUp'] || keys['KeyW']) && player.y > 48) player.y -= player.speed;
                if ((keys['ArrowDown'] || keys['KeyS']) && player.y < H - player.h) player.y += player.speed;
                const aiCenter = ai.y + ai.h / 2;
                if (aiCenter < ball.y - 6) ai.y += ai.speed;
                else if (aiCenter > ball.y + 6) ai.y -= ai.speed;
                ai.y = Math.max(48, Math.min(H - ai.h, ai.y));
                ball.x += ball.vx;
                ball.y += ball.vy;
                if (ball.y - ball.r < 48) { ball.y = 48 + ball.r; ball.vy *= -1; }
                if (ball.y + ball.r > H) { ball.y = H - ball.r; ball.vy *= -1; }
                if (ball.vx < 0 && ball.x - ball.r < player.x + player.w && ball.x + ball.r > player.x && ball.y > player.y && ball.y < player.y + player.h) {
                    ball.x = player.x + player.w + ball.r;
                    const hitPos = (ball.y - (player.y + player.h / 2)) / (player.h / 2);
                    ball.vy = hitPos * 7;
                    ball.vx = Math.abs(ball.vx) * 1.05;
                    if (ball.vx > 14) ball.vx = 14;
                }
                if (ball.vx > 0 && ball.x + ball.r > ai.x && ball.x - ball.r < ai.x + ai.w && ball.y > ai.y && ball.y < ai.y + ai.h) {
                    ball.x = ai.x - ball.r;
                    const hitPos = (ball.y - (ai.y + ai.h / 2)) / (ai.h / 2);
                    ball.vy = hitPos * 7;
                    ball.vx = -Math.abs(ball.vx);
                }
                if (ball.x < 0) {
                    aiScore++;
                    if (aiScore >= WIN_SCORE) { running = false; window.removeEventListener('keydown', handleKey); window.removeEventListener('keyup', handleKeyUp); onGameOver(playerScore); return; }
                    resetBall(1);
                }
                if (ball.x > W) {
                    playerScore++;
                    if (playerScore >= WIN_SCORE) { running = false; window.removeEventListener('keydown', handleKey); window.removeEventListener('keyup', handleKeyUp); onGameOver(playerScore * 10); return; }
                    resetBall(-1);
                }
                drawPaddle(player);
                drawPaddle(ai);
                drawBall();
                drawScore();
                ctx.fillStyle = '#1e293b';
                ctx.font = "11px 'Share Tech Mono'";
                ctx.textAlign = 'center';
                ctx.fillText('W / S  or  ↑ / ↓  to move', W / 2, H - 10);
                ctx.textAlign = 'left';
                requestAnimationFrame(loop);
            }
            loop();
        }
    },

    pacman: {
        title: "Pacman",
        type: "internal",
        xpMultiplier: 12,
        emoji: "🟡",
        color: "linear-gradient(135deg, #000428, #004e92)",
        init: function(canvas, ctx, onGameOver) {
            let running = true;
            let score = 0;
            const TILE_SIZE = 20;

            const map = [
                [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
                [1,2,2,2,2,2,2,2,2,1,2,2,2,2,2,2,2,2,1],
                [1,2,1,1,2,1,1,1,2,1,2,1,1,1,2,1,1,2,1],
                [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
                [1,2,1,1,2,1,2,1,1,1,1,1,2,1,2,1,1,2,1],
                [1,2,2,2,2,1,2,2,2,1,2,2,2,1,2,2,2,2,1],
                [1,1,1,1,2,1,1,1,0,1,0,1,1,1,2,1,1,1,1],
                [0,0,0,1,2,1,0,0,0,0,0,0,0,1,2,1,0,0,0],
                [1,1,1,1,2,1,0,1,1,0,1,1,0,1,2,1,1,1,1],
                [0,0,0,0,2,0,0,1,0,0,0,1,0,0,2,0,0,0,0],
                [1,1,1,1,2,1,0,1,1,1,1,1,0,1,2,1,1,1,1],
                [0,0,0,1,2,1,0,0,0,0,0,0,0,1,2,1,0,0,0],
                [1,1,1,1,2,1,2,1,1,1,1,1,2,1,2,1,1,1,1],
                [1,2,2,2,2,2,2,2,2,1,2,2,2,2,2,2,2,2,1],
                [1,2,1,1,2,1,1,1,2,1,2,1,1,1,2,1,1,2,1],
                [1,2,2,1,2,2,2,2,2,0,2,2,2,2,2,1,2,2,1],
                [1,1,2,1,2,1,2,1,1,1,1,1,2,1,2,1,2,1,1],
                [1,2,2,2,2,1,2,2,2,1,2,2,2,1,2,2,2,2,1],
                [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
            ];

            const keys = {};
            window._gameCleanup = () => { running = false; };
            window.onkeydown = e => keys[e.code] = true;
            window.onkeyup = e => keys[e.code] = false;

            class Entity {
                constructor(x, y, radius, speed) {
                    this.x = x * TILE_SIZE + TILE_SIZE / 2;
                    this.y = y * TILE_SIZE + TILE_SIZE / 2;
                    this.radius = radius;
                    this.speed = speed;
                    this.vx = 0; this.vy = 0;
                }
                checkCollision(nx, ny) {
                    let m = this.radius - 2;
                    let l = Math.floor((nx - m) / TILE_SIZE), r = Math.floor((nx + m) / TILE_SIZE);
                    let t = Math.floor((ny - m) / TILE_SIZE), b = Math.floor((ny + m) / TILE_SIZE);
                    for (let row = t; row <= b; row++) {
                        for (let col = l; col <= r; col++) {
                            if (map[row] && map[row][col] === 1) return true;
                        }
                    }
                    return false;
                }
            }

            const player = new Entity(9, 15, 8, 2.5);
            const ghosts = [
                { x: 9, y: 9, color: '#ef4444', vx: 1, vy: 0 },
                { x: 8, y: 9, color: '#fb7185', vx: -1, vy: 0 },
                { x: 10, y: 9, color: '#22d3ee', vx: 0, vy: 1 }
            ].map(g => {
                let ghost = new Entity(g.x, g.y, 8, 1.8);
                ghost.color = g.color; ghost.vx = g.vx; ghost.vy = g.vy;
                return ghost;
            });

            function update() {
                if (!running) return;
                let nextVx = 0, nextVy = 0;
                if (keys['ArrowUp'] || keys['KeyW']) nextVy = -1;
                else if (keys['ArrowDown'] || keys['KeyS']) nextVy = 1;
                else if (keys['ArrowLeft'] || keys['KeyA']) nextVx = -1;
                else if (keys['ArrowRight'] || keys['KeyD']) nextVx = 1;
                if ((nextVx !== 0 || nextVy !== 0) && !player.checkCollision(player.x + nextVx * player.speed, player.y + nextVy * player.speed)) {
                    player.vx = nextVx; player.vy = nextVy;
                    if (player.vx !== 0) player.y = Math.floor(player.y / TILE_SIZE) * TILE_SIZE + TILE_SIZE / 2;
                    if (player.vy !== 0) player.x = Math.floor(player.x / TILE_SIZE) * TILE_SIZE + TILE_SIZE / 2;
                }
                if (!player.checkCollision(player.x + player.vx * player.speed, player.y + player.vy * player.speed)) {
                    player.x += player.vx * player.speed;
                    player.y += player.vy * player.speed;
                }
                if (player.x < 0) player.x = canvas.width;
                if (player.x > canvas.width) player.x = 0;
                let gx = Math.floor(player.x / TILE_SIZE), gy = Math.floor(player.y / TILE_SIZE);
                if (map[gy] && map[gy][gx] === 2) { map[gy][gx] = 0; score += 10; }
                ctx.fillStyle = "#06080f";
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                for (let r = 0; r < map.length; r++) {
                    for (let c = 0; c < map[r].length; c++) {
                        if (map[r][c] === 1) {
                            ctx.fillStyle = "#1e1b4b";
                            ctx.fillRect(c * TILE_SIZE, r * TILE_SIZE, TILE_SIZE, TILE_SIZE);
                        } else if (map[r][c] === 2) {
                            ctx.fillStyle = "#fde047";
                            ctx.beginPath(); ctx.arc(c * TILE_SIZE + 10, r * TILE_SIZE + 10, 2, 0, Math.PI * 2); ctx.fill();
                        }
                    }
                }
                ghosts.forEach(g => {
                    if (g.checkCollision(g.x + g.vx * g.speed, g.y + g.vy * g.speed)) {
                        const moves = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];
                        const valid = moves.filter(m => !g.checkCollision(g.x + m.x * g.speed, g.y + m.y * g.speed));
                        const pick = valid[Math.floor(Math.random() * valid.length)];
                        g.vx = pick.x; g.vy = pick.y;
                    }
                    g.x += g.vx * g.speed; g.y += g.vy * g.speed;
                    ctx.fillStyle = g.color;
                    ctx.beginPath(); ctx.arc(g.x, g.y, g.radius, 0, Math.PI * 2); ctx.fill();
                    if (Math.hypot(player.x - g.x, player.y - g.y) < 12) {
                        running = false;
                        onGameOver(score);
                    }
                });
                ctx.fillStyle = "#fde047";
                ctx.beginPath(); ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = "white";
                ctx.font = "bold 18px 'Share Tech Mono'";
                ctx.fillText(`SCORE: ${score}`, 20, 30);
                if (running) requestAnimationFrame(update);
            }
            update();
        }
    },

    asteroidDodge: {
        title: "Asteroid Dodge",
        type: "internal",
        xpMultiplier: 10,
        emoji: "🚀",
        color: "linear-gradient(135deg, #050a14, #0c1a3a)",
        init: function(canvas, ctx, onGameOver) {
            const W = canvas.width, H = canvas.height;
            let state = 'playing';
            let score = 0, lives = 3, wave = 1;
            let ship, bullets, asteroids, particles, stars;
            let mx = W / 2, my = H / 2;
            let lastTime = 0, spawnTimer = 0, waveTimer = 0;
            let invincible = 0;
            let animFrame;

            window._gameCleanup = () => {
                state = 'over';
                cancelAnimationFrame(animFrame);
                canvas.removeEventListener('mousemove', onMouseMove);
                canvas.removeEventListener('click', onClick);
            };

            function initStars() {
                stars = Array.from({ length: 80 }, () => ({
                    x: Math.random() * W, y: Math.random() * H,
                    r: Math.random() * 1.2 + 0.3, a: Math.random() * 0.6 + 0.2,
                }));
            }

            ship = { x: W / 2, y: H / 2, angle: 0, trail: [] };
            bullets = []; asteroids = []; particles = [];
            initStars();

            function spawnAsteroid(big) {
                const edge = Math.floor(Math.random() * 4);
                let x, y;
                if (edge === 0) { x = Math.random() * W; y = -40; }
                else if (edge === 1) { x = W + 40; y = Math.random() * H; }
                else if (edge === 2) { x = Math.random() * W; y = H + 40; }
                else { x = -40; y = Math.random() * H; }
                const angle = Math.atan2(ship.y - y, ship.x - x) + (Math.random() - 0.5) * 1.2;
                const speed = 0.8 + Math.random() * 0.8 + wave * 0.15;
                const r = big ? 28 + Math.random() * 14 : 12 + Math.random() * 8;
                const sides = Math.floor(Math.random() * 3) + 6;
                const jitter = Array.from({ length: sides }, () => 0.7 + Math.random() * 0.6);
                asteroids.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, r, rot: 0, rotSpeed: (Math.random() - 0.5) * 0.03, sides, jitter, big });
            }

            function spawnParticles(x, y, color, n) {
                for (let i = 0; i < n; i++) {
                    const a = Math.random() * Math.PI * 2;
                    const s = 1 + Math.random() * 3;
                    particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, color });
                }
            }

            function onMouseMove(e) {
                const rect = canvas.getBoundingClientRect();
                mx = (e.clientX - rect.left) * (W / rect.width);
                my = (e.clientY - rect.top) * (H / rect.height);
            }

            function onClick() {
                if (state !== 'playing') return;
                const a = Math.atan2(my - ship.y, mx - ship.x);
                bullets.push({ x: ship.x, y: ship.y, vx: Math.cos(a) * 9, vy: Math.sin(a) * 9, life: 1 });
            }

            canvas.addEventListener('mousemove', onMouseMove);
            canvas.addEventListener('click', onClick);

            function drawShip(x, y, angle, alpha) {
                ctx.save();
                ctx.translate(x, y); ctx.rotate(angle); ctx.globalAlpha = alpha;
                ctx.strokeStyle = '#4af'; ctx.lineWidth = 1.5;
                ctx.shadowColor = '#4af'; ctx.shadowBlur = 8;
                ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-9, 8); ctx.lineTo(-5, 0); ctx.lineTo(-9, -8); ctx.closePath(); ctx.stroke();
                ctx.globalAlpha = 1; ctx.restore();
            }

            function drawAsteroid(a) {
                ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(a.rot);
                ctx.strokeStyle = '#888'; ctx.lineWidth = 1.2; ctx.shadowColor = '#666'; ctx.shadowBlur = 4;
                ctx.beginPath();
                for (let i = 0; i < a.sides; i++) {
                    const ang = (i / a.sides) * Math.PI * 2;
                    const r = a.r * a.jitter[i];
                    const px = Math.cos(ang) * r, py = Math.sin(ang) * r;
                    i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
                }
                ctx.closePath(); ctx.stroke(); ctx.restore();
            }

            function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

            function loop(ts) {
                if (state !== 'playing') return;
                const dt = Math.min(ts - lastTime, 50);
                lastTime = ts;
                ship.trail.push({ x: ship.x, y: ship.y });
                if (ship.trail.length > 12) ship.trail.shift();
                ship.x += (mx - ship.x) * 0.12;
                ship.y += (my - ship.y) * 0.12;
                ship.angle = Math.atan2(my - ship.y, mx - ship.x);
                spawnTimer += dt; waveTimer += dt;
                const spawnRate = Math.max(600, 1800 - wave * 120);
                if (spawnTimer > spawnRate) { spawnAsteroid(Math.random() < 0.4); spawnTimer = 0; }
                if (waveTimer > 15000) { wave++; waveTimer = 0; }
                bullets = bullets.filter(b => { b.x += b.vx; b.y += b.vy; b.life -= 0.012; return b.life > 0 && b.x > -20 && b.x < W + 20 && b.y > -20 && b.y < H + 20; });
                asteroids.forEach(a => { a.x += a.vx; a.y += a.vy; a.rot += a.rotSpeed; });
                asteroids = asteroids.filter(a => !(a.x < -80 || a.x > W + 80 || a.y < -80 || a.y > H + 80));
                for (let i = bullets.length - 1; i >= 0; i--) {
                    for (let j = asteroids.length - 1; j >= 0; j--) {
                        if (dist(bullets[i], asteroids[j]) < asteroids[j].r) {
                            spawnParticles(asteroids[j].x, asteroids[j].y, '#f84', 8);
                            score += asteroids[j].big ? 10 : 5;
                            if (asteroids[j].big) {
                                for (let k = 0; k < 2; k++) {
                                    const a2 = Math.random() * Math.PI * 2;
                                    asteroids.push({ ...asteroids[j], big: false, r: asteroids[j].r * 0.5, vx: Math.cos(a2) * 2, vy: Math.sin(a2) * 2, sides: Math.floor(Math.random() * 3) + 5, jitter: Array.from({ length: 7 }, () => 0.7 + Math.random() * 0.5) });
                                }
                            }
                            asteroids.splice(j, 1); bullets.splice(i, 1); break;
                        }
                    }
                }
                if (invincible > 0) { invincible -= dt; } else {
                    for (let j = asteroids.length - 1; j >= 0; j--) {
                        if (dist(ship, asteroids[j]) < asteroids[j].r - 4) {
                            spawnParticles(ship.x, ship.y, '#4af', 12);
                            lives--; invincible = 2000;
                            if (lives <= 0) { state = 'over'; canvas.removeEventListener('mousemove', onMouseMove); canvas.removeEventListener('click', onClick); cancelAnimationFrame(animFrame); onGameOver(score); return; }
                            break;
                        }
                    }
                }
                particles.forEach(p => { p.x += p.vx; p.y += p.vy; p.vx *= 0.93; p.vy *= 0.93; p.life -= 0.025; });
                particles = particles.filter(p => p.life > 0);
                ctx.fillStyle = '#050a14'; ctx.fillRect(0, 0, W, H);
                stars.forEach(s => { ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fillStyle = `rgba(200,220,255,${s.a})`; ctx.fill(); });
                ship.trail.forEach((t, i) => { const a = (i / ship.trail.length) * 0.3; ctx.beginPath(); ctx.arc(t.x, t.y, 1.5, 0, Math.PI * 2); ctx.fillStyle = `rgba(68,170,255,${a})`; ctx.fill(); });
                const shipAlpha = invincible > 0 ? (Math.floor(invincible / 120) % 2 === 0 ? 0.3 : 1) : 1;
                drawShip(ship.x, ship.y, ship.angle, shipAlpha);
                bullets.forEach(b => { ctx.save(); ctx.shadowColor = '#ff0'; ctx.shadowBlur = 6; ctx.beginPath(); ctx.arc(b.x, b.y, 2.5, 0, Math.PI * 2); ctx.fillStyle = '#ff4'; ctx.fill(); ctx.restore(); });
                asteroids.forEach(drawAsteroid);
                particles.forEach(p => { ctx.beginPath(); ctx.arc(p.x, p.y, 2 * p.life, 0, Math.PI * 2); ctx.fillStyle = p.color; ctx.globalAlpha = p.life; ctx.fill(); ctx.globalAlpha = 1; });
                ctx.globalAlpha = 1;
                ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.font = '13px monospace';
                ctx.textAlign = 'left'; ctx.fillText(`score: ${score}`, 12, 22);
                ctx.textAlign = 'center'; ctx.fillText(`wave ${wave}`, W / 2, 22);
                ctx.textAlign = 'right'; ctx.fillText('♥ '.repeat(lives).trim(), W - 12, 22);
                animFrame = requestAnimationFrame(loop);
            }
            animFrame = requestAnimationFrame(loop);
        }
    },

    flappyBird: {
        title: "Flappy Bird",
        type: "internal",
        xpMultiplier: 12,
        emoji: "🐦",
        color: "linear-gradient(135deg, #0c4a6e, #075985)",
        init: function(canvas, ctx, onGameOver) {
            const W = canvas.width, H = canvas.height;
            const GRAVITY = 0.45, FLAP = -7.5, PIPE_WIDTH = 52, PIPE_GAP = 145, PIPE_SPEED = 2.4, PIPE_INTERVAL = 90;
            let bird, pipes, score, frame, state, animFrame, particles;

            window._gameCleanup = () => {
                state = 'stopped';
                cancelAnimationFrame(animFrame);
                window.removeEventListener('keydown', onKey);
                canvas.removeEventListener('click', onClick);
            };

            function init() {
                bird = { x: W * 0.25, y: H / 2, vy: 0, angle: 0, radius: 12 };
                pipes = []; particles = []; score = 0; frame = 0; state = 'playing';
            }

            function flap() { if (state !== 'playing') return; bird.vy = FLAP; spawnParticles(bird.x, bird.y, '#fde68a', 5); }
            function onKey(e) { if (e.code === 'Space' || e.code === 'ArrowUp' || e.key === 'w') { e.preventDefault(); flap(); } }
            function onClick() { flap(); }

            window.addEventListener('keydown', onKey);
            canvas.addEventListener('click', onClick);

            function spawnParticles(x, y, color, n) {
                for (let i = 0; i < n; i++) {
                    const a = Math.random() * Math.PI * 2, s = 1 + Math.random() * 2.5;
                    particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, color });
                }
            }

            function spawnPipe() {
                const topH = Math.floor(Math.random() * (H - PIPE_GAP - 120) + 60);
                pipes.push({ x: W + PIPE_WIDTH, topH, scored: false });
            }

            function drawBird() {
                ctx.save(); ctx.translate(bird.x, bird.y);
                const targetAngle = bird.vy * 3;
                bird.angle += (targetAngle - bird.angle) * 0.2;
                const clampedAngle = Math.max(-0.5, Math.min(1.4, bird.angle * Math.PI / 180));
                ctx.rotate(clampedAngle);
                ctx.fillStyle = '#fbbf24'; ctx.shadowColor = '#f59e0b'; ctx.shadowBlur = 8;
                ctx.beginPath(); ctx.ellipse(0, 0, 14, 11, 0, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#f59e0b'; ctx.shadowBlur = 0;
                ctx.beginPath(); ctx.ellipse(-3, 3, 8, 5, -0.3, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(6, -3, 4, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(7, -3, 2, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.moveTo(12, -1); ctx.lineTo(18, 1); ctx.lineTo(12, 3); ctx.closePath(); ctx.fill();
                ctx.restore();
            }

            function drawPipe(pipe) {
                ctx.fillStyle = '#22c55e'; ctx.shadowColor = '#16a34a'; ctx.shadowBlur = 6;
                ctx.beginPath(); ctx.roundRect(pipe.x, 0, PIPE_WIDTH, pipe.topH - 10, [0, 0, 6, 6]); ctx.fill();
                ctx.fillStyle = '#16a34a';
                ctx.beginPath(); ctx.roundRect(pipe.x - 5, pipe.topH - 20, PIPE_WIDTH + 10, 20, [0, 0, 6, 6]); ctx.fill();
                const bottomY = pipe.topH + PIPE_GAP;
                ctx.beginPath(); ctx.roundRect(pipe.x - 5, bottomY, PIPE_WIDTH + 10, 20, [6, 6, 0, 0]); ctx.fill();
                ctx.fillStyle = '#22c55e';
                ctx.beginPath(); ctx.roundRect(pipe.x, bottomY + 20, PIPE_WIDTH, H - (bottomY + 20), [0, 0, 0, 0]); ctx.fill();
                ctx.shadowBlur = 0;
            }

            function drawBackground() {
                ctx.fillStyle = '#7dd3fc'; ctx.fillRect(0, 0, W, H);
                ctx.fillStyle = 'rgba(255,255,255,0.6)';
                [[80, 60, 40], [200, 90, 30], [360, 50, 50], [500, 75, 35]].forEach(([cx, cy, r]) => {
                    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.arc(cx + r * 0.7, cy - r * 0.3, r * 0.7, 0, Math.PI * 2); ctx.arc(cx - r * 0.6, cy - r * 0.2, r * 0.6, 0, Math.PI * 2); ctx.fill();
                });
                ctx.fillStyle = '#854d0e'; ctx.fillRect(0, H - 20, W, 20);
                ctx.fillStyle = '#65a30d'; ctx.fillRect(0, H - 26, W, 10);
            }

            function checkCollision() {
                const r = bird.radius;
                if (bird.y + r >= H - 20 || bird.y - r <= 0) return true;
                for (const pipe of pipes) {
                    if (bird.x + r > pipe.x + 4 && bird.x - r < pipe.x + PIPE_WIDTH - 4 && (bird.y - r < pipe.topH - 10 || bird.y + r > pipe.topH + PIPE_GAP + 10)) return true;
                }
                return false;
            }

            function end() {
                state = 'over'; spawnParticles(bird.x, bird.y, '#fbbf24', 18);
                window.removeEventListener('keydown', onKey); canvas.removeEventListener('click', onClick);
                setTimeout(() => { cancelAnimationFrame(animFrame); onGameOver(score); }, 700);
            }

            init();

            function loop() {
                if (state !== 'playing' && state !== 'over') return;
                frame++;
                if (state === 'playing') {
                    bird.vy += GRAVITY; bird.y += bird.vy;
                    if (frame % PIPE_INTERVAL === 0) spawnPipe();
                    for (const pipe of pipes) {
                        pipe.x -= PIPE_SPEED;
                        if (!pipe.scored && pipe.x + PIPE_WIDTH < bird.x) { pipe.scored = true; score++; spawnParticles(bird.x, bird.y - 20, '#a3e635', 6); }
                    }
                    pipes = pipes.filter(p => p.x + PIPE_WIDTH > -10);
                    if (checkCollision()) { end(); }
                }
                particles.forEach(p => { p.x += p.vx; p.y += p.vy; p.vx *= 0.92; p.vy *= 0.92; p.life -= 0.035; });
                particles = particles.filter(p => p.life > 0);
                drawBackground(); pipes.forEach(drawPipe);
                particles.forEach(p => { ctx.beginPath(); ctx.arc(p.x, p.y, 4 * p.life, 0, Math.PI * 2); ctx.fillStyle = p.color; ctx.globalAlpha = p.life; ctx.fill(); ctx.globalAlpha = 1; });
                drawBird();
                ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.font = 'bold 28px monospace'; ctx.textAlign = 'center'; ctx.fillText(score, W / 2 + 1, 48 + 1);
                ctx.fillStyle = '#fff'; ctx.fillText(score, W / 2, 48);
                ctx.font = '12px monospace'; ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.textAlign = 'left'; ctx.fillText('space / click to flap', 10, 22);
                animFrame = requestAnimationFrame(loop);
            }
            animFrame = requestAnimationFrame(loop);
        }
    },

    tetris: {
        title: "Tetris",
        type: "internal",
        xpMultiplier: 5,
        emoji: "🧱",
        color: "linear-gradient(135deg, #0f172a, #334155)",
        init: function(canvas, ctx, onGameOver) {
            const cols = 10, rows = 20;
            const maxBlockWidth = Math.floor(canvas.width / cols);
            const maxBlockHeight = Math.floor(canvas.height / rows);
            const blockSize = Math.min(maxBlockWidth, maxBlockHeight) - 1;
            const xOffset = Math.floor((canvas.width - (cols * blockSize)) / 2);
            const yOffset = Math.floor((canvas.height - (rows * blockSize)) / 2);

            const playfield = [];
            for (let r = 0; r < rows; r++) { playfield[r] = []; for (let c = 0; c < cols; c++) playfield[r][c] = 0; }

            const tetrominoes = [
                [],
                [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],
                [[2,0,0],[2,2,2],[0,0,0]],
                [[0,0,3],[3,3,3],[0,0,0]],
                [[4,4],[4,4]],
                [[0,5,5],[5,5,0],[0,0,0]],
                [[0,6,0],[6,6,6],[0,0,0]],
                [[7,7,0],[0,7,7],[0,0,0]]
            ];

            const colors = [null, '#00E5FF', '#2962FF', '#FF6D00', '#FFEA00', '#00E676', '#AA00FF', '#D50000'];

            let score = 0, isGameOver = false, dropCounter = 0, dropInterval = 1000, lastTime = 0, animationId;
            let player = { pos: { x: 0, y: 0 }, matrix: null };

            window._gameCleanup = () => {
                isGameOver = true;
                cancelAnimationFrame(animationId);
                document.removeEventListener('keydown', handleInput);
            };

            function createPiece() {
                const typeId = Math.floor(Math.random() * 7) + 1;
                player.matrix = tetrominoes[typeId];
                player.pos.y = 0;
                player.pos.x = Math.floor(cols / 2) - Math.floor(player.matrix[0].length / 2);
                if (collide(playfield, player)) { isGameOver = true; cancelAnimationFrame(animationId); document.removeEventListener('keydown', handleInput); onGameOver(score); }
            }

            function collide(arena, player) {
                const m = player.matrix, o = player.pos;
                for (let y = 0; y < m.length; ++y) for (let x = 0; x < m[y].length; ++x) if (m[y][x] !== 0 && (arena[y + o.y] && arena[y + o.y][x + o.x]) !== 0) return true;
                return false;
            }

            function merge(arena, player) { player.matrix.forEach((row, y) => row.forEach((value, x) => { if (value !== 0) arena[y + player.pos.y][x + player.pos.x] = value; })); }

            function rotate(matrix, dir) {
                for (let y = 0; y < matrix.length; ++y) for (let x = 0; x < y; ++x) [matrix[x][y], matrix[y][x]] = [matrix[y][x], matrix[x][y]];
                if (dir > 0) matrix.forEach(row => row.reverse()); else matrix.reverse();
            }

            function playerDrop() {
                player.pos.y++;
                if (collide(playfield, player)) { player.pos.y--; merge(playfield, player); arenaSweep(); createPiece(); }
                dropCounter = 0;
            }

            function playerMove(offset) { player.pos.x += offset; if (collide(playfield, player)) player.pos.x -= offset; }

            function playerRotate(dir) {
                const pos = player.pos.x; let offset = 1; rotate(player.matrix, dir);
                while (collide(playfield, player)) { player.pos.x += offset; offset = -(offset + (offset > 0 ? 1 : -1)); if (offset > player.matrix[0].length) { rotate(player.matrix, -dir); player.pos.x = pos; return; } }
            }

            function arenaSweep() {
                let rowCount = 1;
                outer: for (let y = playfield.length - 1; y >= 0; --y) {
                    for (let x = 0; x < playfield[y].length; ++x) if (playfield[y][x] === 0) continue outer;
                    const row = playfield.splice(y, 1)[0].fill(0); playfield.unshift(row); ++y;
                    score += rowCount * 100; rowCount *= 2;
                    dropInterval = Math.max(100, dropInterval - 20);
                }
            }

            function drawMatrix(matrix, offset) {
                matrix.forEach((row, y) => row.forEach((value, x) => {
                    if (value !== 0) {
                        ctx.fillStyle = colors[value];
                        ctx.fillRect(xOffset + (x + offset.x) * blockSize, yOffset + (y + offset.y) * blockSize, blockSize - 1, blockSize - 1);
                        ctx.fillStyle = 'rgba(255,255,255,0.2)';
                        ctx.fillRect(xOffset + (x + offset.x) * blockSize + 2, yOffset + (y + offset.y) * blockSize + 2, blockSize - 5, blockSize - 5);
                    }
                }));
            }

            function draw() {
                ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.fillStyle = '#1e293b'; ctx.fillRect(xOffset, yOffset, cols * blockSize, rows * blockSize);
                ctx.strokeStyle = '#334155'; ctx.lineWidth = 2; ctx.strokeRect(xOffset - 2, yOffset - 2, (cols * blockSize) + 4, (rows * blockSize) + 4);
                drawMatrix(playfield, { x: 0, y: 0 });
                if (player.matrix !== null) drawMatrix(player.matrix, player.pos);
                ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 24px "Segoe UI", Arial, sans-serif'; ctx.textAlign = 'left'; ctx.fillText(`SCORE: ${score}`, 20, 40);
            }

            function update(time = 0) {
                if (isGameOver) return;
                const deltaTime = time - lastTime; lastTime = time; dropCounter += deltaTime;
                if (dropCounter > dropInterval) playerDrop();
                draw();
                animationId = requestAnimationFrame(update);
            }

            function handleInput(event) {
                if (isGameOver) return;
                if (["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(event.key)) event.preventDefault();
                if (event.key === "ArrowLeft") playerMove(-1);
                else if (event.key === "ArrowRight") playerMove(1);
                else if (event.key === "ArrowDown") playerDrop();
                else if (event.key === "ArrowUp") playerRotate(1);
                else if (event.key === " ") {
                    while (!collide(playfield, player)) player.pos.y++;
                    player.pos.y--; merge(playfield, player); arenaSweep(); createPiece(); dropCounter = 0;
                }
            }

            document.addEventListener('keydown', handleInput);
            createPiece();
            update();
        }
    },

    screenSaver: {
        title: "SCREEN SAVER",
        type: "internal",
        xpMultiplier: 0,
        emoji: "📺",
        color: "linear-gradient(135deg, #000000, #434343)",
        init: function(canvas, ctx, onGameOver) {
            let score = 0;
            let animationId;

            const logo = {
                text: "DVD",
                x: Math.random() * (canvas.width - 150),
                y: Math.random() * (canvas.height - 50),
                dx: 2, dy: 2, width: 140, height: 40, hue: 0,
                update: function() {
                    this.x += this.dx; this.y += this.dy;
                    if (this.x <= 0 || this.x + this.width >= canvas.width) { this.dx *= -1; this.hue = (this.hue + 45) % 360; score++; }
                    if (this.y <= 0 || this.y + this.height >= canvas.height) { this.dy *= -1; this.hue = (this.hue + 45) % 360; score++; }
                },
                draw: function() {
                    ctx.fillStyle = 'rgba(0,0,0,0.05)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
                    ctx.fillStyle = `hsl(${this.hue},100%,60%)`; ctx.font = 'bold 32px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                    ctx.fillText(this.text, this.x + this.width / 2, this.y + this.height / 2);
                    ctx.strokeStyle = `hsl(${this.hue},100%,60%)`; ctx.lineWidth = 3; ctx.strokeRect(this.x, this.y, this.width, this.height);
                    ctx.fillStyle = "#ffffff"; ctx.font = "14px monospace"; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
                    ctx.fillText(`BOUNCES: ${score}`, 20, 20);
                }
            };

            window._gameCleanup = () => {
                cancelAnimationFrame(animationId);
                document.removeEventListener('keydown', handleKeys);
            };

            function loop() {
                logo.update(); logo.draw();
                animationId = requestAnimationFrame(loop);
            }

            const handleKeys = (e) => {
                if (e.key === "Escape" || e.key === "Backspace") {
                    cancelAnimationFrame(animationId);
                    document.removeEventListener('keydown', handleKeys);
                    onGameOver(score);
                }
            };

            document.addEventListener('keydown', handleKeys);
            ctx.fillStyle = "#000000"; ctx.fillRect(0, 0, canvas.width, canvas.height);
            loop();
        }
    },

    snowRider: {
        title: "Snow Rider 3D",
        type: "remote",
        xpMultiplier: 0,
        emoji: "🎿",
        color: "linear-gradient(135deg, #0f2027, #1a3a4a)",
        url: "https://snow-rider3d.github.io/file/"
    },
};