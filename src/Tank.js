class Tank extends Entity {
    constructor(x, y, isPlayer = false) {
        super(x, y, 20); // Tank radius
        this.isPlayer = isPlayer;
        this.angle = 0; // Body angle
        this.gunAngle = 0; // Gun angle
        
        this.health = 100;
        this.maxHealth = 100;
        this.speed = 150; // pixels per second
        
        this.lastShotTime = 0;
        this.fireRate = 0.3; // seconds between shots
        
        this.bodyColor = this.isPlayer ? '#00aaaa' : '#aa00aa';
        this.neonColor = this.isPlayer ? '#00ffff' : '#ff00ff';
    }

    takeDamage(amount) {
        this.health -= amount;
        
        // Flash effect placeholder (can add logic later)
        createExplosion(this.x, this.y, '#fff', 5);

        if (this.health <= 0) {
            this.markedForDeletion = true;
            createExplosion(this.x, this.y, this.isPlayer ? '#0ff' : '#f0f', 30);
            
            if (!this.isPlayer) {
                game.score += 10;
            } else {
                game.gameOver();
            }
        }
    }

    shoot(dx, dy) {
        const now = performance.now() / 1000;
        if (now - this.lastShotTime >= this.fireRate) {
            this.lastShotTime = now;
            
            // Normalize direction vector
            const length = Math.sqrt(dx * dx + dy * dy);
            if (length === 0) return;
            const nx = dx / length;
            const ny = dy / length;
            
            // Spawn bullet at end of barrel
            const barrelLength = this.radius + 15;
            const bx = this.x + nx * barrelLength;
            const by = this.y + ny * barrelLength;
            
            const bulletSpeed = 500;
            game.addEntity(new Bullet(bx, by, nx, ny, bulletSpeed, !this.isPlayer));
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        let bodyColor = this.bodyColor;
        let neonColor = this.neonColor;

        // Draw body (relative to orientation)
        ctx.rotate(this.angle);
        
        // Base rounded rect
        ctx.fillStyle = bodyColor;
        ctx.strokeStyle = neonColor;
        ctx.lineWidth = 2;
        ctx.shadowBlur = 10;
        ctx.shadowColor = neonColor;
        
        ctx.beginPath();
        ctx.roundRect(-this.radius, -this.radius, this.radius * 2, this.radius * 2, 8);
        ctx.fill();
        ctx.stroke();
        
        // Tracks indicator
        ctx.fillStyle = '#222';
        ctx.fillRect(-this.radius - 2, -this.radius + 5, 4, this.radius * 2 - 10);
        ctx.fillRect(this.radius - 2, -this.radius + 5, 4, this.radius * 2 - 10);

        // Revert body rotation for the gun
        ctx.rotate(-this.angle); 
        
        // Draw Gun
        ctx.rotate(this.gunAngle);
        ctx.fillStyle = neonColor;
        // Gun barrel
        ctx.fillRect(0, -4, this.radius + 15, 8);
        // Turret Center
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw Health bar if not player (Player health is UI)
        ctx.rotate(-this.gunAngle);
        if (!this.isPlayer) {
            ctx.fillStyle = '#f00';
            ctx.fillRect(-this.radius, -this.radius - 15, this.radius * 2, 4);
            ctx.fillStyle = '#0f0';
            const hpWidth = (this.health / this.maxHealth) * (this.radius * 2);
            ctx.fillRect(-this.radius, -this.radius - 15, hpWidth, 4);
        }

        ctx.restore();
    }
}

class Player extends Tank {
    constructor(x, y) {
        super(x, y, true);
        this.speed = 200;
        this.fireRate = 0.2; // faster shooting
    }

    update(dt) {
        // Keyboard movement
        let moveX = 0;
        let moveY = 0;
        
        if (input.isKeyDown('KeyW') || input.isKeyDown('ArrowUp')) moveY = -1;
        if (input.isKeyDown('KeyS') || input.isKeyDown('ArrowDown')) moveY = 1;
        if (input.isKeyDown('KeyA') || input.isKeyDown('ArrowLeft')) moveX = -1;
        if (input.isKeyDown('KeyD') || input.isKeyDown('ArrowRight')) moveX = 1;

        // Normalize movement vector for diagonal speed
        if (moveX !== 0 && moveY !== 0) {
            const length = Math.sqrt(moveX * moveX + moveY * moveY);
            moveX /= length;
            moveY /= length;
        }

        this.x += moveX * this.speed * dt;
        this.y += moveY * this.speed * dt;

        // Screen Clamp
        this.x = clamp(this.x, this.radius, game.width - this.radius);
        this.y = clamp(this.y, this.radius, game.height - this.radius);

        // Body rotation towards movement
        if (moveX !== 0 || moveY !== 0) {
            this.angle = Math.atan2(moveY, moveX);
        }

        // Mouse aim
        const dx = input.mouse.x - this.x;
        const dy = input.mouse.y - this.y;
        this.gunAngle = Math.atan2(dy, dx);

        // Shooting
        if (input.mouse.down) {
            this.shoot(dx, dy);
        }
    }
}
