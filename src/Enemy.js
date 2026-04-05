class Enemy extends Tank {
    constructor(x, y, target, type) {
        super(x, y, false);
        this.target = target;
        this.type = type;
        
        switch(type) {
            case 'fast':
                this.speed = 120;
                this.maxHealth = 40;
                this.fireRate = 0.8;
                this.bodyColor = '#aa5500';
                this.neonColor = '#ffff00'; // yellow/orange neon
                this.radius = 15;
                break;
            case 'heavy':
                this.speed = 40;
                this.maxHealth = 300;
                this.fireRate = 2.0;
                this.bodyColor = '#aa0000';
                this.neonColor = '#ff0000'; // red neon
                this.radius = 30;
                break;
            case 'normal':
            default:
                this.speed = 70;
                this.maxHealth = 100;
                this.fireRate = 1.5;
                this.bodyColor = '#aa00aa';
                this.neonColor = '#ff00ff'; // purple/pink neon
                this.radius = 20;
                break;
        }
        this.health = this.maxHealth;
    }

    update(dt) {
        if (!this.target || this.target.markedForDeletion) return;
        
        // AI: Move towards player
        const dx = this.target.x - this.x;
        const dy = this.target.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist > 0) {
            const nx = dx / dist;
            const ny = dy / dist;
            
            // Stop if too close or if heavy stop farther away
            const stopDist = this.type === 'heavy' ? 250 : 180;
            
            if (dist > stopDist + this.radius) {
                this.x += nx * this.speed * dt;
                this.y += ny * this.speed * dt;
                this.angle = Math.atan2(ny, nx);
            }
            
            this.gunAngle = Math.atan2(ny, nx);
            
            // Artificial delay and unpredictability in shooting
            if (dist < 500 + this.radius) {
                // Shoot slightly randomly depending on type
                if (Math.random() < 0.05) {
                    this.shoot(dx, dy);
                }
            }
        }
    }
}
