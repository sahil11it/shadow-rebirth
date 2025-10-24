// Shadow Rebirth - base version

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Game state
let gameState = "menu"; // menu | story | arena
let difficulty = "normal";

// Player & enemy
let player, enemy;
let keys = {};
let camera = { x: 0, y: 0 };

// =============== CLASSES ===================
class Fighter {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.width = 50;
    this.height = 100;
    this.speed = 4;
    this.hp = 100;
    this.weapon = 1;
    this.knockback = 0;
  }

  draw() {
    ctx.save();
    ctx.translate(-camera.x, -camera.y);
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.width, this.height);
    ctx.restore();
  }

  move() {
    if (this.knockback !== 0) {
      this.x += this.knockback;
      this.knockback *= 0.9;
      if (Math.abs(this.knockback) < 0.5) this.knockback = 0;
    } else {
      if (keys["a"]) this.x -= this.speed;
      if (keys["d"]) this.x += this.speed;
      if (keys["w"]) this.y -= this.speed;
      if (keys["s"]) this.y += this.speed;
    }
  }

  attack(target) {
    const range = 60 + this.weapon * 10;
    if (
      Math.abs(this.x - target.x) < range &&
      Math.abs(this.y - target.y) < 50
    ) {
      target.hp -= 10 + this.weapon * 2;
      target.knockback = this.x < target.x ? 10 : -10;
    }
  }

  shockwave(target) {
    if (Math.abs(this.x - target.x) < 200) {
      target.knockback = this.x < target.x ? 30 : -30;
    }
  }
}

// =============== GAME LOOP ===================
function initGame(mode) {
  player = new Fighter(200, canvas.height / 2, "#00f");
  enemy = new Fighter(canvas.width - 250, canvas.height / 2, "#f00");
  enemy.speed = mode === "story" ? 3 : difficulty === "hard" ? 5 : 4;
  gameState = mode;
  document.getElementById("menu").style.display = "none";
  canvas.style.display = "block";
  loop();
}

function spawnNextEnemy() {
  enemy = new Fighter(canvas.width - 250 + camera.x, canvas.height / 2, "#f00");
  enemy.speed = difficulty === "hard" ? 5 : 4;
}

function loop() {
  if (gameState === "menu") return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Camera movement
  if (keys["ArrowLeft"]) camera.x -= 5;
  if (keys["ArrowRight"]) camera.x += 5;
  if (keys["ArrowUp"]) camera.y -= 5;
  if (keys["ArrowDown"]) camera.y += 5;

  // Movement
  player.move();

  // Basic AI for enemy
  if (enemy.hp > 0) {
    if (enemy.x > player.x) enemy.x -= enemy.speed;
    if (enemy.x < player.x) enemy.x += enemy.speed;
    if (Math.abs(enemy.x - player.x) < 70) player.hp -= 0.3;
  } else {
    spawnNextEnemy();
  }

  // Draw fighters
  player.draw();
  enemy.draw();

  // HUD
  ctx.fillStyle = "white";
  ctx.fillText(`HP: ${Math.floor(player.hp)}`, 20, 30);
  ctx.fillText(`Enemy HP: ${Math.floor(enemy.hp)}`, canvas.width - 150, 30);
  ctx.fillText(`Weapon: ${player.weapon}`, 20, 60);

  // Death condition
  if (player.hp <= 0) {
    ctx.font = "40px sans-serif";
    ctx.fillText("💀 Sei stato sconfitto 💀", canvas.width / 2 - 150, canvas.height / 2);
    return;
  }

  requestAnimationFrame(loop);
}

// =============== INPUT HANDLERS ===================
window.addEventListener("keydown", (e) => {
  keys[e.key.toLowerCase()] = true;
  if (["1", "2", "3", "4", "5"].includes(e.key)) {
    player.weapon = parseInt(e.key);
  }
});

window.addEventListener("keyup", (e) => (keys[e.key.toLowerCase()] = false));

window.addEventListener("mousedown", (e) => {
  if (e.button === 0) player.attack(enemy);
  if (e.button === 2) player.shockwave(enemy);
});
window.addEventListener("contextmenu", (e) => e.preventDefault());

// =============== MENU HANDLERS ===================
document.getElementById("startStory").onclick = () => {
  difficulty = document.getElementById("difficulty").value;
  initGame("story");
};
document.getElementById("startArena").onclick = () => {
  difficulty = document.getElementById("difficulty").value;
  initGame("arena");
};