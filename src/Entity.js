// 基礎實體類別
class Entity {
    constructor(x, y, radius = 20) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.vx = 0;
        this.vy = 0;
        this.color = '#fff';
        this.markedForDeletion = false;
        this.type = 'entity';
    }

    update(dt) {
        this.x += this.vx * dt;
        this.y += this.vy * dt;
    }

    draw(ctx) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.closePath();
    }
}

// 簡單公用碰撞函數 (圓形碰撞)
function circleIntersect(e1, e2) {
    if (!e1 || !e2) return false;
    const dx = e1.x - e2.x;
    const dy = e1.y - e2.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance < e1.radius + e2.radius;
}

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}
