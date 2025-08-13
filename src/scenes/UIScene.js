import Phaser from 'phaser';

export default class UIScene extends Phaser.Scene {
    constructor() {
        super({ key: 'UIScene' });
        
        this.score = 0;
        this.isPaused = false;
    }
    
    create() {
        // Get reference to the game scene
        this.gameScene = this.scene.get('GameScene');
        
        // Create UI background
        this.createUIBackground();
        
        // Create buttons
        this.createButtons();
        
        // Create score display
        this.createScoreDisplay();
        
        // Create instructions
        this.createInstructions();
        

    }
    
    createUIBackground() {
        // Top bar background
        const topBar = this.add.graphics();
        topBar.fillStyle(0x000000, 0.7);
        topBar.fillRect(0, 0, this.scale.width, 60);
        topBar.setScrollFactor(0);
        
        // Bottom instructions bar
        const bottomBar = this.add.graphics();
        bottomBar.fillStyle(0x000000, 0.5);
        bottomBar.fillRect(0, this.scale.height - 80, this.scale.width, 80);
        bottomBar.setScrollFactor(0);
    }
    
    createButtons() {
        // Pause/Resume button
        this.pauseButton = this.add.text(20, 20, 'PAUSE', {
            fontSize: '18px',
            fill: '#ffffff',
            backgroundColor: '#333333',
            padding: { x: 15, y: 8 }
        }).setInteractive().setScrollFactor(0);
        
        this.pauseButton.on('pointerdown', this.togglePause, this);
        this.pauseButton.on('pointerover', () => {
            this.pauseButton.setStyle({ backgroundColor: '#555555' });
        });
        this.pauseButton.on('pointerout', () => {
            this.pauseButton.setStyle({ backgroundColor: '#333333' });
        });
        
        // Restart button
        this.restartButton = this.add.text(140, 20, 'RESTART', {
            fontSize: '18px',
            fill: '#ffffff',
            backgroundColor: '#d32f2f',
            padding: { x: 15, y: 8 }
        }).setInteractive().setScrollFactor(0);
        
        this.restartButton.on('pointerdown', this.restartGame, this);
        this.restartButton.on('pointerover', () => {
            this.restartButton.setStyle({ backgroundColor: '#f44336' });
        });
        this.restartButton.on('pointerout', () => {
            this.restartButton.setStyle({ backgroundColor: '#d32f2f' });
        });
        
        // Mute button
        this.muteButton = this.add.text(260, 20, '🔊', {
            fontSize: '18px',
            fill: '#ffffff',
            backgroundColor: '#333333',
            padding: { x: 15, y: 8 }
        }).setInteractive().setScrollFactor(0);
        
        this.muteButton.on('pointerdown', this.toggleMute, this);
        this.muteButton.on('pointerover', () => {
            this.muteButton.setStyle({ backgroundColor: '#555555' });
        });
        this.muteButton.on('pointerout', () => {
            this.muteButton.setStyle({ backgroundColor: '#333333' });
        });
    }
    
