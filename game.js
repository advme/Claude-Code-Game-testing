// Canvas setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game state
const GameState = {
    IDLE: 'idle',
    HOLDING_POWDER: 'holding_powder',
    HOLDING_KETTLE: 'holding_kettle',
    HOLDING_WHISK: 'holding_whisk',
    WHISKING: 'whisking',
    COMPLETE: 'complete'
};

// Game object
const game = {
    state: GameState.IDLE,
    hasPowder: false,
    hasWater: false,
    whiskProgress: 0,
    mouseX: 0,
    mouseY: 0,
    prevMouseX: 0,
    prevMouseY: 0,
    rotationAngle: 0,
    totalRotation: 0,
    message: 'Click the matcha powder to begin!',
    messageColor: '#2e7d32'
};

// Game objects positions and sizes
const objects = {
    bowl: {
        x: 400,
        y: 350,
        width: 140,
        height: 80,
        clickRadius: 70
    },
    powder: {
        x: 150,
        y: 150,
        width: 60,
        height: 80,
        clickRadius: 40
    },
    kettle: {
        x: 650,
        y: 150,
        width: 80,
        height: 90,
        clickRadius: 45
    },
    whisk: {
        x: 400,
        y: 500,
        width: 60,
        height: 70,
        clickRadius: 35
    }
};

