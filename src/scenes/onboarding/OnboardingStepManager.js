import Phaser from 'phaser';
import StyleSystem from '../../utils/StyleSystem.js';

export default class OnboardingStepManager {
    constructor(scene) {
        this.scene = scene;
        this.styles = new StyleSystem();
        this.currentStep = 0;
        this.stepContainer = null;
    }

    setStepContainer(container) {
        this.stepContainer = container;
    }

    showStep(stepIndex) {
        this.currentStep = stepIndex;
        if (this.stepContainer) {
            // Force clear all children and destroy them
            this.stepContainer.removeAll(true);
            // Also clear any remaining references
            this.stepContainer.removeAll();
        }
        
        // Clear preview references
        this.towerPreview = null;
        this.soldierPreview = null;
        
        switch (stepIndex) {
            case 0: this.showUsernameStep(); break;
            case 1: this.showFactionStep(); break;
            case 2: this.showCustomizationStep(); break;
            case 3: this.showCompletionStep(); break;
        }
    }

    showUsernameStep() {
        const stepTitle = this.createResponsiveText(0, -80, 'Choose Your Username', 'title');
        
        const usernameInput = this.scene.createInputField('Enter username...', (value) => {
            this.scene.dataManager.updatePlayerData('username', value);
        });
        usernameInput.setPosition(0, -20);
        
        const availabilityText = this.createResponsiveText(0, 20, '', 'small-text');
        
        this.stepContainer.add([stepTitle, usernameInput, availabilityText]);
        this.scene.usernameInput = usernameInput;
        this.scene.availabilityText = availabilityText;
    }

    showFactionStep() {
        const stepTitle = this.createResponsiveText(0, -120, 'Choose Your Faction', 'title');
        this.stepContainer.add(stepTitle);
        
        this.scene.dataManager.getFactions().forEach((faction, index) => {
            const factionButton = this.scene.createFactionButton(faction, index);
            factionButton.setPosition(0, -60 + (index * 80));
            this.stepContainer.add(factionButton);
        });
    }

    showCustomizationStep() {
        const stepTitle = this.createResponsiveText(0, -120, 'Customize Your Colors', 'title');
        
        // Tower section
        const towerLabel = this.createResponsiveText(-200, -60, 'Tower Color:', 'subtitle');
        const towerColorButton = this.scene.createColorButton(this.scene.dataManager.getPlayerData().towerColor, (color) => {
            console.log('Tower color selected:', color);
            this.scene.dataManager.updatePlayerData('towerColor', color);
            this.updateTowerPreview(color);
        });
        towerColorButton.setPosition(-120, -60);
        
        // Tower preview
        const towerPreview = this.createTowerPreview(this.scene.dataManager.getPlayerData().towerColor);
        towerPreview.setPosition(-120, 0);
        
        // Player section
        const playerLabel = this.createResponsiveText(50, -60, 'Player Color:', 'subtitle');
        const playerColorButton = this.scene.createColorButton(this.scene.dataManager.getPlayerData().playerColor, (color) => {
            console.log('Player color selected:', color);
            this.scene.dataManager.updatePlayerData('playerColor', color);
            this.updateSoldierPreview(color);
        });
        playerColorButton.setPosition(150, -60);
        
        // Soldier previews
        const soldierPreview = this.createSoldierPreview(this.scene.dataManager.getPlayerData().playerColor);
        soldierPreview.setPosition(150, 0);
        
        this.stepContainer.add([
            stepTitle, 
            towerLabel, towerColorButton, towerPreview,
            playerLabel, playerColorButton, soldierPreview
        ]);
        
        // Store references for updates
        this.towerPreview = towerPreview;
        this.soldierPreview = soldierPreview;
    }

    showCompletionStep() {
        const stepTitle = this.createResponsiveText(0, -80, 'Ready to Battle!', 'title');
        
        const playerData = this.scene.dataManager.getPlayerData();
        const faction = this.scene.dataManager.getFactions().find(f => f.id === playerData.factionId);
        const summary = this.createResponsiveText(0, -20, 
            `Username: ${playerData.username}\nFaction: ${faction?.name || 'Unknown'}`, 
            'subtitle'
        );
        
        this.stepContainer.add([stepTitle, summary]);
    }
    
    createTowerPreview(color) {
        const towerContainer = this.scene.add.container(0, 0);
        
        // Map color to tower sprite
        let towerSpriteKey = 'tower-blue'; // default
        if (color === '#FF0000') towerSpriteKey = 'tower-red';
        else if (color === '#FFFF00') towerSpriteKey = 'tower-yellow';
        else if (color === '#00FF00') towerSpriteKey = 'tower-blue'; // green maps to blue for now
        
        // Create tower sprite
        const towerSprite = this.scene.add.image(0, 0, towerSpriteKey);
        towerSprite.setScale(0.8); // Scale down to fit nicely
        
        towerContainer.add(towerSprite);
        
        // Add label
        const label = this.createResponsiveText(0, 60, 'Tower', 'small-text');
        towerContainer.add(label);
        
        // Add subtle hover effect
        towerContainer.setInteractive();
        towerContainer.on('pointerover', () => {
            towerContainer.setScale(1.1);
        });
        towerContainer.on('pointerout', () => {
            towerContainer.setScale(1.0);
        });
        
        return towerContainer;
    }
    
