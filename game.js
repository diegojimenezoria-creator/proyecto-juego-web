const weaponForms = [
  { name: 'Acero', element: 'steel', style: 'single', color: '#c5d8e2' },
  { name: 'Llama', element: 'fire', style: 'flame', color: '#ff874f' },
  { name: 'Escarcha', element: 'ice', style: 'crystal', color: '#76d8e8' },
  { name: 'Hojas gemelas', element: 'arcane', style: 'dual', color: '#c49aff' },
  { name: 'Tormenta', element: 'lightning', style: 'lightning', color: '#ffe27b' },
  { name: 'Luna creciente', element: 'ice', style: 'crescent', color: '#b2c5ff' },
  { name: 'Espina verde', element: 'arcane', style: 'thorn', color: '#8ac77e' },
  { name: 'Filo solar', element: 'fire', style: 'sun', color: '#ffd36e' },
  { name: 'Hoja rúnica', element: 'lightning', style: 'rune', color: '#73dbe3' }
];

const armorPalettes = [
  { armor: '#738ba4', shield: '#5d718d', accent: '#c5d8e2' },
  { armor: '#7dc6d1', shield: '#408d9b', accent: '#d8fff2' },
  { armor: '#ead071', shield: '#a66f47', accent: '#fff0a8' },
  { armor: '#f08252', shield: '#823e4d', accent: '#ffd08a' }
];

const enemySpriteDimensions = {
  slime: { width: 18, height: 22 },
  wolf: { width: 22, height: 23 },
  bat: { width: 22, height: 20 },
  skeleton: { width: 23, height: 23 },
  golem: { width: 24, height: 24 },
  wraith: { width: 22, height: 20 },
  thornBoar: { width: 29, height: 24 },
  mossTroll: { width: 31, height: 31 },
  crystalGolem: { width: 29, height: 29 },
  darkKnight: { width: 25, height: 25 },
  drake: { width: 34, height: 24 },
  ogre: { width: 26, height: 26 },
  hydra: { width: 34, height: 34 },
  fireGiant: { width: 34, height: 34 },
  ashPhoenix: { width: 30, height: 27 },
  sporeWasp: { width: 24, height: 20 },
  thornEnt: { width: 30, height: 32 },
  obsidianGargoyle: { width: 31, height: 28 },
  mausoleumKnight: { width: 28, height: 31 },
  emberScorpion: { width: 31, height: 27 },
  magmaSalamander: { width: 34, height: 25 },
  forestGuardian: { width: 32, height: 35 },
  stoneGuardian: { width: 32, height: 35 },
  dragon: { width: 35, height: 35 }
};

class Player {
  constructor(characterClass = 'knight') {
    this.characterClass = characterClass;
    this.x = 34;
    this.y = 126;
    this.width = 14;
    this.height = 23;
    this.speed = 74;
    this.jumpSpeed = 112;
    this.velocityY = 0;
    this.onGround = true;
    this.facing = 1;
    this.health = 100;
    this.maxHealth = 100;
    this.gold = 0;
    this.swordLevel = 1;
    this.armorLevel = 1;
    this.swordGrowth = 0;
    this.attackTime = 0;
    this.invulnerableTime = 0;
    this.animationTime = 0;
    this.isBlocking = false;
    this.wasLastHitBlocked = false;
  }

  get weaponForm() {
    return weaponForms[(this.swordLevel - 1) % weaponForms.length];
  }

  get armorPalette() {
    return armorPalettes[Math.min(this.armorLevel - 1, armorPalettes.length - 1)];
  }

  get swordLength() {
    return Math.min(12 + (this.swordLevel - 1) * 2 + Math.floor(this.swordGrowth / 2), 28);
  }

  get damage() {
    return 12 + (this.swordLevel - 1) * 7 + Math.floor(this.swordGrowth / 2);
  }

  get swordCost() {
    return Math.floor(12 * Math.pow(1.55, this.swordLevel - 1));
  }

  get armorCost() {
    return Math.floor(15 * Math.pow(1.5, this.armorLevel - 1));
  }

  update(delta, input, groundY) {
    this.animationTime += delta;
    this.isBlocking = input.has('block');
    const horizontal = Number(input.has('right')) - Number(input.has('left'));
    if (horizontal !== 0) {
      this.x += horizontal * this.speed * delta;
      this.facing = horizontal;
    }

    this.x = Math.max(8, Math.min(298 - this.width, this.x));
    if (input.has('jump') && this.onGround) {
      this.velocityY = -this.jumpSpeed;
      this.onGround = false;
    }

    this.velocityY += 260 * delta;
    this.y += this.velocityY * delta;
    if (this.y + this.height >= groundY) {
      this.y = groundY - this.height;
      this.velocityY = 0;
      this.onGround = true;
    }

    this.attackTime = Math.max(0, this.attackTime - delta);
    this.invulnerableTime = Math.max(0, this.invulnerableTime - delta);
  }

  takeDamage(amount, sourceDirection = 0) {
    this.wasLastHitBlocked = false;
    if (this.invulnerableTime > 0) return 0;
    const defense = this.characterClass === 'knight'
      ? Math.min((this.armorLevel - 1) * 0.15, 0.7)
      : Math.min((this.armorLevel - 1) * 0.12, 0.6);
    this.wasLastHitBlocked = this.isBlocking && sourceDirection === this.facing;
    const blockMultiplier = this.wasLastHitBlocked
      ? (this.characterClass === 'mage' ? 30 / 100 : 15 / 100)
      : 1;
    const damageTaken = Math.max(1, Math.ceil(amount * (1 - defense) * blockMultiplier));
    this.health = Math.max(0, this.health - damageTaken);
    this.invulnerableTime = 0.85;
    return damageTaken;
  }

  improveSword() {
    if (this.gold < this.swordCost) return false;
    this.gold -= this.swordCost;
    this.swordLevel += 1;
    return true;
  }

  improveArmor() {
    if (this.gold < this.armorCost) return false;
    this.gold -= this.armorCost;
    this.armorLevel += 1;
    this.maxHealth += 20;
    this.health = Math.min(this.maxHealth, this.health + 20);
    return true;
  }

  heal(amount) {
    const healed = Math.min(amount, this.maxHealth - this.health);
    this.health += healed;
    return healed;
  }

  buyPotion() {
    if (this.gold < 8 || this.health === this.maxHealth) return false;
    this.gold -= 8;
    this.health = Math.min(this.maxHealth, this.health + 25);
    return true;
  }

  draw(context, groundY) {
    const x = Math.round(this.x);
    const y = Math.round(this.y);
    const flicker = this.invulnerableTime > 0 && Math.floor(this.invulnerableTime * 15) % 2 === 0;

    context.fillStyle = 'rgba(7, 9, 15, .55)';
    context.fillRect(x - 3, groundY - 2, 20, 3);
    if (flicker) return;

    const armor = this.armorPalette.armor;
    if (this.characterClass === 'mage') {
      this.drawMage(context, x, y, armor);
      return;
    }

    context.fillStyle = '#29364b';
    context.fillRect(x + 2, y + 10, 10, 8);
    context.fillStyle = this.armorLevel > 2 ? '#f0b765' : '#a34d58';
    context.fillRect(x + 1, y + 12, 4, 8);
    context.fillStyle = '#667eae';
    context.fillRect(x + 3, y + 10, 9, 7);
    context.fillStyle = armor;
    context.fillRect(x + 4, y + 10, 7, 5);
    context.fillStyle = '#d2ad79';
    context.fillRect(x + 6, y + 5, 6, 5);
    context.fillStyle = '#c4d2df';
    context.fillRect(x + 4, y + 2, 10, 5);
    context.fillRect(x + 2, y + 4, 3, 3);
    context.fillStyle = '#5c6e8d';
    context.fillRect(x + 10, y + 5, 4, 2);
    context.fillStyle = '#edf1e9';
    context.fillRect(x + 8, y + 7, 2, 1);
    context.fillStyle = '#414b67';
    context.fillRect(x + 3, y + 18, 4, 5);
    context.fillRect(x + 9, y + 18, 4, 5);
    context.fillStyle = '#c3b39a';
    context.fillRect(x + 2, y + 22, 5, 2);
    context.fillRect(x + 9, y + 22, 5, 2);

    if (this.isBlocking) {
      this.drawBlockEffect(context, x, y);
    } else {
      this.drawShield(context, x, y, false);
      this.drawKnightWeapon(context, x, y);
    }
  }

  drawShield(context, x, y, raised) {
    const tier = Math.min(this.armorLevel - 1, 3);
    const palette = this.armorPalette;
    const width = (raised ? 7 : 5) + Math.min(tier, 2);
    const height = raised ? 12 + tier : 7 + Math.floor(tier / 2);
    let shieldX;
    if (raised) {
      shieldX = this.facing > 0 ? x + 12 : x - width + 2;
    } else {
      shieldX = this.facing > 0 ? x - 3 : x + 12;
    }
    const shieldY = raised ? y + 8 - Math.floor(tier / 2) : y + 11;

    context.fillStyle = '#342d48';
    context.fillRect(shieldX, shieldY, width, height);
    context.fillStyle = palette.shield;
    context.fillRect(shieldX + 1, shieldY + 1, width - 2, height - 2);
    context.fillStyle = palette.accent;
    if (tier === 0) {
      context.fillRect(shieldX + Math.floor(width / 2), shieldY + 2, 1, height - 4);
    } else if (tier === 1) {
      context.fillRect(shieldX + 1, shieldY + Math.floor(height / 2), width - 2, 2);
      context.fillRect(shieldX + Math.floor(width / 2), shieldY + 2, 2, height - 4);
    } else if (tier === 2) {
      context.fillRect(shieldX + 2, shieldY + 2, width - 4, 2);
      context.fillRect(shieldX + 1, shieldY + 4, width - 2, 2);
      context.fillRect(shieldX + 2, shieldY + 6, width - 4, 2);
    } else {
      context.fillRect(shieldX + 2, shieldY + 2, width - 4, 2);
      context.fillRect(shieldX + 1, shieldY + 5, 2, height - 7);
      context.fillRect(shieldX + width - 3, shieldY + 5, 2, height - 7);
    }
  }

