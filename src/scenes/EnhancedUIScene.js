import Phaser from 'phaser';

export default class EnhancedUIScene extends Phaser.Scene {
    constructor() {
        super({ key: 'EnhancedUIScene' });
        
        this.gameScene = null;
        this.uiElements = {};
        this.isPaused = false;
        this.gameStartTime = 0;
        this.elapsedTime = 0;
        
        // UI settings
        this.uiConfig = {
            padding: 20,
            barHeight: 20,
            fontSize: 16,
            colors: {
                background: 0x000000,
                backgroundAlpha: 0.7,
                health: 0x4CAF50,
                healthLow: 0xFF5722,
                experience: 0x2196F3,
                score: 0xFFD700,
                timer: 0xFFFFFF
            }
        };
    }
    
    create() {
        // Get reference to game scene
        this.gameScene = this.scene.get('GameScene');
        
        // Create UI container
        this.createUIContainer();
        
        // Create top HUD
        this.createTopHUD();
        
        // Create side panel
        this.createSidePanel();
        
        // Create bottom controls
        this.createBottomControls();
        
        // Create pause overlay
        this.createPauseOverlay();
        
        // Start UI update loop
        this.startUIUpdates();
        
        // Set up input handlers
        this.setupInputHandlers();
        
        console.log('Enhanced UI Scene created');
    }
    
    createUIContainer() {
        this.uiElements.container = this.add.container(0, 0);
        this.uiElements.container.setDepth(1000);
    }
    
    createTopHUD() {
        const topHUD = this.add.container(0, 0);
        
        // Background panel
        const background = this.add.graphics();
        background.fillStyle(this.uiConfig.colors.background, this.uiConfig.colors.backgroundAlpha);
        background.fillRoundedRect(0, 0, this.scale.width, 80, 10);
        background.lineStyle(2, 0xFFFFFF, 0.8);
        background.strokeRoundedRect(0, 0, this.scale.width, 80, 10);
        topHUD.add(background);
        
        // Score display
        this.uiElements.scoreText = this.add.text(20, 20, 'Score: 0', {
            fontSize: '20px',
            fill: '#FFD700',
            stroke: '#000000',
            strokeThickness: 2
        });
        topHUD.add(this.uiElements.scoreText);
        
        // Level display
        this.uiElements.levelText = this.add.text(200, 20, 'Level: 1', {
            fontSize: '20px',
            fill: '#FFFFFF',
            stroke: '#000000',
            strokeThickness: 2
        });
        topHUD.add(this.uiElements.levelText);
        
        // Experience bar
        this.createExperienceBar(topHUD, 400, 25);
        
        // Timer display
        this.uiElements.timerText = this.add.text(this.scale.width - 200, 20, 'Time: 00:00', {
            fontSize: '20px',
            fill: '#FFFFFF',
            stroke: '#000000',
            strokeThickness: 2
        });
        topHUD.add(this.uiElements.timerText);
        
        // Pause button
        this.uiElements.pauseButton = this.add.text(this.scale.width - 80, 20, '⏸️', {
            fontSize: '24px',
            fill: '#FFFFFF'
        }).setInteractive();
        this.uiElements.pauseButton.on('pointerdown', () => this.togglePause());
        topHUD.add(this.uiElements.pauseButton);
        
        this.uiElements.container.add(topHUD);
    }
    
    createExperienceBar(container, x, y) {
        const barWidth = 200;
        const barHeight = this.uiConfig.barHeight;
        
        // Background
        const barBg = this.add.graphics();
        barBg.fillStyle(0x333333, 0.8);
        barBg.fillRoundedRect(x, y, barWidth, barHeight, 5);
        container.add(barBg);
        
        // Experience fill
        this.uiElements.expBar = this.add.graphics();
        container.add(this.uiElements.expBar);
        
        // Experience text
        this.uiElements.expText = this.add.text(x + barWidth / 2, y + barHeight / 2, '0/1000 XP', {
            fontSize: '14px',
            fill: '#FFFFFF',
            stroke: '#000000',
            strokeThickness: 1
        }).setOrigin(0.5);
        container.add(this.uiElements.expText);
        
        // Update experience bar
        this.updateExperienceBar(0, 1000);
    }
    
