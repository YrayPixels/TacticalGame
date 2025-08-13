export default class VisualEffectsSystem {
    constructor(scene) {
        this.scene = scene;
        this.effects = [];
        this.particleEmitters = new Map();
        
        // Effect types
        this.effectTypes = {
            TOWER_CAPTURE: 'tower_capture',
            UNIT_ARRIVAL: 'unit_arrival',
            POWER_UP_COLLECT: 'power_up_collect',
            TOWER_LEVEL_UP: 'tower_level_up',
            CONNECTION_CREATED: 'connection_created',
            BATTLE_EFFECT: 'battle_effect',
            VICTORY_EFFECT: 'victory_effect',
            DEFEAT_EFFECT: 'defeat_effect'
        };
        
        // Color schemes
        this.colors = {
            player: 0x4CAF50,
            enemy: 0xF44336,
            neutral: 0x9E9E9E,
            powerUp: 0xFFD700,
            victory: 0x4CAF50,
            defeat: 0xF44336
        };
    }
    
    // Tower capture effect with multiple expanding rings
    createTowerCaptureEffect(tower, team) {
        const color = this.colors[team] || this.colors.neutral;
        
        // Multiple expanding rings
        for (let i = 0; i < 5; i++) {
            this.scene.time.delayedCall(i * 100, () => {
                const ring = this.scene.add.graphics();
                ring.lineStyle(4, color, 0.8);
                ring.strokeCircle(tower.x, tower.y, 20 + (i * 10));
                
                this.scene.tweens.add({
                    targets: ring,
                    alpha: 0,
                    scaleX: 4,
                    scaleY: 4,
                    duration: 800,
                    ease: 'Power2',
                    onComplete: () => {
                        ring.destroy();
                    }
                });
            });
        }
        
        // Particle burst
        this.createParticleBurst(tower.x, tower.y, color, 20);
        
        // Screen shake effect
        this.createScreenShake(0.3, 200);
    }
    
    // Unit arrival effect with ripple and particles
    createUnitArrivalEffect(x, y, team) {
        const color = this.colors[team] || this.colors.neutral;
        
        // Ripple effect
        const ripple = this.scene.add.graphics();
        ripple.lineStyle(3, color, 0.6);
        ripple.strokeCircle(x, y, 10);
        
        this.scene.tweens.add({
            targets: ripple,
            alpha: 0,
            scaleX: 3,
            scaleY: 3,
            duration: 400,
            ease: 'Power2',
            onComplete: () => {
                ripple.destroy();
            }
        });
        
        // Small particle burst
        this.createParticleBurst(x, y, color, 8);
    }
    
    // Power-up collection effect
    createPowerUpCollectionEffect(x, y, powerUpType) {
        const color = this.colors.powerUp;
        
        // Sparkle effect
        for (let i = 0; i < 12; i++) {
            this.scene.time.delayedCall(i * 50, () => {
                const sparkle = this.scene.add.graphics();
                sparkle.fillStyle(color, 0.8);
                sparkle.fillCircle(x, y, 3);
                
                const angle = (i / 12) * Math.PI * 2;
                const distance = 30;
                const targetX = x + Math.cos(angle) * distance;
                const targetY = y + Math.sin(angle) * distance;
                
                this.scene.tweens.add({
                    targets: sparkle,
                    x: targetX,
                    y: targetY,
                    alpha: 0,
                    scaleX: 0.1,
                    scaleY: 0.1,
                    duration: 600,
                    ease: 'Power2',
                    onComplete: () => {
                        sparkle.destroy();
                    }
                });
            });
        }
        
        // Collection text
        const text = this.scene.add.text(x, y - 20, 'POWER UP!', {
            fontSize: '16px',
            fill: '#FFD700',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5);
        
        this.scene.tweens.add({
            targets: text,
            y: text.y - 40,
            alpha: 0,
            scaleX: 1.5,
            scaleY: 1.5,
            duration: 1000,
            ease: 'Power2',
            onComplete: () => {
                text.destroy();
            }
        });
    }
    
    // Tower level up effect
    createTowerLevelUpEffect(tower) {
        const color = this.colors.powerUp;
        
        // Level up text
        const levelText = this.scene.add.text(tower.x, tower.y - 60, 'LEVEL UP!', {
            fontSize: '18px',
            fill: '#FFD700',
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(0.5);
        
        // Animate text
        this.scene.tweens.add({
            targets: levelText,
            y: levelText.y - 50,
            alpha: 0,
            scaleX: 1.8,
            scaleY: 1.8,
            duration: 1500,
            ease: 'Power2',
            onComplete: () => {
                levelText.destroy();
            }
        });
        
        // Tower glow effect
        const glow = this.scene.add.graphics();
        glow.lineStyle(8, color, 0.6);
        glow.strokeCircle(tower.x, tower.y, 45);
        
        this.scene.tweens.add({
            targets: glow,
            alpha: 0.2,
            scaleX: 1.8,
            scaleY: 1.8,
            duration: 1000,
            yoyo: true,
            repeat: 2,
            ease: 'Power2',
            onComplete: () => {
                glow.destroy();
            }
        });
        
        // Particle celebration
        this.createParticleBurst(tower.x, tower.y, color, 15);
    }
    
    // Connection created effect
    createConnectionCreatedEffect(sourceTower, targetTower) {
        const color = this.colors[sourceTower.team] || this.colors.neutral;
        
        // Connection line animation
        const line = this.scene.add.graphics();
        line.lineStyle(8, color, 0.8);
        line.moveTo(sourceTower.x, sourceTower.y);
        line.lineTo(targetTower.x, targetTower.y);
        line.strokePath();
        
        // Animate line creation
        line.setAlpha(0);
        this.scene.tweens.add({
            targets: line,
            alpha: 1,
            duration: 300,
            ease: 'Power2'
        });
        
        // Connection nodes at both ends
        this.createConnectionNode(sourceTower.x, sourceTower.y, color);
        this.createConnectionNode(targetTower.x, targetTower.y, color);
        
        // Store line for later removal
        return line;
    }
    
    // Create connection node effect
    createConnectionNode(x, y, color) {
        const node = this.scene.add.graphics();
        node.fillStyle(color, 0.8);
        node.fillCircle(x, y, 8);
        node.lineStyle(2, 0xFFFFFF, 1);
        node.strokeCircle(x, y, 8);
        
        // Pulse animation
        this.scene.tweens.add({
            targets: node,
            scaleX: 1.5,
            scaleY: 1.5,
            duration: 400,
            yoyo: true,
            ease: 'Power2',
            onComplete: () => {
                node.destroy();
            }
        });
    }
    
    // Battle effect with impact particles
    createBattleEffect(x, y, intensity = 1) {
        const color = 0xFF6B6B;
        
        // Impact flash
        const flash = this.scene.add.graphics();
        flash.fillStyle(color, 0.7);
        flash.fillCircle(x, y, 20 * intensity);
        
        this.scene.tweens.add({
            targets: flash,
            alpha: 0,
            scaleX: 2,
            scaleY: 2,
            duration: 300,
            ease: 'Power2',
            onComplete: () => {
                flash.destroy();
            }
        });
        
        // Impact particles
        this.createParticleBurst(x, y, color, 12 * intensity);
        
        // Screen shake
        this.createScreenShake(0.2 * intensity, 150);
    }
    
    // Victory effect with celebration
    createVictoryEffect() {
        const color = this.colors.victory;
        
        // Multiple celebration bursts
        for (let i = 0; i < 8; i++) {
            this.scene.time.delayedCall(i * 200, () => {
                const x = Phaser.Math.Between(100, this.scene.scale.width - 100);
                const y = Phaser.Math.Between(100, this.scene.scale.height - 100);
                this.createParticleBurst(x, y, color, 15);
            });
        }
        
        // Victory text
        const victoryText = this.scene.add.text(
            this.scene.scale.width / 2,
            this.scene.scale.height / 2,
            'VICTORY!',
            {
                fontSize: '48px',
                fill: '#4CAF50',
                stroke: '#000000',
                strokeThickness: 4
            }
        ).setOrigin(0.5);
        
        // Animate victory text
        this.scene.tweens.add({
            targets: victoryText,
            scaleX: 1.2,
            scaleY: 1.2,
            duration: 500,
            yoyo: true,
            repeat: 3,
            ease: 'Power2',
            onComplete: () => {
                this.scene.tweens.add({
                    targets: victoryText,
                    alpha: 0,
                    duration: 1000,
                    ease: 'Power2',
                    onComplete: () => {
                        victoryText.destroy();
                    }
                });
            }
        });
        
        // Screen shake
        this.createScreenShake(0.5, 500);
    }
    
    // Defeat effect
    createDefeatEffect() {
        const color = this.colors.defeat;
        
        // Defeat text
        const defeatText = this.scene.add.text(
            this.scene.scale.width / 2,
            this.scene.scale.height / 2,
            'DEFEAT',
            {
                fontSize: '48px',
                fill: '#F44336',
                stroke: '#000000',
                strokeThickness: 4
            }
        ).setOrigin(0.5);
        
        // Animate defeat text
        this.scene.tweens.add({
            targets: defeatText,
            alpha: 0.7,
            duration: 1000,
            ease: 'Power2',
            onComplete: () => {
                this.scene.tweens.add({
                    targets: defeatText,
                    alpha: 0,
                    duration: 1000,
                    ease: 'Power2',
                    onComplete: () => {
                        defeatText.destroy();
                    }
                });
            }
        });
        
        // Red screen flash
        const flash = this.scene.add.graphics();
        flash.fillStyle(color, 0.3);
        flash.fillRect(0, 0, this.scene.scale.width, this.scene.scale.height);
        
        this.scene.tweens.add({
            targets: flash,
            alpha: 0,
            duration: 1000,
            ease: 'Power2',
            onComplete: () => {
                flash.destroy();
            }
        });
    }
    
    // Particle burst effect
    createParticleBurst(x, y, color, count = 10) {
        for (let i = 0; i < count; i++) {
            const particle = this.scene.add.graphics();
            particle.fillStyle(color, 0.8);
            particle.fillCircle(0, 0, 2);
            
            // Random direction and speed
            const angle = Math.random() * Math.PI * 2;
            const speed = Phaser.Math.Between(50, 150);
            const targetX = x + Math.cos(angle) * speed;
            const targetY = y + Math.sin(angle) * speed;
            
            // Animate particle
            this.scene.tweens.add({
                targets: particle,
                x: targetX,
                y: targetY,
                alpha: 0,
                scaleX: 0.1,
                scaleY: 0.1,
                duration: 800,
                ease: 'Power2',
                onComplete: () => {
                    particle.destroy();
                }
            });
        }
    }
    
    // Screen shake effect
    createScreenShake(intensity = 0.3, duration = 200) {
        const originalX = this.scene.cameras.main.x;
        const originalY = this.scene.cameras.main.y;
        
        // Shake animation
        this.scene.tweens.add({
            targets: this.scene.cameras.main,
            x: originalX + (Math.random() - 0.5) * 20 * intensity,
            y: originalY + (Math.random() - 0.5) * 20 * intensity,
            duration: 50,
            yoyo: true,
            repeat: Math.floor(duration / 50),
            ease: 'Power2',
            onComplete: () => {
                // Reset camera position
                this.scene.cameras.main.x = originalX;
                this.scene.cameras.main.y = originalY;
            }
        });
    }
    
    // Floating text effect
    createFloatingText(x, y, text, color = '#FFFFFF', size = '16px') {
        const textObj = this.scene.add.text(x, y, text, {
            fontSize: size,
            fill: color,
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5);
        
        // Float up and fade
        this.scene.tweens.add({
            targets: textObj,
            y: textObj.y - 40,
            alpha: 0,
            duration: 1000,
            ease: 'Power2',
            onComplete: () => {
                textObj.destroy();
            }
        });
        
        return textObj;
    }
    
    // Clean up
    destroy() {
        this.effects.forEach(effect => {
            if (effect && effect.destroy) {
                effect.destroy();
            }
        });
        this.effects = [];
        this.particleEmitters.clear();
    }
}