  drawBlockEffect(context, x, y) {
    const frontX = this.facing > 0 ? x + 12 : x - 7;
    if (this.characterClass === 'mage') {
      context.fillStyle = 'rgba(95, 209, 235, .28)';
      context.fillRect(frontX, y + 3, 7, 17);
      context.fillStyle = '#7ce4f2';
      context.fillRect(frontX + (this.facing > 0 ? 3 : 1), y + 4, 3, 15);
      context.fillStyle = '#dbfcff';
      context.fillRect(frontX + (this.facing > 0 ? 1 : 5), y + 7, 2, 2);
      context.fillRect(frontX + (this.facing > 0 ? 1 : 5), y + 15, 2, 2);
      return;
    }

    this.drawShield(context, x, y, true);
  }

  drawKnightWeapon(context, x, y) {
    const form = this.weaponForm;
    const swordY = y + 12;
    const extension = this.attackTime > 0 ? 8 : 0;
    const length = this.swordLength + extension;
    const swordStart = this.facing > 0 ? x + 13 : x - length;
    const drawBlade = (bladeY, bladeLength, color) => {
      const start = this.facing > 0 ? x + 13 : x - bladeLength;
      context.fillStyle = '#44364a';
      context.fillRect(start, bladeY - 1, bladeLength, 4);
      context.fillStyle = color;
      context.fillRect(start + 1, bladeY, bladeLength - 2, 2);
      context.fillStyle = '#fff3d4';
      context.fillRect(start + 2, bladeY, Math.max(1, bladeLength - 4), 1);
      return start;
    };
    const effectX = (offset) => this.facing > 0
      ? swordStart + offset
      : swordStart + length - offset - 2;

    context.fillStyle = '#82583f';
    context.fillRect(this.facing > 0 ? swordStart - 2 : swordStart + length, swordY, 3, 3);
    drawBlade(swordY, length, form.color);

    if (form.style === 'dual') {
      drawBlade(swordY + 5, Math.max(6, length - 3), '#f3d9ff');
    } else if (form.style === 'crystal') {
      context.fillStyle = '#d7fbff';
      for (let offset = 3; offset < length - 2; offset += 5) {
        const spikeX = effectX(offset);
        context.fillRect(spikeX, swordY - 2, 2, 2);
        context.fillRect(spikeX, swordY + 2, 2, 2);
      }
    } else if (form.style === 'lightning') {
      context.fillStyle = '#fff5a8';
      context.fillRect(effectX(3), swordY - 3, 2, 2);
      context.fillRect(effectX(6), swordY + 3, 2, 2);
      context.fillRect(effectX(9), swordY - 3, 2, 2);
    } else if (form.style === 'flame') {
      const flicker = Math.floor(this.animationTime * 18) % 2;
      context.fillStyle = '#ffcb68';
      context.fillRect(effectX(3), swordY - 3 - flicker, 2, 2);
      context.fillRect(effectX(Math.max(3, length - 5)), swordY + 3 + flicker, 2, 2);
    } else if (form.style === 'crescent') {
      const tipX = effectX(length - 4);
      context.fillStyle = '#f3edff';
      context.fillRect(tipX, swordY - 3, 2, 2);
      context.fillRect(tipX + 2, swordY - 1, 2, 2);
      context.fillRect(tipX, swordY + 2, 2, 2);
    } else if (form.style === 'thorn') {
      context.fillStyle = '#d8f6aa';
      for (let offset = 4; offset < length - 2; offset += 5) {
        const thornX = effectX(offset);
        context.fillRect(thornX, swordY - 3, 2, 2);
        context.fillRect(thornX + 2, swordY + 2, 2, 2);
      }
    } else if (form.style === 'sun') {
      context.fillStyle = '#fff0a8';
      context.fillRect(effectX(2), swordY - 3, 2, 2);
      context.fillRect(effectX(5), swordY + 2, 2, 2);
      context.fillRect(effectX(8), swordY - 3, 2, 2);
      context.fillStyle = '#ff9e59';
      context.fillRect(effectX(length - 4), swordY - 1, 3, 2);
    } else if (form.style === 'rune') {
      context.fillStyle = '#e0ffff';
      for (let offset = 3; offset < length - 2; offset += 4) {
        const runeX = effectX(offset);
        context.fillRect(runeX, swordY - 1, 1, 3);
        context.fillRect(runeX + 2, swordY, 1, 1);
      }
    }
  }

  drawMage(context, x, y, robeTrim) {
    const robe = '#514b83';
    const facingOffset = this.facing > 0 ? 0 : -2;
    context.fillStyle = '#332d55';
    context.fillRect(x + 2, y + 10, 11, 10);
    context.fillStyle = robe;
    context.fillRect(x + 3, y + 9, 9, 10);
    context.fillRect(x + 1, y + 15, 13, 5);
    context.fillStyle = robeTrim;
    context.fillRect(x + 4, y + 13, 7, 2);
    context.fillStyle = '#e5c7a2';
    context.fillRect(x + 6, y + 5, 6, 5);
    context.fillStyle = '#302a4b';
    context.fillRect(x + 3, y + 3, 11, 4);
    context.fillRect(x + 6, y, 7, 4);
    context.fillStyle = '#f2d89a';
    context.fillRect(x + (this.facing > 0 ? 10 : 5), y + 7, 2, 1);
    context.fillStyle = '#44364a';
    context.fillRect(x + 3, y + 19, 4, 4);
    context.fillRect(x + 9, y + 19, 4, 4);
    context.fillStyle = '#c3b39a';
    context.fillRect(x + 2, y + 22, 5, 2);
    context.fillRect(x + 9, y + 22, 5, 2);

    const staffX = this.facing > 0 ? x + 14 : x - 2;
    context.fillStyle = '#8b634d';
    context.fillRect(staffX + facingOffset, y + 7, 2, 17);
    context.fillStyle = this.weaponForm.color;
    context.fillRect(staffX + facingOffset - 1, y + 4, 4, 4);
    context.fillStyle = '#fff2bf';
    context.fillRect(staffX + facingOffset, y + 5, 2, 2);
    if (this.isBlocking) this.drawBlockEffect(context, x, y);
  }
}

class Enemy {
  constructor({
    name,
    type,
    health,
    damage,
    reward,
    speed,
    attackInterval,
    attackStyle = 'melee',
    specialAttack = null,
    specialInterval = 5.5,
    isBoss = false,
    size = 1
  }) {
    this.name = name;
    this.type = type;
    this.maxHealth = health;
    this.health = health;
    this.damage = damage;
    this.reward = reward;
    this.speed = speed;
    this.attackInterval = attackInterval;
    this.attackStyle = attackStyle;
    this.specialAttack = specialAttack;
    this.specialInterval = specialInterval;
    this.specialTimer = 0;
    this.rangedAttackInterval = Math.max(2.6, attackInterval * 1.7);
    this.isBoss = isBoss;
    this.size = size;
    const dimensions = enemySpriteDimensions[type] || { width: 24, height: 24 };
    this.width = dimensions.width * size;
    this.height = dimensions.height * size;
    this.x = Math.min(274, 312 - this.width);
    this.facing = -1;
    this.attackTimer = 0;
    this.rangedTimer = 0;
    this.telegraphTime = 0;
    this.animationTime = 0;
    this.hitTime = 0;
  }

  takeDamage(amount) {
    this.health = Math.max(0, this.health - amount);
    this.hitTime = 0.14;
    return this.health === 0;
  }

  update(delta, player) {
    this.animationTime += delta;
    this.hitTime = Math.max(0, this.hitTime - delta);
    if (this.attackStyle === 'hybrid') {
      this.rangedTimer = Math.min(this.rangedAttackInterval, this.rangedTimer + delta);
    }
    const gap = player.x + player.width / 2 - (this.x + this.width / 2);
    this.facing = gap > 0 ? 1 : -1;

    if (this.telegraphTime > 0) {
      this.telegraphTime -= delta;
      if (this.telegraphTime <= 0) {
        this.attackTimer = 0;
        return { type: 'slam', damage: this.damage };
      }
      return null;
    }

    if (this.specialAttack) {
      this.specialTimer += delta;
      if (this.specialTimer >= this.specialInterval) {
        this.specialTimer = 0;
        return {
          type: 'special',
          attack: this.specialAttack,
          damage: this.damage,
          targetX: player.x + player.width / 2
        };
      }
    }

    const attackRange = this.attackStyle === 'slam' ? 64 : 22;
    if (Math.abs(gap) > attackRange) {
      this.x += this.facing * this.speed * delta;
      this.x = Math.max(8, Math.min(296 - this.width, this.x));
      if (this.attackStyle === 'hybrid' && this.rangedTimer >= this.rangedAttackInterval) {
        this.rangedTimer = 0;
        return { type: 'ranged', damage: this.damage };
      }
      return null;
    }

    this.attackTimer += delta;
    if (this.attackTimer < this.attackInterval) return null;
    if (this.attackStyle === 'slam') {
      this.telegraphTime = 0.5;
      return { type: 'warning' };
    }
    this.attackTimer = 0;
    return { type: 'melee', damage: this.damage };
  }

