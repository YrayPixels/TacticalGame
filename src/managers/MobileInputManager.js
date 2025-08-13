export default class MobileInputManager {
    constructor(scene) {
        this.scene = scene;
        this.isMobile = this.detectMobile();
        this.touchStartPos = { x: 0, y: 0 };
        this.touchEndPos = { x: 0, y: 0 };
        this.longPressTimer = null;
        this.longPressDelay = 500; // 500ms for long press
        this.pinchDistance = 0;
        this.lastPinchDistance = 0;
        this.zoomLevel = 1;
        
        if (this.isMobile) {
            this.setupMobileInputs();
            console.log('📱 Mobile input manager initialized');
        }
    }
    
    getObjectAtPosition(x, y) {
        // Use Phaser's input system to find interactive objects at the given position
        // This replaces the non-existent hitTest method
        
        // Get all interactive objects in the scene
        const interactiveObjects = this.scene.children.list.filter(child => 
            child.input && child.input.enabled
        );
        
        // Find the topmost interactive object at the position
        for (let i = interactiveObjects.length - 1; i >= 0; i--) {
            const obj = interactiveObjects[i];
            
            // Check if the point is within the object's bounds
            if (this.isPointInObject(obj, x, y)) {
                // Return a simplified object representation
                return {
                    type: this.getObjectType(obj),
                    object: obj,
                    x: x,
                    y: y
                };
            }
        }
        
        // If no interactive object found, return null
        return null;
    }
    
    isPointInObject(obj, x, y) {
        // Check if a point is within an object's bounds
        // Handle different types of Phaser objects
        
        if (obj.getBounds && typeof obj.getBounds === 'function') {
            try {
                const bounds = obj.getBounds();
                return bounds && bounds.contains && bounds.contains(x, y);
            } catch (e) {
                // Fallback if getBounds fails
            }
        }
        
        // Alternative: check if object has position and size properties
        if (obj.x !== undefined && obj.y !== undefined) {
            let width = obj.width || 0;
            let height = obj.height || 0;
            
            // If object has scale, adjust dimensions
            if (obj.scaleX !== undefined) width *= obj.scaleX;
            if (obj.scaleY !== undefined) height *= obj.scaleY;
            
            // Check if point is within the object's rectangle
            const left = obj.x - (width / 2);
            const right = obj.x + (width / 2);
            const top = obj.y - (height / 2);
            const bottom = obj.y + (height / 2);
            
            return x >= left && x <= right && y >= top && y <= bottom;
        }
        
        return false;
    }
    
    getObjectType(obj) {
        // Determine the type of object based on its properties or name
        if (obj.name && obj.name.includes('tower')) {
            return 'tower';
        } else if (obj.name && obj.name.includes('powerup')) {
            return 'powerup';
        } else if (obj.input && obj.input.enabled) {
            return 'interactive';
        }
        return 'unknown';
    }
    
    detectMobile() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
               (window.innerWidth <= 768);
    }
    
    setupMobileInputs() {
        // Touch events for mobile
        this.scene.input.on('pointerdown', this.onTouchStart, this);
        this.scene.input.on('pointerup', this.onTouchEnd, this);
        this.scene.input.on('pointermove', this.onTouchMove, this);
        
        // Multi-touch for pinch zoom
        this.scene.input.on('pointerdown', this.onMultiTouchStart, this);
        this.scene.input.on('pointerup', this.onMultiTouchEnd, this);
        
        // Add mobile-specific UI elements
        this.createMobileUI();
    }
    
    onTouchStart(pointer) {
        this.touchStartPos = { x: pointer.x, y: pointer.y };
        
        // Start long press timer
        this.longPressTimer = this.scene.time.delayedCall(this.longPressDelay, () => {
            this.onLongPress(pointer);
        });
        
        try {
            // Store the touched object - use Phaser's input system to find objects at pointer position
            this.touchedObject = this.getObjectAtPosition(pointer.x, pointer.y);
            if (this.touchedObject) {
                console.log(`📱 Touch detected on ${this.touchedObject.type} object`);
            }
        } catch (error) {
            console.error('📱 Error in onTouchStart:', error);
            this.touchedObject = null;
        }
    }
    
    onTouchEnd(pointer) {
        this.touchEndPos = { x: pointer.x, y: pointer.y };
        
        // Clear long press timer
        if (this.longPressTimer) {
            this.longPressTimer.destroy();
            this.longPressTimer = null;
        }
        
        try {
            // Calculate swipe gesture
            const swipeDistance = Phaser.Math.Distance.Between(
                this.touchStartPos.x, this.touchStartPos.y,
                this.touchEndPos.x, this.touchEndPos.y
            );
            
            if (swipeDistance > 50) { // Minimum swipe distance
                this.handleSwipeGesture();
            } else if (this.touchedObject) {
                // Handle tap on object
                this.handleTap(this.touchedObject);
            }
        } catch (error) {
            console.error('📱 Error in onTouchEnd:', error);
        } finally {
            this.touchedObject = null;
        }
    }
    
    onTouchMove(pointer) {
        try {
            // Handle drag gestures
            if (this.touchedObject && this.touchedObject.type === 'tower') {
                this.handleTowerDrag(pointer);
            }
            
            // Handle pinch zoom updates
            if (this.scene.input.pointers.length === 2) {
                this.handlePinchZoom();
            }
        } catch (error) {
            console.error('📱 Error in onTouchMove:', error);
        }
    }
    
    onMultiTouchStart(pointer) {
        // Handle multi-touch start for pinch zoom
        if (this.scene.input.pointers.length > 1) {
            const pointers = this.scene.input.pointers;
            if (pointers.length === 2) {
                this.pinchDistance = Phaser.Math.Distance.Between(
                    pointers[0].x, pointers[0].y,
                    pointers[1].x, pointers[1].y
                );
                this.lastPinchDistance = this.pinchDistance;
            }
        }
    }
    
    onMultiTouchEnd(pointer) {
        // Handle multi-touch end for pinch zoom
        if (this.scene.input.pointers.length <= 1) {
            this.pinchDistance = 0;
            this.lastPinchDistance = 0;
        }
    }
    
    handlePinchZoom() {
        // Handle continuous pinch zoom updates
        if (this.scene.input.pointers.length === 2) {
            const pointers = this.scene.input.pointers;
            this.pinchDistance = Phaser.Math.Distance.Between(
                pointers[0].x, pointers[0].y,
                pointers[1].x, pointers[1].y
            );
            
            if (this.lastPinchDistance > 0) {
                const delta = this.pinchDistance - this.lastPinchDistance;
                if (Math.abs(delta) > 10) { // Threshold for zoom sensitivity
                    if (delta > 0) {
                        this.zoomIn();
                    } else {
                        this.zoomOut();
                    }
                }
            }
            
            this.lastPinchDistance = this.pinchDistance;
        }
    }
    
    onLongPress(pointer) {
        console.log('📱 Long press detected');
        
        // Show context menu or additional options
        if (this.touchedObject && this.touchedObject.type === 'tower') {
            this.showTowerContextMenu(this.touchedObject.object, pointer.x, pointer.y);
        }
    }
    
    handleSwipeGesture() {
        const deltaX = this.touchEndPos.x - this.touchStartPos.x;
        const deltaY = this.touchEndPos.y - this.touchStartPos.y;
        
        // Determine swipe direction
        if (Math.abs(deltaX) > Math.abs(deltaY)) {
            if (deltaX > 0) {
                this.onSwipeRight();
            } else {
                this.onSwipeLeft();
            }
        } else {
            if (deltaY > 0) {
                this.onSwipeDown();
            } else {
                this.onSwipeUp();
            }
        }
    }
    
    onSwipeRight() {
        console.log('📱 Swipe right - Next level or action');
        // Could be used for quick level navigation
    }
    
    onSwipeLeft() {
        console.log('📱 Swipe left - Previous level or action');
        // Could be used for quick level navigation
    }
    
    onSwipeUp() {
        console.log('📱 Swipe up - Zoom in');
        this.zoomIn();
    }
    
    onSwipeDown() {
        console.log('📱 Swipe down - Zoom out');
        this.zoomOut();
    }
    
    handleTap(object) {
        if (object && object.type === 'tower') {
            // Handle tower selection
            this.selectTower(object.object);
        } else if (object && object.type === 'powerup') {
            // Handle power-up collection
            this.collectPowerUp(object.object);
        }
    }
    
    handleTowerDrag(pointer) {
        // Handle tower dragging for connections
        const currentTower = this.touchedObject;
        
        if (currentTower && currentTower.team === this.scene.TEAMS.PLAYER) {
            // Show drag preview
            this.showDragPreview(currentTower, pointer.x, pointer.y);
        }
    }
    
    selectTower(tower) {
        // Highlight selected tower
        this.scene.createTowerEffect(tower, 0x00FF00, 0.6);
        
        // Show tower info panel
        this.showTowerInfoPanel(tower);
        
        console.log(`📱 Tower ${tower.id} selected`);
    }
    
    collectPowerUp(powerUp) {
        // Handle power-up collection with mobile-specific feedback
        if (this.scene.powerUpManager) {
            this.scene.powerUpManager.collectPowerUp(powerUp, powerUp.type);
        }
        
        // Mobile-specific collection effect
        this.createMobileCollectionEffect(powerUp);
    }
    
    showDragPreview(sourceTower, targetX, targetY) {
        // Create visual preview of potential connection
        if (this.dragPreview) {
            this.dragPreview.destroy();
        }
        
        this.dragPreview = this.scene.add.graphics();
        this.dragPreview.lineStyle(3, 0x00FF00, 0.6);
        this.dragPreview.beginPath();
        this.dragPreview.moveTo(sourceTower.x, sourceTower.y);
        this.dragPreview.lineTo(targetX, targetY);
        this.dragPreview.strokePath();
    }
    
    showTowerContextMenu(tower, x, y) {
        // Create mobile-friendly context menu
        const menuItems = [
            { text: '🔗 Connect', action: () => this.enableConnectionMode(tower) },
            { text: '📊 Info', action: () => this.showTowerInfoPanel(tower) },
            { text: '⚡ Power-Up', action: () => this.showPowerUpOptions(tower) }
        ];
        
        this.createContextMenu(menuItems, x, y);
    }
    
    createContextMenu(items, x, y) {
        // Remove existing menu
        if (this.contextMenu) {
            this.contextMenu.destroy();
        }
        
        this.contextMenu = this.scene.add.container(x, y);
        
        items.forEach((item, index) => {
            const button = this.scene.add.text(0, index * 40, item.text, {
                fontSize: '16px',
                fill: '#FFFFFF',
                backgroundColor: '#333333',
                padding: { x: 10, y: 8 }
            }).setInteractive();
            
            button.on('pointerdown', item.action);
            button.on('pointerover', () => button.setStyle({ backgroundColor: '#555555' }));
            button.on('pointerout', () => button.setStyle({ backgroundColor: '#333333' }));
            
            this.contextMenu.add(button);
        });
        
        // Auto-hide after 3 seconds
        this.scene.time.delayedCall(3000, () => {
            if (this.contextMenu) {
                this.contextMenu.destroy();
                this.contextMenu = null;
            }
        });
    }
    
    showTowerInfoPanel(tower) {
        // Create mobile-friendly tower info panel
        const panel = this.scene.add.graphics();
        panel.fillStyle(0x000000, 0.8);
        panel.fillRoundedRect(10, 10, 200, 120, 10);
        
        const infoText = this.scene.add.text(20, 20, 
            `Tower ${tower.id}\nTeam: ${tower.team}\nUnits: ${tower.units}\nLevel: ${tower.level || 1}`, {
            fontSize: '14px',
            fill: '#FFFFFF'
        });
        
        // Auto-hide after 4 seconds
        this.scene.time.delayedCall(4000, () => {
            panel.destroy();
            infoText.destroy();
        });
    }
    
    showPowerUpOptions(tower) {
        // Show available power-ups for the tower
        const powerUps = ['⚡ Speed', '💪 Strength', '🛡️ Shield', '❤️ Healing'];
        
        const powerUpPanel = this.scene.add.graphics();
        powerUpPanel.fillStyle(0x000000, 0.8);
        powerUpPanel.fillRoundedRect(10, 150, 250, 80, 10);
        
        powerUps.forEach((powerUp, index) => {
            const button = this.scene.add.text(20, 160 + (index * 20), powerUp, {
                fontSize: '16px',
                fill: '#FFFFFF',
                backgroundColor: '#444444',
                padding: { x: 8, y: 4 }
            }).setInteractive();
            
            button.on('pointerdown', () => {
                console.log(`📱 Power-up ${powerUp} selected for tower ${tower.id}`);
                powerUpPanel.destroy();
            });
        });
        
        // Auto-hide after 5 seconds
        this.scene.time.delayedCall(5000, () => {
            powerUpPanel.destroy();
        });
    }
    
    enableConnectionMode(tower) {
        // Enable connection mode for the selected tower
        this.scene.connectionMode = true;
        this.scene.selectedTower = tower;
        
        // Visual feedback
        this.scene.createTowerEffect(tower, 0x00FF00, 0.8);
        
        console.log(`📱 Connection mode enabled for tower ${tower.id}`);
    }
    
    createMobileCollectionEffect(powerUp) {
        // Mobile-specific power-up collection effect
        const effect = this.scene.add.graphics();
        effect.fillStyle(0xFFD700, 0.8);
        effect.fillCircle(powerUp.x, powerUp.y, 30);
        
        this.scene.tweens.add({
            targets: effect,
            scaleX: 2,
            scaleY: 2,
            alpha: 0,
            duration: 800,
            ease: 'Power2',
            onComplete: () => {
                effect.destroy();
            }
        });
    }
    
    zoomIn() {
        this.zoomLevel = Math.min(this.zoomLevel * 1.2, 2.0);
        this.scene.cameras.main.setZoom(this.zoomLevel);
    }
    
    zoomOut() {
        this.zoomLevel = Math.max(this.zoomLevel / 1.2, 0.5);
        this.scene.cameras.main.setZoom(this.zoomLevel);
    }
    
    createMobileUI() {
        // Create mobile-specific UI elements
        this.createZoomControls();
        this.createQuickActions();
    }
    
    createZoomControls() {
        // Zoom in/out buttons
        const zoomInBtn = this.scene.add.text(this.scene.scale.width - 60, 100, '🔍+', {
            fontSize: '24px',
            fill: '#FFFFFF',
            backgroundColor: '#333333',
            padding: { x: 10, y: 8 }
        }).setInteractive().setScrollFactor(0);
        
        const zoomOutBtn = this.scene.add.text(this.scene.scale.width - 60, 140, '🔍-', {
            fontSize: '24px',
            fill: '#FFFFFF',
            backgroundColor: '#333333',
            padding: { x: 10, y: 8 }
        }).setInteractive().setScrollFactor(0);
        
        zoomInBtn.on('pointerdown', () => this.zoomIn());
        zoomOutBtn.on('pointerdown', () => this.zoomOut());
        
        // Store references for cleanup
        this.zoomControls = [zoomInBtn, zoomOutBtn];
    }
    
    createQuickActions() {
        // Quick action buttons for mobile
        const actions = [
            { text: '⏸️', action: () => this.scene.scene.pause('GameScene'), y: 180 },
            { text: '🔄', action: () => this.scene.scene.restart('GameScene'), y: 220 },
            { text: '🏠', action: () => this.scene.scene.start('MainMenuScene'), y: 260 }
        ];
        
        this.quickActions = [];
        
        actions.forEach(action => {
            const button = this.scene.add.text(this.scene.scale.width - 60, action.y, action.text, {
                fontSize: '20px',
                fill: '#FFFFFF',
                backgroundColor: '#333333',
                padding: { x: 10, y: 8 }
            }).setInteractive().setScrollFactor(0);
            
            button.on('pointerdown', action.action);
            this.quickActions.push(button);
        });
    }
    
    // Clean up
    destroy() {
        if (this.contextMenu) {
            this.contextMenu.destroy();
        }
        if (this.dragPreview) {
            this.dragPreview.destroy();
        }
        if (this.zoomControls) {
            this.zoomControls.forEach(control => control.destroy());
        }
        if (this.quickActions) {
            this.quickActions.forEach(action => action.destroy());
        }
        
        console.log('📱 Mobile input manager destroyed');
    }
}
