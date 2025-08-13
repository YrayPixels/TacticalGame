import Phaser from 'phaser';

export default class Unit extends Phaser.GameObjects.Container {
    constructor(scene, x, y, team, targetTower) {
        super(scene, x, y);
        
        this.scene = scene;
        this.team = team;
        this.targetTower = targetTower;
        this.speed = scene.unitSpeed || 100;
        
        // Create unit sprite - use sprite sheet or fallback
        if (scene.usingSpriteSheet && scene.unitSprites) {
            const spriteIndex = scene.unitSprites[team];
            this.unitSprite = scene.add.sprite(0, 0, 'spritesheet', spriteIndex);
            this.unitSprite.setScale(0.35); // Slightly larger for better visibility
            this.unitSprite.setOrigin(0.5, 0.5); // Center the sprite properly
        } else {
            // Fallback to colored graphics
            this.unitSprite = scene.add.sprite(0, 0, 'unit_fallback');
            this.unitSprite.setTint(scene.TEAM_COLORS[team]);
            this.unitSprite.setScale(0.8);
            this.unitSprite.setOrigin(0.5, 0.5);
        }
        this.add(this.unitSprite);
        
        // Add to scene
        scene.add.existing(this);
        scene.physics.add.existing(this);
        
        // Set up physics body
        this.body.setSize(16, 16);
        this.body.setCollideWorldBounds(false);
        
        // Movement properties
        this.isMoving = true;
        this.hasArrived = false;
        
        // Start movement towards target
        this.moveToTarget();
        
        // Add some visual flair
        this.setScale(0.1);
        scene.tweens.add({
            targets: this,
            scaleX: 1,
            scaleY: 1,
            duration: 200,
            ease: 'Back.easeOut'
        });
    }
    
    moveToTarget() {
        if (!this.targetTower || this.hasArrived) return;
        
        const distance = Phaser.Math.Distance.Between(
            this.x, this.y, 
            this.targetTower.x, this.targetTower.y
        );
        
        const duration = (distance / this.speed) * 1000;
        
        // Create movement tween
        this.moveTween = this.scene.tweens.add({
            targets: this,
            x: this.targetTower.x,
            y: this.targetTower.y,
            duration: duration,
            ease: 'Linear',
            onComplete: () => {
                this.arriveAtTarget();
            }
        });
        
        // Add slight bobbing animation
        this.scene.tweens.add({
            targets: this.unitSprite,
            y: -3,
            duration: 300,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }
    
    arriveAtTarget() {
        if (this.hasArrived) return;
        
        this.hasArrived = true;
        this.isMoving = false;
        
        // Notify the game scene about arrival
        if (this.scene.onUnitArrival) {
            this.scene.onUnitArrival(this.targetTower, this.team);
        }
        
        // Create arrival effect
        this.createArrivalEffect();
        
        // Remove this unit
        this.destroy();
    }
    
    createArrivalEffect() {
        // Flash effect
        const flash = this.scene.add.graphics();
        flash.fillStyle(this.scene.TEAM_COLORS[this.team], 0.6);
        flash.fillCircle(this.x, this.y, 20);
        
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
        
        // Unit disappear effect
        this.scene.tweens.add({
            targets: this,
            scaleX: 0,
            scaleY: 0,
            alpha: 0,
            duration: 200,
            ease: 'Back.easeIn'
        });
    }
    
    update() {
        // Update unit state if needed
        if (this.isMoving && !this.hasArrived) {
            // Could add additional movement logic here
        }
    }
    
    destroy() {
        // Clean up tweens
        if (this.moveTween) {
            this.moveTween.stop();
        }
        
        // Remove from units array
        if (this.scene.units) {
            const index = this.scene.units.indexOf(this);
            if (index > -1) {
                this.scene.units.splice(index, 1);
            }
        }
        
        super.destroy();
    }
} 