  draw(context, groundY) {
    const x = Math.round(this.x);
    const bob = Math.floor(Math.sin(this.animationTime * 7) * 1.5);
    const y = Math.round(groundY - this.height + bob);
    const flip = this.facing < 0;

    context.fillStyle = 'rgba(7, 9, 15, .55)';
    context.fillRect(x - 3, groundY - 2, this.width + 6, 3);

    context.save();
    context.translate(flip ? x + this.width : x, y);
    context.scale(flip ? -this.size : this.size, this.size);
    this.drawSprite(context, 0, 0);
    context.restore();

    if (this.telegraphTime > 0) {
      const pulse = Math.floor(this.telegraphTime * 14) % 2;
      context.fillStyle = pulse ? '#fff0a8' : '#f28a63';
      context.fillRect(x + Math.round(this.width / 2) - 2, groundY - 9, 4, 3);
      context.fillRect(x + Math.round(this.width / 2) - 1, groundY - 14, 2, 4);
    }

    const barWidth = Math.max(12, Math.min(this.width - 2, 52));
    const barX = x + Math.round((this.width - barWidth) / 2);
    const healthRatio = this.health / this.maxHealth;
    const barColor = healthRatio > 0.5 ? '#8bd19b' : healthRatio > 0.25 ? '#f0ce72' : '#ee7581';
    context.fillStyle = '#302b3d';
    context.fillRect(barX - 1, y - 6, barWidth + 2, 4);
    context.fillStyle = barColor;
    context.fillRect(barX, y - 5, Math.max(1, (barWidth * healthRatio) | 0), 2);
  }

  colorForType() {
    const colors = {
      slime: '#69c58b', wolf: '#9a9bb5', bat: '#8b73b7',
      skeleton: '#d8d1b3', golem: '#a18c7b', wraith: '#79c0d0',
      thornBoar: '#9a6849', mossTroll: '#78915b', crystalGolem: '#74bbca',
      darkKnight: '#59627a', fireGiant: '#d76649', ashPhoenix: '#e18a59',
      sporeWasp: '#d5b75e', thornEnt: '#688653', obsidianGargoyle: '#77728c',
      mausoleumKnight: '#6f7794', emberScorpion: '#d76a47', magmaSalamander: '#bd684b',
      drake: '#e27651', ogre: '#cc724f', hydra: '#de665c',
      forestGuardian: '#9eb66a', stoneGuardian: '#bd9d71', dragon: '#ef7657'
    };
    return colors[this.type] || '#d99872';
  }