    createScoreDisplay() {
        // Level information
        const currentLevel = this.registry.get('currentLevel') || 1;
        const levelData = this.gameScene.currentLevelData;
        
        this.levelText = this.add.text(this.scale.width / 2, 20, 
            `Level ${currentLevel}: ${levelData ? levelData.name : 'Loading...'}`, {
            fontSize: '18px',
            fill: '#ffffff',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5, 0).setScrollFactor(0);
        
        // Player towers count
        this.playerTowersText = this.add.text(this.scale.width - 20, 20, 'Player Towers: 0', {
            fontSize: '16px',
            fill: '#4CAF50',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(1, 0).setScrollFactor(0);
        
        // Enemy towers count
        this.enemyTowersText = this.add.text(this.scale.width - 20, 45, 'Enemy Towers: 0', {
            fontSize: '16px',
            fill: '#F44336',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(1, 0).setScrollFactor(0);
        
        // Update scores initially
        this.updateScore();
    }
    
    createInstructions() {
        // Instructions text
        const instructions = [
            'Drag from your green towers to send units',
            'Capture neutral (gray) and enemy (red) towers',
            'Goal: Capture all enemy towers!'
        ];
        
        const instructionText = this.add.text(
            this.scale.width / 2, 
            this.scale.height - 40, 
            instructions.join('\n'), 
            {
                fontSize: '14px',
                fill: '#ffffff',
                align: 'center',
                lineSpacing: 5
            }
        ).setOrigin(0.5).setScrollFactor(0);
    }
    
    togglePause() {
        this.isPaused = !this.isPaused;
        
        if (this.isPaused) {
            this.scene.pause('GameScene');
            this.pauseButton.setText('RESUME');
            
            // Show pause overlay
            this.pauseOverlay = this.add.graphics();
            this.pauseOverlay.fillStyle(0x000000, 0.7);
            this.pauseOverlay.fillRect(0, 0, this.scale.width, this.scale.height);
            this.pauseOverlay.setScrollFactor(0);
            
            this.pausedText = this.add.text(
                this.scale.width / 2, 
                this.scale.height / 2, 
                'GAME PAUSED\nClick RESUME to continue', 
                {
                    fontSize: '24px',
                    fill: '#ffffff',
                    align: 'center',
                    lineSpacing: 10
                }
            ).setOrigin(0.5).setScrollFactor(0);
        } else {
            this.scene.resume('GameScene');
            this.pauseButton.setText('PAUSE');
            
            // Hide pause overlay
            if (this.pauseOverlay) {
                this.pauseOverlay.destroy();
                this.pauseOverlay = null;
            }
            if (this.pausedText) {
                this.pausedText.destroy();
                this.pausedText = null;
            }
        }
    }
    
    restartGame() {
        // Reset pause state
        if (this.isPaused) {
            this.togglePause();
        }
        
        // Check if we should advance to next level
        if (this.isLevelComplete && this.gameScene.levelManager) {
            const nextLevel = this.gameScene.levelManager.getNextLevel();
            if (nextLevel) {
                this.registry.set('currentLevel', nextLevel);
                console.log(`Advancing to level ${nextLevel}`);
            }
        }
        
        // Reset completion flag
        this.isLevelComplete = false;
        
        // Restart the game scene
        this.scene.restart('GameScene');
        this.scene.restart('UIScene');
    }
    
    toggleMute() {
        if (this.gameScene && this.gameScene.audioManager) {
            const isMuted = this.gameScene.audioManager.toggleMute();
            
            // Update button text
            this.muteButton.setText(isMuted ? '🔇' : '🔊');
            
            // Update button color
            this.muteButton.setStyle({ 
                backgroundColor: isMuted ? '#d32f2f' : '#333333' 
            });
        }
    }
    
    updateScore() {
        if (!this.gameScene || !this.gameScene.towers) return;
        
        const playerTowers = this.gameScene.towers.filter(tower => 
            tower.team === this.gameScene.TEAMS.PLAYER
        ).length;
        
        const enemyTowers = this.gameScene.towers.filter(tower => 
            tower.team === this.gameScene.TEAMS.ENEMY
        ).length;
        
        this.playerTowersText.setText(`Player Towers: ${playerTowers}`);
        this.enemyTowersText.setText(`Enemy Towers: ${enemyTowers}`);
        
        // Check win/lose conditions
        if (enemyTowers === 0) {
            this.showVictory();
        } else if (playerTowers === 0) {
            this.showDefeat();
        }
    }
    
    showVictory() {
        // Play victory audio
        if (this.gameScene && this.gameScene.audioManager) {
            this.gameScene.audioManager.setAudioState(this.gameScene.audioManager.audioStates.VICTORY);
        }
        
        const victoryOverlay = this.add.graphics();
        victoryOverlay.fillStyle(0x4CAF50, 0.8);
        victoryOverlay.fillRect(0, 0, this.scale.width, this.scale.height);
        victoryOverlay.setScrollFactor(0);
        
        // Handle level completion
        const currentLevel = this.registry.get('currentLevel') || 1;
        if (this.gameScene.levelManager) {
            this.gameScene.levelManager.completeLevel(currentLevel);
        }
        
        // Check if there's a next level
        const nextLevel = this.gameScene.levelManager ? this.gameScene.levelManager.getNextLevel() : null;
        let victoryText = 'VICTORY!\nYou captured all enemy towers!';
        
        if (nextLevel) {
            victoryText += `\n\nLevel ${currentLevel} Complete!\nClick RESTART for next level`;
        } else {
            victoryText += '\n\nAll levels complete!\nYou are the ultimate commander!';
        }
        
        this.add.text(
            this.scale.width / 2, 
            this.scale.height / 2, 
            victoryText, 
            {
                fontSize: '24px',
                fill: '#ffffff',
                align: 'center',
                lineSpacing: 15,
                stroke: '#000000',
                strokeThickness: 3
            }
        ).setOrigin(0.5).setScrollFactor(0);
        
        this.scene.pause('GameScene');
        this.isLevelComplete = true;
    }
    
    showDefeat() {
        // Play defeat audio
        if (this.gameScene && this.gameScene.audioManager) {
            this.gameScene.audioManager.setAudioState(this.gameScene.audioManager.audioStates.DEFEAT);
        }
        
        const defeatOverlay = this.add.graphics();
        defeatOverlay.fillStyle(0xF44336, 0.8);
        defeatOverlay.fillRect(0, 0, this.scale.width, this.scale.height);
        defeatOverlay.setScrollFactor(0);
        
        this.add.text(
            this.scale.width / 2, 
            this.scale.height / 2, 
            'DEFEAT!\nAll your towers were captured!\n\nClick RESTART to try again', 
            {
                fontSize: '28px',
                fill: '#ffffff',
                align: 'center',
                lineSpacing: 15,
                stroke: '#000000',
                strokeThickness: 3
            }
        ).setOrigin(0.5).setScrollFactor(0);
        
        this.scene.pause('GameScene');
    }
    
    update() {
        // Update score display periodically
        this.updateScore();
    }
} 