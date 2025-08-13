export default class LevelManager {
    constructor() {
        this.currentLevel = 1;
        this.maxLevel = 3;
        this.levelData = null;
        this.completedLevels = [];
        
        // Load saved progress from localStorage
        this.loadProgress();
    }
    
    async loadLevel(levelNumber) {
        try {
            const response = await fetch(`/src/data/levels/level${levelNumber}.json`);
            if (!response.ok) {
                throw new Error(`Level ${levelNumber} not found`);
            }
            
            this.levelData = await response.json();
            this.currentLevel = levelNumber;
            
            console.log(`Loaded level ${levelNumber}: ${this.levelData.name}`);
            return this.levelData;
        } catch (error) {
            console.error('Failed to load level:', error);
            
            // Fallback to default level data
            return this.getDefaultLevel();
        }
    }
    
    getDefaultLevel() {
        // Fallback level if JSON loading fails
        return {
            id: 1,
            name: "Default Level",
            description: "Capture all enemy towers!",
            objective: "capture_all_enemies",
            background: "#2c5530",
            towers: [
                { id: 0, x: 150, y: 150, team: "player", units: 10, level: 1 },
                { id: 1, x: 400, y: 100, team: "neutral", units: 5, level: 1 },
                { id: 2, x: 650, y: 150, team: "enemy", units: 8, level: 1 },
                { id: 3, x: 200, y: 350, team: "neutral", units: 3, level: 1 },
                { id: 4, x: 400, y: 300, team: "neutral", units: 7, level: 1 },
                { id: 5, x: 600, y: 450, team: "neutral", units: 4, level: 1 },
                { id: 6, x: 150, y: 500, team: "player", units: 6, level: 1 },
                { id: 7, x: 650, y: 500, team: "enemy", units: 9, level: 1 }
            ],
            aiSettings: {
                thinkingInterval: 4000,
                aggressionLevel: 0.6,
                minUnitsToAttack: 3,
                reinforceChance: 0.2,
                expansionChance: 0.3
            },
            gameSettings: {
                unitSpawnRate: 2500,
                maxUnitsPerTower: 20,
                unitSpeed: 100
            }
        };
    }
    
    completeLevel(levelNumber) {
        if (!this.completedLevels.includes(levelNumber)) {
            this.completedLevels.push(levelNumber);
            this.saveProgress();
        }
        
        console.log(`Level ${levelNumber} completed!`);
    }
    
    getNextLevel() {
        if (this.currentLevel < this.maxLevel) {
            return this.currentLevel + 1;
        }
        return null; // No more levels
    }
    
    canPlayLevel(levelNumber) {
        // Level 1 is always available
        if (levelNumber === 1) return true;
        
        // Other levels require previous level completion
        return this.completedLevels.includes(levelNumber - 1);
    }
    
    isLevelCompleted(levelNumber) {
        return this.completedLevels.includes(levelNumber);
    }
    
    getAllLevels() {
        const levels = [];
        for (let i = 1; i <= this.maxLevel; i++) {
            levels.push({
                number: i,
                available: this.canPlayLevel(i),
                completed: this.isLevelCompleted(i)
            });
        }
        return levels;
    }
    
    resetProgress() {
        this.completedLevels = [];
        this.currentLevel = 1;
        this.saveProgress();
    }
    
    saveProgress() {
        try {
            const progressData = {
                completedLevels: this.completedLevels,
                currentLevel: this.currentLevel
            };
            localStorage.setItem('towerWar_progress', JSON.stringify(progressData));
        } catch (error) {
            console.warn('Failed to save progress:', error);
        }
    }
    
    loadProgress() {
        try {
            const saved = localStorage.getItem('towerWar_progress');
            if (saved) {
                const progressData = JSON.parse(saved);
                this.completedLevels = progressData.completedLevels || [];
                this.currentLevel = progressData.currentLevel || 1;
            }
        } catch (error) {
            console.warn('Failed to load progress:', error);
        }
    }
    
    getCurrentLevelData() {
        return this.levelData;
    }
    
    getLevelObjective(objective) {
        switch (objective) {
            case 'capture_all_enemies':
                return 'Capture all enemy towers to win!';
            case 'survive_time':
                return 'Survive for the specified time!';
            case 'capture_percentage':
                return 'Capture 75% of all towers!';
            default:
                return 'Complete the level objective!';
        }
    }
} 