export default class GameProgressManager {
    constructor(scene) {
        this.scene = scene;
        
        // Game state
        this.score = 0;
        this.experience = 0;
        this.level = 1;
        this.towersCaptured = 0;
        this.unitsLost = 0;
        this.unitsCreated = 0;
        this.gameTime = 0;
        this.startTime = 0;
        
        // Progression settings
        this.experiencePerTower = 100;
        this.experiencePerUnit = 5;
        this.experiencePerMinute = 10;
        this.scorePerTower = 500;
        this.scorePerUnit = 25;
        this.bonusScoreMultiplier = 1.0;
        
        // Level progression
        this.experienceToNextLevel = 1000;
        this.maxLevel = 50;
        
        // Unlockable content
        this.unlocks = {
            specialAbilities: [],
            towerTypes: [],
            unitTypes: [],
            powerUps: [],
            visualEffects: []
        };
        
        // Achievement tracking
        this.achievements = {
            firstTower: { name: 'First Victory', description: 'Capture your first tower', earned: false, reward: 100 },
            towerMaster: { name: 'Tower Master', description: 'Capture 10 towers', earned: false, reward: 500, progress: 0, target: 10 },
            speedRunner: { name: 'Speed Runner', description: 'Complete a level in under 2 minutes', earned: false, reward: 300 },
            unitCommander: { name: 'Unit Commander', description: 'Create 100 units', earned: false, reward: 400, progress: 0, target: 100 },
            survivor: { name: 'Survivor', description: 'Complete a level without losing any towers', earned: false, reward: 600 },
            powerUpCollector: { name: 'Power-Up Collector', description: 'Collect 5 power-ups in one level', earned: false, reward: 200, progress: 0, target: 5 }
        };
        
        // Statistics
        this.statistics = {
            totalGamesPlayed: 0,
            totalTowersCaptured: 0,
            totalUnitsCreated: 0,
            totalUnitsLost: 0,
            totalGameTime: 0,
            bestLevelTime: Infinity,
            longestSurvival: 0
        };
        
        // Load saved data
        this.loadProgress();
    }
    
    startGame() {
        this.startTime = this.scene.time.now;
        this.gameTime = 0;
        this.towersCaptured = 0;
        this.unitsLost = 0;
        this.unitsCreated = 0;
        this.score = 0;
        this.bonusScoreMultiplier = 1.0;
        
        // Start experience timer
        this.scene.time.addEvent({
            delay: 60000, // Every minute
            callback: this.addTimeExperience,
            callbackScope: this,
            loop: true
        });
    }
    
    endGame(victory = false) {
        const gameDuration = this.scene.time.now - this.startTime;
        this.gameTime = gameDuration;
        
        // Calculate final score
        this.calculateFinalScore(victory);
        
        // Update statistics
        this.updateStatistics(victory, gameDuration);
        
        // Check achievements
        this.checkAchievements();
        
        // Save progress
        this.saveProgress();
        
        // Return game results
        return {
            victory,
            score: this.score,
            experience: this.experience,
            level: this.level,
            gameTime: gameDuration,
            towersCaptured: this.towersCaptured,
            unitsCreated: this.unitsCreated,
            unitsLost: this.unitsLost
        };
    }
    
    // Score and experience management
    addScore(points, reason = '') {
        const bonusPoints = Math.floor(points * this.bonusScoreMultiplier);
        this.score += bonusPoints;
        
        // Create floating score text
        if (this.scene.visualEffects) {
            this.scene.visualEffects.createFloatingText(
                this.scene.scale.width / 2,
                100,
                `+${bonusPoints} Points!`,
                '#FFD700',
                '24px'
            );
        }
        
        console.log(`Score: +${bonusPoints} (${reason}) - Total: ${this.score}`);
        return bonusPoints;
    }
    
    addExperience(points, reason = '') {
        this.experience += points;
        
        // Check for level up
        if (this.experience >= this.experienceToNextLevel && this.level < this.maxLevel) {
            this.levelUp();
        }
        
        console.log(`Experience: +${points} (${reason}) - Total: ${this.experience}/${this.experienceToNextLevel}`);
        return points;
    }
    
