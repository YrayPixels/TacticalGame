import Phaser from 'phaser';
import LayoutHelper from '../utils/LayoutHelper.js';
import UIContainer from '../utils/UIContainer.js';
import StyleSystem from '../utils/StyleSystem.js';
import AudioManager from '../managers/AudioManager.js';
import OnboardingStepManager from './onboarding/OnboardingStepManager.js';
import OnboardingUIComponents from './onboarding/OnboardingUIComponents.js';
import OnboardingDataManager from './onboarding/OnboardingDataManager.js';
import OnboardingBackgroundManager from './onboarding/OnboardingBackgroundManager.js';

export default class OnboardingScene extends Phaser.Scene {
    constructor() {
        super({ key: 'OnboardingScene' });
        this.currentStep = 0;
    }

    preload() {
        this.load.image('menu-background', 'assets/bg/loader.jpg');
        
        // Load tower sprites
        this.load.image('tower-blue', 'assets/towers/bluetower.png');
        this.load.image('tower-red', 'assets/towers/redtower.png');
        this.load.image('tower-yellow', 'assets/towers/yellowtower.png');
        
        // Load soldier sprites
        this.load.image('soldier-blue', 'assets/soldiers/bluesol.png');
        this.load.image('soldier-red', 'assets/soldiers/redsol.png');
        this.load.image('soldier-green', 'assets/soldiers/greensol.png');
        this.load.image('soldier-yellow', 'assets/soldiers/yellowsol.png');
        
        this.audio = new AudioManager(this);
        this.audio.preload();
    }
    
    async create() {
        // Initialize managers and utilities
        this.initializeManagers();
        
        // Load custom font
        await this.loadCustomFont();
        
        // Create responsive background
        this.backgroundManager.createBackground();
        this.backgroundManager.addResponsiveEffects();
        
        // Create main interface
        this.createOnboardingInterface();
        
        // Load factions data
        await this.dataManager.loadFactions();
        
        // Show first step
        this.stepManager.showStep(0);
    }

    initializeManagers() {
        this.layout = new LayoutHelper(this);
        this.styles = new StyleSystem();
        this.audio = new AudioManager(this);
        this.stepManager = new OnboardingStepManager(this);
        this.uiComponents = new OnboardingUIComponents(this);
        this.dataManager = new OnboardingDataManager(this);
        this.backgroundManager = new OnboardingBackgroundManager(this);
    }

    async loadCustomFont() {
        try {
            const font = new FontFace('Xirod', 'url(assets/font/Xirod.otf)');
            await font.load();
            document.fonts.add(font);
            await document.fonts.ready;
        } catch (error) {
            console.error('Error loading font:', error);
        }
    }

    createOnboardingInterface() {
        // Create main container
        this.mainContainer = new UIContainer(this);
        this.mainContainer.center();
        
        // Create title
        this.createTitle();
        
        // Create step container
        this.createStepContainer();
        
        // Create navigation buttons
        this.createNavigationButtons();
        
        // Set step container reference
        this.stepManager.setStepContainer(this.stepContainer);
    }

    createTitle() {
        const responsiveSettings = this.dataManager.getResponsiveSettings();
        const fontSize = responsiveSettings.isMobile ? '24px' : '48px';
        
        // Create title as a separate container that's fixed at the top
        this.titleContainer = this.add.container(0, -600);
        this.titleContainer.setDepth(1000); // Ensure it's on top
        
        this.title = this.add.text(0, 0, 'JOIN THE BATTLE', {
            fontSize: fontSize,
            fill: '#ffffff',
            stroke: '#000000',
            strokeThickness: responsiveSettings.isMobile ? 4 : 6,
            fontFamily: 'Xirod',
            fontWeight: 'bold'
        });
        this.title.setOrigin(0.5, 2.5);
        this.titleContainer.add(this.title);
        
        // Add title to main container but keep it separate from step content
        this.mainContainer.addChild(this.titleContainer);
    }

    createStepContainer() {
        this.stepContainer = this.add.container(0, 0);
        this.mainContainer.addChild(this.stepContainer);
    }

