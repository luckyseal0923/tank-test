class Particle extends Entity {
    constructor(x, y, color, speed, size, life) {
        super(x, y, size);
        this.color = color;
        const angle = Math.random() * Math.PI * 2;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.life = life;
        this.maxLife = life;
        this.alpha = 1;
        this.friction = 0.95; // 會有減速的感覺
    }

    update(dt) {
        this.vx *= this.friction;
        this.vy *= this.friction;
        this.x += this.vx * dt * 60; // scale with 60fps
        this.y += this.vy * dt * 60;
        
        this.life -= dt;
        if (this.life <= 0) {
            this.markedForDeletion = true;
        }
        this.alpha = Math.max(0, this.life / this.maxLife);
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        
        // Glow
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        
        ctx.fill();
        ctx.closePath();
        ctx.restore();
    }
}

function createExplosion(x, y, color, particleCount) {
    for (let i = 0; i < particleCount; i++) {
        const speed = Math.random() * 3 + 1;
        const size = Math.random() * 3 + 1;
        const life = Math.random() * 0.5 + 0.2;
        game.addParticle(new Particle(x, y, color, speed, size, life));
    }
}
