const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
canvas.addEventListener("touchstart", function () {
    handleAction();
});

canvas.width = window.innerWidth > 900 ? 800 : window.innerWidth - 20;
canvas.height = 300;

let baseSpeed;
let gameSpeed;
let gravity;
let score;
let gameOver;
let lastColorChange;
let rainbowMode;
let rainbowStartTime;
let obstacleCooldown;

let backgroundColor;
let dinoColor;
let obstacleColor;
let groundColor;

const dino = {
    x: 80,
    y: 220,
    width: 40,
    height: 40,
    velocityY: 0,
    jumping: false
};

let obstacle = {
    x: canvas.width,
    y: 230,
    width: 30,
    height: 30
};

function randomColor() {
    return `hsl(${Math.random() * 360}, 80%, 60%)`;
}

function resetGame() {
    baseSpeed = 6;
    gameSpeed = baseSpeed;
    gravity = 0.8;
    score = 0;
    gameOver = false;
    lastColorChange = 0;
    rainbowMode = false;
    rainbowStartTime = 0;
    obstacleCooldown = 0;

    backgroundColor = "#f4f4f4";
    dinoColor = "black";
    obstacleColor = "green";
    groundColor = "gray";

    document.body.style.background = backgroundColor;

    dino.y = 220;
    dino.velocityY = 0;
    dino.jumping = false;

    obstacle.x = canvas.width;
}

function drawDino() {
    const centerX = dino.x + dino.width / 2;
    const centerY = dino.y + dino.height / 2;
    const radius = dino.width / 2;

    // Círculo naranja
    ctx.fillStyle = "orange";
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fill();

    // Líneas negras del balón
    ctx.strokeStyle = "black";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(centerX - radius, centerY);
    ctx.lineTo(centerX + radius, centerY);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(centerX, centerY - radius);
    ctx.lineTo(centerX, centerY + radius);
    ctx.stroke();
}

    ctx.fillStyle = dinoColor;
    ctx.fillRect(dino.x, dino.y, dino.width, dino.height);


function drawObstacle() {
    ctx.fillStyle = obstacleColor;
    ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
}

function drawGround() {
    ctx.fillStyle = groundColor;
    ctx.fillRect(0, 260, canvas.width, 5);
}

function drawScore() {
    ctx.fillStyle = "black";
    ctx.font = "20px Arial";
    ctx.fillText("Score: " + score, canvas.width - 150, 30);
}

function drawGameOver() {
    ctx.fillStyle = "red";
    ctx.font = "40px Arial";
    ctx.fillText("GAME OVER", canvas.width / 2 - 140, 130);

    ctx.font = "20px Arial";
    ctx.fillStyle = "black";
    ctx.fillText("Press SPACE or TAP to Restart", canvas.width / 2 - 170, 170);
}

function drawFuryMode() {
    ctx.fillStyle = "white";
    ctx.font = "50px Arial";
    ctx.fillText("🔥 FURY MODE 🔥", canvas.width / 2 - 200, 100);
}

function update() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!gameOver) {

        // Activar modo loco cada 100 puntos
        if (score > 0 && score % 100 === 0 && !rainbowMode) {
            rainbowMode = true;
            rainbowStartTime = Date.now();
            gameSpeed *= 1.3; // 30% más rápido
        }

        // Modo loco activo
        if (rainbowMode) {
            backgroundColor = randomColor();
            dinoColor = randomColor();
            obstacleColor = randomColor();
            groundColor = randomColor();
            document.body.style.background = backgroundColor;

            if (Date.now() - rainbowStartTime > 5000) {
                rainbowMode = false;
                gameSpeed = baseSpeed;

                backgroundColor = "#f4f4f4";
                dinoColor = "black";
                obstacleColor = "green";
                groundColor = "gray";
                document.body.style.background = backgroundColor;
            }
        }

        // Física
        dino.velocityY += gravity;
        dino.y += dino.velocityY;

        if (dino.y > 220) {
            dino.y = 220;
            dino.velocityY = 0;
            dino.jumping = false;
        }

        // Movimiento obstáculo
        obstacle.x -= gameSpeed;

        if (obstacle.x < -obstacle.width) {
            obstacleCooldown = Math.random() * 400 + 200;
            obstacle.x = canvas.width + obstacleCooldown;

            score += 10;
            gameSpeed += 0.2;

            // Cambio normal cada 10 (si no está en modo loco)
            if (score % 10 === 0 && score !== lastColorChange && !rainbowMode) {
                backgroundColor = randomColor();
                dinoColor = randomColor();
                obstacleColor = randomColor();
                document.body.style.background = backgroundColor;
                lastColorChange = score;
            }
        }

        // Colisión (solo si NO está en modo loco)
        if (!rainbowMode &&
            dino.x < obstacle.x + obstacle.width &&
            dino.x + dino.width > obstacle.x &&
            dino.y < obstacle.y + obstacle.height &&
            dino.y + dino.height > obstacle.y
        ) {
            gameOver = true;
        }
    }

    drawGround();
    drawDino();
    drawObstacle();
    drawScore();

    if (rainbowMode) {
        drawFuryMode();
    }

    if (gameOver) {
        drawGameOver();
    }

    requestAnimationFrame(update);
}

document.addEventListener("keydown", function (e) {
    if (e.code === "Space") handleAction();
});

canvas.addEventListener("touchstart", function () {
    handleAction();
});

function handleAction() {
    if (gameOver) {
        resetGame();
    } else if (!dino.jumping) {
        dino.velocityY = -15;
        dino.jumping = true;
    }
}

resetGame();
update();
