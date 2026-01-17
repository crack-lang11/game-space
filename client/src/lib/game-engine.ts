import { playSound } from "./audio";

// Types
export interface GameState {
  player: {
    x: number; y: number; radius: number;
    health: number; maxHealth: number;
    color: string; speed: number;
    shotsFired: number; hitsLanded: number;
    lastMoveTime: number; isCamping: boolean;
  };
  ai: {
    x: number; y: number; radius: number;
    health: number; maxHealth: number;
    color: string;
    speed: number; baseSpeed: number;
    lastShot: number; shotDelay: number; baseShotDelay: number;
    bulletSpeed: number; baseBulletSpeed: number;
    level: number; burstMode: boolean; burstTimer: number;
  };
  playerBullets: Bullet[];
  aiBullets: Bullet[];
  particles: Particle[];
  stars: Star[];
  keys: Record<string, boolean>;
  isGameOver: boolean;
  mobileInput: {
    moveX: number;
    moveY: number;
    isShooting: boolean;
  };
}

interface Bullet {
  x: number; y: number; vx: number; vy: number;
  radius: number; gravity?: number;
}

interface Particle {
  x: number; y: number; vx: number; vy: number;
  life: number; color: string; size: number;
}

interface Star {
  x: number; y: number; size: number; speed: number;
}

type UIUpdateCallback = (state: GameState) => void;
type GameOverCallback = (result: 'VICTORY' | 'DEFEAT', stats: { health: number, level: number }) => void;

export class GameEngine {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  width: number = 0;
  height: number = 0;
  animationFrame: number = 0;
  startTime: number = 0;
  onUIUpdate: UIUpdateCallback;
  onGameOver: GameOverCallback;

  state: GameState;

