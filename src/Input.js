class Input {
    constructor() {
        this.keys = {};
        this.mouse = { x: 0, y: 0, down: false };

        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });

        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });

        window.addEventListener('mousedown', (e) => {
            if (e.button === 0) this.mouse.down = true; // Left click
        });

        window.addEventListener('mouseup', (e) => {
            if (e.button === 0) this.mouse.down = false;
        });
    }

    isKeyDown(code) {
        return !!this.keys[code];
    }
}

// Global input singleton
const input = new Input();