    levelUp() {
        this.level++;
        const oldExpRequired = this.experienceToNextLevel;
        this.experienceToNextLevel = Math.floor(this.experienceToNextLevel * 1.2);
        
        // Level up bonus
        const levelBonus = this.level * 100;
        this.score += levelBonus;
        
        // Visual effect
        if (this.scene.visualEffects) {
            this.scene.visualEffects.createFloatingText(
                this.scene.scale.width / 2,
                this.scene.scale.height / 2,
                `LEVEL UP! ${this.level}`,
                '#FFD700',
                '36px'
            );
        }
        
        // Check for unlocks
        this.checkUnlocks();
        
        console.log(`🎉 Level Up! Now level ${this.level}. Bonus: +${levelBonus} points`);
    }
    
    // Game event handlers
    onTowerCaptured(tower, team) {
        if (team === this.scene.TEAMS.PLAYER) {
            this.towersCaptured++;
            
            // Add score and experience
            this.addScore(this.scorePerTower, 'Tower Captured');
            this.addExperience(this.experiencePerTower, 'Tower Captured');
            
            // Update achievement progress
            this.updateAchievementProgress('towerMaster', 1);
        }
    }
    
    onUnitCreated() {
        this.unitsCreated++;
        this.addScore(this.scorePerUnit, 'Unit Created');
        this.addExperience(this.experiencePerUnit, 'Unit Created');
        
        // Update achievement progress
        this.updateAchievementProgress('unitCommander', 1);
    }
    
    onUnitLost() {
        this.unitsLost++;
        // No score/exp for losing units, but track for statistics
    }
    
    onPowerUpCollected() {
        // Update achievement progress
        this.updateAchievementProgress('powerUpCollector', 1);
        
        // Small score bonus
        this.addScore(50, 'Power-Up Collected');
    }
    
    addTimeExperience() {
        this.addExperience(this.experiencePerMinute, 'Time Bonus');
    }
    
    // Achievement system
    checkAchievements() {
        // First tower
        if (this.towersCaptured >= 1 && !this.achievements.firstTower.earned) {
            this.unlockAchievement('firstTower');
        }
        
        // Speed runner
        if (this.gameTime < 120000 && !this.achievements.speedRunner.earned) { // Under 2 minutes
            this.unlockAchievement('speedRunner');
        }
        
        // Survivor (no towers lost - simplified check)
        if (this.unitsLost === 0 && !this.achievements.survivor.earned) {
            this.unlockAchievement('survivor');
        }
    }
    
    updateAchievementProgress(achievementKey, progress) {
        const achievement = this.achievements[achievementKey];
        if (achievement && achievement.progress !== undefined) {
            achievement.progress += progress;
            
            if (achievement.progress >= achievement.target && !achievement.earned) {
                this.unlockAchievement(achievementKey);
            }
        }
    }
    
    unlockAchievement(achievementKey) {
        const achievement = this.achievements[achievementKey];
        if (achievement && !achievement.earned) {
            achievement.earned = true;
            
            // Add reward
            this.addScore(achievement.reward, `Achievement: ${achievement.name}`);
            
            // Visual notification
            if (this.scene.visualEffects) {
                this.scene.visualEffects.createFloatingText(
                    this.scene.scale.width / 2,
                    150,
                    `🏆 ${achievement.name}!`,
                    '#FFD700',
                    '28px'
                );
            }
            
            console.log(`🏆 Achievement Unlocked: ${achievement.name} (+${achievement.reward} points)`);
        }
    }
    
    // Unlock system
    checkUnlocks() {
        // Example unlocks based on level
        if (this.level >= 5 && !this.unlocks.specialAbilities.includes('doubleAttack')) {
            this.unlocks.specialAbilities.push('doubleAttack');
            this.notifyUnlock('Double Attack Ability', 'Unlocked at level 5');
        }
        
        if (this.level >= 10 && !this.unlocks.towerTypes.includes('defenseTower')) {
            this.unlocks.towerTypes.push('defenseTower');
            this.notifyUnlock('Defense Tower', 'Unlocked at level 10');
        }
        
        if (this.level >= 15 && !this.unlocks.unitTypes.includes('eliteUnit')) {
            this.unlocks.unitTypes.push('eliteUnit');
            this.notifyUnlock('Elite Units', 'Unlocked at level 15');
        }
    }
    
    notifyUnlock(item, description) {
        console.log(`🔓 New Unlock: ${item} - ${description}`);
        
        if (this.scene.visualEffects) {
            this.scene.visualEffects.createFloatingText(
                this.scene.scale.width / 2,
                200,
                `🔓 ${item}`,
                '#00FFFF',
                '24px'
            );
        }
    }
    
