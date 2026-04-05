window.onload = () => {
    const canvas = document.getElementById('gameCanvas');
    game = new Game(canvas);

    document.getElementById('start-button').addEventListener('click', () => {
        game.start();
    });

    // Make canvas always fill the screen
    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
};