    createSidePanel() {
        const sidePanel = this.add.container(this.scale.width - 250, 100);
        
        // Background
        const background = this.add.graphics();
        background.fillStyle(this.uiConfig.colors.background, this.uiConfig.colors.backgroundAlpha);
        background.fillRoundedRect(0, 0, 230, 400, 10);
        background.lineStyle(2, 0xFFFFFF, 0.8);
        background.strokeRoundedRect(0, 0, 230, 400, 10);
        sidePanel.add(background);
        
        // Title
        const title = this.add.text(115, 20, 'GAME INFO', {
            fontSize: '18px',
            fill: '#FFFFFF',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5);
        sidePanel.add(title);
        
        // Tower count
        this.uiElements.towerCountText = this.add.text(20, 60, 'Towers: 0', {
            fontSize: '16px',
            fill: '#FFFFFF'
        });
        sidePanel.add(this.uiElements.towerCountText);
        
        // Units count
        this.uiElements.unitsCountText = this.add.text(20, 90, 'Units: 0', {
            fontSize: '16px',
            fill: '#FFFFFF'
        });
        sidePanel.add(this.uiElements.unitsCountText);
        
        // Connections count
        this.uiElements.connectionsCountText = this.add.text(20, 120, 'Connections: 0', {
            fontSize: '16px',
            fill: '#FFFFFF'
        });
        sidePanel.add(this.uiElements.connectionsCountText);
        
        // Power-ups count
        this.uiElements.powerUpsCountText = this.add.text(20, 150, 'Power-ups: 0', {
            fontSize: '16px',
            fill: '#FFFFFF'
        });
        sidePanel.add(this.uiElements.powerUpsCountText);
        
        // Achievements section
        const achievementsTitle = this.add.text(20, 200, 'Achievements:', {
            fontSize: '16px',
            fill: '#FFD700',
            stroke: '#000000',
            strokeThickness: 1
        });
        sidePanel.add(achievementsTitle);
        
        this.uiElements.achievementsText = this.add.text(20, 225, '0/6 Unlocked', {
            fontSize: '14px',
            fill: '#FFFFFF'
        });
        sidePanel.add(this.uiElements.achievementsText);
        
        // Statistics section
        const statsTitle = this.add.text(20, 270, 'Statistics:', {
            fontSize: '16px',
            fill: '#FFD700',
            stroke: '#000000',
            strokeThickness: 1
        });
        sidePanel.add(statsTitle);
        
        this.uiElements.statsText = this.add.text(20, 295, 'Games: 0\nBest Time: --', {
            fontSize: '12px',
            fill: '#FFFFFF'
        });
        sidePanel.add(this.uiElements.statsText);
        
        // Quick actions
        const actionsTitle = this.add.text(20, 350, 'Quick Actions:', {
            fontSize: '16px',
            fill: '#FFD700',
            stroke: '#000000',
            strokeThickness: 1
        });
        sidePanel.add(actionsTitle);
        
        // Reset progress button
        this.uiElements.resetButton = this.add.text(20, 375, '🔄 Reset Progress', {
            fontSize: '14px',
            fill: '#FF5722'
        }).setInteractive();
        this.uiElements.resetButton.on('pointerdown', () => this.resetProgress());
        sidePanel.add(this.uiElements.resetButton);
        
        this.uiElements.container.add(sidePanel);
    }
    
    createBottomControls() {
        const bottomControls = this.add.container(0, this.scale.height - 100);
        
        // Background
        const background = this.add.graphics();
        background.fillStyle(this.uiConfig.colors.background, this.uiConfig.colors.backgroundAlpha);
        background.fillRoundedRect(0, 0, this.scale.width, 100, 10);
        background.lineStyle(2, 0xFFFFFF, 0.8);
        background.strokeRoundedRect(0, 0, this.scale.width, 100, 10);
        bottomControls.add(background);
        
        // Instructions
        const instructions = this.add.text(20, 20, 'Drag from your towers to enemy/neutral towers to create connections', {
            fontSize: '16px',
            fill: '#FFFFFF',
            stroke: '#000000',
            strokeThickness: 1
        });
        bottomControls.add(instructions);
        
        // Power-up info
        this.uiElements.powerUpInfo = this.add.text(20, 50, 'Collect power-ups for bonuses! ⚡💪🛡️❤️🔥', {
            fontSize: '14px',
            fill: '#FFD700'
        });
        bottomControls.add(this.uiElements.powerUpInfo);
        
        // Game status
        this.uiElements.gameStatus = this.add.text(this.scale.width - 200, 20, 'Status: Playing', {
            fontSize: '16px',
            fill: '#4CAF50',
            stroke: '#000000',
            strokeThickness: 1
        });
        bottomControls.add(this.uiElements.gameStatus);
        
        // Audio controls
        this.uiElements.audioButton = this.add.text(this.scale.width - 100, 20, '🔊', {
            fontSize: '24px',
            fill: '#FFFFFF'
        }).setInteractive();
        this.uiElements.audioButton.on('pointerdown', () => this.toggleAudio());
        bottomControls.add(this.uiElements.audioButton);
        
        this.uiElements.container.add(bottomControls);
    }
    
    createPauseOverlay() {
        this.uiElements.pauseOverlay = this.add.container(0, 0);
        this.uiElements.pauseOverlay.setDepth(2000);
        this.uiElements.pauseOverlay.setVisible(false);
        
        // Background
        const background = this.add.graphics();
        background.fillStyle(0x000000, 0.8);
        background.fillRect(0, 0, this.scale.width, this.scale.height);
        this.uiElements.pauseOverlay.add(background);
        
        // Pause text
        const pauseText = this.add.text(this.scale.width / 2, this.scale.height / 2 - 50, 'GAME PAUSED', {
            fontSize: '48px',
            fill: '#FFFFFF',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5);
        this.uiElements.pauseOverlay.add(pauseText);
        
        // Resume button
        const resumeButton = this.add.text(this.scale.width / 2, this.scale.height / 2 + 50, 'Click to Resume', {
            fontSize: '24px',
            fill: '#4CAF50',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5).setInteractive();
        resumeButton.on('pointerdown', () => this.togglePause());
        this.uiElements.pauseOverlay.add(resumeButton);
        
        this.uiElements.container.add(this.uiElements.pauseOverlay);
    }
    
    startUIUpdates() {
        // Update UI every 100ms
        this.time.addEvent({
            delay: 100,
            callback: this.updateUI,
            callbackScope: this,
            loop: true
        });
        
        // Start game timer
        this.gameStartTime = this.time.now;
    }
    
    updateUI() {
        if (!this.gameScene || this.isPaused) return;
        
        // Update score
        if (this.gameScene.gameProgress) {
            const progress = this.gameScene.gameProgress.getProgressInfo();
            this.uiElements.scoreText.setText(`Score: ${progress.score}`);
            this.uiElements.levelText.setText(`Level: ${progress.level}`);
            this.updateExperienceBar(progress.experience, progress.experienceToNextLevel);
            this.uiElements.achievementsText.setText(`${progress.achievements}/${progress.totalAchievements} Unlocked`);
        }
        
        // Update timer
        this.elapsedTime = this.time.now - this.gameStartTime;
        const minutes = Math.floor(this.elapsedTime / 60000);
        const seconds = Math.floor((this.elapsedTime % 60000) / 1000);
        this.uiElements.timerText.setText(`Time: ${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
        
        // Update game info
        if (this.gameScene.towers) {
            const playerTowers = this.gameScene.towers.filter(t => t.team === this.gameScene.TEAMS.PLAYER);
            const enemyTowers = this.gameScene.towers.filter(t => t.team === this.gameScene.TEAMS.ENEMY);
            const neutralTowers = this.gameScene.towers.filter(t => t.team === this.gameScene.TEAMS.NEUTRAL);
            
            this.uiElements.towerCountText.setText(`Towers: ${playerTowers.length}/${this.gameScene.towers.length}`);
            this.uiElements.unitsCountText.setText(`Units: ${this.gameScene.units ? this.gameScene.units.length : 0}`);
            this.uiElements.connectionsCountText.setText(`Connections: ${this.gameScene.connections ? this.gameScene.connections.length : 0}`);
            
            // Check win/lose conditions
            if (enemyTowers.length === 0 && this.gameScene.towers.length > 0) {
                this.showVictoryScreen();
            } else if (playerTowers.length === 0 && this.gameScene.towers.length > 0) {
                this.showDefeatScreen();
            }
        }
        
        // Update power-ups count
        if (this.gameScene.powerUpManager) {
            this.uiElements.powerUpsCountText.setText(`Power-ups: ${this.gameScene.powerUpManager.powerUps.length}`);
        }
        
        // Update statistics
        if (this.gameScene.gameProgress) {
            const stats = this.gameScene.gameProgress.statistics;
            const bestTime = stats.bestLevelTime === Infinity ? '--' : 
                `${Math.floor(stats.bestLevelTime / 60000)}:${Math.floor((stats.bestLevelTime % 60000) / 1000).toString().padStart(2, '0')}`;
            
            this.uiElements.statsText.setText(`Games: ${stats.totalGamesPlayed}\nBest Time: ${bestTime}`);
        }
    }
    
    updateExperienceBar(currentExp, maxExp) {
        if (!this.uiElements.expBar || !this.uiElements.expText) return;
        
        const barWidth = 200;
        const barHeight = this.uiConfig.barHeight;
        const fillWidth = Math.min((currentExp / maxExp) * barWidth, barWidth);
        
        // Clear previous bar
        this.uiElements.expBar.clear();
        
        // Draw experience fill
        this.uiElements.expBar.fillStyle(this.uiConfig.colors.experience, 0.8);
        this.uiElements.expBar.fillRoundedRect(400, 25, fillWidth, barHeight, 5);
        
        // Update text
        this.uiElements.expText.setText(`${currentExp}/${maxExp} XP`);
    }
    
    togglePause() {
        this.isPaused = !this.isPaused;
        
        if (this.isPaused) {
            this.gameScene.scene.pause();
            this.uiElements.pauseOverlay.setVisible(true);
            this.uiElements.gameStatus.setText('Status: Paused').setTint(0xFF9800);
        } else {
            this.gameScene.scene.resume();
            this.uiElements.pauseOverlay.setVisible(false);
            this.uiElements.gameStatus.setText('Status: Playing').setTint(0x4CAF50);
        }
    }
    
    toggleAudio() {
        if (this.gameScene.audioManager) {
            const isMuted = this.gameScene.audioManager.toggleMute();
            this.uiElements.audioButton.setText(isMuted ? '🔇' : '🔊');
        }
    }
    
    resetProgress() {
        if (this.gameScene.gameProgress) {
            this.gameScene.gameProgress.resetProgress();
            
            // Show confirmation
            this.showFloatingText('Progress Reset!', '#FF5722');
            
            // Update UI
            this.updateUI();
        }
    }
    
    showVictoryScreen() {
        if (this.gameScene.gameProgress) {
            const results = this.gameScene.gameProgress.endGame(true);
            
            // Show victory overlay
            this.showGameEndOverlay('VICTORY!', '#4CAF50', results);
            
            // Play victory effect
            if (this.gameScene.visualEffects) {
                this.gameScene.visualEffects.createVictoryEffect();
            }
        }
    }
    
    showDefeatScreen() {
        if (this.gameScene.gameProgress) {
            const results = this.gameScene.gameProgress.endGame(false);
            
            // Show defeat overlay
            this.showGameEndOverlay('DEFEAT', '#F44336', results);
            
            // Play defeat effect
            if (this.gameScene.visualEffects) {
                this.gameScene.visualEffects.createDefeatEffect();
            }
        }
    }
    
    showGameEndOverlay(title, color, results) {
        const overlay = this.add.container(0, 0);
        overlay.setDepth(3000);
        
        // Background
        const background = this.add.graphics();
        background.fillStyle(0x000000, 0.9);
        background.fillRect(0, 0, this.scale.width, this.scale.height);
        overlay.add(background);
        
        // Title
        const titleText = this.add.text(this.scale.width / 2, 100, title, {
            fontSize: '64px',
            fill: color,
            stroke: '#000000',
            strokeThickness: 6
        }).setOrigin(0.5);
        overlay.add(titleText);
        
        // Results
        const resultsText = this.add.text(this.scale.width / 2, 250, 
            `Score: ${results.score}\nLevel: ${results.level}\nTime: ${Math.floor(results.gameTime / 60000)}:${Math.floor((results.gameTime % 60000) / 1000).toString().padStart(2, '0')}\nTowers Captured: ${results.towersCaptured}`, {
            fontSize: '24px',
            fill: '#FFFFFF',
            stroke: '#000000',
            strokeThickness: 2,
            align: 'center'
        }).setOrigin(0.5);
        overlay.add(resultsText);
        
        // Restart button
        const restartButton = this.add.text(this.scale.width / 2, 450, '🔄 Restart Level', {
            fontSize: '32px',
            fill: '#4CAF50',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5).setInteractive();
        restartButton.on('pointerdown', () => this.restartLevel());
        overlay.add(restartButton);
        
        // Main menu button
        const menuButton = this.add.text(this.scale.width / 2, 520, '🏠 Main Menu', {
            fontSize: '32px',
            fill: '#2196F3',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5).setInteractive();
        menuButton.on('pointerdown', () => this.goToMainMenu());
        overlay.add(menuButton);
        
        this.uiElements.container.add(overlay);
    }
    
    restartLevel() {
        // Restart the current level
        this.scene.restart();
    }
    
    goToMainMenu() {
        // Go back to main menu
        this.scene.stop('EnhancedUIScene');
        this.scene.stop('GameScene');
        this.scene.start('MainMenuScene');
    }
    
    showFloatingText(text, color = '#FFFFFF') {
        const floatingText = this.add.text(this.scale.width / 2, this.scale.height / 2, text, {
            fontSize: '24px',
            fill: color,
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5);
        
        this.tweens.add({
            targets: floatingText,
            y: floatingText.y - 50,
            alpha: 0,
            duration: 2000,
            ease: 'Power2',
            onComplete: () => {
                floatingText.destroy();
            }
        });
    }
    
    setupInputHandlers() {
        // Handle escape key for pause
        this.input.keyboard.on('keydown-ESC', () => {
            this.togglePause();
        });
        
        // Handle spacebar for pause
        this.input.keyboard.on('keydown-SPACE', (event) => {
            event.preventDefault();
            this.togglePause();
        });
    }
    
    // Clean up
    destroy() {
        if (this.uiElements.container) {
            this.uiElements.container.destroy();
        }
    }
}
