(function (window) {

  /* ---------- Utilities ---------- */

  function random(min, max) {
    return Math.random() * (max - min) + min;
  }

  function Point(x, y) {
    this.x = x || 0;
    this.y = y || 0;
  }

  Point.prototype.add = function (p) {
    return new Point(this.x + p.x, this.y + p.y);
  };

  /* ---------- Floating Heart Particle ---------- */

  function FloatingHeart(x, y) {
    this.x = x;
    this.y = y;
    this.vx = random(-2, 2);
    this.vy = random(-3, -1);
    this.life = random(60, 120);
    this.maxLife = this.life;
    this.size = random(8, 20);
    this.rotation = random(0, Math.PI * 2);
    this.rotationSpeed = random(-0.05, 0.05);
    // Random pink/red shades
    const colors = ['#ff1493', '#ff69b4', '#ff6b6b', '#e91e63', '#f06292', '#ffb6c1'];
    this.color = colors[Math.floor(random(0, colors.length))];
  }

  FloatingHeart.prototype.drawHeart = function(ctx, x, y, size) {
    ctx.beginPath();
    ctx.moveTo(x, y + size / 4);
    ctx.bezierCurveTo(x, y, x - size / 2, y, x - size / 2, y + size / 4);
    ctx.bezierCurveTo(x - size / 2, y + size / 2, x, y + size * 0.75, x, y + size);
    ctx.bezierCurveTo(x, y + size * 0.75, x + size / 2, y + size / 2, x + size / 2, y + size / 4);
    ctx.bezierCurveTo(x + size / 2, y, x, y, x, y + size / 4);
    ctx.closePath();
  };

  FloatingHeart.prototype.update = function (ctx) {
    const alpha = this.life / this.maxLife;
    
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = this.color;
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 10;
    
    this.drawHeart(ctx, 0, 0, this.size);
    ctx.fill();
    ctx.restore();

    this.x += this.vx;
    this.y += this.vy;
    this.rotation += this.rotationSpeed;
    this.vy += 0.02; // slight gravity
    this.life--;
  };

  /* ---------- Rose Petal ---------- */

  function RosePetal(width, height) {
    this.x = random(0, width);
    this.y = random(-50, -10);
    this.size = random(8, 18);
    this.speedY = random(1, 3);
    this.speedX = random(-1, 1);
    this.rotation = random(0, Math.PI * 2);
    this.rotationSpeed = random(-0.03, 0.03);
    this.opacity = random(0.4, 0.8);
    this.width = width;
    this.height = height;
    const colors = ['#ff6b6b', '#ff1493', '#e91e63', '#c71585', '#db7093'];
    this.color = colors[Math.floor(random(0, colors.length))];
  }

  RosePetal.prototype.update = function(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);
    ctx.globalAlpha = this.opacity;
    ctx.fillStyle = this.color;
    
    // Draw petal shape
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(this.size/2, -this.size/2, this.size, 0, 0, this.size);
    ctx.bezierCurveTo(-this.size, 0, -this.size/2, -this.size/2, 0, 0);
    ctx.fill();
    ctx.restore();

    this.y += this.speedY;
    this.x += this.speedX + Math.sin(this.y * 0.02) * 0.5;
    this.rotation += this.rotationSpeed;

    return this.y < this.height + 50;
  };

  /* ---------- Valentine Heart (replaces Tree) ---------- */

  function Tree(canvas, width, height, opt) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.width = width;
    this.height = height;

    this.hearts = [];
    this.petals = [];
    this.frame = 0;
    this.pulsePhase = 0;

    this.drawHeart();
  }

  /* ---------- Draw Main Heart ---------- */

  Tree.prototype.drawHeart = function () {
    const ctx = this.ctx;
    // Position heart - center on mobile, right side on desktop
    const isMobile = this.width < 768;
    const centerX = isMobile ? this.width * 0.5 : this.width * 0.65;
    const centerY = isMobile ? this.height * 0.35 : this.height * 0.5;
    
    // Pulsing effect
    const pulse = 1 + Math.sin(this.pulsePhase) * 0.04;
    const baseSize = Math.min(this.width, this.height) * 0.28;
    const size = baseSize * pulse;

    // Draw outer glow layers
    for (let i = 3; i > 0; i--) {
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.globalAlpha = 0.1 / i;
      ctx.fillStyle = '#ff1493';
      this.drawHeartShape(ctx, size + i * 30);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(centerX, centerY);
    
    // Outer glow
    ctx.shadowColor = '#ff1493';
    ctx.shadowBlur = 80;
    
    // Create gradient
    const gradient = ctx.createRadialGradient(0, size * 0.3, 0, 0, size * 0.3, size * 1.5);
    gradient.addColorStop(0, '#ff8fab');
    gradient.addColorStop(0.3, '#ff6b8a');
    gradient.addColorStop(0.6, '#ff1493');
    gradient.addColorStop(1, '#c71585');
    
    ctx.fillStyle = gradient;
    this.drawHeartShape(ctx, size);
    ctx.fill();
    
    // Inner highlight
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.beginPath();
    ctx.ellipse(-size * 0.3, size * 0.2, size * 0.2, size * 0.3, -0.5, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
  };

  Tree.prototype.drawHeartShape = function(ctx, size) {
    ctx.beginPath();
    ctx.moveTo(0, size * 0.3);
    ctx.bezierCurveTo(0, 0, -size, 0, -size, size * 0.4);
    ctx.bezierCurveTo(-size, size * 0.8, 0, size * 1.1, 0, size * 1.4);
    ctx.bezierCurveTo(0, size * 1.1, size, size * 0.8, size, size * 0.4);
    ctx.bezierCurveTo(size, 0, 0, 0, 0, size * 0.3);
    ctx.closePath();
  };

  /* ---------- Floating Heart System ---------- */

  Tree.prototype.emitStar = function () {
    // Emit hearts from around the main heart
    const isMobile = this.width < 768;
    const heartX = isMobile ? this.width * 0.5 : this.width * 0.65;
    const heartY = isMobile ? this.height * 0.35 : this.height * 0.5;
    
    const angle = random(0, Math.PI * 2);
    const baseSize = Math.min(this.width, this.height) * 0.28;
    const distance = baseSize * 0.8 + random(0, 80);
    const x = heartX + Math.cos(angle) * distance;
    const y = heartY + Math.sin(angle) * distance;
    this.hearts.push(new FloatingHeart(x, y));
  };

  Tree.prototype.emitPetal = function() {
    if (this.petals.length < 50) {
      this.petals.push(new RosePetal(this.width, this.height));
    }
  };

  Tree.prototype.updateStars = function () {
    const ctx = this.ctx;

    for (let i = this.hearts.length - 1; i >= 0; i--) {
      const h = this.hearts[i];
      h.update(ctx);
      if (h.life <= 0) {
        this.hearts.splice(i, 1);
      }
    }
  };

  /* ---------- Draw Background Stars ---------- */

  Tree.prototype.drawStars = function() {
    const ctx = this.ctx;
    
    // Draw twinkling stars
    const starCount = Math.floor(this.width * this.height / 8000);
    for (let i = 0; i < starCount; i++) {
      const x = (i * 137.5 + i * 17) % this.width;
      const y = (i * 73.7 + i * 23) % this.height;
      const twinkle = 0.2 + Math.sin(this.frame * 0.03 + i * 0.5) * 0.4;
      
      ctx.fillStyle = `rgba(255, 220, 255, ${twinkle})`;
      ctx.beginPath();
      ctx.arc(x, y, 1 + Math.sin(this.frame * 0.02 + i) * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  Tree.prototype.updatePetals = function() {
    const ctx = this.ctx;
    for (let i = this.petals.length - 1; i >= 0; i--) {
      if (!this.petals[i].update(ctx)) {
        this.petals.splice(i, 1);
      }
    }
  };

  /* ---------- Main Animation Loop ---------- */

  Tree.prototype.update = function () {
    this.frame++;
    this.pulsePhase += 0.06;

    // Clear to romantic dark background with gradient
    const ctx = this.ctx;
    const isMobile = this.width < 768;
    const gradientX = isMobile ? this.width * 0.5 : this.width * 0.65;
    const gradientY = isMobile ? this.height * 0.35 : this.height * 0.5;
    const gradient = ctx.createRadialGradient(
      gradientX, gradientY, 0,
      gradientX, gradientY, this.width * 0.8
    );
    gradient.addColorStop(0, '#2d1020');
    gradient.addColorStop(0.4, '#1a0a14');
    gradient.addColorStop(1, '#0d0509');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.width, this.height);

    // Draw twinkling stars
    this.drawStars();

    // Emit and update falling petals
    if (this.frame % 15 === 0) {
      this.emitPetal();
    }
    this.updatePetals();

    // Draw the main heart
    this.drawHeart();

    // Emit floating hearts occasionally
    if (this.frame % 12 === 0) {
      this.emitStar();
    }

    // Update and draw floating hearts
    this.updateStars();
  };

  /* ---------- Expose ---------- */

  window.Point = Point;
  window.Tree = Tree;

})(window);
