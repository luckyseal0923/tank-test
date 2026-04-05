class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width;
        this.height = canvas.height;
        this.lastTime = 0;
        this.isRunning = false;

        this.player = null;
        this.entities = [];
        this.particles = [];
        
        this.score = 0;
        this.level = 1;

        this.levelState = 'PLAYING'; // 'PLAYING', 'TRANSITION'
        this.levelTimer = 0;
        this.enemiesToSpawn = [];
        this.enemiesAlive = 0;
        
        this.uiHealth = document.getElementById('healthValue');
        this.uiScore = document.getElementById('scoreValue');
        this.uiLevel = document.getElementById('levelValue');
        this.menuOverlay = document.getElementById('menu-overlay');

        window.addEventListener('resize', () => this.resize());
        this.resize();
    }

    resize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
    }

    start() {
        this.score = 0;
        this.level = 1;
        this.entities = [];
        this.particles = [];
        this.isRunning = true;
        this.menuOverlay.classList.add('hidden');
        
        this.player = new Player(this.width / 2, this.height / 2);
        this.addEntity(this.player);

        this.startLevel();

        this.lastTime = performance.now();
        requestAnimationFrame((time) => this.loop(time));
        this.updateUI();
    }

    gameOver() {
        this.isRunning = false;
        this.menuOverlay.classList.remove('hidden');
        document.getElementById('menu-title').innerText = "GAME OVER";
        document.getElementById('menu-title').style.color = "var(--danger)";
        document.getElementById('menu-title').style.textShadow = "0 0 15px var(--danger), 0 0 30px var(--danger)";
        
        document.getElementById('stats-summary').style.display = 'block';
        document.getElementById('final-score').innerText = this.score;
        document.getElementById('final-level').innerText = this.level;
        document.getElementById('start-button').innerText = "TRY AGAIN";
    }

    addEntity(entity) {
        this.entities.push(entity);
    }

    removeEntity(entity) {
        const index = this.entities.indexOf(entity);
        if (index > -1) {
            this.entities.splice(index, 1);
        }
    }

    addParticle(particle) {
        this.particles.push(particle);
    }

    updateUI() {
        if (this.player) {
            this.uiHealth.innerText = Math.max(0, Math.floor(this.player.health));
        }
        this.uiScore.innerText = this.score;
        this.uiLevel.innerText = this.level;
    }

    loop(timestamp) {
        if (!this.isRunning) return;

        const dt = (timestamp - this.lastTime) / 1000; // Delta time in seconds
        this.lastTime = timestamp;

        this.update(dt);
        this.draw();

        requestAnimationFrame((time) => this.loop(time));
    }

    startLevel() {
        this.levelState = 'PLAYING';
        this.levelTimer = 2; // initial delay roughly
        this.enemiesAlive = 0;
        this.enemiesToSpawn = [];

        // Clear existing obstacles when a new level starts
        this.entities = this.entities.filter(e => !e.isObstacle);

        // Generate obstacles
        const maxObstacles = 5 + this.level * 2;
        for (let i = 0; i < maxObstacles; i++) {
            const ox = Math.random() * (this.width - 200) + 100;
            const oy = Math.random() * (this.height - 200) + 100;
            if (this.player) {
                const dx = ox - this.player.x;
                const dy = oy - this.player.y;
                if (Math.sqrt(dx*dx + dy*dy) < 100) continue; // Skip spawning too close to player
            }
            const radius = 20 + Math.random() * 30; // Random size
            const health = Math.floor(radius) * 5; // Larger = more health
            this.addEntity(new Obstacle(ox, oy, radius, health));
        }

        // Generate wave
        let normalCount = this.level * 2 + 1;
        let fastCount = this.level > 1 ? this.level : 0;
        let heavyCount = this.level > 2 ? Math.floor(this.level / 2) : 0;

        for (let i = 0; i < normalCount; i++) this.enemiesToSpawn.push('normal');
        for (let i = 0; i < fastCount; i++) this.enemiesToSpawn.push('fast');
        for (let i = 0; i < heavyCount; i++) this.enemiesToSpawn.push('heavy');
        
        // Shuffle spawn array
        this.enemiesToSpawn.sort(() => Math.random() - 0.5);
    }

    spawnEnemy(type) {
        // Spawn at borders
        let x, y;
        if (Math.random() < 0.5) {
            x = Math.random() < 0.5 ? -30 : this.width + 30;
            y = Math.random() * this.height;
        } else {
            x = Math.random() * this.width;
            y = Math.random() < 0.5 ? -30 : this.height + 30;
        }

        const enemy = new Enemy(x, y, this.player, type);
        this.addEntity(enemy);
        this.enemiesAlive++;
    }

    update(dt) {
        // Update entities
        for (let i = this.entities.length - 1; i >= 0; i--) {
            const e = this.entities[i];
            e.update(dt);

            // Obstacle collision resolution for Tanks
            if (e instanceof Tank) {
                for (const other of this.entities) {
                    if (other.isObstacle) {
                        const dx = e.x - other.x;
                        const dy = e.y - other.y;
                        const dist = Math.sqrt(dx * dx + dy * dy);
                        const minDist = e.radius + other.radius;
                        if (dist < minDist && dist > 0) {
                            const overlap = minDist - dist;
                            const resX = (dx / dist) * overlap;
                            const resY = (dy / dist) * overlap;
                            e.x += resX;
                            e.y += resY;
                        }
                    }
                }
            }

            if (e.markedForDeletion) {
                if (e instanceof Enemy) {
                    this.enemiesAlive--;
                }
                this.entities.splice(i, 1);
            }
        }

        // Update particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.update(dt);
            if (p.markedForDeletion) {
                this.particles.splice(i, 1);
            }
        }

        // Level Logic
        if (this.levelState === 'PLAYING') {
            this.levelTimer -= dt;
            if (this.levelTimer <= 0 && this.enemiesToSpawn.length > 0) {
                const type = this.enemiesToSpawn.pop();
                this.spawnEnemy(type);
                this.levelTimer = 1.5; // seconds between spawns
            }

            if (this.enemiesToSpawn.length === 0 && this.enemiesAlive <= 0) {
                this.levelState = 'TRANSITION';
                this.levelTimer = 3; // 3 seconds transition
            }
        } else if (this.levelState === 'TRANSITION') {
            this.levelTimer -= dt;
            if (this.levelTimer <= 0) {
                this.level++;
                this.startLevel();
            }
        }

        this.updateUI();
    }

    draw() {
        // Clear screen with trail effect for neon trails
        this.ctx.fillStyle = 'rgba(5, 5, 16, 0.4)';
        this.ctx.fillRect(0, 0, this.width, this.height);

        // Draw entities
        for (const e of this.entities) {
            e.draw(this.ctx);
        }

        // Draw particles
        for (const p of this.particles) {
            p.draw(this.ctx);
        }
    }
}

// Global game instance placeholder
let game;
