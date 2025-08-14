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
        try {
          console.log("🎬 OnboardingScene create() started");

          // Initialize managers and utilities
          this.initializeManagers();
          console.log("✅ Managers initialized");

          // Check if onboarding is already completed
          if (this.dataManager.isOnboardingCompleted) {
            console.log("🚀 Onboarding completed, skipping to main game...");
            this.skipToMainGame();
            return;
          }

          // Load custom font
          console.log("🔤 Loading custom font...");
          await this.loadCustomFont();
          console.log("✅ Custom font loaded");

          // Create responsive background
          console.log("🎨 Creating background...");
          this.backgroundManager.createBackground();
          this.backgroundManager.addResponsiveEffects();
          console.log("✅ Background created");

          // Create main interface
          console.log("🎨 Creating onboarding interface...");
          this.createOnboardingInterface();
          console.log("✅ Interface created");

          // Load factions data
          console.log("🏴 Loading factions...");
          await this.dataManager.loadFactions();
          console.log("✅ Factions loaded");

          // Show current step (or first step if starting fresh)
          const currentStep = this.dataManager.playerData.currentStep || 0;
          this.currentStep = currentStep;
          console.log(`📱 Showing step ${currentStep}`);
          this.stepManager.showStep(currentStep);

          // Save state after showing step
          this.dataManager.saveOnboardingState();
          console.log("✅ State saved");

          console.log("🎉 OnboardingScene create() completed");
        } catch (error) {
          console.error(
            "❌ Critical error in OnboardingScene create():",
            error
          );
          // Show error message to user
          this.showErrorMessage(
            "Failed to create onboarding. Please refresh the page."
          );
        }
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
        console.log("Step 2 validation - Player data:", playerData);
        if (!playerData.towerColor || !playerData.playerColor) {
          this.showError("Please select both tower and player colors");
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
        const result = await this.dataManager.checkUsernameAvailability(
          username
        );
        if (!result.available) {
          this.showError("Please choose a different username");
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
        this.scene.start("GameScene");
        return;
      }

      // Save progress before moving to next step
      this.dataManager.saveOnboardingState();

      this.showStep(this.currentStep + 1);
    }

    previousStep() {
        if (this.currentStep > 0) {
          // Save progress before moving to previous step
          this.dataManager.saveOnboardingState();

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

    // Skip onboarding and go to main game
    skipToMainGame() {
        // Get completed player data
        const playerData = this.dataManager.getCompletedPlayerData();
        
        // Save to game progress manager if available
        if (this.scene.scene.get('GameScene') && this.scene.scene.get('GameScene').progressManager) {
            const progressManager = this.scene.scene.get('GameScene').progressManager;
            // You can add player data to progress manager here if needed
        }
        
        // Switch to main game scene
        this.scene.scene.start('MainMenuScene');
    }

    // Show error message to user
    showErrorMessage(message) {
        const errorText = this.add.text(0, 0, message, {
            fontSize: '24px',
            fill: '#FF0000',
            stroke: '#000000',
            strokeThickness: 2,
            fontFamily: 'Arial',
            fontWeight: 'bold'
        });
        errorText.setOrigin(0.5);
        errorText.setPosition(this.scale.width / 2, this.scale.height / 2);
        
        // Add retry button
        const retryButton = this.add.text(0, 50, 'Click to Retry', {
            fontSize: '18px',
            fill: '#4CAF50',
            stroke: '#000000',
            strokeThickness: 1,
            fontFamily: 'Arial',
            fontWeight: 'bold'
        });
        retryButton.setOrigin(0.5);
        retryButton.setPosition(this.scale.width / 2, this.scale.height / 2 + 50);
        retryButton.setInteractive();
        retryButton.on('pointerdown', () => {
            window.location.reload();
        });
    }

    // Responsive resize method for all UI elements
    resize() {
        console.log('🔄 Resizing OnboardingScene...');
        
        // Get current scale factors
        const scaleX = this.game.scale.width / 1920;
        const scaleY = this.game.scale.height / 1080;
        const scale = Math.min(scaleX, scaleY);
        
        // Update main container position
        if (this.mainContainer) {
            this.mainContainer.center();
        }
        
        // Update title container
        if (this.titleContainer) {
            const newFontSize = Math.max(24, Math.min(48, 48 * scale));
            if (this.title) {
                this.title.setFontSize(newFontSize);
            }
            this.titleContainer.setPosition(0, -this.game.scale.height * 0.3);
        }
        
        // Update step container
        if (this.stepContainer) {
            this.stepContainer.setPosition(0, 0);
        }
        
        // Update navigation buttons
        if (this.navContainer) {
            this.navContainer.setPosition(0, this.game.scale.height * 0.15);
        }
        
        // Update background if exists
        if (this.backgroundManager && typeof this.backgroundManager.resize === 'function') {
            this.backgroundManager.resize();
        }
        
        // Update UI components if they have resize methods
        if (this.uiComponents && typeof this.uiComponents.resize === 'function') {
            this.uiComponents.resize();
        }
        
        // Update step manager if it has resize method
        if (this.stepManager && typeof this.stepManager.resize === 'function') {
            this.stepManager.resize();
        }
        
        console.log(`✅ OnboardingScene resized to ${this.game.scale.width}x${this.game.scale.height} (scale: ${scale.toFixed(2)})`);
    }

    // Get responsive scale factor
    getScale() {
        const scaleX = this.game.scale.width / 1920;
        const scaleY = this.game.scale.height / 1080;
        return Math.min(scaleX, scaleY);
    }

    // Get responsive font size
    getResponsiveFontSize(baseSize) {
        const scale = this.getScale();
        return Math.max(12, Math.min(baseSize, baseSize * scale));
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