  drawSprite(context, x, y) {
    const body = this.hitTime > 0 ? '#fff1cb' : this.colorForType();
    const pixel = (px, py, width, height, color) => {
      context.fillStyle = color;
      context.fillRect(Math.round(px), Math.round(py), width, height);
    };

    if (this.type === 'slime') {
      pixel(x + 2, y + 10, 14, 11, '#35564f');
      pixel(x + 3, y + 9, 12, 10, body);
      pixel(x + 1, y + 13, 16, 6, body);
      pixel(x + 6, y + 7, 6, 3, '#92dfa2');
      pixel(x + 4, y + 10, 4, 2, '#c3f0b0');
      pixel(x + 6, y + 12, 2, 3, '#263a48');
      pixel(x + 12, y + 12, 2, 3, '#263a48');
      pixel(x + 6, y + 17, 7, 1, '#4f986f');
      return;
    }

    if (this.type === 'sporeWasp') {
      pixel(x + 7, y + 6, 11, 10, '#59454d');
      pixel(x + 8, y + 7, 9, 8, body);
      pixel(x + 2, y + 3, 8, 6, '#a7d8bd');
      pixel(x + 14, y + 3, 8, 6, '#a7d8bd');
      pixel(x + 4, y + 5, 6, 3, '#d7f0d7');
      pixel(x + 14, y + 5, 6, 3, '#d7f0d7');
      pixel(x + 9, y + 9, 2, 2, '#47343f');
      pixel(x + 14, y + 9, 2, 2, '#47343f');
      pixel(x + 11, y + 15, 3, 3, '#674852');
      pixel(x + 12, y + 17, 2, 3, '#f3d37c');
      pixel(x + 4, y + 12, 4, 2, '#f1d77d');
      pixel(x + 17, y + 12, 4, 2, '#f1d77d');
      return;
    }

    if (this.type === 'thornEnt') {
      pixel(x + 7, y + 6, 18, 24, '#4d493d');
      pixel(x + 9, y + 7, 14, 19, body);
      pixel(x + 3, y + 12, 9, 5, '#705746');
      pixel(x + 20, y + 11, 8, 5, '#705746');
      pixel(x + 1, y + 9, 5, 8, '#b28b56');
      pixel(x + 25, y + 8, 4, 9, '#b28b56');
      pixel(x + 6, y + 4, 8, 7, '#789659');
      pixel(x + 15, y + 2, 9, 8, '#86a05d');
      pixel(x + 9, y + 8, 4, 4, '#a9bd6d');
      pixel(x + 17, y + 11, 3, 3, '#f3d37c');
      pixel(x + 22, y + 11, 3, 3, '#f3d37c');
      pixel(x + 18, y + 17, 5, 2, '#443e38');
      pixel(x + 9, y + 25, 5, 6, '#59473f');
      pixel(x + 20, y + 25, 5, 6, '#59473f');
      return;
    }

    if (this.type === 'thornBoar') {
      pixel(x + 2, y + 8, 25, 16, '#553d3e');
      pixel(x + 3, y + 9, 20, 11, body);
      pixel(x + 14, y + 6, 10, 10, '#b67c52');
      pixel(x + 22, y + 9, 6, 5, '#d6a36a');
      pixel(x + 24, y + 12, 4, 2, '#382d35');
      pixel(x + 20, y + 10, 2, 2, '#fff0a8');
      pixel(x + 18, y + 4, 3, 5, '#e8d2a3');
      pixel(x + 22, y + 5, 3, 4, '#e8d2a3');
      pixel(x + 6, y + 6, 3, 5, '#573f43');
      pixel(x + 11, y + 5, 3, 5, '#573f43');
      pixel(x + 5, y + 10, 9, 2, '#cb9470');
      pixel(x + 15, y + 16, 5, 2, '#6d483f');
      pixel(x + 6, y + 18, 5, 5, '#493943');
      pixel(x + 20, y + 18, 5, 5, '#493943');
      return;
    }

    if (this.type === 'mossTroll') {
      pixel(x + 4, y + 7, 24, 23, '#3e5548');
      pixel(x + 5, y + 8, 21, 18, body);
      pixel(x + 2, y + 13, 7, 12, '#5e704e');
      pixel(x + 24, y + 13, 7, 12, '#5e704e');
      pixel(x + 8, y + 5, 15, 9, '#718353');
      pixel(x + 5, y + 4, 4, 6, '#8e694e');
      pixel(x + 6, y + 1, 2, 6, '#d3a56a');
      pixel(x + 21, y + 4, 4, 6, '#8e694e');
      pixel(x + 23, y, 2, 7, '#d3a56a');
      pixel(x + 10, y + 13, 5, 5, '#314338');
      pixel(x + 19, y + 13, 5, 5, '#314338');
      pixel(x + 11, y + 14, 3, 3, '#f3d37c');
      pixel(x + 20, y + 14, 3, 3, '#f3d37c');
      pixel(x + 14, y + 19, 7, 2, '#35473c');
      pixel(x + 12, y + 22, 8, 4, '#536647');
      pixel(x + 8, y + 26, 6, 5, '#51434a');
      pixel(x + 21, y + 26, 7, 5, '#51434a');
      pixel(x + 9, y + 28, 4, 2, '#87745c');
      pixel(x + 23, y + 28, 4, 2, '#87745c');
      return;
    }

    if (this.type === 'crystalGolem') {
      pixel(x + 5, y + 8, 20, 19, '#3e6577');
      pixel(x + 6, y + 9, 18, 16, body);
      pixel(x + 2, y + 12, 6, 10, '#4d8595');
      pixel(x + 22, y + 12, 6, 10, '#4d8595');
      pixel(x + 9, y + 3, 12, 9, '#a7e4eb');
      pixel(x + 8, y + 7, 4, 6, '#5199ae');
      pixel(x + 18, y + 6, 5, 7, '#4b98aa');
      pixel(x + 12, y, 5, 8, '#d9fbff');
      pixel(x + 11, y + 13, 3, 3, '#fff0a8');
      pixel(x + 18, y + 13, 3, 3, '#fff0a8');
      pixel(x + 13, y + 20, 6, 2, '#4a7b86');
      pixel(x + 8, y + 24, 6, 5, '#536879');
      pixel(x + 19, y + 24, 6, 5, '#536879');
      return;
    }

    if (this.type === 'darkKnight') {
      pixel(x + 5, y + 7, 17, 17, '#2e3041');
      pixel(x + 6, y + 8, 14, 14, body);
      pixel(x + 8, y + 3, 12, 9, '#34384c');
      pixel(x + 5, y + 5, 5, 5, '#34384c');
      pixel(x + 16, y + 1, 4, 7, '#c7a86f');
      pixel(x + 8, y + 4, 4, 2, '#9297a7');
      pixel(x + 11, y + 7, 6, 2, '#ec6873');
      pixel(x + 2, y + 10, 6, 11, '#493b43');
      pixel(x + 3, y + 11, 4, 9, '#967a62');
      pixel(x + 4, y + 13, 2, 5, '#e5c779');
      pixel(x + 19, y + 10, 2, 10, '#aaa8b1');
      pixel(x + 18, y + 8, 4, 4, '#dbe1dc');
      pixel(x + 7, y + 21, 5, 4, '#39394d');
      pixel(x + 16, y + 21, 5, 4, '#39394d');
      return;
    }

    if (this.type === 'obsidianGargoyle') {
      pixel(x + 8, y + 8, 16, 18, '#373545');
      pixel(x + 9, y + 9, 13, 14, body);
      pixel(x + 1, y + 2, 11, 8, '#4c4a60');
      pixel(x + 19, y + 2, 11, 8, '#4c4a60');
      pixel(x + 2, y + 5, 8, 3, '#89829a');
      pixel(x + 21, y + 5, 8, 3, '#89829a');
      pixel(x + 10, y + 4, 5, 8, '#3f3c51');
      pixel(x + 19, y + 4, 5, 8, '#3f3c51');
      pixel(x + 12, y + 1, 3, 7, '#c2a876');
      pixel(x + 19, y + 1, 3, 7, '#c2a876');
      pixel(x + 11, y + 12, 3, 3, '#ffdc7f');
      pixel(x + 19, y + 12, 3, 3, '#ffdc7f');
      pixel(x + 14, y + 17, 6, 2, '#3b3544');
      pixel(x + 9, y + 23, 6, 4, '#403b4d');
      pixel(x + 19, y + 23, 6, 4, '#403b4d');
      return;
    }

    if (this.type === 'mausoleumKnight') {
      pixel(x + 6, y + 7, 17, 22, '#383745');
      pixel(x + 8, y + 8, 13, 17, body);
      pixel(x + 7, y + 2, 16, 10, '#46475c');
      pixel(x + 4, y + 5, 6, 8, '#46475c');
      pixel(x + 11, y + 6, 9, 3, '#252d40');
      pixel(x + 13, y + 7, 2, 2, '#9ee8e3');
      pixel(x + 5, y + 12, 6, 10, '#564951');
      pixel(x + 6, y + 14, 4, 5, '#b19b7c');
      pixel(x + 21, y + 10, 3, 13, '#d7d2c1');
      pixel(x + 20, y + 7, 5, 5, '#eee5c9');
      pixel(x + 9, y + 22, 5, 7, '#383747');
      pixel(x + 17, y + 22, 5, 7, '#383747');
      pixel(x + 8, y + 28, 7, 2, '#a99678');
      pixel(x + 17, y + 28, 7, 2, '#a99678');
      return;
    }

    if (this.type === 'fireGiant') {
      pixel(x + 5, y + 7, 25, 24, '#603744');
      pixel(x + 6, y + 8, 22, 19, body);
      pixel(x + 2, y + 10, 8, 13, '#a84942');
      pixel(x + 24, y + 10, 8, 13, '#a84942');
      pixel(x + 10, y + 2, 15, 10, '#8e3f4b');
      pixel(x + 9, y, 4, 8, '#ffc274');
      pixel(x + 22, y, 4, 8, '#ffc274');
      pixel(x + 12, y + 14, 4, 3, '#ffe08a');
      pixel(x + 21, y + 14, 4, 3, '#ffe08a');
      pixel(x + 17, y + 13, 2, 10, '#733b49');
      pixel(x + 11, y + 20, 3, 5, '#ffb55e');
      pixel(x + 20, y + 18, 3, 7, '#ffb55e');
      pixel(x + 8, y + 26, 8, 8, '#573a4c');
      pixel(x + 22, y + 26, 8, 8, '#573a4c');
      pixel(x + 10, y + 31, 5, 2, '#d77956');
      pixel(x + 23, y + 31, 5, 2, '#d77956');
      return;
    }

    if (this.type === 'ashPhoenix') {
      pixel(x + 2, y + 5, 27, 16, '#573949');
      pixel(x + 11, y + 8, 10, 14, body);
      pixel(x + 8, y + 5, 12, 8, '#f0b765');
      pixel(x + 2, y + 3, 10, 8, '#b85651');
      pixel(x + 0, y + 7, 11, 7, '#dc7553');
      pixel(x + 18, y + 3, 10, 8, '#b85651');
      pixel(x + 19, y + 7, 11, 7, '#dc7553');
      pixel(x + 3, y + 5, 7, 2, '#f3c66e');
      pixel(x + 20, y + 5, 7, 2, '#f3c66e');
      pixel(x + 5, y + 12, 7, 5, '#f3c66e');
      pixel(x + 19, y + 12, 7, 5, '#f3c66e');
      pixel(x + 13, y + 12, 2, 2, '#fff0a8');
      pixel(x + 18, y + 12, 2, 2, '#fff0a8');
      pixel(x + 14, y + 21, 4, 5, '#643c50');
      pixel(x + 13, y + 26, 6, 2, '#f3c66e');
      return;
    }

    if (this.type === 'emberScorpion') {
      pixel(x + 5, y + 14, 20, 10, '#4b3540');
      pixel(x + 7, y + 12, 16, 10, body);
      pixel(x + 2, y + 15, 8, 7, '#b95145');
      pixel(x + 22, y + 15, 8, 7, '#b95145');
      pixel(x + 1, y + 12, 6, 5, '#e58a55');
      pixel(x + 25, y + 12, 6, 5, '#e58a55');
      pixel(x + 10, y + 8, 5, 8, '#963f49');
      pixel(x + 15, y + 5, 5, 6, '#b14d49');
      pixel(x + 19, y + 2, 5, 6, '#df7850');
      pixel(x + 21, y, 4, 4, '#ffcb70');
      pixel(x + 11, y + 14, 3, 3, '#fff0a8');
      pixel(x + 18, y + 14, 3, 3, '#fff0a8');
      pixel(x + 8, y + 21, 3, 5, '#613c48');
      pixel(x + 20, y + 21, 3, 5, '#613c48');
      return;
    }

    if (this.type === 'magmaSalamander') {
      pixel(x + 4, y + 10, 26, 13, '#523747');
      pixel(x + 6, y + 9, 22, 12, body);
      pixel(x + 2, y + 8, 11, 10, '#a34d4b');
      pixel(x, y + 12, 9, 5, '#dc8055');
      pixel(x + 2, y + 10, 5, 2, '#f0b869');
      pixel(x + 19, y + 4, 4, 8, '#d85d4d');
      pixel(x + 25, y + 2, 4, 9, '#e57850');
      pixel(x + 8, y + 12, 3, 3, '#ffdf86');
      pixel(x + 14, y + 12, 3, 3, '#ffdf86');
      pixel(x + 20, y + 15, 5, 2, '#713d47');
      pixel(x + 8, y + 20, 5, 4, '#673d49');
      pixel(x + 22, y + 20, 5, 4, '#673d49');
      pixel(x + 12, y + 18, 3, 2, '#ffb65f');
      pixel(x + 17, y + 18, 3, 2, '#ffb65f');
      return;
    }

    if (this.type === 'wolf' || this.type === 'ogre') {
      const factor = this.type === 'ogre' ? 2 : 1;
      pixel(x + 2, y + 7, 21, 14, '#4b3b48');
      pixel(x + 3, y + 8, 15, 9, body);
      pixel(x + 3, y + 9, 2, 6, '#d38d70');
      pixel(x + 12, y + 5, 8, 8, body);
      pixel(x + 13, y + 3, 3, 4, '#e8b9a0');
      pixel(x + 17, y + 4, 3, 4, '#e8b9a0');
      pixel(x + 17, y + 8, 2, 2, '#fff0a8');
      pixel(x + 21, y + 10, 3, 2, '#e6d3b3');
      pixel(x + 2, y + 10, 3, 3, '#d77b6c');
      pixel(x + 8, y + 15, 8, 2, '#e3b18a');
      pixel(x + 4, y + 16, 3 * factor, 5, '#434259');
      pixel(x + 13, y + 16, 3 * factor, 5, '#434259');
      return;
    }

    if (this.type === 'bat' || this.type === 'wraith') {
      const wing = this.type === 'bat' ? '#634e83' : '#477e91';
      pixel(x + 6, y + 8, 10, 11, '#35334b');
      pixel(x + 7, y + 8, 7, 10, body);
      pixel(x + 1, y + 4, 8, 5, '#38344d');
      pixel(x + 13, y + 4, 8, 5, '#38344d');
      pixel(x + 2, y + 5, 7, 4, wing);
      pixel(x + 13, y + 5, 7, 4, wing);
      pixel(x + 3, y + 10, 5, 4, '#37344c');
      pixel(x + 15, y + 10, 5, 4, '#37344c');
      pixel(x + 4, y + 9, 4, 4, wing);
      pixel(x + 15, y + 9, 4, 4, wing);
      pixel(x + 8, y + 11, 2, 2, '#fff0a8');
      pixel(x + 12, y + 11, 2, 2, '#fff0a8');
      pixel(x + 9, y + 16, 4, 1, '#4c4a68');
      return;
    }

    if (this.type === 'skeleton') {
      pixel(x + 6, y + 3, 12, 19, '#625a57');
      pixel(x + 7, y + 4, 9, 7, '#e7dfc3');
      pixel(x + 6, y + 6, 2, 4, '#c8bea9');
      pixel(x + 8, y + 11, 7, 8, '#d5c8a9');
      pixel(x + 6, y + 12, 2, 6, '#d5c8a9');
      pixel(x + 15, y + 12, 2, 6, '#d5c8a9');
      pixel(x + 9, y + 7, 2, 2, '#ed7180');
      pixel(x + 13, y + 7, 2, 2, '#ed7180');
      pixel(x + 9, y + 13, 6, 1, '#8e806f');
      pixel(x + 9, y + 16, 6, 1, '#8e806f');
      pixel(x + 8, y + 18, 3, 4, '#d5c8a9');
      pixel(x + 14, y + 18, 3, 4, '#d5c8a9');
      return;
    }

    if (this.type === 'golem' || this.type === 'stoneGuardian') {
      pixel(x + 3, y + 6, 20, 19, '#4e4b54');
      pixel(x + 4, y + 7, 17, 13, body);
      pixel(x + 2, y + 10, 4, 8, '#887a79');
      pixel(x + 18, y + 10, 4, 8, '#887a79');
      pixel(x + 7, y + 3, 12, 7, '#b7a08a');
      pixel(x + 9, y + 6, 2, 2, '#f1ca74');
      pixel(x + 15, y + 6, 2, 2, '#f1ca74');
      pixel(x + 12, y + 11, 2, 6, '#716766');
      pixel(x + 8, y + 17, 3, 2, '#d0b38b');
      pixel(x + 16, y + 17, 3, 2, '#d0b38b');
      pixel(x + 6, y + 19, 5, 4, '#766f75');
      pixel(x + 15, y + 19, 5, 4, '#766f75');
      return;
    }

    if (this.type === 'forestGuardian') {
      pixel(x + 2, y + 8, 27, 21, '#465747');
      pixel(x + 3, y + 9, 23, 18, body);
      pixel(x + 7, y + 4, 6, 9, '#748c58');
      pixel(x + 20, y + 5, 6, 8, '#748c58');
      pixel(x + 5, y + 4, 4, 8, '#8c694d');
      pixel(x + 23, y + 3, 4, 9, '#8c694d');
      pixel(x + 8, y + 11, 15, 2, '#6d8257');
      pixel(x + 10, y + 13, 3, 3, '#ffdc7f');
      pixel(x + 19, y + 13, 3, 3, '#ffdc7f');
      pixel(x + 12, y + 20, 8, 3, '#647b52');
      pixel(x + 5, y + 22, 4, 5, '#62734e');
      pixel(x + 23, y + 22, 4, 5, '#62734e');
      pixel(x + 8, y + 25, 6, 8, '#59654e');
      pixel(x + 19, y + 25, 6, 8, '#59654e');
      return;
    }

    if (this.type === 'drake' || this.type === 'hydra' || this.type === 'dragon') {
      const boss = this.type === 'dragon';
      pixel(x + 4, y + (boss ? 14 : 9), boss ? 27 : 21, boss ? 18 : 13, '#65384a');
      pixel(x + 5, y + (boss ? 15 : 10), boss ? 23 : 15, boss ? 15 : 10, body);
      pixel(x + 20, y + (boss ? 9 : 6), 10, 9, body);
      pixel(x + 27, y + (boss ? 12 : 8), 5, 3, '#f1bd76');
      pixel(x + 22, y + (boss ? 11 : 8), 2, 2, '#ffe49a');
      pixel(x + 6, y + (boss ? 7 : 5), 14, 11, boss ? '#873e56' : '#a84e53');
      pixel(x + 7, y + (boss ? 7 : 5), 4, 4, '#f2b36b');
      pixel(x + 13, y + (boss ? 17 : 12), 9, 2, '#f1ac69');
      pixel(x + 18, y + (boss ? 19 : 14), 2, 4, '#7b3d4c');
      pixel(x + 10, y + 28, 6, 6, '#643c50');
      pixel(x + 23, y + 28, 6, 6, '#643c50');
      pixel(x + 2, y + 19, 6, 3, '#e88b64');
      pixel(x + 8, y + 29, 7, 2, '#f3c66e');
      pixel(x + 22, y + 29, 7, 2, '#f3c66e');
      if (boss || this.type === 'hydra') {
        pixel(x + 20, y + 4, 3, 7, '#f3c66e');
        pixel(x + 27, y + 4, 3, 7, '#f3c66e');
      }
      return;
    }

    pixel(x + 3, y + 7, 20, 15, body);
    pixel(x + 7, y + 2, 5, 7, '#efc77a');
    pixel(x + 16, y + 2, 5, 7, '#efc77a');
    pixel(x + 8, y + 12, 3, 3, '#f5e29b');
    pixel(x + 17, y + 12, 3, 3, '#f5e29b');
  }
}