    createSoldierPreview(color) {
        const soldierContainer = this.scene.add.container(0, 0);
        
        // Map color to soldier sprite
        let soldierSpriteKey = 'soldier-blue'; // default
        if (color === '#FF0000') soldierSpriteKey = 'soldier-red';
        else if (color === '#FFFF00') soldierSpriteKey = 'soldier-yellow';
        else if (color === '#00FF00') soldierSpriteKey = 'soldier-green';
        
        // Create soldier sprite
        const soldierSprite = this.scene.add.image(0, 0, soldierSpriteKey);
        soldierSprite.setScale(0.6); // Scale down to fit nicely
        
        soldierContainer.add(soldierSprite);
        
        // Add label
        const label = this.createResponsiveText(0, 60, 'Soldier', 'small-text');
        soldierContainer.add(label);
        
        // Add subtle hover effect
        soldierContainer.setInteractive();
        soldierContainer.on('pointerover', () => {
            soldierContainer.setScale(1.1);
        });
        soldierContainer.on('pointerout', () => {
            soldierContainer.setScale(1.0);
        });
        
        return soldierContainer;
    }
    
    updateTowerPreview(color) {
        if (this.towerPreview) {
            // Find the tower sprite (first child that's an image)
            const towerSprite = this.towerPreview.getFirst('image');
            if (towerSprite) {
                // Map color to tower sprite
                let towerSpriteKey = 'tower-blue'; // default
                if (color === '#FF0000') towerSpriteKey = 'tower-red';
                else if (color === '#FFFF00') towerSpriteKey = 'tower-yellow';
                else if (color === '#00FF00') towerSpriteKey = 'tower-blue'; // green maps to blue for now
                
                // Update the sprite texture
                towerSprite.setTexture(towerSpriteKey);
            }
        }
    }
    
    updateSoldierPreview(color) {
        if (this.soldierPreview) {
            // Find the soldier sprite (first child that's an image)
            const soldierSprite = this.soldierPreview.getFirst('image');
            if (soldierSprite) {
                // Map color to soldier sprite
                let soldierSpriteKey = 'soldier-blue'; // default
                if (color === '#FF0000') soldierSpriteKey = 'soldier-red';
                else if (color === '#FFFF00') soldierSpriteKey = 'soldier-yellow';
                else if (color === '#00FF00') soldierSpriteKey = 'soldier-green';
                
                // Update the sprite texture
                soldierSprite.setTexture(soldierSpriteKey);
            }
        }
    }

    createResponsiveText(x, y, text, styleName) {
        const responsiveStyle = this.getResponsiveTextStyle(styleName);
        const textElement = this.scene.add.text(x, y, text, responsiveStyle);
        textElement.setOrigin(0.5);
        
        // Auto-fit text to container if needed
        this.fitTextToContainer(textElement, text);
        
        return textElement;
    }

    getResponsiveTextStyle(styleName) {
        const baseStyle = this.styles.getStyle(styleName);
        const scale = this.scene.scale.width / 1920; // Base width for scaling
        
        return {
            ...baseStyle,
            fontSize: this.calculateResponsiveFontSize(baseStyle.fontSize, scale),
            strokeThickness: Math.max(1, Math.floor(parseInt(baseStyle.strokeThickness) * scale))
        };
    }

    calculateResponsiveFontSize(baseFontSize, scale) {
        const baseSize = parseInt(baseFontSize);
        const responsiveSize = Math.max(12, Math.floor(baseSize * scale));
        return `${responsiveSize}px`;
    }

    fitTextToContainer(textElement, text) {
        const maxWidth = this.scene.scale.width * 0.8;
        const maxHeight = this.scene.scale.height * 0.3;
        
        // Check if text needs wrapping
        if (textElement.width > maxWidth) {
            const words = text.split(' ');
            let lines = [];
            let currentLine = '';
            
            words.forEach(word => {
                const testLine = currentLine + (currentLine ? ' ' : '') + word;
                const testText = this.scene.add.text(0, 0, testLine, textElement.style);
                
                if (testText.width > maxWidth && currentLine) {
                    lines.push(currentLine);
                    currentLine = word;
                } else {
                    currentLine = testLine;
                }
                
                testText.destroy();
            });
            
            if (currentLine) {
                lines.push(currentLine);
            }
            
            textElement.setText(lines.join('\n'));
        }
        
        // Scale down if still too large
        if (textElement.height > maxHeight) {
            const scale = maxHeight / textElement.height;
            textElement.setScale(Math.max(0.5, scale));
        }
    }
}