  constructor(
    canvas: HTMLCanvasElement, 
    onUIUpdate: UIUpdateCallback,
    onGameOver: GameOverCallback
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.onUIUpdate = onUIUpdate;
    this.onGameOver = onGameOver;
    
    // Initial State
    this.state = this.getInitialState();
    
    this.resize();
    window.addEventListener('resize', this.resize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
  }

  private getInitialState(): GameState {
    return {
      player: {
        x: 0, y: 0, radius: 20,
        health: 300, maxHealth: 300,
        color: '#3b82f6', speed: 6,
        shotsFired: 0, hitsLanded: 0,
        lastMoveTime: 0, isCamping: false
      },
      ai: {
        x: 0, y: 0, radius: 25,
        health: 300, maxHealth: 300,
        color: '#dc2626',
        speed: 3.5, baseSpeed: 3.5,
        lastShot: 0, shotDelay: 1200, baseShotDelay: 1200,
        bulletSpeed: 9, baseBulletSpeed: 9,
        level: 1, burstMode: false, burstTimer: 0
      },
      playerBullets: [],
      aiBullets: [],
      particles: [],
      stars: [],
      keys: {},
      isGameOver: false,
      mobileInput: {
        moveX: 0,
        moveY: 0,
        isShooting: false,
      },
    };
  }

  resize = () => {
    this.width = this.canvas.width = window.innerWidth;
    this.height = this.canvas.height = window.innerHeight;
    
    // If resetting or first init, position entities
    if (this.state.stars.length === 0) {
       this.createStars();
       this.state.player.x = this.width * 0.15;
       this.state.player.y = this.height / 2;
       this.state.ai.x = this.width * 0.85;
       this.state.ai.y = this.height / 2;
    }
  }

  createStars() {
    this.state.stars = [];
    for (let i = 0; i < 200; i++) {
        this.state.stars.push({
            x: Math.random() * this.width,
            y: Math.random() * this.height,
            size: Math.random() * 2,
            speed: Math.random() * 0.5 + 0.1
        });
    }
  }

  createExplosion(x: number, y: number, color: string, size = 1) {
    for (let i = 0; i < 8 * size; i++) {
        this.state.particles.push({
            x, y,
            vx: (Math.random() - 0.5) * 8,
            vy: (Math.random() - 0.5) * 8,
            life: 1.0,
            color,
            size: Math.random() * 2 + 1
        });
    }
  }

  start() {
    this.state = this.getInitialState();
    this.createStars();
    this.state.player.x = this.width * 0.15;
    this.state.player.y = this.height / 2;
    this.state.ai.x = this.width * 0.85;
    this.state.ai.y = this.height / 2;
    this.startTime = Date.now();
    this.loop();
  }

  stop() {
    cancelAnimationFrame(this.animationFrame);
    window.removeEventListener('resize', this.resize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
  }

  handleKeyDown = (e: KeyboardEvent) => {
    if (['PageUp', 'PageDown', ' '].includes(e.key)) e.preventDefault();
    this.state.keys[e.key] = true;
    if (e.code === 'Space') this.playerShoot();
  }

  handleKeyUp = (e: KeyboardEvent) => {
    this.state.keys[e.key] = false;
  }

  playerShoot() {
    if (this.state.isGameOver) return;
    
    // Throttle shooting for mobile/burst input
    const now = Date.now();
    if (this.state.mobileInput.isShooting && now - (this.state.player as any).lastShotTime < 200) {
      return;
    }
    (this.state.player as any).lastShotTime = now;

    playSound('playerFire');
    this.state.player.shotsFired++;
    this.state.playerBullets.push({
      x: this.state.player.x + 25,
      y: this.state.player.y,
      vx: 14, vy: 0, radius: 5
    });
  }

  aiShoot() {
    const now = Date.now();
    const { ai, player } = this.state;
    
    // Random burst mode
    if (!ai.burstMode && Math.random() < 0.01) {
        ai.burstMode = true;
        ai.burstTimer = now + 1500;
    }
    if (ai.burstMode && now > ai.burstTimer) {
        ai.burstMode = false;
    }

    const currentDelay = ai.burstMode ? 150 : ai.shotDelay;

    if (now - ai.lastShot > currentDelay) {
        const dx = player.x - ai.x;
        const dy = player.y - ai.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        
        let vx, vy, gravity = 0;

        if (player.isCamping) {
            vx = -10;
            const travelTime = Math.abs(dx / vx);
            vy = (dy / travelTime) - (0.5 * 0.25 * travelTime);
            gravity = 0.25;
        } else {
            vx = (dx / dist) * ai.bulletSpeed;
            vy = (dy / dist) * ai.bulletSpeed;
        }

        playSound('aiFire');
        this.state.aiBullets.push({
            x: ai.x - 30, y: ai.y,
            vx, vy, gravity, radius: 10
        });
        ai.lastShot = now;
    }
  }

  update() {
    if (this.state.isGameOver) return;
    const now = Date.now();
    const playTimeSeconds = (now - this.startTime) / 1000;
    
    // Level scaling - more aggressive
    this.state.ai.level = Math.floor(playTimeSeconds / 10) + 1;
    this.state.ai.shotDelay = Math.max(200, this.state.ai.baseShotDelay - (this.state.ai.level * 85));
    this.state.ai.bulletSpeed = this.state.ai.baseBulletSpeed + (this.state.ai.level * 1.2);
    this.state.ai.speed = this.state.ai.baseSpeed + (this.state.ai.level * 0.5);

    // Player Movement
    let moved = false;
    const speed = this.state.player.speed;
    const keys = this.state.keys;
    const mobile = this.state.mobileInput;
    
    // Keyboard input
    if (keys['ArrowUp'] || keys['w']) { this.state.player.y -= speed; moved = true; }
    if (keys['ArrowDown'] || keys['s']) { this.state.player.y += speed; moved = true; }
    if (keys['ArrowLeft'] || keys['a']) { this.state.player.x -= speed; moved = true; }
    if (keys['ArrowRight'] || keys['d']) { this.state.player.x += speed; moved = true; }

    // Mobile input (Joystick)
    if (Math.abs(mobile.moveX) > 0.1 || Math.abs(mobile.moveY) > 0.1) {
      this.state.player.x += mobile.moveX * speed;
      this.state.player.y += mobile.moveY * speed;
      moved = true;
    }

    if (mobile.isShooting) {
      this.playerShoot();
    }

    if (moved) this.state.player.lastMoveTime = now;
    this.state.player.isCamping = (now - this.state.player.lastMoveTime > 1500);

    // Clamp Player
    this.state.player.x = Math.max(this.state.player.radius, Math.min(this.width * 0.45, this.state.player.x));
    this.state.player.y = Math.max(this.state.player.radius, Math.min(this.height - this.state.player.radius, this.state.player.y));

    // AI Movement
    const dy = this.state.player.y - this.state.ai.y;
    this.state.ai.y += Math.sign(dy) * Math.min(Math.abs(dy), this.state.ai.speed);
    this.state.ai.x = (this.width * 0.85) + Math.sin(now / 1500) * 40;

    this.aiShoot();

    // Collisions
    // Bullet vs Bullet
    for (let i = this.state.playerBullets.length - 1; i >= 0; i--) {
        for (let j = this.state.aiBullets.length - 1; j >= 0; j--) {
            const pb = this.state.playerBullets[i];
            const ab = this.state.aiBullets[j];
            if (Math.hypot(pb.x - ab.x, pb.y - ab.y) < pb.radius + ab.radius) {
                this.createExplosion(pb.x, pb.y, '#ffffff', 0.5);
                this.state.playerBullets.splice(i, 1);
                this.state.aiBullets.splice(j, 1);
                break; // Break inner loop
            }
        }
    }

    // Player Bullets vs AI
    this.state.playerBullets.forEach((b, i) => {
        b.x += b.vx;
        if (Math.hypot(b.x - this.state.ai.x, b.y - this.state.ai.y) < this.state.ai.radius + 10) {
            playSound('aiHit');
            this.state.ai.health -= 2;
            this.state.player.hitsLanded++;
            this.createExplosion(b.x, b.y, '#f87171', 1.5);
            this.state.playerBullets.splice(i, 1);
            this.checkGameOver();
        }
    });

    // AI Bullets vs Player
    this.state.aiBullets.forEach((b, i) => {
        b.x += b.vx;
        if (b.gravity) b.vy += b.gravity;
        b.y += b.vy;
        if (Math.hypot(b.x - this.state.player.x, b.y - this.state.player.y) < this.state.player.radius + 10) {
            playSound('playerHit');
            this.state.player.health -= 2;
            this.createExplosion(b.x, b.y, '#60a5fa', 1.5);
            this.state.aiBullets.splice(i, 1);
            this.checkGameOver();
        }
    });

    // Cleanup
    this.state.playerBullets = this.state.playerBullets.filter(b => b.x < this.width);
    this.state.aiBullets = this.state.aiBullets.filter(b => b.x > 0 && b.y > 0 && b.y < this.height);
    
    // Particles
    this.state.particles.forEach((p, i) => { 
      p.x += p.vx; p.y += p.vy; p.life -= 0.025; 
      if (p.life <= 0) this.state.particles.splice(i, 1); 
    });
    
    // Stars
    this.state.stars.forEach(s => { 
      s.x -= s.speed; 
      if (s.x < 0) s.x = this.width; 
    });

    // Notify React UI
    if (this.animationFrame % 5 === 0) { // Limit React updates slightly
      this.onUIUpdate({ ...this.state });
    }
  }

  checkGameOver() {
    if (this.state.player.health <= 0) {
      this.state.isGameOver = true;
      playSound('gameOver');
      this.onGameOver('DEFEAT', { health: 0, level: this.state.ai.level });
    } else if (this.state.ai.health <= 0) {
      this.state.isGameOver = true;
      playSound('gameOver');
      this.onGameOver('VICTORY', { health: this.state.player.health, level: this.state.ai.level });
    }
  }

  draw() {
    const ctx = this.ctx;
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, this.width, this.height);

    // Stars
    ctx.fillStyle = 'white';
    this.state.stars.forEach(s => { 
      ctx.globalAlpha = s.speed; 
      ctx.fillRect(s.x, s.y, s.size, s.size); 
    });
    ctx.globalAlpha = 1;

    // Player (Blue Humanoid)
    ctx.save();
    ctx.translate(this.state.player.x, this.state.player.y);
    ctx.fillStyle = this.state.player.color;
    ctx.shadowBlur = 15; ctx.shadowColor = this.state.player.color;
    ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill();
    // Eyes
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-7, -5, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(7, -5, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // AI (Red Robot)
    ctx.save();
    ctx.translate(this.state.ai.x, this.state.ai.y);
    ctx.fillStyle = this.state.ai.color;
    ctx.shadowBlur = this.state.ai.burstMode ? 40 : 20; 
    ctx.shadowColor = this.state.ai.color;
    ctx.fillRect(-18, -20, 36, 40);
    // Eyes
    ctx.fillStyle = '#ffff00';
    ctx.fillRect(-12, -12, 8, 8);
    ctx.fillRect(4, -12, 8, 8);
    ctx.restore();

    // Bullets
    ctx.shadowBlur = 10; ctx.shadowColor = '#60a5fa'; ctx.fillStyle = '#60a5fa';
    this.state.playerBullets.forEach(b => ctx.fillRect(b.x - 9, b.y - 2, 18, 4));

    ctx.shadowBlur = 0; ctx.fillStyle = '#fca5a5'; ctx.font = 'bold 18px monospace'; ctx.textAlign = 'center';
    this.state.aiBullets.forEach(b => ctx.fillText(Math.random() > 0.5 ? "1" : "0", b.x, b.y + 6));

    // Particles
    this.state.particles.forEach(p => { 
      ctx.globalAlpha = p.life; 
      ctx.fillStyle = p.color; 
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill(); 
    });
    ctx.globalAlpha = 1;
  }

  loop = () => {
    this.update();
    this.draw();
    if (!this.state.isGameOver) {
      this.animationFrame = requestAnimationFrame(this.loop);
    }
  }
}