class MagicBolt {
  constructor(x, y, direction, damage, element, color) {
    this.x = x;
    this.y = y;
    this.direction = direction;
    this.damage = damage;
    this.element = element;
    this.color = color;
    this.maxDistance = 52;
    this.speed = 150;
    this.distanceTraveled = 0;
    this.alive = true;
    this.animationTime = 0;
  }

  update(delta, enemy) {
    if (!enemy) {
      this.alive = false;
      return false;
    }

    const movement = Math.min(this.speed * delta, this.maxDistance - this.distanceTraveled);
    this.x += this.direction * movement;
    this.distanceTraveled += movement;
    this.animationTime += delta;
    const intersectsEnemy = this.x + 5 >= enemy.x
      && this.x <= enemy.x + enemy.width
      && Math.abs(this.y - (151 - enemy.height / 2)) <= enemy.height / 2 + 8;
    if (intersectsEnemy) {
      this.alive = false;
      return true;
    }
    if (this.distanceTraveled >= this.maxDistance || this.x < 0 || this.x > 320) this.alive = false;
    return false;
  }

  draw(context) {
    const x = Math.round(this.x);
    const y = Math.round(this.y);
    context.fillStyle = this.color;
    context.fillRect(x, y - 2, 7, 6);
    context.fillStyle = '#fff1b1';
    context.fillRect(x + 2, y - 1, 3, 4);

    if (this.element === 'fire') {
      context.fillStyle = '#ffae62';
      context.fillRect(x - this.direction * 3, y - 3, 3, 2);
      context.fillRect(x - this.direction * 4, y + 2, 3, 2);
    } else if (this.element === 'ice') {
      context.fillStyle = '#e3ffff';
      context.fillRect(x + 1, y - 4, 2, 2);
      context.fillRect(x + 5, y + 3, 2, 2);
    } else if (this.element === 'lightning') {
      context.fillStyle = '#fff7b0';
      context.fillRect(x + 3, y - 4, 2, 2);
      context.fillRect(x + 5, y + 3, 2, 2);
    } else if (this.element === 'arcane') {
      const pulse = Math.floor(this.animationTime * 16) % 2;
      context.fillStyle = '#f2dfff';
      context.fillRect(x + 2, y - 4 - pulse, 3, 2);
      context.fillRect(x + 2, y + 4 + pulse, 3, 2);
    }
  }
}

class EnemyBolt {
  constructor(x, y, direction, damage, color, reflectable = false) {
    this.x = x;
    this.y = y;
    this.direction = direction;
    this.damage = damage;
    this.color = color;
    this.speed = reflectable ? 92 : 112;
    this.width = reflectable ? 9 : 6;
    this.reflectable = reflectable;
    this.reflected = false;
    this.alive = true;
  }

  update(delta, player, enemy) {
    this.x += this.direction * this.speed * delta;
    if (this.reflected) {
      const intersectsEnemy = enemy
        && this.x + this.width >= enemy.x
        && this.x <= enemy.x + enemy.width
        && this.y + 2 >= 151 - enemy.height
        && this.y - 2 <= 151;
      if (intersectsEnemy) {
        this.alive = false;
        return 'enemy-hit';
      }
    } else {
      const intersectsPlayer = this.x + this.width >= player.x
        && this.x <= player.x + player.width
        && this.y + 2 >= player.y
        && this.y - 2 <= player.y + player.height;
      if (intersectsPlayer && this.reflectable && player.isBlocking
        && player.facing === -this.direction) {
        this.reflected = true;
        this.direction *= -1;
        this.speed = 150;
        return 'reflected';
      }
      if (intersectsPlayer) {
        this.alive = false;
        return 'player-hit';
      }
    }
    if (this.x + this.width < 0 || this.x > 320) this.alive = false;
    return null;
  }

  draw(context) {
    const x = Math.round(this.x);
    const y = Math.round(this.y);
    context.fillStyle = this.reflected ? '#fff0a8' : '#332d45';
    context.fillRect(x - this.direction, y - 4, this.width + 2, 8);
    context.fillStyle = this.color;
    context.fillRect(x, y - 3, this.width - 1, 6);
    context.fillStyle = '#fff0a8';
    context.fillRect(x + 2, y - 1, 3, 2);
  }
}

class GuardianStrike {
  constructor(x, groundY, damage, color, sourceDirection, warningDuration = 2.5) {
    this.x = x;
    this.groundY = groundY;
    this.damage = damage;
    this.color = color;
    this.sourceDirection = sourceDirection;
    this.warningTime = warningDuration;
    this.activeTime = 0;
    this.width = 20;
    this.hit = false;
    this.alive = true;
  }

  update(delta, player) {
    if (this.warningTime > 0) {
      this.warningTime -= delta;
      if (this.warningTime <= 0) this.activeTime = 0.3;
      return false;
    }
    if (this.activeTime <= 0) {
      this.alive = false;
      return false;
    }
    this.activeTime -= delta;
    const overlapsPlayer = this.x + this.width >= player.x
      && this.x <= player.x + player.width;
    if (!this.hit && overlapsPlayer && player.onGround) {
      this.hit = true;
      return true;
    }
    if (this.activeTime <= 0) this.alive = false;
    return false;
  }

  draw(context) {
    const x = Math.round(this.x);
    const groundY = Math.round(this.groundY);
    if (this.warningTime > 0) {
      const pulse = Math.floor(this.warningTime * 8) % 2 === 0;
      context.fillStyle = pulse ? 'rgba(255, 231, 153, .9)' : 'rgba(255, 126, 87, .75)';
      context.fillRect(x, groundY - 2, this.width, 3);
      context.fillStyle = '#291d2c';
      context.font = 'bold 8px monospace';
      context.fillText('!', x + 8, groundY - 5);
      return;
    }
    if (!this.alive || this.activeTime <= 0) return;
    context.fillStyle = '#342a35';
    context.fillRect(x + 2, groundY - 13, this.width - 4, 13);
    context.fillStyle = this.color;
    context.fillRect(x + 5, groundY - 17, this.width - 10, 15);
    context.fillStyle = '#fff0a8';
    context.fillRect(x + 8, groundY - 18, 4, 3);
  }
}

class GroundWave {
  constructor(x, groundY, direction, damage) {
    this.x = x;
    this.y = groundY - 7;
    this.direction = direction;
    this.sourceDirection = -direction;
    this.damage = damage;
    this.width = 12;
    this.speed = 200;
    this.alive = true;
  }

  update(delta, player) {
    this.x += this.direction * this.speed * delta;
    const overlapsPlayer = this.x + this.width >= player.x
      && this.x <= player.x + player.width;
    if (overlapsPlayer && player.onGround) {
      this.alive = false;
      return true;
    }
    if (this.x + this.width < 0 || this.x > 320) this.alive = false;
    return false;
  }

  draw(context) {
    const x = Math.round(this.x);
    const y = Math.round(this.y);
    context.fillStyle = '#9b3949';
    context.fillRect(x, y + 4, this.width, 3);
    context.fillStyle = '#ffae62';
    context.fillRect(x + 2, y + 2, this.width - 4, 4);
    context.fillStyle = '#fff0a8';
    context.fillRect(x + 4, y, 3, 3);
    context.fillRect(x + 8, y + 1, 2, 2);
  }
}