// Draw functions
function drawBowl() {
    const bowl = objects.bowl;

    // Bowl outer rim
    ctx.fillStyle = '#8d6e63';
    ctx.beginPath();
    ctx.ellipse(bowl.x, bowl.y - 20, 75, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bowl body
    ctx.fillStyle = '#6d4c41';
    ctx.beginPath();
    ctx.ellipse(bowl.x, bowl.y, 70, 40, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bowl inner
    ctx.fillStyle = '#4e342e';
    ctx.beginPath();
    ctx.ellipse(bowl.x, bowl.y - 15, 65, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bowl interior (shows contents)
    if (game.hasWater && game.hasPowder) {
        // Matcha mixture
        const matcha_opacity = Math.min(1, game.whiskProgress / 100);
        ctx.fillStyle = `rgba(102, 187, 106, ${0.3 + matcha_opacity * 0.7})`;
        ctx.beginPath();
        ctx.ellipse(bowl.x, bowl.y - 15, 60, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        // Froth on top if whisked enough
        if (game.whiskProgress > 50) {
            ctx.fillStyle = 'rgba(230, 255, 230, 0.8)';
            for (let i = 0; i < 8; i++) {
                const angle = (i / 8) * Math.PI * 2;
                const bubbleX = bowl.x + Math.cos(angle) * 25;
                const bubbleY = bowl.y - 15 + Math.sin(angle) * 4;
                ctx.beginPath();
                ctx.arc(bubbleX, bubbleY, 3, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    } else if (game.hasWater) {
        // Just water
        ctx.fillStyle = 'rgba(135, 206, 235, 0.6)';
        ctx.beginPath();
        ctx.ellipse(bowl.x, bowl.y - 15, 60, 10, 0, 0, Math.PI * 2);
        ctx.fill();
    } else if (game.hasPowder) {
        // Just powder
        ctx.fillStyle = '#66bb6a';
        ctx.beginPath();
        ctx.ellipse(bowl.x, bowl.y - 15, 25, 5, 0, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawPowder(x, y) {
    // Container
    ctx.fillStyle = '#1b5e20';
    ctx.fillRect(x - 30, y - 40, 60, 70);

    // Label
    ctx.fillStyle = '#c8e6c9';
    ctx.fillRect(x - 25, y - 25, 50, 30);

    // Text
    ctx.fillStyle = '#1b5e20';
    ctx.font = 'bold 12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('MATCHA', x, y - 10);

    // Lid
    ctx.fillStyle = '#0d3d0d';
    ctx.fillRect(x - 32, y - 45, 64, 8);
}

function drawKettle(x, y) {
    // Kettle body
    ctx.fillStyle = '#607d8b';
    ctx.beginPath();
    ctx.ellipse(x, y, 40, 45, 0, 0, Math.PI * 2);
    ctx.fill();

    // Spout
    ctx.fillStyle = '#546e7a';
    ctx.beginPath();
    ctx.moveTo(x + 30, y);
    ctx.lineTo(x + 50, y - 10);
    ctx.lineTo(x + 50, y + 10);
    ctx.closePath();
    ctx.fill();

    // Handle
    ctx.strokeStyle = '#546e7a';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(x - 25, y, 20, Math.PI * 0.3, Math.PI * 1.7);
    ctx.stroke();

    // Lid
    ctx.fillStyle = '#455a64';
    ctx.beginPath();
    ctx.ellipse(x, y - 35, 25, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Lid knob
    ctx.fillStyle = '#37474f';
    ctx.beginPath();
    ctx.arc(x, y - 40, 5, 0, Math.PI * 2);
    ctx.fill();

    // Steam if being poured
    if (game.state === GameState.HOLDING_KETTLE) {
        ctx.strokeStyle = 'rgba(200, 200, 200, 0.6)';
        ctx.lineWidth = 3;
        for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.moveTo(x + 50, y);
            ctx.quadraticCurveTo(x + 60 + i * 10, y - 20 - i * 5, x + 55 + i * 5, y - 40 - i * 10);
            ctx.stroke();
        }
    }
}

function drawWhisk(x, y) {
    // Handle
    ctx.fillStyle = '#8d6e63';
    ctx.fillRect(x - 5, y - 35, 10, 40);

    // Whisk loops
    ctx.strokeStyle = '#bdbdbd';
    ctx.lineWidth = 2;

    for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const startX = x + Math.cos(angle) * 3;
        const startY = y;
        const endX = x + Math.cos(angle) * 15;
        const endY = y + 25;

        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.quadraticCurveTo(
            endX,
            y + 10,
            endX,
            endY
        );
        ctx.stroke();
    }

    // Whisk center
    ctx.fillStyle = '#9e9e9e';
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
}

function drawTable() {
    // Table surface
    ctx.fillStyle = '#d7ccc8';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Wood grain effect
    ctx.strokeStyle = 'rgba(141, 110, 99, 0.1)';
    ctx.lineWidth = 2;
    for (let i = 0; i < canvas.height; i += 20) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i + 5);
        ctx.stroke();
    }
}

function drawMessage() {
    // Message background
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.fillRect(50, 20, canvas.width - 100, 50);
    ctx.strokeStyle = game.messageColor;
    ctx.lineWidth = 3;
    ctx.strokeRect(50, 20, canvas.width - 100, 50);

    // Message text
    ctx.fillStyle = game.messageColor;
    ctx.font = 'bold 20px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(game.message, canvas.width / 2, 52);
}

function drawCursor() {
    if (game.state === GameState.HOLDING_POWDER) {
        drawPowder(game.mouseX, game.mouseY);
    } else if (game.state === GameState.HOLDING_KETTLE) {
        drawKettle(game.mouseX, game.mouseY);
    } else if (game.state === GameState.HOLDING_WHISK || game.state === GameState.WHISKING) {
        drawWhisk(game.mouseX, game.mouseY);
    }
}

function drawProgressBar() {
    if (game.state === GameState.WHISKING) {
        const barWidth = 300;
        const barHeight = 30;
        const barX = (canvas.width - barWidth) / 2;
        const barY = canvas.height - 80;

        // Background
        ctx.fillStyle = '#e0e0e0';
        ctx.fillRect(barX, barY, barWidth, barHeight);

        // Progress
        const progressWidth = (game.whiskProgress / 100) * barWidth;
        const gradient = ctx.createLinearGradient(barX, 0, barX + progressWidth, 0);
        gradient.addColorStop(0, '#66bb6a');
        gradient.addColorStop(1, '#43a047');
        ctx.fillStyle = gradient;
        ctx.fillRect(barX, barY, progressWidth, barHeight);

        // Border
        ctx.strokeStyle = '#2e7d32';
        ctx.lineWidth = 2;
        ctx.strokeRect(barX, barY, barWidth, barHeight);

        // Text
        ctx.fillStyle = '#1b5e20';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`Whisking: ${Math.floor(game.whiskProgress)}%`, canvas.width / 2, barY + 20);
    }
}

function render() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw table
    drawTable();

    // Draw objects in their positions (unless being held)
    if (game.state !== GameState.HOLDING_POWDER && !game.hasPowder) {
        drawPowder(objects.powder.x, objects.powder.y);
    }

    if (game.state !== GameState.HOLDING_KETTLE && !game.hasWater) {
        drawKettle(objects.kettle.x, objects.kettle.y);
    }

    if (game.state !== GameState.HOLDING_WHISK && game.state !== GameState.WHISKING) {
        drawWhisk(objects.whisk.x, objects.whisk.y);
    }

    // Always draw bowl
    drawBowl();

    // Draw held item
    drawCursor();

    // Draw UI
    drawMessage();
    drawProgressBar();

    // Draw completion message
    if (game.state === GameState.COMPLETE) {
        ctx.fillStyle = 'rgba(46, 125, 50, 0.95)';
        ctx.fillRect(150, 200, 500, 200);

        ctx.strokeStyle = '#ffd54f';
        ctx.lineWidth = 5;
        ctx.strokeRect(150, 200, 500, 200);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 36px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('🎉 Perfect Usucha! 🎉', canvas.width / 2, 280);

        ctx.font = '20px Arial';
        ctx.fillText('You made delicious matcha tea!', canvas.width / 2, 330);
        ctx.fillText('Refresh to play again', canvas.width / 2, 360);
    }
}

// Mouse tracking
canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    game.prevMouseX = game.mouseX;
    game.prevMouseY = game.mouseY;
    game.mouseX = e.clientX - rect.left;
    game.mouseY = e.clientY - rect.top;

    // Calculate rotation when whisking
    if (game.state === GameState.WHISKING) {
        const dx = game.mouseX - objects.bowl.x;
        const dy = game.mouseY - objects.bowl.y;
        const currentAngle = Math.atan2(dy, dx);

        const prevDx = game.prevMouseX - objects.bowl.x;
        const prevDy = game.prevMouseY - objects.bowl.y;
        const prevAngle = Math.atan2(prevDy, prevDx);

        let angleDiff = currentAngle - prevAngle;

        // Normalize angle difference to -PI to PI
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

        game.totalRotation += Math.abs(angleDiff);

        // Update progress (need about 15 full rotations)
        game.whiskProgress = Math.min(100, (game.totalRotation / (Math.PI * 30)) * 100);

        if (game.whiskProgress >= 100) {
            game.state = GameState.COMPLETE;
            game.message = 'Perfect matcha usucha completed!';
            game.messageColor = '#f57c00';
        }
    }
});

// Click handler
canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    handleClick(clickX, clickY);
});

function isClickInObject(clickX, clickY, obj) {
    const dx = clickX - obj.x;
    const dy = clickY - obj.y;
    return Math.sqrt(dx * dx + dy * dy) < obj.clickRadius;
}

function handleClick(clickX, clickY) {
    switch (game.state) {
        case GameState.IDLE:
            // Check if clicked on powder
            if (!game.hasPowder && isClickInObject(clickX, clickY, objects.powder)) {
                game.state = GameState.HOLDING_POWDER;
                game.message = 'Click the bowl to add matcha powder';
                game.messageColor = '#2e7d32';
            }
            break;

        case GameState.HOLDING_POWDER:
            // Check if clicked on bowl
            if (isClickInObject(clickX, clickY, objects.bowl)) {
                game.hasPowder = true;
                game.state = GameState.IDLE;
                game.message = 'Great! Now click the kettle to add hot water';
                game.messageColor = '#1976d2';
            }
            break;

        case GameState.HOLDING_KETTLE:
            // Check if clicked on bowl
            if (isClickInObject(clickX, clickY, objects.bowl)) {
                if (game.hasPowder) {
                    game.hasWater = true;
                    game.state = GameState.IDLE;
                    game.message = 'Perfect! Now click the whisk to start whisking';
                    game.messageColor = '#7b1fa2';
                } else {
                    game.message = 'Add powder first!';
                    game.messageColor = '#d32f2f';
                }
            }
            break;

        case GameState.HOLDING_WHISK:
            // Check if clicked on bowl
            if (isClickInObject(clickX, clickY, objects.bowl)) {
                if (game.hasWater && game.hasPowder) {
                    game.state = GameState.WHISKING;
                    game.message = 'Rotate your mouse in circles to whisk!';
                    game.messageColor = '#f57c00';
                } else {
                    game.message = 'Add powder and water first!';
                    game.messageColor = '#d32f2f';
                }
            }
            break;
    }

    // Check for picking up items when idle
    if (game.state === GameState.IDLE) {
        if (game.hasPowder && !game.hasWater && isClickInObject(clickX, clickY, objects.kettle)) {
            game.state = GameState.HOLDING_KETTLE;
            game.message = 'Click the bowl to pour hot water';
            game.messageColor = '#1976d2';
        } else if (game.hasWater && game.hasPowder && isClickInObject(clickX, clickY, objects.whisk)) {
            game.state = GameState.HOLDING_WHISK;
            game.message = 'Click the bowl to start whisking';
            game.messageColor = '#7b1fa2';
        }
    }
}

// Game loop
function gameLoop() {
    render();
    requestAnimationFrame(gameLoop);
}

// Start game
gameLoop();