    // Statistics
    updateStatistics(victory, gameDuration) {
        this.statistics.totalGamesPlayed++;
        this.statistics.totalTowersCaptured += this.towersCaptured;
        this.statistics.totalUnitsCreated += this.unitsCreated;
        this.statistics.totalUnitsLost += this.unitsLost;
        this.statistics.totalGameTime += gameDuration;
        
        // Update best times
        if (victory && gameDuration < this.statistics.bestLevelTime) {
            this.statistics.bestLevelTime = gameDuration;
        }
        
        // Update survival time
        if (gameDuration > this.statistics.longestSurvival) {
            this.statistics.longestSurvival = gameDuration;
        }
    }
    
    // Score calculation
    calculateFinalScore(victory) {
        // Base score from actions
        const actionScore = (this.towersCaptured * this.scorePerTower) + 
                           (this.unitsCreated * this.scorePerUnit);
        
        // Time bonus (faster = more points)
        const timeBonus = Math.max(0, 1000 - Math.floor(this.gameTime / 1000));
        
        // Victory bonus
        const victoryBonus = victory ? 1000 : 0;
        
        // Efficiency bonus (more towers captured with fewer units lost)
        const efficiencyBonus = this.towersCaptured > 0 ? 
            Math.floor((this.towersCaptured / (this.unitsLost + 1)) * 200) : 0;
        
        // Apply bonus multiplier
        this.bonusScoreMultiplier = 1.0 + (this.level * 0.1);
        
        const finalScore = Math.floor((actionScore + timeBonus + victoryBonus + efficiencyBonus) * this.bonusScoreMultiplier);
        
        this.score = finalScore;
        
        console.log(`Final Score Calculation:`, {
            actionScore,
            timeBonus,
            victoryBonus,
            efficiencyBonus,
            bonusMultiplier: this.bonusScoreMultiplier,
            finalScore
        });
    }
    
    // Progress persistence
    saveProgress() {
        const progressData = {
            level: this.level,
            experience: this.experience,
            experienceToNextLevel: this.experienceToNextLevel,
            unlocks: this.unlocks,
            achievements: this.achievements,
            statistics: this.statistics,
            // NEW: Enhanced save data
            gameState: {
                lastPlayed: new Date().toISOString(),
                totalPlayTime: this.statistics.totalGameTime,
                favoriteLevel: this.getFavoriteLevel(),
                powerUpUsage: this.getPowerUpUsageStats(),
                aiDifficulty: this.getAIDifficultyStats(),
                connectionHistory: this.getConnectionHistory(),
                towerEfficiency: this.getTowerEfficiencyStats()
            },
            settings: {
                audioVolume: this.getAudioSettings(),
                uiPreferences: this.getUIPreferences(),
                controlScheme: this.getControlScheme()
            },
            meta: {
                version: '2.0.0',
                saveDate: new Date().toISOString(),
                checksum: this.generateChecksum()
            }
        };
        
        try {
            localStorage.setItem('tacticalGameProgress', JSON.stringify(progressData));
            console.log('✅ Enhanced progress saved successfully');
        } catch (error) {
            console.error('❌ Failed to save enhanced progress:', error);
        }
    }
    
    // NEW: Enhanced save data methods
    getFavoriteLevel() {
        const levelStats = this.statistics.levelStats || {};
        let favoriteLevel = 1;
        let maxPlayTime = 0;
        
        Object.entries(levelStats).forEach(([level, stats]) => {
            if (stats.totalPlayTime > maxPlayTime) {
                maxPlayTime = stats.totalPlayTime;
                favoriteLevel = parseInt(level);
            }
        });
        
        return favoriteLevel;
    }
    
    getPowerUpUsageStats() {
        return {
            totalCollected: this.statistics.powerUpsCollected || 0,
            mostUsed: this.statistics.mostUsedPowerUp || 'speed_boost',
            efficiency: this.statistics.powerUpEfficiency || 0.75,
            strategicUsage: this.statistics.strategicPowerUpUsage || 0
        };
    }
    
    getAIDifficultyStats() {
        return {
            averageThinkingTime: this.statistics.aiAverageThinkingTime || 2000,
            coordinationSuccess: this.statistics.aiCoordinationSuccess || 0.6,
            defensiveFormations: this.statistics.aiDefensiveFormations || 0,
            retreatsExecuted: this.statistics.aiRetreatsExecuted || 0
        };
    }
    
