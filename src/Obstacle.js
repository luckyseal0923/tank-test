class Obstacle extends Entity {
    constructor(x, y, radius, health) {
        super(x, y, radius);
        this.health = health;
        this.maxHealth = health;
        this.isObstacle = true;
    }

    takeDamage(amount) {
        this.health -= amount;
        createExplosion(this.x, this.y, '#888', 3);
        
        if (this.health <= 0) {
            this.markedForDeletion = true;
            createExplosion(this.x, this.y, '#ff0', 15);
            game.score += 5; // Optional points
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
            const a = Math.PI / 8 + i * Math.PI / 4;
            const px = Math.cos(a) * this.radius;
            const py = Math.sin(a) * this.radius;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
        
        const damageRatio = this.health / this.maxHealth;
        const colorVal = Math.floor(100 * damageRatio + 50); 
        ctx.fillStyle = `rgb(${colorVal}, ${colorVal}, ${colorVal})`;
        
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.shadowBlur = 10;
        ctx.shadowColor = `rgba(255, 255, 255, ${damageRatio})`;
        
        ctx.fill();
        ctx.stroke();

        ctx.restore();
    }
}
