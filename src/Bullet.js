class Bullet extends Entity {
    constructor(x, y, dx, dy, speed, isEnemy) {
        super(x, y, 4); // Bullet radius
        this.vx = dx * speed;
        this.vy = dy * speed;
        this.isEnemy = isEnemy;
        this.color = isEnemy ? 'var(--danger)' : 'var(--primary)';
        this.damage = 25;
    }

    update(dt) {
        super.update(dt);
        
        // Add trail effect
        game.addParticle(new Particle(this.x, this.y, this.color, 0, 2, 0.1));

        // Screen bounds check
        if (this.x < 0 || this.x > game.width || this.y < 0 || this.y > game.height) {
            this.markedForDeletion = true;
            createExplosion(this.x, this.y, this.color, 3);
            return;
        }

        // Collision check with tanks
        for (const entity of game.entities) {
            if (entity.isObstacle) {
                if (circleIntersect(this, entity)) {
                    entity.takeDamage(this.damage);
                    this.markedForDeletion = true;
                    createExplosion(this.x, this.y, '#aaa', 5);
                    break;
                }
            } else if (entity instanceof Tank) {
                // Don't hit self team
                if (this.isEnemy && !entity.isPlayer) continue;
                if (!this.isEnemy && entity.isPlayer) continue;

                if (circleIntersect(this, entity)) {
                    entity.takeDamage(this.damage);
                    this.markedForDeletion = true;
                    createExplosion(this.x, this.y, this.color, 8);
                    break;
                }
            }
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        
        // Use computed style color or hardcoded to neon cyan/pink
        let drawColor = this.isEnemy ? '#f0f' : '#0ff';
        ctx.fillStyle = drawColor;
        ctx.shadowBlur = 15;
        ctx.shadowColor = drawColor;
        
        ctx.fill();
        ctx.closePath();
        ctx.restore();
    }
}