    createNavigationButtons() {
        this.navContainer = this.add.container(0, 150);
        this.mainContainer.addChild(this.navContainer);
        
        this.backButton = this.uiComponents.createButton('BACK', () => this.previousStep(), 0x666666);
        this.backButton.setPosition(-150, 0);
        this.backButton.setVisible(false);
        this.navContainer.add(this.backButton);
        
        this.nextButton = this.uiComponents.createButton('NEXT', () => this.nextStep(), 0x4CAF50);
        this.nextButton.setPosition(150, 0);
        this.navContainer.add(this.nextButton);
    }

    // Delegate UI component creation to OnboardingUIComponents
    createButton(text, action, color) {
        return this.uiComponents.createButton(text, action, color);
    }

    createInputField(placeholder, onChange) {
        return this.uiComponents.createInputField(placeholder, onChange);
    }

    createFactionButton(faction, index) {
        return this.uiComponents.createFactionButton(faction, index);
    }

    createColorButton(currentColor, onChange) {
        return this.uiComponents.createColorButton(currentColor, onChange);
    }

    // Delegate step management to OnboardingStepManager
    showStep(stepIndex) {
        this.currentStep = stepIndex;
        this.stepManager.showStep(stepIndex);
        this.updateNavigationButtons();
    }

    // Delegate data operations to OnboardingDataManager
    selectFaction(factionId) {
        this.dataManager.selectFaction(factionId);
    }

    updateInputDisplay() {
        if (this.usernameInput && this.availabilityText) {
            const inputText = this.usernameInput.getByName('inputText');
            if (inputText) {
                inputText.setText(this.dataManager.getPlayerData().username);
            }
            this.checkUsernameAvailability();
        }
    }

    async checkUsernameAvailability() {
        const username = this.dataManager.getPlayerData().username;
        if (!username) return;
        
        const result = await this.dataManager.checkUsernameAvailability(username);
        
        if (this.availabilityText) {
            this.availabilityText.setText(result.message);
            this.availabilityText.setFill(result.available ? '#00FF00' : '#FF0000');
        }
    }

    updateNavigationButtons() {
        this.backButton.setVisible(this.currentStep > 0);
        
        if (this.currentStep === 3) {
            this.nextButton.getByName('buttonText').setText('START GAME');
        } else {
            this.nextButton.getByName('buttonText').setText('NEXT');
        }
    }

    async nextStep() {
        // For step 2 (customization), ensure colors are properly set
        if (this.currentStep === 2) {
            const playerData = this.dataManager.getPlayerData();
            console.log('Step 2 validation - Player data:', playerData);
            if (!playerData.towerColor || !playerData.playerColor) {
                this.showError('Please select both tower and player colors');
                return;
            }
        }
        
        // Validate current step
        const validation = this.dataManager.validateStep(this.currentStep);
        if (!validation.valid) {
            this.showError(validation.message);
            return;
        }

        if (this.currentStep === 0) {
            // Check username availability
            await this.checkUsernameAvailability();
            const username = this.dataManager.getPlayerData().username;
            const result = await this.dataManager.checkUsernameAvailability(username);
            if (!result.available) {
                this.showError('Please choose a different username');
                return;
            }
        } else if (this.currentStep === 2) {
            // Save player data
            const saveResult = await this.dataManager.savePlayer();
            if (!saveResult.success) {
                this.showError(saveResult.message);
                return;
            }
        } else if (this.currentStep === 3) {
            // Start game
            this.scene.start('GameScene');
            return;
        }
        
        this.showStep(this.currentStep + 1);
    }

    previousStep() {
        if (this.currentStep > 0) {
            this.showStep(this.currentStep - 1);
        }
    }

    showError(message) {
        const errorText = this.add.text(0, 100, message, {
            fontSize: this.dataManager.getResponsiveSettings().fontSize + 'px',
            fill: '#FF0000',
            fontFamily: 'Xirod',
            fontWeight: 'bold'
        });
        errorText.setOrigin(0.5);
        
        this.stepContainer.add(errorText);
        
        this.time.delayedCall(3000, () => {
            errorText.destroy();
        });
    }

    // Cleanup method
    destroy() {
        if (this.backgroundManager) {
            this.backgroundManager.destroy();
        }
        if (this.uiComponents) {
            this.uiComponents.destroy();
        }
    }
}