    getConnectionHistory() {
        return {
            totalConnections: this.statistics.totalConnections || 0,
            averageConnectionsPerGame: this.statistics.averageConnectionsPerGame || 0,
            longestConnectionChain: this.statistics.longestConnectionChain || 0,
            connectionEfficiency: this.statistics.connectionEfficiency || 0.8
        };
    }
    
    getTowerEfficiencyStats() {
        return {
            averageTowerLevel: this.statistics.averageTowerLevel || 1,
            towerUpgradeRate: this.statistics.towerUpgradeRate || 0.3,
            defensiveTowerUsage: this.statistics.defensiveTowerUsage || 0.4,
            offensiveTowerUsage: this.statistics.offensiveTowerUsage || 0.6
        };
    }
    
    getAudioSettings() {
        return {
            masterVolume: 1.0,
            musicVolume: 0.8,
            sfxVolume: 0.9,
            muted: false
        };
    }
    
    getUIPreferences() {
        return {
            showTutorial: true,
            showPowerUpHints: true,
            showAIIndicators: true,
            compactMode: false
        };
    }
    
    getControlScheme() {
        return {
            dragToConnect: true,
            clickToSelect: true,
            keyboardShortcuts: false,
            touchOptimized: false
        };
    }
    
    generateChecksum() {
        // Simple checksum for save data integrity
        const data = JSON.stringify({
            level: this.level,
            experience: this.experience,
            achievements: this.achievements
        });
        
        let checksum = 0;
        for (let i = 0; i < data.length; i++) {
            checksum += data.charCodeAt(i);
        }
        
        return checksum.toString(16);
    }
    
    loadProgress() {
        try {
            const savedData = localStorage.getItem('tacticalGameProgress');
            if (savedData) {
                const progressData = JSON.parse(savedData);
                
                this.level = progressData.level || 1;
                this.experience = progressData.experience || 0;
                this.experienceToNextLevel = progressData.experienceToNextLevel || 1000;
                this.unlocks = progressData.unlocks || this.unlocks;
                this.achievements = progressData.achievements || this.achievements;
                this.statistics = progressData.statistics || this.statistics;
                
                console.log('Progress loaded successfully');
            }
        } catch (error) {
            console.error('Failed to load progress:', error);
        }
    }
    
    // Reset progress (for testing)
    resetProgress() {
        this.level = 1;
        this.experience = 0;
        this.experienceToNextLevel = 1000;
        this.unlocks = {
            specialAbilities: [],
            towerTypes: [],
            unitTypes: [],
            powerUps: [],
            visualEffects: []
        };
        this.achievements = {
            firstTower: { name: 'First Victory', description: 'Capture your first tower', earned: false, reward: 100 },
            towerMaster: { name: 'Tower Master', description: 'Capture 10 towers', earned: false, reward: 500, progress: 0, target: 10 },
            speedRunner: { name: 'Speed Runner', description: 'Complete a level in under 2 minutes', earned: false, reward: 300 },
            unitCommander: { name: 'Unit Commander', description: 'Create 100 units', earned: false, reward: 400, progress: 0, target: 100 },
            survivor: { name: 'Survivor', description: 'Complete a level without losing any towers', earned: false, reward: 600 },
            powerUpCollector: { name: 'Power-Up Collector', description: 'Collect 5 power-ups in one level', earned: false, reward: 200, progress: 0, target: 5 }
        };
        this.statistics = {
            totalGamesPlayed: 0,
            totalTowersCaptured: 0,
            totalUnitsCreated: 0,
            totalUnitsLost: 0,
            totalGameTime: 0,
            bestLevelTime: Infinity,
            longestSurvival: 0
        };
        
        this.saveProgress();
        console.log('Progress reset');
    }
    
    // Get current progress info
    getProgressInfo() {
        return {
            level: this.level,
            experience: this.experience,
            experienceToNextLevel: this.experienceToNextLevel,
            progressPercentage: Math.floor((this.experience / this.experienceToNextLevel) * 100),
            score: this.score,
            achievements: Object.values(this.achievements).filter(a => a.earned).length,
            totalAchievements: Object.keys(this.achievements).length
        };
    }
    
    // Clean up
    destroy() {
        this.saveProgress();
    }
}