class BattleSystem {
  constructor(player, callbacks) {
    this.player = player;
    this.callbacks = callbacks;
    this.elapsed = 0;
    this.defeatedEnemies = 0;
    this.defeatedGuardians = 0;
    this.regionIndex = 0;
    this.enemy = null;
    this.waitingForChoice = false;
    this.wavesEnabled = true;
    this.regions = [
      { name: 'BOSQUE DE LOS SUSURROS', enemies: [
        { name: 'Baba saltarina', type: 'slime', health: 42, damage: 8, reward: 6, speed: 22 },
        { name: 'Lobo ceniciento', type: 'wolf', health: 55, damage: 10, reward: 8, speed: 29 },
        { name: 'Murciélago umbrío', type: 'bat', health: 48, damage: 9, reward: 7, speed: 35 },
        { name: 'Jabalí de espinas', type: 'thornBoar', health: 76, damage: 13, reward: 13, speed: 25 },
        { name: 'Avispa de esporas', type: 'sporeWasp', health: 64, damage: 12, reward: 11, speed: 39, attackStyle: 'hybrid' },
        { name: 'Trol musgoso', type: 'mossTroll', health: 120, damage: 18, reward: 18, speed: 15, attackStyle: 'slam' },
        { name: 'Ent de espinas', type: 'thornEnt', health: 142, damage: 20, reward: 22, speed: 14, attackStyle: 'slam' }
      ] },
      { name: 'RUINAS DE PIEDRA', enemies: [
        { name: 'Esqueleto errante', type: 'skeleton', health: 78, damage: 13, reward: 12, speed: 27 },
        { name: 'Gólem antiguo', type: 'golem', health: 110, damage: 18, reward: 16, speed: 17, attackStyle: 'slam' },
        { name: 'Espectro azul', type: 'wraith', health: 90, damage: 14, reward: 15, speed: 33, attackStyle: 'hybrid' },
        { name: 'Gólem de cristal', type: 'crystalGolem', health: 160, damage: 24, reward: 25, speed: 14, attackStyle: 'slam' },
        { name: 'Caballero caído', type: 'darkKnight', health: 148, damage: 22, reward: 23, speed: 23 },
        { name: 'Gárgola de obsidiana', type: 'obsidianGargoyle', health: 132, damage: 21, reward: 22, speed: 34, attackStyle: 'hybrid' },
        { name: 'Caballero del mausoleo', type: 'mausoleumKnight', health: 188, damage: 27, reward: 29, speed: 19 }
      ] },
      { name: 'MONTAÑAS DE BRASA', enemies: [
        { name: 'Draco joven', type: 'drake', health: 135, damage: 20, reward: 20, speed: 30, attackStyle: 'hybrid' },
        { name: 'Ogro de lava', type: 'ogre', health: 178, damage: 24, reward: 24, speed: 20, attackStyle: 'slam' },
        { name: 'Hidra de ceniza', type: 'hydra', health: 220, damage: 29, reward: 28, speed: 24, attackStyle: 'slam' },
        { name: 'Gigante ígneo', type: 'fireGiant', health: 280, damage: 36, reward: 34, speed: 13, attackStyle: 'slam' },
        { name: 'Fénix de ceniza', type: 'ashPhoenix', health: 245, damage: 28, reward: 32, speed: 35, attackStyle: 'hybrid' },
        { name: 'Escorpión de brasa', type: 'emberScorpion', health: 205, damage: 27, reward: 30, speed: 31 },
        { name: 'Salamandra ígnea', type: 'magmaSalamander', health: 238, damage: 31, reward: 34, speed: 22, attackStyle: 'slam' }
      ] }
    ];
    this.guardians = [
      { name: 'Guardiana del Bosque', type: 'forestGuardian', health: 210, damage: 20, reward: 40, speed: 22, attackStyle: 'slam', specialAttack: 'roots', specialInterval: 5 },
      { name: 'Coloso de las Ruinas', type: 'stoneGuardian', health: 300, damage: 29, reward: 65, speed: 16, attackStyle: 'slam', specialAttack: 'stoneSpikes', specialInterval: 5.2 },
      { name: 'Dragona de Brasa', type: 'dragon', health: 430, damage: 38, reward: 100, speed: 20, attackStyle: 'slam', specialAttack: 'fireball', specialInterval: 5.4 }
    ];
  }

  update(delta) {
    this.elapsed += delta;
    if (!this.enemy) return;
    const attack = this.enemy.update(delta, this.player);
    if (!attack) return;
    if (attack.type === 'warning') this.callbacks.onEnemyAttackWarning(this.enemy);
    if (attack.type === 'melee') this.callbacks.onPlayerHit(attack.damage, -this.enemy.facing);
    if (attack.type === 'ranged') this.callbacks.onEnemyRangedAttack(this.enemy, attack.damage);
    if (attack.type === 'slam') this.callbacks.onGroundSlam(this.enemy, attack.damage);
    if (attack.type === 'special') this.callbacks.onGuardianSpecial(this.enemy, attack);
  }

  attack(damage) {
    if (!this.enemy || this.waitingForChoice) return;
    const target = this.enemy;
    const defeated = target.takeDamage(damage);
    this.callbacks.onHit(damage, target);
    if (!defeated) return;

    this.player.gold += target.reward;
    const healed = this.player.health < this.player.maxHealth * 0.4
      ? this.player.heal(30)
      : 0;
    this.enemy = null;
    this.waitingForChoice = true;
    if (target.isBoss) {
      this.defeatedGuardians += 1;
      this.regionIndex = Math.min(this.defeatedGuardians, this.regions.length - 1);
    } else {
      this.defeatedEnemies += 1;
    }
    this.player.swordGrowth += 1;
    this.callbacks.onEnemyDefeated(target, healed);

    if (target.isBoss) this.callbacks.onGuardianDefeated(this.defeatedGuardians);
    if (this.defeatedGuardians === this.guardians.length && this.elapsed >= 180) {
      this.callbacks.onVictory();
      return;
    }
    this.callbacks.onAwaitingContinue(target);
  }

  continueAdventure() {
    if (!this.waitingForChoice || this.enemy || !this.wavesEnabled) return false;
    this.waitingForChoice = false;
    this.spawnEnemy();
    return true;
  }

  toggleWaves() {
    this.wavesEnabled = !this.wavesEnabled;
    return this.wavesEnabled;
  }

  spawnEnemy() {
    const healthMultiplier = this.player.characterClass === 'mage' ? 1.5 : 1;
    if (this.defeatedGuardians < this.guardians.length
      && this.elapsed >= (this.defeatedGuardians + 1) * 60) {
      const guardian = this.guardians[this.defeatedGuardians];
      this.enemy = new Enemy({
        ...guardian,
        health: Math.round(guardian.health * healthMultiplier),
        isBoss: true,
        attackInterval: 1.45,
        size: 1.75 + this.defeatedGuardians * 0.12
      });
    } else {
      const region = this.regions[this.regionIndex];
      const enemy = region.enemies[this.defeatedEnemies % region.enemies.length];
      const scaling = 1 + this.defeatedEnemies * 0.08 + this.regionIndex * 0.2;
      this.enemy = new Enemy({
        ...enemy,
        health: Math.round(enemy.health * scaling * healthMultiplier),
        damage: Math.round(enemy.damage * (1 + this.defeatedEnemies * 0.05 + this.regionIndex * 0.16)),
        reward: enemy.reward + this.regionIndex * 4,
        speed: enemy.speed + this.regionIndex * 3,
        attackInterval: Math.max(1, 1.75 - this.regionIndex * 0.12),
        size: 1 + Math.min(this.defeatedEnemies * 0.035 + this.regionIndex * 0.12, 0.7)
      });
    }
    this.callbacks.onEnemySpawned(this.enemy, this.regions[this.regionIndex]);
  }
}

class Game {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.context = this.canvas.getContext('2d', { alpha: false });
    if (!this.context) throw new Error('Canvas 2D is not supported by this browser.');

