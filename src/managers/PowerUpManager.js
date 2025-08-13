export default class PowerUpManager {
    constructor(scene) {
        this.scene = scene;
        this.powerUps = [];
        this.activeEffects = new Map();
        this.powerUpTypes = {
            SPEED_BOOST: 'speed_boost',
            UNIT_BOOST: 'unit_boost',
            TOWER_SHIELD: 'tower_shield',
            HEALING: 'healing',
            RAPID_FIRE: 'rapid_fire',
            // NEW: Strategic power-ups
            STEALTH_MODE: 'stealth_mode',
            CHAIN_REACTION: 'chain_reaction',
            TIME_FREEZE: 'time_freeze',
            TERRITORY_CONTROL: 'territory_control',
            MASS_CONVERSION: 'mass_conversion',
            TACTICAL_NUKE: 'tactical_nuke'
        };
        
        // Power-up spawn settings
        this.spawnInterval = 15000; // 15 seconds
        this.maxPowerUps = 3;
        this.powerUpLifetime = 10000; // 10 seconds
        
        // Power-up effects
        this.effects = {
            [this.powerUpTypes.SPEED_BOOST]: {
                duration: 8000,
                multiplier: 2.0,
                color: 0x00FFFF,
                icon: '⚡'
            },
            [this.powerUpTypes.UNIT_BOOST]: {
                duration: 10000,
                multiplier: 1.5,
                color: 0xFFD700,
                icon: '💪'
            },
            [this.powerUpTypes.TOWER_SHIELD]: {
                duration: 12000,
                multiplier: 1.0,
                color: 0x4169E1,
                icon: '🛡️'
            },
            [this.powerUpTypes.HEALING]: {
                duration: 5000,
                multiplier: 1.0,
                color: 0x32CD32,
                icon: '❤️'
            },
            [this.powerUpTypes.RAPID_FIRE]: {
                duration: 6000,
                multiplier: 3.0,
                color: 0xFF4500,
                icon: '🔥'
            },
            // NEW: Strategic power-up effects
            [this.powerUpTypes.STEALTH_MODE]: {
                duration: 15000,
                multiplier: 1.0,
                color: 0x800080,
                icon: '👻'
            },
            [this.powerUpTypes.CHAIN_REACTION]: {
                duration: 12000,
                multiplier: 2.5,
                color: 0xFF1493,
                icon: '💥'
            },
            [this.powerUpTypes.TIME_FREEZE]: {
                duration: 8000,
                multiplier: 1.0,
                color: 0x00CED1,
                icon: '⏰'
            },
            [this.powerUpTypes.TERRITORY_CONTROL]: {
                duration: 20000,
                multiplier: 1.0,
                color: 0x228B22,
                icon: '🗺️'
            },
            [this.powerUpTypes.MASS_CONVERSION]: {
                duration: 10000,
                multiplier: 1.0,
                color: 0xFF69B4,
                icon: '🔄'
            },
            [this.powerUpTypes.TACTICAL_NUKE]: {
                duration: 5000,
                multiplier: 5.0,
                color: 0xFF0000,
                icon: '☢️'
            }
        };
    }
    
    start() {
        // Start spawning power-ups
        this.scene.time.addEvent({
            delay: this.spawnInterval,
            callback: this.spawnPowerUp,
            callbackScope: this,
            loop: true
        });
    }
    
    spawnPowerUp() {
        if (this.powerUps.length >= this.maxPowerUps) return;
        
        // Random position on the map
        const x = Phaser.Math.Between(100, this.scene.scale.width - 100);
        const y = Phaser.Math.Between(100, this.scene.scale.height - 100);
        
        // Random power-up type
        const types = Object.values(this.powerUpTypes);
        const type = types[Phaser.Math.Between(0, types.length - 1)];
        
        const powerUp = this.createPowerUp(x, y, type);
        this.powerUps.push(powerUp);
        
        // Auto-destroy after lifetime
        this.scene.time.delayedCall(this.powerUpLifetime, () => {
            this.removePowerUp(powerUp);
        });
    }
    
    createPowerUp(x, y, type) {
        const effect = this.effects[type];
        
        // Create container
        const powerUp = this.scene.add.container(x, y);
        
        // Background circle
        const background = this.scene.add.graphics();
        background.fillStyle(effect.color, 0.8);
        background.fillCircle(0, 0, 25);
        background.lineStyle(3, 0xFFFFFF, 1);
        background.strokeCircle(0, 0, 25);
        powerUp.add(background);
        
        // Icon text
        const icon = this.scene.add.text(0, 0, effect.icon, {
            fontSize: '24px',
            fill: '#FFFFFF'
        }).setOrigin(0.5);
        powerUp.add(icon);
        
        // Pulsing animation
        this.scene.tweens.add({
            targets: powerUp,
            scaleX: 1.2,
            scaleY: 1.2,
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
        
        // Make interactive
        powerUp.setSize(50, 50);
        powerUp.setInteractive();
        powerUp.on('pointerdown', () => this.collectPowerUp(powerUp, type));
        
        // Store properties
        powerUp.type = type;
        powerUp.effect = effect;
        powerUp.background = background;
        powerUp.icon = icon;
        
        return powerUp;
    }
    
    collectPowerUp(powerUp, type) {
        // Find nearest player tower
        const playerTowers = this.scene.towers.filter(t => t.team === this.scene.TEAMS.PLAYER);
        if (playerTowers.length === 0) return;
        
        const nearestTower = this.getNearestTower(powerUp, playerTowers);
        this.applyPowerUp(nearestTower, type);
        
        // Remove power-up
        this.removePowerUp(powerUp);
        
        // Play collection effect
        this.createCollectionEffect(powerUp.x, powerUp.y, type);
        
        // Broadcast multiplayer action if active
        if (this.scene.multiplayerManager && this.scene.multiplayerManager.isActive) {
            this.scene.multiplayerManager.onPlayerAction({
                type: 'POWER_UP_COLLECTED',
                powerUpType: type,
                towerId: nearestTower.id,
                towerTeam: nearestTower.team,
                position: { x: powerUp.x, y: powerUp.y },
                timestamp: this.scene.time.now
            });
        }
    }
    
    applyPowerUp(tower, type) {
        const effect = this.effects[type];
        const effectId = `${tower.id}_${type}`;
        
        // Remove existing effect of same type
        if (this.activeEffects.has(effectId)) {
            this.removeEffect(effectId);
        }
        
        // Apply new effect
        switch (type) {
            case this.powerUpTypes.SPEED_BOOST:
                this.applySpeedBoost(tower, effect);
                break;
            case this.powerUpTypes.UNIT_BOOST:
                this.applyUnitBoost(tower, effect);
                break;
            case this.powerUpTypes.TOWER_SHIELD:
                this.applyTowerShield(tower, effect);
                break;
            case this.powerUpTypes.HEALING:
                this.applyHealing(tower, effect);
                break;
            case this.powerUpTypes.RAPID_FIRE:
                this.applyRapidFire(tower, effect);
                break;
            // NEW: Strategic power-up applications
            case this.powerUpTypes.STEALTH_MODE:
                this.applyStealthMode(tower, effect);
                break;
            case this.powerUpTypes.CHAIN_REACTION:
                this.applyChainReaction(tower, effect);
                break;
            case this.powerUpTypes.TIME_FREEZE:
                this.applyTimeFreeze(tower, effect);
                break;
            case this.powerUpTypes.TERRITORY_CONTROL:
                this.applyTerritoryControl(tower, effect);
                break;
            case this.powerUpTypes.MASS_CONVERSION:
                this.applyMassConversion(tower, effect);
                break;
            case this.powerUpTypes.TACTICAL_NUKE:
                this.applyTacticalNuke(tower, effect);
                break;
        }
        
        // Store effect
        this.activeEffects.set(effectId, {
            tower: tower,
            type: type,
            effect: effect,
            startTime: this.scene.time.now
        });
        
        // Auto-remove after duration
        this.scene.time.delayedCall(effect.duration, () => {
            this.removeEffect(effectId);
        });
        
        // Visual feedback
        this.createPowerUpEffect(tower, type);
        
        // Broadcast multiplayer action if active
        if (this.scene.multiplayerManager && this.scene.multiplayerManager.isActive) {
            this.scene.multiplayerManager.onPlayerAction({
                type: 'POWER_UP_APPLIED',
                powerUpType: type,
                towerId: tower.id,
                towerTeam: tower.team,
                effectDuration: effect.duration,
                timestamp: this.scene.time.now
            });
        }
    }
    
    applySpeedBoost(tower, effect) {
        // Increase unit movement speed
        const originalSpeed = this.scene.unitSpeed;
        this.scene.unitSpeed = originalSpeed * effect.multiplier;
        
        // Store original value for restoration
        tower.originalSpeed = originalSpeed;
    }
    
    applyUnitBoost(tower, effect) {
        // Increase unit strength (more units per attack)
        tower.unitBoostMultiplier = effect.multiplier;
    }
    
    applyTowerShield(tower, effect) {
        // Add shield effect
        tower.hasShield = true;
        tower.shieldStrength = 3; // Can take 3 hits
    }
    
    applyHealing(tower, effect) {
        // Heal tower to full
        const oldUnits = tower.units;
        tower.units = Math.min(tower.units + 5, tower.maxUnits);
        
        // Update display
        tower.unitText.setText(tower.units.toString());
        this.scene.updateTowerLevelDisplay(tower);
        
        // Visual healing effect
        this.createHealingEffect(tower, oldUnits, tower.units);
    }
    
    applyRapidFire(tower, effect) {
        // Increase spawn rate temporarily
        const originalSpawnRate = this.scene.unitSpawnRate;
        this.scene.unitSpawnRate = originalSpawnRate / effect.multiplier;
        
        // Store original value for restoration
        tower.originalSpawnRate = originalSpawnRate;
    }
    
    // NEW: Strategic power-up implementations
    applyStealthMode(tower, effect) {
        // Make tower invisible to enemy AI temporarily
        tower.isStealth = true;
        tower.stealthAlpha = 0.3;
        
        // Apply visual stealth effect
        if (tower.container) {
            this.scene.tweens.add({
                targets: tower.container,
                alpha: tower.stealthAlpha,
                duration: 500,
                ease: 'Power2'
            });
        }
    }
    
    applyChainReaction(tower, effect) {
        // When this tower attacks, nearby enemy towers take damage
        tower.hasChainReaction = true;
        tower.chainReactionRange = 150;
        tower.chainReactionDamage = Math.floor(tower.units * 0.3);
        
        // Visual chain effect
        this.createChainReactionEffect(tower);
        
        // Broadcast multiplayer action if active
        if (this.scene.multiplayerManager && this.scene.multiplayerManager.isActive) {
            this.scene.multiplayerManager.onPlayerAction({
                type: 'CHAIN_REACTION_ACTIVATED',
                towerId: tower.id,
                towerTeam: tower.team,
                chainRange: tower.chainReactionRange,
                chainDamage: tower.chainReactionDamage,
                timestamp: this.scene.time.now
            });
        }
    }
    
    applyTimeFreeze(tower, effect) {
        // Freeze enemy AI thinking temporarily
        this.scene.isTimeFrozen = true;
        this.scene.timeFreezeEndTime = this.scene.time.now + effect.duration;
        
        // Visual time freeze effect
        this.createTimeFreezeEffect();
        
        // Resume AI after duration
        this.scene.time.delayedCall(effect.duration, () => {
            this.scene.isTimeFrozen = false;
        });
        
        // Broadcast multiplayer action if active
        if (this.scene.multiplayerManager && this.scene.multiplayerManager.isActive) {
            this.scene.multiplayerManager.onPlayerAction({
                type: 'TIME_FREEZE_USED',
                towerId: tower.id,
                towerTeam: tower.team,
                freezeDuration: effect.duration,
                timestamp: this.scene.time.now
            });
        }
    }
    
    applyTerritoryControl(tower, effect) {
        // Tower can capture neutral towers from a distance
        tower.hasTerritoryControl = true;
        tower.territoryControlRange = 300;
        
        // Visual territory effect
        this.createTerritoryControlEffect(tower);
        
        // Broadcast multiplayer action if active
        if (this.scene.multiplayerManager && this.scene.multiplayerManager.isActive) {
            this.scene.multiplayerManager.onPlayerAction({
                type: 'TERRITORY_CONTROL_ACTIVATED',
                towerId: tower.id,
                towerTeam: tower.team,
                controlRange: tower.territoryControlRange,
                timestamp: this.scene.time.now
            });
        }
    }
    
    applyMassConversion(tower, effect) {
        // Convert nearby neutral towers to player control
        const neutralTowers = this.scene.towers.filter(t => 
            t.team === this.scene.TEAMS.NEUTRAL &&
            Phaser.Math.Distance.Between(tower.x, tower.y, t.x, t.y) <= 200
        );
        
        neutralTowers.forEach(neutralTower => {
            if (neutralTower.units <= 2) {
                this.convertTower(neutralTower, this.scene.TEAMS.PLAYER);
            }
        });
        
        // Visual conversion effect
        this.createMassConversionEffect(tower, neutralTowers.length);
        
        // Broadcast multiplayer action if active
        if (this.scene.multiplayerManager && this.scene.multiplayerManager.isActive) {
            this.scene.multiplayerManager.onPlayerAction({
                type: 'MASS_CONVERSION_USED',
                towerId: tower.id,
                towerTeam: tower.team,
                convertedTowers: neutralTowers.map(t => ({ id: t.id, team: t.team, units: t.units })),
                timestamp: this.scene.time.now
            });
        }
    }
    
    applyTacticalNuke(tower, effect) {
        // Massive damage to all enemy towers in range
        const enemyTowers = this.scene.towers.filter(t => 
            t.team === this.scene.TEAMS.ENEMY &&
            Phaser.Math.Distance.Between(tower.x, tower.y, t.x, t.y) <= 250
        );
        
        enemyTowers.forEach(enemyTower => {
            const damage = Math.floor(tower.units * effect.multiplier);
            enemyTower.units = Math.max(0, enemyTower.units - damage);
            
            // Update enemy tower display
            if (enemyTower.unitText) {
                enemyTower.unitText.setText(enemyTower.units.toString());
            }
            
            // Check if tower was destroyed
            if (enemyTower.units <= 0) {
                this.scene.onUnitArrival(enemyTower, this.scene.TEAMS.PLAYER);
            }
        });
        
        // Visual nuke effect
        this.createTacticalNukeEffect(tower, enemyTowers);
        
        // Broadcast multiplayer action if active
        if (this.scene.multiplayerManager && this.scene.multiplayerManager.isActive) {
            this.scene.multiplayerManager.onPlayerAction({
                type: 'TACTICAL_NUKE_USED',
                towerId: tower.id,
                towerTeam: tower.team,
                affectedTowers: enemyTowers.map(t => ({ id: t.id, team: t.team, units: t.units })),
                damage: Math.floor(tower.units * effect.multiplier),
                timestamp: this.scene.time.now
            });
        }
    }
    
    removeEffect(effectId) {
        const effectData = this.activeEffects.get(effectId);
        if (!effectData) return;
        
        const { tower, type } = effectData;
        
        // Restore original values
        switch (type) {
            case this.powerUpTypes.SPEED_BOOST:
                if (tower.originalSpeed) {
                    this.scene.unitSpeed = tower.originalSpeed;
                    delete tower.originalSpeed;
                }
                break;
            case this.powerUpTypes.UNIT_BOOST:
                delete tower.unitBoostMultiplier;
                break;
            case this.powerUpTypes.TOWER_SHIELD:
                tower.hasShield = false;
                tower.shieldStrength = 0;
                break;
            case this.powerUpTypes.RAPID_FIRE:
                if (tower.originalSpawnRate) {
                    this.scene.unitSpawnRate = tower.originalSpawnRate;
                    delete tower.originalSpawnRate;
                }
                break;
            // NEW: Cleanup for strategic power-ups
            case this.powerUpTypes.STEALTH_MODE:
                tower.isStealth = false;
                if (tower.container) {
                    this.scene.tweens.add({
                        targets: tower.container,
                        alpha: 1,
                        duration: 500,
                        ease: 'Power2'
                    });
                }
                break;
            case this.powerUpTypes.CHAIN_REACTION:
                tower.hasChainReaction = false;
                delete tower.chainReactionRange;
                delete tower.chainReactionDamage;
                break;
            case this.powerUpTypes.TERRITORY_CONTROL:
                tower.hasTerritoryControl = false;
                delete tower.territoryControlRange;
                if (tower.territoryEffect) {
                    tower.territoryEffect.destroy();
                    delete tower.territoryEffect;
                }
                break;
        }
        
        // Broadcast multiplayer action if active
        if (this.scene.multiplayerManager && this.scene.multiplayerManager.isActive) {
            this.scene.multiplayerManager.onPlayerAction({
                type: 'POWER_UP_EXPIRED',
                powerUpType: type,
                towerId: tower.id,
                towerTeam: tower.team,
                timestamp: this.scene.time.now
            });
        }
        
        this.activeEffects.delete(effectId);
    }
    
    removePowerUp(powerUp) {
        const index = this.powerUps.indexOf(powerUp);
        if (index > -1) {
            this.powerUps.splice(index, 1);
        }
        
        if (powerUp) {
            powerUp.destroy();
        }
    }
    
    getNearestTower(powerUp, towers) {
        let nearest = towers[0];
        let minDistance = Phaser.Math.Distance.Between(
            powerUp.x, powerUp.y, nearest.x, nearest.y
        );
        
        for (let i = 1; i < towers.length; i++) {
            const distance = Phaser.Math.Distance.Between(
                powerUp.x, powerUp.y, towers[i].x, towers[i].y
            );
            
            if (distance < minDistance) {
                minDistance = distance;
                nearest = towers[i];
            }
        }
        
        return nearest;
    }
    
    createCollectionEffect(x, y, type) {
        const effect = this.effects[type];
        
        // Expanding ring effect
        const ring = this.scene.add.graphics();
        ring.lineStyle(4, effect.color, 1);
        ring.strokeCircle(x, y, 20);
        
        this.scene.tweens.add({
            targets: ring,
            alpha: 0,
            scaleX: 3,
            scaleY: 3,
            duration: 500,
            ease: 'Power2',
            onComplete: () => {
                ring.destroy();
            }
        });
    }
    
    createPowerUpEffect(tower, type) {
        const effect = this.effects[type];
        
        // Tower glow effect
        const glow = this.scene.add.graphics();
        glow.lineStyle(6, effect.color, 0.8);
        glow.strokeCircle(tower.x, tower.y, 40);
        
        this.scene.tweens.add({
            targets: glow,
            alpha: 0.3,
            scaleX: 1.5,
            scaleY: 1.5,
            duration: 1000,
            yoyo: true,
            repeat: 2,
            ease: 'Power2',
            onComplete: () => {
                glow.destroy();
            }
        });
    }
    
    createHealingEffect(tower, oldUnits, newUnits) {
        // Healing numbers effect
        const healText = this.scene.add.text(tower.x, tower.y - 50, `+${newUnits - oldUnits}`, {
            fontSize: '20px',
            fill: '#32CD32',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5);
        
        this.scene.tweens.add({
            targets: healText,
            y: healText.y - 30,
            alpha: 0,
            duration: 1000,
            ease: 'Power2',
            onComplete: () => {
                healText.destroy();
            }
        });
    }
    
    // NEW: Visual effects for strategic power-ups
    createChainReactionEffect(tower) {
        const chainEffect = this.scene.add.graphics();
        chainEffect.lineStyle(3, 0xFF1493, 0.8);
        chainEffect.strokeCircle(tower.x, tower.y, tower.chainReactionRange);
        
        this.scene.tweens.add({
            targets: chainEffect,
            alpha: 0,
            scaleX: 1.5,
            scaleY: 1.5,
            duration: 1000,
            ease: 'Power2',
            onComplete: () => {
                chainEffect.destroy();
            }
        });
    }
    
    createTimeFreezeEffect() {
        // Create a time freeze overlay
        const timeFreezeOverlay = this.scene.add.graphics();
        timeFreezeOverlay.fillStyle(0x00CED1, 0.3);
        timeFreezeOverlay.fillRect(0, 0, this.scene.scale.width, this.scene.scale.height);
        
        // Add time freeze text
        const freezeText = this.scene.add.text(this.scene.scale.width / 2, 100, 'TIME FROZEN!', {
            fontSize: '48px',
            fill: '#00CED1',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5);
        
        // Animate the overlay
        this.scene.tweens.add({
            targets: [timeFreezeOverlay, freezeText],
            alpha: 0,
            duration: 8000,
            ease: 'Power2',
            onComplete: () => {
                timeFreezeOverlay.destroy();
                freezeText.destroy();
            }
        });
    }
    
    createTerritoryControlEffect(tower) {
        const territoryEffect = this.scene.add.graphics();
        territoryEffect.lineStyle(4, 0x228B22, 0.6);
        territoryEffect.strokeCircle(tower.x, tower.y, tower.territoryControlRange);
        
        // Pulsing territory effect
        this.scene.tweens.add({
            targets: territoryEffect,
            alpha: 0.3,
            scaleX: 1.2,
            scaleY: 1.2,
            duration: 2000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
        
        // Store for cleanup
        tower.territoryEffect = territoryEffect;
    }
    
    createMassConversionEffect(tower, convertedCount) {
        // Show conversion count
        const conversionText = this.scene.add.text(tower.x, tower.y - 80, `+${convertedCount} TOWERS`, {
            fontSize: '24px',
            fill: '#FF69B4',
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(0.5);
        
        // Animate conversion effect
        this.scene.tweens.add({
            targets: conversionText,
            y: conversionText.y - 50,
            alpha: 0,
            scaleX: 1.5,
            scaleY: 1.5,
            duration: 1500,
            ease: 'Power2',
            onComplete: () => {
                conversionText.destroy();
            }
        });
    }
    
    createTacticalNukeEffect(tower, affectedTowers) {
        // Create explosion effect at source tower
        const explosion = this.scene.add.graphics();
        explosion.fillStyle(0xFF0000, 0.8);
        explosion.fillCircle(tower.x, tower.y, 50);
        
        // Expand explosion
        this.scene.tweens.add({
            targets: explosion,
            scaleX: 5,
            scaleY: 5,
            alpha: 0,
            duration: 1000,
            ease: 'Power2',
            onComplete: () => {
                explosion.destroy();
            }
        });
        
        // Show damage numbers on affected towers
        affectedTowers.forEach(enemyTower => {
            const damageText = this.scene.add.text(enemyTower.x, enemyTower.y - 40, 'NUKE!', {
                fontSize: '20px',
                fill: '#FF0000',
                stroke: '#000000',
                strokeThickness: 2
            }).setOrigin(0.5);
            
            this.scene.tweens.add({
                targets: damageText,
                y: damageText.y - 30,
                alpha: 0,
                duration: 1000,
                ease: 'Power2',
                onComplete: () => {
                    damageText.destroy();
                }
            });
        });
    }
    
    convertTower(tower, newTeam) {
        // Convert neutral tower to player control
        const oldTeam = tower.team;
        tower.team = newTeam;
        
        // Update tower appearance
        if (tower.container) {
            tower.container.destroy();
        }
        
        // Create new tower container with player team
        tower.container = this.scene.createTowerContainer(tower.x, tower.y, newTeam, tower.units, tower.id, tower.level);
        this.scene.towers.push(tower.container);
        
        // Play conversion sound
        if (this.scene.audioManager) {
            this.scene.audioManager.playTowerCapture();
        }
        
        // Broadcast multiplayer action if active
        if (this.scene.multiplayerManager && this.scene.multiplayerManager.isActive) {
            this.scene.multiplayerManager.onPlayerAction({
                type: 'TOWER_CONVERTED',
                towerId: tower.id,
                oldTeam: oldTeam,
                newTeam: newTeam,
                position: { x: tower.x, y: tower.y },
                timestamp: this.scene.time.now
            });
        }
        
        console.log(`Tower ${tower.id} converted from ${oldTeam} to ${newTeam}`);
    }
    
    // Check if tower has active effects
    getTowerEffects(tower) {
        const effects = [];
        for (let [effectId, effectData] of this.activeEffects) {
            if (effectData.tower.id === tower.id) {
                effects.push(effectData);
            }
        }
        return effects;
    }
    
    // Clean up
    destroy() {
        this.powerUps.forEach(powerUp => powerUp.destroy());
        this.powerUps = [];
        this.activeEffects.clear();
    }
}
