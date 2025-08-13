import Phaser from 'phaser';
import Unit from '../classes/Unit.js';
import LevelManager from '../managers/LevelManager.js';
import AudioManager from '../managers/AudioManager.js';
import PowerUpManager from '../managers/PowerUpManager.js';
import VisualEffectsSystem from '../systems/VisualEffectsSystem.js';
import GameProgressManager from '../managers/GameProgressManager.js';
import MobileInputManager from '../managers/MobileInputManager.js';
import MultiplayerManager from '../managers/MultiplayerManager.js';
import LayoutHelper from '../utils/LayoutHelper.js';

export default class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
        
        // Game state
        this.towers = [];
        this.units = [];
        this.isDragging = false;
        this.dragStartTower = null;
        this.dragLine = null;
        
        // NEW: Connection system for persistent lines and continuous marching
        this.connections = []; // Array of active connections
        this.towerConnections = new Map(); // Track connections per tower: towerId -> Set of connection objects
        this.connectionIdCounter = 0; // For unique connection IDs
        
        // Level management
        this.levelManager = new LevelManager();
        this.currentLevelData = null;
        
        // NEW: Enhanced systems
        this.audioManager = null;
        this.powerUpManager = null;
        this.visualEffects = null;
        this.gameProgress = null;
        this.multiplayerManager = null;
        
        // NEW: Responsive design properties
        this.layoutHelper = null;
        this.isMobile = false;
        this.screenOrientation = 'landscape'; // or 'portrait'
        this.responsiveSettings = {
            mobileBreakpoint: 768,
            tabletBreakpoint: 1024,
            desktopBreakpoint: 1200
        };
        
        // Game settings (will be overridden by level data)
        this.gridSize = 60;
        this.unitSpeed = 100;
        this.maxUnitsPerTower = 20;
        this.unitSpawnRate = 2000; // milliseconds
        this.unitMarchInterval = 1000; // NEW: 1 second between unit marches
        
        // Teams
        this.TEAMS = {
            PLAYER: 'player',
            ENEMY: 'enemy',
            NEUTRAL: 'neutral'
        };
        
        this.TEAM_COLORS = {
            [this.TEAMS.PLAYER]: 0x4CAF50,    // Green
            [this.TEAMS.ENEMY]: 0xF44336,     // Red
            [this.TEAMS.NEUTRAL]: 0x9E9E9E    // Gray
        };
        
        console.log('Team colors initialized:', this.TEAM_COLORS);
        console.log('Player team constant:', this.TEAMS.PLAYER);
    }
    
    preload() {
        // Load individual tower images
        this.load.image('tower_blue', 'assets/towers/bluetower.png');
        this.load.image('tower_red', 'assets/towers/redtower.png');
        this.load.image('tower_yellow', 'assets/towers/yellowtower.png');
        
        // Error handling for tower image loading
        this.load.on('filecomplete', (key) => {
            if (key.startsWith('tower_')) {
                console.log(`✅ Tower image loaded: ${key}`);
            }
        });
        
        this.load.on('loaderror', (file) => {
            if (file.key.startsWith('tower_')) {
                console.log(`❌ Error loading tower image: ${file.key} from ${file.src}`);
            }
        });
        
        // Still load sprite sheet for units (second row of sprite sheet)
        this.load.spritesheet('spritesheet', 'assets/spritesheet.png', {
            frameWidth: 64,
            frameHeight: 64,
            margin: 0,
            spacing: 0
        });
        
        // Create fallback graphics in case images don't load
        this.createFallbackGraphics();
    }
    
    createFallbackGraphics() {
        // Create tower graphics as fallback
        const towerGraphics = this.add.graphics();
        towerGraphics.fillStyle(0xFFFFFF);
        towerGraphics.fillCircle(25, 25, 25);
        towerGraphics.generateTexture('tower_fallback', 50, 50);
        towerGraphics.destroy();
        
        // Create unit graphics as fallback
        const unitGraphics = this.add.graphics();
        unitGraphics.fillStyle(0xFFFFFF);
        unitGraphics.fillCircle(8, 8, 8);
        unitGraphics.generateTexture('unit_fallback', 16, 16);
        unitGraphics.destroy();
    }
    
    async create() {
        // NEW: Initialize responsive design
        this.initializeResponsiveDesign();
        
        // Set world bounds
        this.physics.world.setBounds(0, 0, this.scale.width, this.scale.height);
        
        // Define sprite frames from the sprite sheet (assuming 64x64 sprites in a 4x4 grid)
        this.setupSpriteFrames();
        
        // Load current level
        await this.loadCurrentLevel();
        
        // Create background
        this.createBackground();
        
        // Initialize tower positions from level data
        this.createTowersFromLevel();
        
        // Set up input handlers
        this.setupInput();
        
        // Start unit spawning
        this.setupUnitSpawning();
        
        // Start enemy AI
        this.setupEnemyAI();
        
        // NEW: Start connection marching system
        this.setupConnectionMarching();
        
        // Initialize managers
        this.initializeManagers();
        
        // Start UI scene
        this.scene.launch('UIScene');
        
        // NEW: Set up resize handling
        this.setupResizeHandling();
        
        // NEW: Create responsive debug overlay (optional)
        if (this.isMobile || this.registry.get('debugMode')) {
            this.createResponsiveDebugOverlay();
        }
    }
    
    setupSpriteFrames() {
        // Check if tower images loaded successfully
        const hasBlueTower = this.textures.exists('tower_blue');
        const hasRedTower = this.textures.exists('tower_red');
        const hasYellowTower = this.textures.exists('tower_yellow');
        const hasSpritesheetTexture = this.textures.exists('spritesheet');
        
        // Setup tower images
        if (hasBlueTower && hasRedTower && hasYellowTower) {
            console.log('✅ Using individual tower images');
            this.usingTowerImages = true;
            
            // Map teams to their tower image keys
            this.towerImages = {
                [this.TEAMS.PLAYER]: 'tower_blue',     // Blue tower for player
                [this.TEAMS.ENEMY]: 'tower_red',       // Red tower for enemy
                [this.TEAMS.NEUTRAL]: 'tower_yellow'   // Yellow tower for neutral
            };
            
            console.log('Tower images configured:', this.towerImages);
        } else {
            console.log('❌ Tower images not found, using fallback colored graphics');
            this.usingTowerImages = false;
            this.towerImages = null;
        }
        
        // Setup unit sprites from sprite sheet
        if (hasSpritesheetTexture) {
            console.log('✅ Using sprite sheet for unit graphics');
            const texture = this.textures.get('spritesheet');
            const width = texture.source[0].width;
            const height = texture.source[0].height;
            const frameTotal = texture.frameTotal;
            
            console.log('Sprite sheet texture info:', {
                width, height, frameTotal,
                expectedFrames: 16, // 4x4 grid
                actualFrameSize: `${width/4}x${height/4}`
            });
            
            this.usingSpriteSheet = true;
            
            // Unit sprites (second row indices 4-7)
            this.unitSprites = {
                [this.TEAMS.PLAYER]: 4,   // Blue unit (index 4)
                [this.TEAMS.ENEMY]: 5,    // Red unit (index 5)
                [this.TEAMS.NEUTRAL]: 6   // Green unit (index 6)
            };
            
            console.log('Unit sprite frames configured:', this.unitSprites);
        } else {
            console.log('❌ Sprite sheet not found, using fallback colored graphics for units');
            this.usingSpriteSheet = false;
            this.unitSprites = null;
        }
    }
    
    async loadCurrentLevel() {
        // Get level number from registry or use default
        const levelNumber = this.registry.get('currentLevel') || 1;
        this.currentLevelData = await this.levelManager.loadLevel(levelNumber);
        
        // Apply level settings
        if (this.currentLevelData.gameSettings) {
            this.unitSpeed = this.currentLevelData.gameSettings.unitSpeed || 100;
            this.maxUnitsPerTower = this.currentLevelData.gameSettings.maxUnitsPerTower || 20;
            this.unitSpawnRate = this.currentLevelData.gameSettings.unitSpawnRate || 2000;
        }
        
        // Set background color
        if (this.currentLevelData.background) {
            this.cameras.main.setBackgroundColor(this.currentLevelData.background);
        }
    }
    
    // REMOVED: createGraphics() - now using sprite sheet
    
    createBackground() {
        // Simple grid background
        const graphics = this.add.graphics();
        graphics.lineStyle(1, 0x3E4B3E, 0.3);
        
        for (let x = 0; x <= this.scale.width; x += this.gridSize) {
            graphics.moveTo(x, 0);
            graphics.lineTo(x, this.scale.height);
        }
        
        for (let y = 0; y <= this.scale.height; y += this.gridSize) {
            graphics.moveTo(0, y);
            graphics.lineTo(this.scale.width, y);
        }
        
        graphics.strokePath();
    }
    
    createTowersFromLevel() {
        if (!this.currentLevelData || !this.currentLevelData.towers) {
            console.error('No level data or towers found');
            return;
        }
        
        // NEW: Adjust tower positions for responsive design
        const responsiveTowerData = this.adjustTowerPositionsForScreen();
        
        responsiveTowerData.forEach((towerData) => {
            this.createTower(
                towerData.x, 
                towerData.y, 
                towerData.team, 
                towerData.units, 
                towerData.id,
                towerData.level || 1
            );
        });
    }
    
    // NEW: Adjust tower positions based on screen size and orientation
    adjustTowerPositionsForScreen() {
        if (!this.currentLevelData || !this.currentLevelData.towers) {
            return [];
        }
        
        const towers = [...this.currentLevelData.towers];
        const screenWidth = this.scale.width;
        const screenHeight = this.scale.height;
        
        // Calculate scaling factors based on screen size
        const scaleX = screenWidth / 800; // Assuming 800 is the base width
        const scaleY = screenHeight / 600; // Assuming 600 is the base height
        
        // Apply responsive positioning
        towers.forEach(tower => {
            // Scale positions based on screen size
            tower.x = tower.x * scaleX;
            tower.y = tower.y * scaleY;
            
            // Ensure towers don't go off-screen
            tower.x = Math.max(50, Math.min(tower.x, screenWidth - 50));
            tower.y = Math.max(50, Math.min(tower.y, screenHeight - 50));
            
            // Adjust for mobile orientation
            if (this.isMobile && this.screenOrientation === 'portrait') {
                // In portrait mode, adjust horizontal spacing
                if (tower.x > screenWidth * 0.7) {
                    tower.x = screenWidth * 0.7;
                }
            }
        });
        
        console.log('✅ Tower positions adjusted for responsive design:', {
            screenSize: `${screenWidth}x${screenHeight}`,
            scaleFactors: { x: scaleX, y: scaleY },
            adjustedTowers: towers.length
        });
        
        return towers;
    }
    
    createTower(x, y, team, unitCount, id, level = 1) {
        const tower = this.add.container(x, y);
        
        // Responsive tower base - use individual tower images or fallback
        let towerSprite;
        if (this.usingTowerImages && this.towerImages) {
            const towerImageKey = this.towerImages[team];
            towerSprite = this.add.sprite(0, 0, towerImageKey);
            // Responsive scaling based on device
            const towerScale = this.isMobile ? 0.6 : 0.8;
            towerSprite.setScale(towerScale);
            towerSprite.setOrigin(0.5, 0.5); // Center the sprite properly
        } else {
            // Fallback to colored graphics
            towerSprite = this.add.sprite(0, 0, 'tower_fallback');
            towerSprite.setTint(this.TEAM_COLORS[team]);
            // Responsive scaling for fallback graphics
            const fallbackScale = this.isMobile ? 0.8 : 1.0;
            towerSprite.setScale(fallbackScale);
            towerSprite.setOrigin(0.5, 0.5);
        }
        tower.add(towerSprite);
        
        // Responsive unit count text
        const unitFontSize = this.isMobile ? '16px' : '18px';
        const unitText = this.add.text(0, 0, unitCount.toString(), {
            fontSize: unitFontSize,
            fill: '#ffffff',
            stroke: '#000000',
            strokeThickness: this.isMobile ? 1 : 2
        }).setOrigin(0.5);
        tower.add(unitText);
        
        // NEW: Responsive level indicator (small text above unit count)
        const calculatedLevel = this.getTowerLevel(unitCount);
        const levelFontSize = this.isMobile ? '10px' : '12px';
        const levelYOffset = this.isMobile ? -25 : -30;
        const levelText = this.add.text(0, levelYOffset, `L${calculatedLevel}`, {
            fontSize: levelFontSize,
            fill: '#ffffff',
            stroke: '#000000',
            strokeThickness: this.isMobile ? 0.5 : 1
        }).setOrigin(0.5);
        tower.add(levelText);
        
        // Tower properties
        tower.team = team;
        tower.units = unitCount;
        tower.maxUnits = this.maxUnitsPerTower;
        tower.level = calculatedLevel; // NEW: Calculate level based on unit count
        tower.id = id;
        tower.unitText = unitText;
        tower.levelText = levelText; // NEW: Reference to level text
        tower.towerSprite = towerSprite;
        tower.lastSpawnTime = 0;
        
        // Make tower interactive - Set events on the container for better reliability
        // Responsive interaction size based on device
        const interactionSize = this.isMobile ? 60 : 80;
        tower.setSize(interactionSize, interactionSize);
        tower.setInteractive();
        

        
        // Set events on the container - use arrow functions to capture tower
        tower.on('pointerdown', (pointer, localX, localY, event) => {
            this.onTowerPointerDown(pointer, localX, localY, event, tower);
        });
        tower.on('pointerup', (pointer, localX, localY, event) => {
            this.onTowerPointerUp(pointer, localX, localY, event, tower);
        });
        tower.on('pointermove', (pointer, localX, localY, event) => {
            this.onTowerPointerMove(pointer, localX, localY, event, tower);
        });
        
        // Also add specific mouse events for desktop compatibility
        tower.on('mousedown', (pointer, localX, localY, event) => {
            this.onTowerPointerDown(pointer, localX, localY, event, tower);
        });
        tower.on('mouseup', (pointer, localX, localY, event) => {
            this.onTowerPointerUp(pointer, localX, localY, event, tower);
        });
        
        // Add visual feedback for better UX
        tower.on('pointerover', () => {
            if (tower.team === this.TEAMS.PLAYER) {
                this.input.setDefaultCursor('pointer');
                // Use alpha effect instead of tinting for tower images
                tower.towerSprite.setAlpha(0.8);
            }
        });
        
        tower.on('pointerout', () => {
            this.input.setDefaultCursor('default');
            tower.towerSprite.setAlpha(1.0); // Reset to full opacity
        });
        
        this.towers.push(tower);
        return tower;
    }
    
    setupInput() {
        // Global pointer events for drag line
        this.input.on('pointermove', this.onGlobalPointerMove, this);
        this.input.on('pointerup', this.onGlobalPointerUp, this);
        
        // NEW: Enhanced mobile input handling
        if (this.isMobile) {
            this.setupMobileInput();
        }
    }
    
    // NEW: Setup mobile-specific input handling
    setupMobileInput() {
        // Increase touch sensitivity for mobile
        this.input.setDefaultCursor('pointer');
        
        // Add touch feedback
        this.input.on('pointerdown', (pointer) => {
            if (pointer.isTouch) {
                this.createTouchFeedback(pointer.x, pointer.y);
            }
        });
        
        // Handle mobile-specific gestures
        this.setupMobileGestures();
        
        console.log('✅ Mobile input setup complete');
    }
    
    // NEW: Setup mobile gestures
    setupMobileGestures() {
        let startDistance = 0;
        let startScale = 1;
        
        // Pinch to zoom (if needed for future features)
        this.input.on('pointerdown', (pointer) => {
            if (this.input.pointers.length === 2) {
                const distance = Phaser.Math.Distance.Between(
                    this.input.pointers[0].x, this.input.pointers[0].y,
                    this.input.pointers[1].x, this.input.pointers[1].y
                );
                startDistance = distance;
            }
        });
        
        this.input.on('pointermove', (pointer) => {
            if (this.input.pointers.length === 2) {
                const distance = Phaser.Math.Distance.Between(
                    this.input.pointers[0].x, this.input.pointers[0].y,
                    this.input.pointers[1].x, this.input.pointers[1].y
                );
                
                if (startDistance > 0) {
                    const scale = distance / startDistance;
                    // Could implement camera zoom here if needed
                }
            }
        });
    }
    
    // NEW: Create touch feedback effect
    createTouchFeedback(x, y) {
        const feedback = this.add.graphics();
        feedback.lineStyle(2, 0xFFFFFF, 0.8);
        feedback.strokeCircle(x, y, 20);
        
        this.tweens.add({
            targets: feedback,
            alpha: 0,
            scaleX: 2,
            scaleY: 2,
            duration: 300,
            ease: 'Power2',
            onComplete: () => {
                feedback.destroy();
            }
        });
    }
    
    setupUnitSpawning() {
        this.time.addEvent({
            delay: this.unitSpawnRate,
            callback: this.spawnUnitsOnTowers,
            callbackScope: this,
            loop: true
        });
    }
    
    setupEnemyAI() {
        // AI settings from level data or defaults
        this.aiSettings = {
            thinkingInterval: 2000, // Think every 2 seconds (was 3)
            aggressionLevel: 0.9,   // How likely to attack (increased from 0.7)
            minUnitsToAttack: 2,    // Minimum units needed to consider attacking (reduced from 3)
            reinforceChance: 0.4,   // Chance to reinforce friendly towers
            expansionChance: 0.8,    // Chance to expand to neutral towers (increased from 0.4)
            defensiveMode: false,   // NEW: Enable defensive formation
            coordinationLevel: 0.5, // NEW: Level of coordination (0-1)
            powerUpUsage: false,    // NEW: Enable strategic power-up usage
            retreatThreshold: 0.8,  // NEW: Threshold for retreat (0-1)
            retreatDistance: 100,   // NEW: Distance to retreat
        };
        
        // Override with level-specific AI settings
        if (this.currentLevelData && this.currentLevelData.aiSettings) {
            Object.assign(this.aiSettings, this.currentLevelData.aiSettings);
        }
        
        // Start AI thinking loop
        this.time.addEvent({
            delay: this.aiSettings.thinkingInterval,
            callback: this.executeAI,
            callbackScope: this,
            loop: true
        });
    }
    
    executeAI() {
        // Check if AI is frozen by time freeze power-up
        if (this.isTimeFrozen) return;
        
        const enemyTowers = this.towers.filter(tower => tower.team === this.TEAMS.ENEMY);
        
        if (enemyTowers.length === 0) return; // No enemy towers left
        
        // Enhanced AI: Coordinate actions across all enemy towers
        this.coordinateAIActions(enemyTowers);
        
        // For each enemy tower, decide what to do
        enemyTowers.forEach(tower => {
            if (tower.units < this.aiSettings.minUnitsToAttack) return; // Use dynamic minimum based on settings
            
            const action = this.chooseAIAction(tower);
            this.executeAIAction(tower, action);
        });
    }
    
    // NEW: Enhanced AI coordination system
    coordinateAIActions(enemyTowers) {
        // Check if we should form defensive formations
        if (this.aiSettings.defensiveMode && this.shouldFormDefensiveFormation(enemyTowers)) {
            this.formDefensiveFormation(enemyTowers);
        }
        
        // Check if we should coordinate a mass attack
        if (this.aiSettings.coordinationLevel > 0.7 && this.shouldCoordinateAttack(enemyTowers)) {
            this.coordinateMassAttack(enemyTowers);
        }
        
        // Check if we should use power-ups strategically
        if (this.aiSettings.powerUpUsage && this.shouldUsePowerUps(enemyTowers)) {
            this.usePowerUpsStrategically(enemyTowers);
        }
        
        // Check if we should retreat and regroup
        if (this.aiSettings.retreatThreshold && this.shouldRetreat(enemyTowers)) {
            this.executeRetreatStrategy(enemyTowers);
        }
    }
    
    shouldFormDefensiveFormation(enemyTowers) {
        const playerTowers = this.towers.filter(t => t.team === this.TEAMS.PLAYER);
        const totalPlayerUnits = playerTowers.reduce((sum, t) => sum + t.units, 0);
        const totalEnemyUnits = enemyTowers.reduce((sum, t) => sum + t.units, 0);
        
        // Form defensive formation if player has overwhelming force
        return totalPlayerUnits > totalEnemyUnits * 1.5;
    }
    
    formDefensiveFormation(enemyTowers) {
        // Group towers closer together for mutual defense
        enemyTowers.forEach(tower => {
            const nearbyAllies = this.getNearbyTowers(tower, 150).filter(t => 
                t.team === this.TEAMS.ENEMY && t !== tower
            );
            
            if (nearbyAllies.length > 0) {
                // Move towards nearest ally for defensive formation
                const nearestAlly = this.getClosestTower(tower, nearbyAllies);
                this.moveTowerTowards(tower, nearestAlly, 50);
            }
        });
        
        console.log('🤖 AI forming defensive formation');
    }
    
    shouldCoordinateAttack(enemyTowers) {
        const playerTowers = this.towers.filter(t => t.team === this.TEAMS.PLAYER);
        const weakPlayerTowers = playerTowers.filter(t => t.units <= 3);
        
        // Coordinate attack if there are multiple weak targets
        return weakPlayerTowers.length >= 2 && enemyTowers.length >= 3;
    }
    
    coordinateMassAttack(enemyTowers) {
        const playerTowers = this.towers.filter(t => t.team === this.TEAMS.PLAYER);
        const weakPlayerTowers = playerTowers.filter(t => t.units <= 3);
        
        // Assign multiple enemy towers to attack the same target
        weakPlayerTowers.forEach(playerTower => {
            const attackers = enemyTowers.filter(t => 
                t.units >= this.aiSettings.minUnitsToAttack &&
                !t.isAttacking
            ).slice(0, 2); // Send 2 towers per target
            
            attackers.forEach(attacker => {
                this.createConnection(attacker, playerTower);
                attacker.isAttacking = true;
            });
        });
        
        console.log('🤖 AI coordinating mass attack');
    }
    
    shouldUsePowerUps(enemyTowers) {
        // Use power-ups if we're losing badly
        const playerTowers = this.towers.filter(t => t.team === this.TEAMS.PLAYER);
        const totalPlayerUnits = playerTowers.reduce((sum, t) => sum + t.units, 0);
        const totalEnemyUnits = enemyTowers.reduce((sum, t) => sum + t.units, 0);
        
        return totalPlayerUnits > totalEnemyUnits * 1.8;
    }
    
    usePowerUpsStrategically(enemyTowers) {
        // Simulate AI using power-ups (in a real implementation, AI would collect them)
        const threatenedTowers = enemyTowers.filter(tower => {
            const nearbyEnemies = this.getNearbyTowers(tower, 120).filter(nt => 
                nt.team === this.TEAMS.PLAYER && nt.units > tower.units
            );
            return nearbyEnemies.length > 0;
        });
        
        // Apply defensive power-ups to threatened towers
        threatenedTowers.forEach(tower => {
            if (tower.units >= 5) {
                // Simulate tower shield effect
                tower.hasShield = true;
                tower.shieldStrength = 2;
                
                // Visual shield effect
                this.createTowerEffect(tower, 0x4169E1, 0.6);
                
                // Remove shield after some time
                this.time.delayedCall(8000, () => {
                    tower.hasShield = false;
                    tower.shieldStrength = 0;
                });
            }
        });
        
        console.log('🤖 AI using defensive power-ups');
    }
    
    shouldRetreat(enemyTowers) {
        const playerTowers = this.towers.filter(t => t.team === this.TEAMS.PLAYER);
        const totalPlayerUnits = playerTowers.reduce((sum, t) => sum + t.units, 0);
        const totalEnemyUnits = enemyTowers.reduce((sum, t) => sum + t.units, 0);
        
        // Retreat if we're severely outnumbered
        return totalPlayerUnits > totalEnemyUnits * 2.5;
    }
    
    executeRetreatStrategy(enemyTowers) {
        // Find the safest retreat position (furthest from player towers)
        const playerTowers = this.towers.filter(t => t.team === this.TEAMS.PLAYER);
        const safePosition = this.findSafeRetreatPosition(enemyTowers, playerTowers);
        
        // Move all towers towards safe position
        enemyTowers.forEach(tower => {
            if (tower.units >= 3) {
                this.moveTowerTowards(tower, safePosition, 100);
            }
        });
        
        console.log('🤖 AI executing retreat strategy');
    }
    
    findSafeRetreatPosition(enemyTowers, playerTowers) {
        // Find the position furthest from all player towers
        let bestPosition = { x: 0, y: 0 };
        let maxDistance = 0;
        
        // Check corners and edges of the map
        const retreatPositions = [
            { x: 50, y: 50 },
            { x: this.scale.width - 50, y: 50 },
            { x: 50, y: this.scale.height - 50 },
            { x: this.scale.width - 50, y: this.scale.height - 50 }
        ];
        
        retreatPositions.forEach(pos => {
            const totalDistance = playerTowers.reduce((sum, pt) => 
                sum + Phaser.Math.Distance.Between(pos.x, pos.y, pt.x, pt.y), 0
            );
            
            if (totalDistance > maxDistance) {
                maxDistance = totalDistance;
                bestPosition = pos;
            }
        });
        
        return bestPosition;
    }
    
    moveTowerTowards(tower, target, distance) {
        // Move tower towards target position
        const angle = Phaser.Math.Angle.Between(tower.x, tower.y, target.x, target.y);
        const newX = tower.x + Math.cos(angle) * distance;
        const newY = tower.y + Math.sin(angle) * distance;
        
        // Ensure tower stays within bounds
        const clampedX = Phaser.Math.Clamp(newX, 50, this.scale.width - 50);
        const clampedY = Phaser.Math.Clamp(newY, 50, this.scale.height - 50);
        
        // Animate tower movement
        this.tweens.add({
            targets: tower,
            x: clampedX,
            y: clampedY,
            duration: 2000,
            ease: 'Power2',
            onComplete: () => {
                console.log(`Tower ${tower.id} moved to defensive position`);
            }
        });
    }
    
    chooseAIAction(tower) {
        const nearbyTowers = this.getNearbyTowers(tower, 200);
        const playerTowers = nearbyTowers.filter(t => t.team === this.TEAMS.PLAYER);
        const neutralTowers = nearbyTowers.filter(t => t.team === this.TEAMS.NEUTRAL);
        const friendlyTowers = nearbyTowers.filter(t => t.team === this.TEAMS.ENEMY && t !== tower);
        
        // Priority 1: Attack weak player towers
        const weakPlayerTowers = playerTowers.filter(t => 
            tower.units > t.units * 1.5 && tower.units >= this.aiSettings.minUnitsToAttack
        );
        
        if (weakPlayerTowers.length > 0 && Math.random() < this.aiSettings.aggressionLevel) {
            return {
                type: 'attack',
                target: this.getClosestTower(tower, weakPlayerTowers)
            };
        }
        
        // Priority 2: Expand to neutral towers
        const weakNeutralTowers = neutralTowers.filter(t => 
            tower.units > t.units + 2
        );
        
        if (weakNeutralTowers.length > 0 && Math.random() < this.aiSettings.expansionChance) {
            return {
                type: 'expand',
                target: this.getClosestTower(tower, weakNeutralTowers)
            };
        }
        
        // Priority 3: Reinforce friendly towers under threat
        const threatenedFriendly = friendlyTowers.filter(t => {
            const nearbyEnemies = this.getNearbyTowers(t, 150).filter(nt => 
                nt.team === this.TEAMS.PLAYER && nt.units > t.units
            );
            return nearbyEnemies.length > 0 && t.units < tower.units;
        });
        
        if (threatenedFriendly.length > 0 && Math.random() < this.aiSettings.reinforceChance) {
            return {
                type: 'reinforce',
                target: this.getClosestTower(tower, threatenedFriendly)
            };
        }
        
        // Priority 4: Opportunistic attacks on any weaker targets (increased chance)
        const anyWeakTargets = [...playerTowers, ...neutralTowers].filter(t => 
            tower.units > t.units + 1
        );
        
        if (anyWeakTargets.length > 0 && Math.random() < 0.6) { // Increased from 0.2 to 0.6
            return {
                type: 'attack',
                target: this.getClosestTower(tower, anyWeakTargets)
            };
        }
        
        // Priority 5: Attack any targets if tower has many units (new aggressive behavior)
        if (tower.units >= 8) {
            const anyTargets = [...playerTowers, ...neutralTowers].filter(t => 
                tower.units > t.units
            );
            
            if (anyTargets.length > 0) {
                return {
                    type: 'attack',
                    target: this.getClosestTower(tower, anyTargets)
                };
            }
        }
        
        return { type: 'wait' };
    }
    
    executeAIAction(tower, action) {
        if (action.type === 'wait' || !action.target) return;
        
        let unitsToSend;
        
        switch (action.type) {
            case 'attack':
                // Send more units for attacks
                unitsToSend = Math.floor(tower.units * 0.6);
                break;
            case 'expand':
                // Send enough to capture + some extra
                unitsToSend = Math.min(
                    action.target.units + 2,
                    Math.floor(tower.units * 0.5)
                );
                break;
            case 'reinforce':
                // Send moderate reinforcement
                unitsToSend = Math.floor(tower.units * 0.3);
                break;
        }
        
        unitsToSend = Math.max(1, Math.min(unitsToSend, tower.units - 1));
        
        if (unitsToSend > 0) {
            console.log(`AI: Tower ${tower.id} ${action.type} tower ${action.target.id} with ${unitsToSend} units`);
            
            // NEW: AI creates connections like the player (but checks limits)
            if (this.canTowerCreateConnection(tower)) {
                // Check if connection already exists
                if (!this.connectionExists(tower, action.target)) {
                    console.log(`AI creating connection from ${tower.id} to ${action.target.id}`);
                    this.createConnection(tower, action.target);
                } else {
                    console.log(`AI tried to create duplicate connection from ${tower.id} to ${action.target.id}`);
                }
            } else {
                console.log(`AI tower ${tower.id} at max connections, cannot attack ${action.target.id}`);
            }
            
            // Visual feedback for AI action
            this.createAIActionFeedback(tower, action.target);
        }
    }
    
    getNearbyTowers(tower, range) {
        return this.towers.filter(t => {
            if (t === tower) return false;
            const distance = Phaser.Math.Distance.Between(tower.x, tower.y, t.x, t.y);
            return distance <= range;
        });
    }
    
    getClosestTower(sourceTower, targetTowers) {
        if (targetTowers.length === 0) return null;
        
        let closest = targetTowers[0];
        let minDistance = Phaser.Math.Distance.Between(
            sourceTower.x, sourceTower.y, 
            closest.x, closest.y
        );
        
        for (let i = 1; i < targetTowers.length; i++) {
            const distance = Phaser.Math.Distance.Between(
                sourceTower.x, sourceTower.y,
                targetTowers[i].x, targetTowers[i].y
            );
            
            if (distance < minDistance) {
                minDistance = distance;
                closest = targetTowers[i];
            }
        }
        
        return closest;
    }
    
    createAIActionFeedback(source, target) {
        // Create a more visible line showing AI action
        const line = this.add.graphics();
        line.lineStyle(3, 0xFF9800, 0.9); // Orange line for AI feedback
        line.moveTo(source.x, source.y);
        line.lineTo(target.x, target.y);
        line.strokePath();
        
        // Add a pulsing effect
        this.tweens.add({
            targets: line,
            alpha: 0.3,
            duration: 500,
            yoyo: true,
            repeat: 2,
            ease: 'Power2'
        });
        
        // Fade out the line after pulsing
        this.tweens.add({
            targets: line,
            alpha: 0,
            duration: 1000,
            delay: 1500,
            ease: 'Power2',
            onComplete: () => {
                line.destroy();
            }
        });
        
        console.log(`🤖 AI action feedback: ${source.id} -> ${target.id}`);
    }
    
    spawnUnitsOnTowers() {
        this.towers.forEach(tower => {
            if (tower.team !== this.TEAMS.NEUTRAL && tower.units < tower.maxUnits) {
                // NEW: Check if tower is actively attacking (has outgoing connections)
                const isAttacking = this.isTowerAttacking(tower);
                
                if (!isAttacking) {
                    // Only spawn units if tower is NOT actively attacking
                    tower.units = Math.min(tower.units + 1, tower.maxUnits);
                    tower.unitText.setText(tower.units.toString());
                    
                    // Play unit spawn sound for player towers
                    if (this.audioManager && tower.team === this.TEAMS.PLAYER) {
                        this.audioManager.playUnitSpawn();
                    }
                    
                    // Update tower level when units are spawned
                    this.updateTowerLevelDisplay(tower);
                    
                    // Broadcast multiplayer action if active
                    if (this.multiplayerManager && this.multiplayerManager.isActive) {
                        this.multiplayerManager.onPlayerAction({
                            type: 'UNIT_SPAWN',
                            towerId: tower.id,
                            team: tower.team,
                            newUnitCount: tower.units,
                            timestamp: this.time.now
                        });
                    }
                } else {
                    // Visual feedback that tower is attacking and not spawning
                    console.log(`Tower ${tower.id} is attacking - no unit spawning`);
                }
            }
        });
    }
    
    onTowerPointerDown(pointer, localX, localY, event, tower) {
        // Only allow dragging from player towers with units
        if (!tower || tower.team !== this.TEAMS.PLAYER || tower.units <= 0) {
            return;
        }
        
        // NEW: Check if tower can create more connections based on its level
        if (!this.canTowerCreateConnection(tower)) {
            const level = this.getTowerLevel(tower.units);
            const maxConnections = this.getMaxConnectionsForTower(tower);
            console.log(`Tower ${tower.id} at level ${level} already has maximum connections (${maxConnections})`);
            
            // Show visual feedback that connection limit is reached
            this.createTowerEffect(tower, 0xFF9800, 0.5); // Orange effect
            return;
        }
        
        this.isDragging = true;
        this.dragStartTower = tower;
        
        // Create drag line
        this.dragLine = this.add.graphics();
        this.dragLine.lineStyle(3, 0xFFFFFF, 0.8);
        
        // Highlight source tower
        tower.towerSprite.setScale(1.2);
        
        console.log(`Starting drag from tower ${tower.id} (Level ${this.getTowerLevel(tower.units)}, ${this.getTowerConnectionCount(tower)}/${this.getMaxConnectionsForTower(tower)} connections)`);
    }
    
    onTowerPointerMove(pointer, localX, localY, event, tower) {
        // This is handled by the global pointer move
    }
    
    onTowerPointerUp(pointer, localX, localY, event, tower) {
        this.handleDragEnd(tower);
    }
    
    onGlobalPointerMove(pointer) {
        if (this.isDragging && this.dragLine && this.dragStartTower) {
            this.dragLine.clear();
            this.dragLine.lineStyle(3, 0xFFFFFF, 0.8);
            this.dragLine.moveTo(this.dragStartTower.x, this.dragStartTower.y);
            this.dragLine.lineTo(pointer.worldX, pointer.worldY);
            this.dragLine.strokePath();
        }
    }
    
    onGlobalPointerUp(pointer) {
        if (this.isDragging) {
            // Check if we're over a tower
            const targetTower = this.getTowerAtPosition(pointer.worldX, pointer.worldY);
            console.log('Global pointer up - target tower found:', targetTower ? targetTower.id : 'none');
            this.handleDragEnd(targetTower);
        }
    }
    
    handleDragEnd(targetTower) {
        if (this.isDragging && this.dragStartTower) {
            console.log('Handle drag end:', {
                source: this.dragStartTower.id,
                target: targetTower ? targetTower.id : 'none',
                sameTarget: targetTower === this.dragStartTower
            });
            
            if (targetTower && targetTower !== this.dragStartTower) {
                // NEW: Check if connection already exists
                if (this.connectionExists(this.dragStartTower, targetTower)) {
                    console.log('Connection already exists between these towers');
                    this.createTowerEffect(this.dragStartTower, 0xFFEB3B, 0.5); // Yellow warning
                } else {
                    console.log('Creating persistent connection!');
                    this.createConnection(this.dragStartTower, targetTower);
                    this.createTowerEffect(this.dragStartTower, 0x4CAF50, 0.5); // Green success
                }
            } else {
                console.log('Not creating connection - no target or same tower');
            }
            
            // Clean up drag state
            this.isDragging = false;
            this.dragStartTower.towerSprite.setScale(1);
            if (this.dragLine) {
                this.dragLine.destroy();
                this.dragLine = null;
            }
            this.dragStartTower = null;
        }
    }
    
    getTowerFromSprite(container) {
        // Since events now come from the container, we can directly return it if it's a tower
        return this.towers.find(tower => tower === container);
    }
    
    getTowerAtPosition(x, y) {
        console.log(`Looking for tower at position (${x}, ${y})`);
        
        const tower = this.towers.find(tower => {
            const distance = Phaser.Math.Distance.Between(tower.x, tower.y, x, y);
            console.log(`Tower ${tower.id} at (${tower.x}, ${tower.y}) - distance: ${distance}`);
            return distance <= 40; // Increased radius to match interaction zone
        });
        
        console.log('Found tower:', tower ? tower.id : 'none');
        return tower;
    }
    
    // DEPRECATED: Old immediate unit sending system - replaced by persistent connections
    // sendUnits(sourceTower, targetTower) { ... }
    // createMovingUnits(sourceTower, targetTower, count) { ... }
    
    onUnitArrival(targetTower, attackingTeam) {
        // This method is called by Unit when it arrives at target
        console.log(`Unit arrived at tower ${targetTower.id} for team ${attackingTeam}`);
        this.resolveUnitArrival(targetTower, attackingTeam, 1);
    }
    
    resolveUnitArrival(targetTower, attackingTeam, attackingUnits) {
        console.log(`Resolving battle at tower ${targetTower.id}:`, {
            defending: `${targetTower.team} with ${targetTower.units} units`,
            attacking: `${attackingTeam} with ${attackingUnits} units`
        });
        
        if (targetTower.team === attackingTeam) {
            // Friendly tower - add units
            const oldUnits = targetTower.units;
            targetTower.units = Math.min(targetTower.units + attackingUnits, targetTower.maxUnits);
            console.log(`Friendly reinforcement: ${oldUnits} -> ${targetTower.units}`);
            
            // Friendly arrival effect
            this.createTowerEffect(targetTower, 0x4CAF50, 0.3);
        } else {
            // Enemy or neutral tower - battle
            const defendingUnits = targetTower.units;
            const remainingAttackers = attackingUnits - defendingUnits;
            
            console.log(`Battle result: ${attackingUnits} attackers vs ${defendingUnits} defenders = ${remainingAttackers} remaining`);
            
            if (remainingAttackers > 0) {
                // Attackers win - tower captured!
                const oldTeam = targetTower.team;
                targetTower.team = attackingTeam;
                targetTower.units = remainingAttackers;
                
                console.log(`Tower ${targetTower.id} captured! ${oldTeam} -> ${attackingTeam}, now has ${remainingAttackers} units`);
                
                // Change tower appearance to match new team
                if (this.usingTowerImages && this.towerImages) {
                    const newTowerImageKey = this.towerImages[attackingTeam];
                    targetTower.towerSprite.setTexture(newTowerImageKey);
                    console.log(`Tower ${targetTower.id} image changed to ${newTowerImageKey} for team ${attackingTeam}`);
                } else {
                    // Fallback: change tint color
                    targetTower.towerSprite.setTint(this.TEAM_COLORS[attackingTeam]);
                }
                
                // Animate tower capture
                this.tweens.add({
                    targets: targetTower.towerSprite,
                    scaleX: 1.0,
                    scaleY: 1.0,
                    duration: 200,
                    yoyo: true,
                    ease: 'Power2',
                    onComplete: () => {
                        console.log('Tower capture animation complete');
                        console.log('Tower team:', targetTower.team);
                        console.log('Tower units:', targetTower.units);
                    }
                });
                
                // Play tower capture sound
                if (this.audioManager) {
                    this.audioManager.playTowerCapture();
                }
                
                // Capture effect
                this.createTowerCaptureEffect(targetTower, attackingTeam);
                
                // Broadcast multiplayer action if active
                if (this.multiplayerManager && this.multiplayerManager.isActive) {
                    this.multiplayerManager.onPlayerAction({
                        type: 'TOWER_CAPTURE',
                        towerId: targetTower.id,
                        oldTeam: oldTeam,
                        newTeam: attackingTeam,
                        remainingUnits: remainingAttackers,
                        timestamp: this.time.now
                    });
                }
                
                console.log(`Tower ${targetTower.id} captured by ${attackingTeam}!`);
            } else {
                // Defenders win or tie
                const newDefenderCount = Math.max(0, defendingUnits - attackingUnits);
                console.log(`Defenders held! ${defendingUnits} -> ${newDefenderCount} units remaining`);
                targetTower.units = newDefenderCount;
                
                // Defense effect
                this.createTowerEffect(targetTower, 0xFF6B6B, 0.4);
            }
        }
        
        // NEW: Update tower level display (includes unit count animation)
        console.log(`Updating tower ${targetTower.id} display to ${targetTower.units} units`);
        targetTower.unitText.setText(targetTower.units.toString());
        this.updateTowerLevelDisplay(targetTower);
    }
    
    createTowerEffect(tower, color, alpha) {
        const effect = this.add.graphics();
        effect.fillStyle(color, alpha);
        effect.fillCircle(tower.x, tower.y, 30);
        
        this.tweens.add({
            targets: effect,
            alpha: 0,
            scaleX: 2,
            scaleY: 2,
            duration: 400,
            ease: 'Power2',
            onComplete: () => {
                effect.destroy();
            }
        });
    }
    
    createTowerCaptureEffect(tower, team) {
        // Multiple expanding rings
        for (let i = 0; i < 3; i++) {
            this.time.delayedCall(i * 100, () => {
                const ring = this.add.graphics();
                ring.lineStyle(4, this.TEAM_COLORS[team], 0.8);
                ring.strokeCircle(tower.x, tower.y, 20);
                
                this.tweens.add({
                    targets: ring,
                    alpha: 0,
                    scaleX: 3,
                    scaleY: 3,
                    duration: 600,
                    ease: 'Power2',
                    onComplete: () => {
                        ring.destroy();
                    }
                });
            });
        }
    }
    
    update() {
        // NEW: Responsive performance monitoring
        this.updatePerformanceMetrics();
        
        // Update all units
        this.units.forEach(unit => {
            if (unit.update) {
                unit.update();
            }
        });
        
        // Clean up destroyed units (they remove themselves from the array)
        this.units = this.units.filter(unit => unit.active);
        
        // Update multiplayer state if active
        if (this.multiplayerManager && this.multiplayerManager.isActive) {
            this.multiplayerManager.update();
        }
        
        // NEW: Mobile performance optimizations
        if (this.isMobile) {
            this.applyMobilePerformanceOptimizations();
        }
    }
    
    // NEW: Update performance metrics
    updatePerformanceMetrics() {
        if (!this.lastPerformanceCheck) {
            this.lastPerformanceCheck = this.time.now;
            this.frameCount = 0;
            this.fps = 60;
        }
        
        this.frameCount++;
        
        if (this.time.now - this.lastPerformanceCheck >= 1000) {
            this.fps = this.frameCount;
            this.frameCount = 0;
            this.lastPerformanceCheck = this.time.now;
            
            // Log performance for debugging
            if (this.fps < 30) {
                console.warn(`⚠️ Low FPS detected: ${this.fps}`);
            }
        }
    }
    
    // NEW: Apply mobile performance optimizations
    applyMobilePerformanceOptimizations() {
        // Reduce visual effects on low-end devices
        if (this.fps < 30) {
            // Disable some visual effects temporarily
            this.visualEffectsQuality = 'low';
        } else if (this.fps > 50) {
            // Re-enable visual effects
            this.visualEffectsQuality = 'high';
        }
        
        // Limit particle effects on mobile
        if (this.visualEffects && this.visualEffectsQuality === 'low') {
            this.visualEffects.setMaxParticles(20);
        }
    }

    // NEW: Tower level system based on unit count
    getTowerLevel(unitCount) {
        if (unitCount >= 40) return 3;
        if (unitCount >= 20) return 2;
        return 1;
    }

    // NEW: Get maximum connections allowed for a tower based on its level
    getMaxConnectionsForTower(tower) {
        const level = this.getTowerLevel(tower.units);
        return level; // Level 1 = 1 connection, Level 2 = 2 connections, Level 3 = 3 connections
    }

    // NEW: Get current connection count for a tower
    getTowerConnectionCount(tower) {
        const connections = this.towerConnections.get(tower.id);
        return connections ? connections.size : 0;
    }

    // NEW: Check if tower can create new connections
    canTowerCreateConnection(tower) {
        const currentConnections = this.getTowerConnectionCount(tower);
        const maxConnections = this.getMaxConnectionsForTower(tower);
        return currentConnections < maxConnections;
    }

    // NEW: Check if tower is actively attacking (has outgoing connections)
    isTowerAttacking(tower) {
        const connections = this.towerConnections.get(tower.id);
        if (!connections || connections.size === 0) {
            return false;
        }
        
        // Check if any connections are outgoing (tower is the source)
        for (let connection of connections) {
            if (connection.source.id === tower.id) {
                return true;
            }
        }
        return false;
    }

    // NEW: Setup continuous unit marching system
    setupConnectionMarching() {
        // Run every second to march units along connections
        this.marchTimer = this.time.addEvent({
            delay: this.unitMarchInterval,
            callback: this.marchUnitsAlongConnections,
            callbackScope: this,
            loop: true
        });
    }
    
    initializeManagers() {
        // Initialize Audio Manager
        this.audioManager = new AudioManager(this);
        this.audioManager.preload();
        
        // Initialize Power Up Manager
        this.powerUpManager = new PowerUpManager(this);
        
        // Initialize Visual Effects System
        this.visualEffects = new VisualEffectsSystem(this);
        
        // Initialize Game Progress Manager
        this.gameProgress = new GameProgressManager();
        
        // Initialize Mobile Input Manager
        this.mobileInputManager = new MobileInputManager(this);
        
        // Initialize Multiplayer Manager
        this.multiplayerManager = new MultiplayerManager(this);
        
        // Start power-up system if enabled in level
        if (this.currentLevelData.specialRules && this.currentLevelData.specialRules.powerUpSpawns) {
            this.powerUpManager.start();
        }
        
        // Set initial audio state
        this.audioManager.setAudioState(this.audioManager.audioStates.BATTLE);
        
        console.log('✅ All managers initialized successfully');
    }
    
    // NEW: Initialize multiplayer functionality
    async initializeMultiplayer(roomId = null) {
        if (this.multiplayerManager) {
            try {
                if (roomId) {
                    await this.multiplayerManager.joinRoom(roomId);
                } else {
                    await this.multiplayerManager.createRoom();
                }
                console.log('✅ Multiplayer initialized successfully');
            } catch (error) {
                console.error('❌ Failed to initialize multiplayer:', error);
            }
        }
    }
    
    // NEW: Handle multiplayer game actions
    onMultiplayerAction(action) {
        if (this.multiplayerManager && this.multiplayerManager.isActive) {
            this.multiplayerManager.onPlayerAction(action);
        }
    }
    
    // NEW: Get multiplayer status
    getMultiplayerStatus() {
        if (this.multiplayerManager) {
            return this.multiplayerManager.getMultiplayerStatus();
        }
        return { isActive: false, playerCount: 0, roomId: null };
    }
    
    // NEW: Cleanup multiplayer when scene is destroyed
    cleanupMultiplayer() {
        if (this.multiplayerManager) {
            this.multiplayerManager.cleanupMultiplayer();
        }
    }
    
    // NEW: Start multiplayer game
    startMultiplayerGame() {
        if (this.multiplayerManager && this.multiplayerManager.isActive) {
            this.multiplayerManager.startMultiplayerGame();
        }
    }
    
    // NEW: End multiplayer game
    endMultiplayerGame() {
        if (this.multiplayerManager && this.multiplayerManager.isActive) {
            this.multiplayerManager.endMultiplayerGame();
        }
    }
    
    // NEW: Sync game state with multiplayer
    syncGameStateWithMultiplayer() {
        if (this.multiplayerManager && this.multiplayerManager.isActive) {
            this.multiplayerManager.syncGameState();
        }
    }
    
    // NEW: Process remote game state
    processRemoteGameState(remoteState) {
        if (this.multiplayerManager && this.multiplayerManager.isActive) {
            this.multiplayerManager.processRemoteGameState(remoteState);
        }
    }
    
    // NEW: Handle multiplayer game actions
    handleMultiplayerAction(action) {
        if (this.multiplayerManager && this.multiplayerManager.isActive) {
            this.multiplayerManager.onPlayerAction(action);
        }
    }
    
    // NEW: Get multiplayer player list
    getMultiplayerPlayerList() {
        if (this.multiplayerManager && this.multiplayerManager.isActive) {
            return this.multiplayerManager.getPlayerList();
        }
        return [];
    }
    
    // NEW: Cleanup when scene is destroyed
    destroy() {
        // Cleanup multiplayer
        this.cleanupMultiplayer();
        
        // Call parent destroy
        super.destroy();
    }

    // NEW: March one unit per connection every second
    marchUnitsAlongConnections() {
        this.connections.forEach(connection => {
            const sourceTower = connection.source;
            const targetTower = connection.target;
            
            // Check if source tower has units and is still owned by the connection creator
            if (sourceTower.units > 0 && sourceTower.team === connection.team) {
                // Send one unit
                sourceTower.units--;
                sourceTower.unitText.setText(sourceTower.units.toString());
                
                // Update tower level display (we'll add this visual later)
                this.updateTowerLevelDisplay(sourceTower);
                
                // Create one marching unit
                this.createMarchingUnit(sourceTower, targetTower, connection.team);
                
                // Play unit movement sound
                if (this.audioManager) {
                    this.audioManager.playUnitMove();
                }
                
                // If source tower has no units left, remove the connection
                if (sourceTower.units <= 0) {
                    this.removeConnection(connection);
                }
            } else if (sourceTower.team !== connection.team) {
                // Tower was captured, remove connection
                this.removeConnection(connection);
            }
        });
    }

    // NEW: Update tower level visual display
    updateTowerLevelDisplay(tower) {
        const oldLevel = tower.level;
        const newLevel = this.getTowerLevel(tower.units);
        const maxConnections = this.getMaxConnectionsForTower(tower);
        const currentConnections = this.getTowerConnectionCount(tower);
        
        // Update tower level
        tower.level = newLevel;
        
        // Update level text if level changed
        if (oldLevel !== newLevel && tower.levelText) {
            tower.levelText.setText(`L${newLevel}`);
            
            // Animate level change
            this.tweens.add({
                targets: tower.levelText,
                scaleX: 1.5,
                scaleY: 1.5,
                duration: 200,
                yoyo: true,
                ease: 'Power2'
            });
            
            // Play level up sound for player towers
            if (this.audioManager && tower.team === this.TEAMS.PLAYER && newLevel > oldLevel) {
                this.audioManager.playSFX('sfx_tower_level_up');
            }
            
            console.log(`Tower ${tower.id} level changed: ${oldLevel} -> ${newLevel} (${tower.units} units)`);
            
            // If level decreased and tower has too many connections, remove some
            if (newLevel < oldLevel && currentConnections > maxConnections) {
                this.removeExcessConnections(tower, currentConnections - maxConnections);
            }
        }
        
        // Animate unit count change
        this.tweens.add({
            targets: tower.unitText,
            scaleX: 1.2,
            scaleY: 1.2,
            duration: 100,
            yoyo: true,
            ease: 'Power2'
        });
    }
    
    // NEW: Remove excess connections when tower level decreases
    removeExcessConnections(tower, excessCount) {
        const towerConnections = this.towerConnections.get(tower.id);
        if (!towerConnections) return;
        
        const connectionsArray = Array.from(towerConnections);
        const connectionsToRemove = connectionsArray.slice(0, excessCount);
        
        connectionsToRemove.forEach(connection => {
            console.log(`Removing excess connection ${connection.id} due to level decrease`);
            this.removeConnection(connection);
        });
    }
    
    // NEW: Create a responsive marching unit for continuous flow
    createMarchingUnit(sourceTower, targetTower, team) {
        // Responsive offset based on screen size
        const offsetMultiplier = this.isMobile ? 20 : 30;
        const offsetX = (Math.random() - 0.5) * offsetMultiplier;
        const offsetY = (Math.random() - 0.5) * offsetMultiplier;
        
        const unit = new Unit(
            this,
            sourceTower.x + offsetX,
            sourceTower.y + offsetY,
            team,
            targetTower
        );
        
        // Apply responsive scaling to unit
        if (this.isMobile) {
            unit.setScale(0.8);
        }
        
        this.units.push(unit);
        
        // Performance optimization for mobile: limit total units
        if (this.isMobile && this.units.length > 50) {
            const oldestUnit = this.units.shift();
            if (oldestUnit && oldestUnit.destroy) {
                oldestUnit.destroy();
            }
        }
    }
    
    // NEW: Create a persistent connection between towers
    createConnection(sourceTower, targetTower) {
        const connectionId = `connection_${this.connectionIdCounter++}`;
        
        // Create the responsive visual line with team-based colors
        const line = this.add.graphics();
        let lineColor, lineAlpha;
        
        if (sourceTower.team === this.TEAMS.PLAYER) {
            lineColor = 0x00FF00; // Bright green for player
            lineAlpha = 0.8;
        } else if (sourceTower.team === this.TEAMS.ENEMY) {
            lineColor = 0xFF0000; // Bright red for enemy
            lineAlpha = 0.8;
        } else {
            lineColor = 0xFFFFFF; // White for neutral
            lineAlpha = 0.6;
        }
        
        // Responsive line thickness based on device
        const lineThickness = this.isMobile ? 3 : 5;
        line.lineStyle(lineThickness, lineColor, lineAlpha);
        line.moveTo(sourceTower.x, sourceTower.y);
        line.lineTo(targetTower.x, targetTower.y);
        line.strokePath();
        
        console.log(`Creating connection line from ${sourceTower.id} (${sourceTower.team}) to ${targetTower.id} with color ${lineColor.toString(16)}`);
        
        // Create connection object
        const connection = {
            id: connectionId,
            source: sourceTower,
            target: targetTower,
            team: sourceTower.team,
            line: line,
            created: this.time.now
        };
        
        // Add to connections array
        this.connections.push(connection);
        
        // Track connections per tower
        if (!this.towerConnections.has(sourceTower.id)) {
            this.towerConnections.set(sourceTower.id, new Set());
        }
        this.towerConnections.get(sourceTower.id).add(connection);
        
        // Play connection sound
        if (this.audioManager) {
            this.audioManager.playConnectionCreated();
        }
        
        console.log(`Created connection ${connectionId} from ${sourceTower.id} to ${targetTower.id}`);
        console.log(`Tower ${sourceTower.id} now has ${this.getTowerConnectionCount(sourceTower)} connections`);
        
        // Broadcast multiplayer action if active
        if (this.multiplayerManager && this.multiplayerManager.isActive) {
            this.multiplayerManager.onPlayerAction({
                type: 'CREATE_CONNECTION',
                sourceTowerId: sourceTower.id,
                targetTowerId: targetTower.id,
                team: sourceTower.team,
                timestamp: this.time.now
            });
        }
        
        return connection;
    }
    
    // NEW: Remove a connection
    removeConnection(connection) {
        // Remove from connections array
        const index = this.connections.indexOf(connection);
        if (index > -1) {
            this.connections.splice(index, 1);
        }
        
        // Remove from tower connections tracking
        const sourceConnections = this.towerConnections.get(connection.source.id);
        if (sourceConnections) {
            sourceConnections.delete(connection);
            if (sourceConnections.size === 0) {
                this.towerConnections.delete(connection.source.id);
            }
        }
        
        // Play connection removal sound
        if (this.audioManager) {
            this.audioManager.playConnectionRemoved();
        }
        
        // Destroy the visual line
        if (connection.line) {
            connection.line.destroy();
        }
        
        // Broadcast multiplayer action if active
        if (this.multiplayerManager && this.multiplayerManager.isActive) {
            this.multiplayerManager.onPlayerAction({
                type: 'REMOVE_CONNECTION',
                connectionId: connection.id,
                sourceTowerId: connection.source.id,
                targetTowerId: connection.target.id,
                team: connection.team,
                timestamp: this.time.now
            });
        }
        
        console.log(`Removed connection ${connection.id}`);
    }
    
    // NEW: Check if connection already exists between two towers
    connectionExists(sourceTower, targetTower) {
        return this.connections.some(conn => 
            conn.source === sourceTower && conn.target === targetTower
        );
    }

    // NEW: Initialize responsive design system
    initializeResponsiveDesign() {
        // Initialize layout helper
        this.layoutHelper = new LayoutHelper(this);
        
        // Detect device type and orientation
        this.detectDeviceAndOrientation();
        
        // Calculate responsive grid size
        this.calculateResponsiveGridSize();
        
        // Set responsive game settings
        this.setResponsiveGameSettings();
        
        // NEW: Handle high DPI displays
        this.handleHighDPIDisplay();
        
        // NEW: Setup responsive camera
        this.setupResponsiveCamera();
        
        console.log('✅ Responsive design initialized:', {
            isMobile: this.isMobile,
            orientation: this.screenOrientation,
            gridSize: this.gridSize,
            screenSize: `${this.scale.width}x${this.scale.height}`,
            devicePixelRatio: window.devicePixelRatio || 1
        });
    }
    
    // NEW: Setup responsive camera system
    setupResponsiveCamera() {
        // Set camera bounds to world bounds
        this.cameras.main.setBounds(0, 0, this.scale.width, this.scale.height);
        
        // Mobile-specific camera settings
        if (this.isMobile) {
            // Enable camera panning for mobile
            this.cameras.main.setZoom(1);
            
            // Add camera controls for mobile
            this.setupMobileCameraControls();
        }
        
        console.log('📷 Responsive camera system initialized');
    }
    
    // NEW: Setup mobile camera controls
    setupMobileCameraControls() {
        let isPanning = false;
        let lastPointer = null;
        
        this.input.on('pointerdown', (pointer) => {
            if (pointer.isTouch && !this.isDragging) {
                isPanning = true;
                lastPointer = pointer;
            }
        });
        
        this.input.on('pointermove', (pointer) => {
            if (isPanning && lastPointer && pointer.isTouch) {
                const deltaX = lastPointer.x - pointer.x;
                const deltaY = lastPointer.y - pointer.y;
                
                this.cameras.main.scrollX += deltaX;
                this.cameras.main.scrollY += deltaY;
                
                lastPointer = pointer;
            }
        });
        
        this.input.on('pointerup', () => {
            isPanning = false;
            lastPointer = null;
        });
    }
    
    // NEW: Handle high DPI displays
    handleHighDPIDisplay() {
        const devicePixelRatio = window.devicePixelRatio || 1;
        
        if (devicePixelRatio > 1) {
            // High DPI display detected
            this.isHighDPI = true;
            
            // Adjust scaling for crisp rendering
            if (this.isMobile) {
                // Mobile high DPI: use higher quality assets
                this.assetQuality = 'high';
            } else {
                // Desktop high DPI: use maximum quality
                this.assetQuality = 'maximum';
            }
            
            console.log(`📱 High DPI display detected (${devicePixelRatio}x), using ${this.assetQuality} quality assets`);
        } else {
            this.isHighDPI = false;
            this.assetQuality = 'standard';
        }
    }
    
    // NEW: Detect device type and screen orientation
    detectDeviceAndOrientation() {
        const width = this.scale.width;
        const height = this.scale.height;
        
        // Detect mobile device
        this.isMobile = width <= this.responsiveSettings.mobileBreakpoint;
        
        // Detect orientation
        if (width > height) {
            this.screenOrientation = 'landscape';
        } else {
            this.screenOrientation = 'portrait';
        }
        
        // Additional mobile detection
        if (this.sys.game.device.touch) {
            this.isMobile = true;
        }
        
        console.log('Device detection:', {
            width, height,
            isMobile: this.isMobile,
            orientation: this.screenOrientation,
            hasTouch: this.sys.game.device.touch
        });
    }
    
    // NEW: Calculate responsive grid size based on screen dimensions
    calculateResponsiveGridSize() {
        const screenArea = this.scale.width * this.scale.height;
        
        if (this.isMobile) {
            if (this.screenOrientation === 'portrait') {
                // Mobile portrait: smaller grid for more towers
                this.gridSize = Math.max(40, Math.floor(Math.min(this.scale.width, this.scale.height) / 12));
            } else {
                // Mobile landscape: medium grid
                this.gridSize = Math.max(50, Math.floor(Math.min(this.scale.width, this.scale.height) / 10));
            }
        } else if (screenArea < 800000) { // Small desktop/tablet
            this.gridSize = 55;
        } else if (screenArea < 1500000) { // Medium desktop
            this.gridSize = 60;
        } else { // Large desktop
            this.gridSize = 70;
        }
        
        console.log(`Grid size calculated: ${this.gridSize} (screen area: ${screenArea})`);
    }
    
    // NEW: Set responsive game settings
    setResponsiveGameSettings() {
        if (this.isMobile) {
            // Mobile optimizations
            this.unitSpeed = 80; // Slightly slower for mobile
            this.maxUnitsPerTower = 15; // Fewer units for performance
            this.unitSpawnRate = 3000; // Slower spawning for mobile
        } else {
            // Desktop settings
            this.unitSpeed = 100;
            this.maxUnitsPerTower = 20;
            this.unitSpawnRate = 2000;
        }
        
        // Override with level settings if available
        if (this.currentLevelData && this.currentLevelData.gameSettings) {
            this.unitSpeed = this.currentLevelData.gameSettings.unitSpeed || this.unitSpeed;
            this.maxUnitsPerTower = this.currentLevelData.gameSettings.maxUnitsPerTower || this.maxUnitsPerTower;
            this.unitSpawnRate = this.currentLevelData.gameSettings.unitSpawnRate || this.unitSpawnRate;
        }
    }
    
    // NEW: Setup resize handling
    setupResizeHandling() {
        this.scale.on('resize', this.onResize, this);
        
        // Also handle orientation change
        if (this.isMobile) {
            window.addEventListener('orientationchange', () => {
                // Wait for orientation change to complete
                setTimeout(() => {
                    this.handleOrientationChange();
                }, 100);
            });
        }
    }
    
    // NEW: Handle window resize
    onResize(gameSize) {
        console.log('Game resized to:', gameSize);
        
        // Update layout helper
        this.layoutHelper.width = gameSize.width;
        this.layoutHelper.height = gameSize.height;
        
        // Recalculate responsive settings
        this.detectDeviceAndOrientation();
        this.calculateResponsiveGridSize();
        this.setResponsiveGameSettings();
        
        // Update world bounds
        this.physics.world.setBounds(0, 0, gameSize.width, gameSize.height);
        
        // Update background grid
        this.updateBackgroundGrid();
        
        // Update tower positions if needed
        this.updateTowerPositions();
        
        // Update connection lines
        this.updateConnectionLines();
    }
    
    // NEW: Handle orientation change
    handleOrientationChange() {
        console.log('Orientation changed, updating layout...');
        
        // Force a resize event to update everything
        this.onResize({
            width: this.scale.width,
            height: this.scale.height
        });
    }
    
    // NEW: Update background grid after resize
    updateBackgroundGrid() {
        // Remove old background
        if (this.backgroundGraphics) {
            this.backgroundGraphics.destroy();
        }
        
        // Create new background
        this.createBackground();
    }
    
    // NEW: Update tower positions after resize
    updateTowerPositions() {
        // For now, just log - in a full implementation you might want to
        // reposition towers based on new screen dimensions
        console.log('Tower positions updated for new screen size');
    }
    
    // NEW: Update connection lines after resize
    updateConnectionLines() {
        this.connections.forEach(connection => {
            if (connection.line) {
                connection.line.clear();
                const lineThickness = this.isMobile ? 3 : 5;
                connection.line.lineStyle(lineThickness, connection.line.lineStyle.color, connection.line.lineStyle.alpha);
                connection.line.moveTo(connection.source.x, connection.source.y);
                connection.line.lineTo(connection.target.x, connection.target.y);
                connection.line.strokePath();
            }
        });
    }
    
    // NEW: Create responsive debug overlay
    createResponsiveDebugOverlay() {
        if (this.debugOverlay) return;
        
        this.debugOverlay = this.add.container(10, 10);
        
        // Debug text
        const debugText = this.add.text(0, 0, '', {
            fontSize: '12px',
            fill: '#00FF00',
            stroke: '#000000',
            strokeThickness: 1
        });
        this.debugOverlay.add(debugText);
        
        // Update debug info every second
        this.time.addEvent({
            delay: 1000,
            callback: this.updateDebugOverlay,
            callbackScope: this,
            loop: true
        });
        
        console.log('✅ Responsive debug overlay created');
    }
    
    // NEW: Update debug overlay with current responsive info
    updateDebugOverlay() {
        if (!this.debugOverlay) return;
        
        const debugText = this.debugOverlay.getAt(0);
        const info = [
            `Screen: ${this.scale.width}x${this.scale.height}`,
            `Device: ${this.isMobile ? 'Mobile' : 'Desktop'}`,
            `Orientation: ${this.screenOrientation}`,
            `Grid: ${this.gridSize}px`,
            `FPS: ${this.fps || 'N/A'}`,
            `Units: ${this.units.length}`,
            `Connections: ${this.connections.length}`,
            `Quality: ${this.assetQuality || 'standard'}`
        ];
        
        debugText.setText(info.join('\n'));
    }
} 