    this.screenOverlay = document.getElementById('screen-overlay');
    this.screenKicker = document.getElementById('screen-kicker');
    this.screenTitle = document.getElementById('screen-title');
    this.screenCopy = document.getElementById('screen-copy');
    this.screenButton = document.getElementById('screen-button');
    this.classSelection = document.querySelector('.class-selection');
    this.knightButton = document.getElementById('knight-button');
    this.mageButton = document.getElementById('mage-button');
    this.status = document.getElementById('game-status');
    this.healthText = document.getElementById('health-text');
    this.healthBar = document.getElementById('health-bar');
    this.goldValue = document.getElementById('gold-value');
    this.swordValue = document.getElementById('sword-value');
    this.guardianValue = document.getElementById('guardian-value');
    this.clockValue = document.getElementById('clock-value');
    this.battleMessage = document.getElementById('battle-message');
    this.shopPanel = document.getElementById('shop-panel');
    this.shopGold = document.getElementById('shop-gold');
    this.shopSwordButton = document.getElementById('shop-sword-button');
    this.shopSwordCost = document.getElementById('shop-sword-cost');
    this.shopArmorButton = document.getElementById('shop-armor-button');
    this.shopArmorCost = document.getElementById('shop-armor-cost');
    this.shopArmorLabel = this.shopArmorButton.querySelector('span');
    this.shopSwordLabel = this.shopSwordButton.querySelector('span');
    this.shopPotionButton = document.getElementById('shop-potion-button');
    this.shopPotionCost = document.getElementById('shop-potion-cost');
    this.continueButton = document.getElementById('continue-button');
    this.player = new Player();
    this.input = new Set();
    this.projectiles = [];
    this.enemyProjectiles = [];
    this.isRunning = false;
    this.isFinished = false;
    this.attackCooldown = 0;
    this.hazards = [];
    this.groundY = 151;
    this.lastFrame = 0;
    this.battle = new BattleSystem(this.player, this.createCallbacks());
    this.bindEvents();
    this.render();
  }

  createCallbacks() {
    return {
      onHit: (damage, enemy) => this.setMessage(`-${damage} · ${enemy.name}`),
      onPlayerHit: (damage, sourceDirection) => {
        const damageTaken = this.player.takeDamage(damage, sourceDirection);
        if (damageTaken === 0) return;
        this.setMessage(this.player.wasLastHitBlocked
          ? `¡Ataque bloqueado! -${damageTaken} de vida`
          : `¡Te han golpeado! -${damageTaken} de vida`);
        this.status.textContent = `Has perdido ${damageTaken} puntos de vida.`;
        if (this.player.health === 0) this.finish(false);
      },
      onEnemyAttackWarning: (enemy) => {
        this.setMessage(`¡${enemy.name} carga un golpe al suelo! Salta para esquivarlo.`);
      },
      onEnemyRangedAttack: (enemy, damage) => {
        const enemyX = enemy.x + enemy.width / 2;
        const playerX = this.player.x + this.player.width / 2;
        const direction = playerX < enemyX ? -1 : 1;
        this.enemyProjectiles.push(new EnemyBolt(
          enemyX,
          this.player.y + this.player.height / 2,
          direction,
          damage,
          enemy.colorForType()
        ));
      },
      onGuardianSpecial: (enemy, attack) => {
        if (attack.attack === 'fireball') {
          const enemyX = enemy.x + enemy.width / 2;
          const playerX = this.player.x + this.player.width / 2;
          const direction = playerX < enemyX ? -1 : 1;
          this.setMessage('¡Bola de fuego! Bloquea mirando a la dragona para devolvérsela.');
          this.enemyProjectiles.push(new EnemyBolt(
            enemyX,
            this.player.y + this.player.height / 2,
            direction,
            attack.damage,
            '#ff7848',
            true
          ));
          return;
        }

        const isForestAttack = attack.attack === 'roots';
        const warning = isForestAttack
          ? '¡Raíces a tus pies! Muévete o salta.'
          : '¡Piedra bajo tus pies! Muévete o salta antes de que emerja.';
        const sourceDirection = enemy.x + enemy.width / 2 < attack.targetX ? -1 : 1;
        this.setMessage(`${enemy.name}: ${warning}`);
        this.hazards.push(new GuardianStrike(
          Math.max(0, Math.min(300, attack.targetX - 10)),
          this.groundY,
          attack.damage,
          isForestAttack ? '#86b95b' : '#b9c9d2',
          sourceDirection,
          2.5
        ));
      },
      onGroundSlam: (enemy, damage) => {
        const direction = enemy.x + enemy.width / 2 < this.player.x + this.player.width / 2 ? 1 : -1;
        this.hazards.push(new GroundWave(
          enemy.x + enemy.width / 2 - 6,
          this.groundY,
          direction,
          damage
        ));
      },
      onEnemySpawned: (enemy, region) => {
        this.shopPanel.classList.add('is-hidden');
        this.setMessage(enemy.isBoss ? `¡Aparece ${enemy.name}!` : `${enemy.name} aparece`);
      },
      onEnemyDefeated: (enemy, healed) => {
        this.enemyProjectiles = [];
        const healingMessage = healed > 0 ? ` · +${healed} VIDA` : '';
        this.setMessage(`+${enemy.reward} de oro · ¡Tu arma se fortalece!${healingMessage}`);
        this.status.textContent = healed > 0
          ? `${enemy.name} derrotado. Recuperaste ${healed} puntos de vida.`
          : `${enemy.name} derrotado. Tu arma se ha fortalecido.`;
      },
      onAwaitingContinue: (enemy) => {
        this.shopPanel.classList.remove('is-hidden');
        this.status.textContent = `${enemy.name} derrotado. La oleada se ha pausado.`;
        this.updateShop();
      },
      onGuardianDefeated: (count) => {
        this.setMessage(`Guardián ${count} de 3 derrotado`);
      },
      onVictory: () => this.finish(true)
    };
  }

  bindEvents() {
    this.knightButton.addEventListener('click', () => this.start('knight'));
    this.mageButton.addEventListener('click', () => this.start('mage'));
    this.screenButton.addEventListener('click', () => {
      if (this.isFinished) {
        window.location.reload();
        return;
      }
    });
    this.continueButton.addEventListener('click', () => this.continueAdventure());
    this.shopSwordButton.addEventListener('click', () => this.improveSword());
    this.shopArmorButton.addEventListener('click', () => this.improveArmor());
    this.shopPotionButton.addEventListener('click', () => this.buyPotion());

    window.addEventListener('keydown', (event) => this.handleKeyDown(event));
    window.addEventListener('keyup', (event) => this.handleKeyUp(event));
    window.addEventListener('blur', () => this.input.clear());

    document.querySelectorAll('[data-hold]').forEach((button) => {
      button.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        this.input.add(button.dataset.hold);
        button.setPointerCapture(event.pointerId);
      });
      for (const eventName of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        button.addEventListener(eventName, () => this.input.delete(button.dataset.hold));
      }
    });

    document.querySelectorAll('[data-action]').forEach((button) => {
      button.addEventListener('click', () => this.handleAction(button.dataset.action));
    });
  }

  handleKeyDown(event) {
    const key = event.key.toLowerCase();
    const directions = {
      arrowleft: 'left', a: 'left',
      arrowright: 'right', d: 'right',
      arrowup: 'jump', w: 'jump',
      ' ': 'jump'
    };
    if (directions[key] && this.isRunning) {
      event.preventDefault();
      this.input.add(directions[key]);
      return;
    }
    if (!this.isRunning || event.repeat) return;

    if (key === 'q') {
      event.preventDefault();
      if (this.battle.waitingForChoice) {
        this.improveArmor();
      } else {
        this.input.add('block');
      }
    } else if (key === 'e') {
      event.preventDefault();
      this.attack();
    } else if (key === 'enter') {
      event.preventDefault();
      this.continueAdventure();
    } else if (key === 'r') {
      this.improveSword();
    } else if (key === 'p') {
      const enabled = this.battle.toggleWaves();
      this.setMessage(enabled ? 'Oleadas activadas' : 'Oleadas pausadas');
      if (this.battle.waitingForChoice) {
        this.updateShop();
        this.status.textContent = enabled
          ? 'Oleadas reanudadas. Pulsa Seguir para continuar.'
          : 'Oleadas pausadas. Pulsa P para reanudarlas.';
      }
    }
  }

  handleKeyUp(event) {
    if (event.key.toLowerCase() === 'q') this.input.delete('block');
    const directions = {
      arrowleft: 'left', a: 'left',
      arrowright: 'right', d: 'right',
      arrowup: 'jump', w: 'jump',
      ' ': 'jump'
    };
    const direction = directions[event.key.toLowerCase()];
    if (direction) this.input.delete(direction);
  }

  handleAction(action) {
    if (!this.isRunning) return;
    if (action === 'attack') this.attack();
    if (action === 'sword') this.improveSword();
    if (action === 'armor') this.improveArmor();
    if (action === 'continue') this.continueAdventure();
  }

  start(characterClass = 'knight') {
    if (this.isRunning || this.isFinished) return;
    this.player = new Player(characterClass);
    this.battle = new BattleSystem(this.player, this.createCallbacks());
    this.projectiles = [];
    this.enemyProjectiles = [];
    this.hazards = [];
    this.attackCooldown = 0;
    this.battle.spawnEnemy();
    this.classSelection.hidden = true;
    this.screenOverlay.classList.add('is-hidden');
    this.isRunning = true;
    this.canvas.focus();
    this.lastFrame = performance.now();
    this.status.textContent = characterClass === 'mage'
      ? 'Partida iniciada como mago. Mira al enemigo y mantén Q para alzar la barrera.'
      : 'Partida iniciada como caballero. Acércate y golpea con E; mira al enemigo y mantén Q para alzar el escudo.';
    requestAnimationFrame((time) => this.loop(time));
  }

  loop(time) {
    if (!this.isRunning) return;
    const delta = Math.min((time - this.lastFrame) / 1000, 0.05);
    this.lastFrame = time;
    this.update(delta);
    this.render();
    if (this.isRunning) requestAnimationFrame((nextTime) => this.loop(nextTime));
  }

  update(delta) {
    this.player.update(delta, this.input, this.groundY);
    if (this.battle.waitingForChoice) return;
    this.attackCooldown = Math.max(0, this.attackCooldown - delta);
    this.battle.update(delta);
    for (const projectile of this.projectiles) {
      if (projectile.update(delta, this.battle.enemy)) this.battle.attack(projectile.damage);
    }
    this.projectiles = this.projectiles.filter((projectile) => projectile.alive);
    for (const projectile of this.enemyProjectiles) {
      const result = projectile.update(delta, this.player, this.battle.enemy);
      if (result === 'player-hit') {
        this.battle.callbacks.onPlayerHit(projectile.damage, -projectile.direction);
      } else if (result === 'reflected') {
        this.setMessage('¡Bola de fuego bloqueada y devuelta!');
      } else if (result === 'enemy-hit') {
        this.battle.attack(projectile.damage);
      }
    }
    this.enemyProjectiles = this.enemyProjectiles.filter((projectile) => projectile.alive);
    for (const hazard of this.hazards) {
      if (hazard.update(delta, this.player)) {
        this.battle.callbacks.onPlayerHit(hazard.damage, hazard.sourceDirection);
      }
    }
    this.hazards = this.hazards.filter((hazard) => hazard.alive);
  }

  attack() {
    if (!this.isRunning) return;
    if (this.battle.waitingForChoice) {
      this.setMessage('Pulsa Enter o Seguir para continuar.');
      return;
    }
    if (this.input.has('block')) {
      this.setMessage('Suelta Q para atacar.');
      return;
    }
    if (this.attackCooldown > 0) return;
    const enemy = this.battle.enemy;
    if (enemy) this.player.facing = enemy.x + enemy.width / 2 >= this.player.x ? 1 : -1;
    if (!enemy) return;
    const form = this.player.weaponForm;

    if (this.player.characterClass === 'mage') {
      this.attackCooldown = 0.46;
      const startX = this.player.facing > 0 ? this.player.x + this.player.width + 2 : this.player.x - 8;
      this.projectiles.push(new MagicBolt(
        startX,
        this.player.y + 12,
        this.player.facing,
        this.player.damage,
        form.element,
        form.color
      ));
      this.setMessage(`¡Magia de ${form.name}!`);
      return;
    }

    const horizontalGap = this.player.x < enemy.x
      ? enemy.x - (this.player.x + this.player.width)
      : this.player.x - (enemy.x + enemy.width);
    const isGroundedEnough = this.player.y + this.player.height >= this.groundY - 12;
    if (horizontalGap > this.player.swordLength + 8 || !isGroundedEnough) {
      this.setMessage('Acércate al enemigo para golpear.');
      return;
    }

    this.player.attackTime = 0.22;
    this.attackCooldown = 0.28;
    this.setMessage(`¡Golpe de ${form.name}!`);
    this.battle.attack(this.player.damage);
  }

  continueAdventure() {
    if (!this.isRunning || !this.battle.waitingForChoice) return;
    if (!this.battle.continueAdventure()) {
      this.setMessage('Oleadas pausadas. Pulsa P para reanudarlas.');
    }
  }

  improveSword() {
    if (!this.isRunning) return;
    if (!this.battle.waitingForChoice) return this.setMessage('La tienda abre entre oleadas.');
    if (!this.player.improveSword()) {
      this.setMessage(`NECESITAS ${this.player.swordCost} ORO`);
      return;
    }
    this.setMessage(`¡Nueva forma: ${this.player.weaponForm.name}!`);
    this.status.textContent = `Arma nivel ${this.player.swordLevel}: ${this.player.weaponForm.name}. Aumentó su poder.`;
    this.updateShop();
  }

  improveArmor() {
    if (!this.isRunning) return;
    if (!this.battle.waitingForChoice) return this.setMessage('La tienda abre entre oleadas.');
    if (!this.player.improveArmor()) {
      this.setMessage(`NECESITAS ${this.player.armorCost} ORO`);
      return;
    }
    this.setMessage('¡Armadura reforzada!');
    this.status.textContent = `Armadura nivel ${this.player.armorLevel}. Aumentaron tu vida y defensa.`;
    this.updateShop();
  }

  buyPotion() {
    if (!this.isRunning || !this.battle.waitingForChoice) return;
    if (!this.player.buyPotion()) {
      this.setMessage(this.player.health === this.player.maxHealth
        ? 'Ya tienes toda la vida.'
        : 'No tienes suficiente oro para la poción.');
      return;
    }
    this.setMessage('Has recuperado 25 puntos de vida.');
    this.updateShop();
  }

  updateShop() {
    this.shopGold.textContent = `ORO: ${this.player.gold}`;
    this.shopSwordLabel.textContent = this.player.characterClass === 'mage' ? 'MEJORAR BÁCULO' : 'MEJORAR ESPADA';
    this.shopArmorLabel.textContent = this.player.characterClass === 'mage' ? 'MEJORAR TÚNICA' : 'MEJORAR ARMADURA';
    this.shopSwordCost.textContent = this.player.swordCost;
    this.shopArmorCost.textContent = this.player.armorCost;
    this.shopPotionCost.textContent = '8';
    this.shopSwordButton.disabled = this.player.gold < this.player.swordCost;
    this.shopArmorButton.disabled = this.player.gold < this.player.armorCost;
    this.shopPotionButton.disabled = this.player.gold < 8 || this.player.health === this.player.maxHealth;
    this.continueButton.disabled = !this.battle.wavesEnabled;
  }

  setMessage(message) {
    this.battleMessage.textContent = message;
    this.status.textContent = message;
  }

  finish(isVictory) {
    if (this.isFinished) return;
    this.isFinished = true;
    this.isRunning = false;
    this.input.clear();
    this.shopPanel.classList.add('is-hidden');
    this.screenKicker.textContent = isVictory ? '¡DRAGONA DERROTADA!' : 'FIN DE LA PARTIDA';
    this.screenTitle.innerHTML = isVictory ? '¡REINO<br>SALVADO!' : 'EL CABALLERO<br>HA CAÍDO';
    this.screenCopy.textContent = isVictory
      ? `Has vencido a los tres guardianes en ${this.formatTime(this.battle.elapsed)}. Tu arma terminó en nivel ${this.player.swordLevel}: ${this.player.weaponForm.name}.`
      : `Llegaste hasta el guardián ${this.battle.defeatedGuardians + 1}. Mejora tu arma y tu defensa e inténtalo otra vez.`;
    this.classSelection.hidden = true;
    this.screenButton.innerHTML = 'VOLVER A JUGAR <span>↻</span>';
    this.screenButton.hidden = false;
    this.screenOverlay.classList.remove('is-hidden');
    this.screenButton.focus();
  }

  formatTime(seconds) {
    const total = Math.floor(seconds);
    return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  }

  drawBackground(context) {
    const palettes = [
      { sky: '#17243a', far: '#26314c', near: '#222940', ground: '#34433b', dirt: '#574747' },
      { sky: '#292543', far: '#3d3157', near: '#2a2a46', ground: '#4b4650', dirt: '#635052' },
      { sky: '#48283a', far: '#67354b', near: '#3d2940', ground: '#55403d', dirt: '#70434a' }
    ];
    const colors = palettes[this.battle.regionIndex];
    context.fillStyle = colors.sky;
    context.fillRect(0, 0, 320, 180);

    context.fillStyle = this.battle.regionIndex === 2 ? '#f2a568' : '#e5d28e';
    context.fillRect(255, 17, 13, 13);
    context.fillStyle = '#fff0bd';
    context.fillRect(257, 15, 8, 2);
    const stars = [[24, 21], [51, 36], [88, 17], [126, 28], [177, 19], [211, 39], [288, 45], [69, 58], [149, 49]];
    context.fillStyle = '#e0d6bd';
    for (const [x, y] of stars) context.fillRect(x, y, 1, 1);

    context.fillStyle = colors.far;
    context.beginPath();
    context.moveTo(0, 111);
    context.lineTo(45, 54);
    context.lineTo(83, 109);
    context.lineTo(130, 62);
    context.lineTo(177, 111);
    context.lineTo(224, 57);
    context.lineTo(286, 111);
    context.lineTo(320, 79);
    context.lineTo(320, 151);
    context.lineTo(0, 151);
    context.fill();

    context.fillStyle = colors.near;
    for (let x = -7; x < 330; x += 39) {
      const h = 22 + ((x * 7 + 37) % 18);
      context.fillRect(x + 8, 112 - h, 5, h + 18);
      context.fillRect(x, 109 - h, 21, 12);
      context.fillRect(x - 4, 116 - h, 29, 10);
      context.fillRect(x + 3, 101 - h, 14, 9);
    }

    context.fillStyle = colors.ground;
    context.fillRect(0, this.groundY, 320, 29);
    context.fillStyle = '#8ba06c';
    context.fillRect(0, this.groundY, 320, 2);
    context.fillStyle = colors.dirt;
    context.fillRect(0, this.groundY + 5, 320, 25);
    context.fillStyle = '#b88668';
    for (let x = 5; x < 320; x += 23) {
      context.fillRect(x, this.groundY + 11 + (x % 5), 3, 2);
      context.fillRect(x + 9, this.groundY + 21 - (x % 4), 2, 2);
    }

    if (this.battle.regionIndex === 2) {
      context.fillStyle = '#ef8155';
      for (let x = 20; x < 320; x += 71) context.fillRect(x, this.groundY + 2, 2, 3);
    }
  }

  drawShop(context) {
    if (!this.battle.waitingForChoice) return;
    context.fillStyle = '#24273a';
    context.fillRect(8, 128, 45, 23);
    context.fillStyle = '#d4a466';
    context.fillRect(5, 122, 51, 8);
    context.fillStyle = '#f0d17b';
    context.fillRect(5, 122, 25, 4);
    context.fillStyle = '#824c61';
    context.fillRect(30, 122, 26, 4);
    context.fillStyle = '#443d55';
    context.fillRect(11, 132, 38, 4);
    context.fillStyle = '#f3c868';
    context.fillRect(20, 138, 18, 8);
    context.fillStyle = '#d4a466';
    context.fillRect(10, 148, 42, 3);
  }

  renderHud() {
    const healthPercent = (this.player.health / this.player.maxHealth) * 100;
    this.healthText.textContent = `${this.player.health} / ${this.player.maxHealth}`;
    this.healthBar.style.width = `${healthPercent}%`;
    this.healthBar.parentElement.classList.toggle('is-low', healthPercent <= 30);
    this.goldValue.textContent = `ORO ${this.player.gold}`;
    this.swordValue.textContent = this.player.characterClass === 'mage'
      ? `BÁCULO ${this.player.weaponForm.name.toUpperCase()}`
      : `ESPADA ${this.player.weaponForm.name.toUpperCase()}`;
    this.guardianValue.textContent = `GUARDIANES ${this.battle.defeatedGuardians} / 3`;
    this.clockValue.textContent = this.formatTime(this.battle.elapsed);
  }

  render() {
    const context = this.context;
    context.imageSmoothingEnabled = false;
    this.drawBackground(context);
    this.drawShop(context);
    if (this.battle.enemy) this.battle.enemy.draw(context, this.groundY);
    for (const projectile of this.projectiles) projectile.draw(context);
    for (const projectile of this.enemyProjectiles) projectile.draw(context);
    for (const hazard of this.hazards) hazard.draw(context);
    this.player.draw(context, this.groundY);
    this.renderHud();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new Game();
});
