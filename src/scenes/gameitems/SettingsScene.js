import Phaser from 'phaser';
import AudioManager from '../../managers/AudioManager.js';

export default class SettingsScene extends Phaser.Scene {
    constructor() {
        super({ key: 'SettingsScene' });
        this.settings = {};
        this.audio = null;
    }
    
    preload() {
        // Load custom font if available
        this.loadCustomFont();
    }
    
    async loadCustomFont() {
        try {
            const font = new FontFace('Xirod', 'url(assets/font/Xirod.otf)');
            await font.load();
            document.fonts.add(font);
            await document.fonts.ready;
        } catch (error) {
            console.log('Custom font loading failed, using fallback');
        }
    }
    
    create() {
        // Initialize audio manager
        this.audio = new AudioManager(this);
        
        // Load settings from localStorage
        this.loadSettings();
        
        // Create background
        this.createBackground();
        
        // Create settings container
        this.createSettingsContainer();
        
        // Create settings options
        this.createAudioSettings();
        this.createGameplaySettings();
        
        // Create back button
        this.createBackButton();
        
        // Create reset button
        this.createResetButton();
        
        // Add entrance animation with a small delay to ensure all elements are ready
        this.time.delayedCall(100, () => {
            this.addEntranceAnimation();
        });
    }
    
    createBackground() {
        // Create dark overlay background
        const overlay = this.add.graphics();
        overlay.fillStyle(0x2c3e50, 0.95);
        overlay.fillRoundedRect(0, 0, this.scale.width, this.scale.height, 0);
        
        // Add subtle background effects
        this.createBackgroundEffects();
    }
    
    createBackgroundEffects() {
        // Create subtle grid pattern
        const effects = this.add.graphics();
        effects.lineStyle(1, 0xffffff, 0.05);
        
        // Draw vertical lines
        for (let x = 0; x <= this.scale.width; x += 100) {
            effects.moveTo(x, 0);
            effects.lineTo(x, this.scale.height);
        }
        
        // Draw horizontal lines
        for (let y = 0; y <= this.scale.height; y += 100) {
            effects.moveTo(0, y);
            effects.lineTo(this.scale.width, y);
        }
    }
    
    createSettingsContainer() {
        // Create main settings panel
        const panelWidth = this.scale.width * 0.85;
        const panelHeight = this.scale.height * 0.8;
        const panelX = (this.scale.width - panelWidth) / 2;
        const panelY = (this.scale.height - panelHeight) / 2;
        
        // Main panel background
        this.settingsPanel = this.add.graphics();
        this.settingsPanel.fillStyle(0xf4f1de, 1);
        this.settingsPanel.fillRoundedRect(panelX, panelY, panelWidth, panelHeight, 15);
        this.settingsPanel.lineStyle(4, 0x8b4513, 1);
        this.settingsPanel.strokeRoundedRect(panelX, panelY, panelWidth, panelHeight, 15);
        
        // Panel shadow
        const panelShadow = this.add.graphics();
        panelShadow.fillStyle(0xd4c4a8, 0.8);
        panelShadow.fillRoundedRect(panelX + 5, panelY + 5, panelWidth - 10, panelHeight - 10, 12);
        
        // Title
        this.settingsTitle = this.add.text(this.scale.width / 2, panelY + 40, 'SETTINGS', {
            fontSize: '32px',
            fill: '#8b4513',
            stroke: '#2c3e50',
            strokeThickness: 4,
            fontFamily: 'Xirod, Arial, sans-serif',
            fontWeight: 'bold',
            shadow: {
                offsetX: 2,
                offsetY: 2,
                color: '#000000',
                blur: 2,
                fill: true
            }
        });
        this.settingsTitle.setOrigin(0.5);
        
        // Store panel dimensions for reference
        this.panelBounds = { x: panelX, y: panelY, width: panelWidth, height: panelHeight };
    }
    
    createAudioSettings() {
        const startY = this.panelBounds.y + 100;
        const sectionTitle = this.add.text(this.panelBounds.x + 50, startY, 'AUDIO SETTINGS', {
            fontSize: '20px',
            fill: '#2c3e50',
            stroke: '#ffffff',
            strokeThickness: 2,
            fontFamily: 'Xirod, Arial, sans-serif',
            fontWeight: 'bold'
        });
        
        // Music Volume Slider
        this.createVolumeSlider('Music Volume', startY + 50, 'musicVolume', this.settings.musicVolume || 0.7);
        
        // SFX Volume Slider
        this.createVolumeSlider('SFX Volume', startY + 100, 'sfxVolume', this.settings.sfxVolume || 0.8);
        
        // Mute Toggle
        this.createToggleButton('Mute All Audio', startY + 150, 'muted', this.settings.muted || false);
    }
    
    createGameplaySettings() {
        const startY = this.panelBounds.y + 300;
        const sectionTitle = this.add.text(this.panelBounds.x + 50, startY, 'GAMEPLAY SETTINGS', {
            fontSize: '20px',
            fill: '#2c3e50',
            stroke: '#ffffff',
            strokeThickness: 2,
            fontFamily: 'Xirod, Arial, sans-serif',
            fontWeight: 'bold'
        });
        
        // Difficulty Toggle
        this.createToggleButton('Hard Mode', startY + 50, 'hardMode', this.settings.hardMode || false);
        
        // Auto-save Toggle
        this.createToggleButton('Auto-save', startY + 100, 'autoSave', this.settings.autoSave !== false);
    }
    
    createVolumeSlider(label, y, settingKey, defaultValue) {
        const labelText = this.add.text(this.panelBounds.x + 50, y, label, {
            fontSize: '18px',
            fill: '#2c3e50',
            fontFamily: 'Xirod, Arial, sans-serif',
            fontWeight: 'bold'
        });
        
        // Slider background
        const sliderBg = this.add.graphics();
        sliderBg.fillStyle(0x34495e, 0.5);
        sliderBg.fillRoundedRect(this.panelBounds.x + 350, y - 5, 200, 20, 10);
        
        // Slider fill
        const sliderFill = this.add.graphics();
        sliderFill.fillStyle(0x3498db, 1);
        const fillWidth = (defaultValue || 0) * 200;
        sliderFill.fillRoundedRect(this.panelBounds.x + 350, y - 5, fillWidth, 20, 10);
        
        // Slider handle
        const handle = this.add.graphics();
        handle.fillStyle(0xecf0f1, 1);
        handle.lineStyle(2, 0x2c3e50, 1);
        const handleX = this.panelBounds.x + 350 + (defaultValue || 0) * 200;
        handle.fillCircle(handleX, y + 5, 12);
        handle.strokeCircle(handleX, y + 5, 12);
        
        // Volume value text
        const valueText = this.add.text(this.panelBounds.x + 570, y, Math.round((defaultValue || 0) * 100) + '%', {
            fontSize: '16px',
            fill: '#2c3e50',
            fontFamily: 'Xirod, Arial, sans-serif'
        });
        
        // Make slider interactive
        const sliderArea = this.add.rectangle(this.panelBounds.x + 350, y + 5, 200, 20, 0x000000, 0);
        sliderArea.setInteractive();
        
        // Function to update slider value and visuals
        const updateSlider = (pointer) => {
            const localX = pointer.x - (this.panelBounds.x + 350);
            const newValue = Math.max(0, Math.min(1, localX / 200));
            
            console.log(`Updating ${settingKey}: ${newValue} (${Math.round(newValue * 100)}%)`);
            
            // Update visual elements
            sliderFill.clear();
            sliderFill.fillStyle(0x3498db, 1);
            sliderFill.fillRoundedRect(this.panelBounds.x + 350, y - 5, newValue * 200, 20, 10);
            
            handle.clear();
            handle.fillStyle(0xecf0f1, 1);
            handle.lineStyle(2, 0x2c3e50, 1);
            const newHandleX = this.panelBounds.x + 350 + newValue * 200;
            handle.fillCircle(newHandleX, y + 5, 12);
            handle.strokeCircle(newHandleX, y + 5, 12);
            
            // Update value text
            valueText.setText(Math.round(newValue * 100) + '%');
            
            // Update setting and save
            this.settings[settingKey] = newValue;
            this.saveSettings();
            
            // Apply audio setting
            if (settingKey === 'musicVolume') {
                console.log(`Setting music volume to: ${newValue}`);
                this.audio.setMusicVolume(newValue);
            } else if (settingKey === 'sfxVolume') {
                console.log(`Setting SFX volume to: ${newValue}`);
                this.audio.setSFXVolume(newValue);
            }
        };
        
        // Handle pointer down
        sliderArea.on('pointerdown', (pointer) => {
            updateSlider(pointer);
            
            // Enable dragging
            this.input.setDefaultCursor('pointer');
            this.input.on('pointermove', updateSlider);
        });
        
        // Handle pointer up to stop dragging
        this.input.on('pointerup', () => {
            this.input.setDefaultCursor('default');
            this.input.off('pointermove', updateSlider);
        });
        
        // Store references for cleanup
        this[`${settingKey}Elements`] = { labelText, sliderBg, sliderFill, handle, valueText, sliderArea };
    }
    
    createToggleButton(label, y, settingKey, defaultValue) {
        const labelText = this.add.text(this.panelBounds.x + 50, y, label, {
            fontSize: '18px',
            fill: '#2c3e50',
            fontFamily: 'Xirod, Arial, sans-serif',
            fontWeight: 'bold'
        });
        
        // Toggle button background - positioned further to the right for better spacing
        const buttonBg = this.add.graphics();
        const buttonX = this.panelBounds.x + 400;
        const buttonY = y - 10;
        const buttonWidth = 60;
        const buttonHeight = 30;
        
        // Add a subtle separator line between label and toggle for better visual separation
        const separator = this.add.graphics();
        separator.lineStyle(1, 0x34495e, 0.3);
        separator.moveTo(this.panelBounds.x + 350, y + 5);
        separator.lineTo(this.panelBounds.x + 390, y + 5);
        
        if (defaultValue) {
            buttonBg.fillStyle(0x27ae60, 1);
        } else {
            buttonBg.fillStyle(0xe74c3c, 1);
        }
        buttonBg.fillRoundedRect(buttonX, buttonY, buttonWidth, buttonHeight, 15);
        
        // Toggle handle
        const handle = this.add.graphics();
        handle.fillStyle(0xffffff, 1);
        const handleX = defaultValue ? buttonX + buttonWidth - 18 : buttonX + 3;
        handle.fillCircle(handleX, buttonY + buttonHeight/2, 12);
        
        // Toggle text
        const toggleText = this.add.text(buttonX + buttonWidth/2, buttonY + buttonHeight/2, defaultValue ? 'ON' : 'OFF', {
            fontSize: '12px',
            fill: '#ffffff',
            fontFamily: 'Xirod, Arial, sans-serif',
            fontWeight: 'bold'
        });
        toggleText.setOrigin(0.5);
        
        // Make toggle interactive
        const toggleArea = this.add.rectangle(buttonX + buttonWidth/2, buttonY + buttonHeight/2, buttonWidth, buttonHeight, 0x000000, 0);
        toggleArea.setInteractive();
        
        toggleArea.on('pointerdown', () => {
            const newValue = !this.settings[settingKey];
            this.settings[settingKey] = newValue;
            
            // Update visual elements
            buttonBg.clear();
            if (newValue) {
                buttonBg.fillStyle(0x27ae60, 1);
            } else {
                buttonBg.fillStyle(0xe74c3c, 1);
            }
            buttonBg.fillRoundedRect(buttonX, buttonY, buttonWidth, buttonHeight, 15);
            
            handle.clear();
            handle.fillStyle(0xffffff, 1);
            const newHandleX = newValue ? buttonX + buttonWidth - 18 : buttonX + 3;
            handle.fillCircle(newHandleX, buttonY + buttonHeight/2, 12);
            
            toggleText.setText(newValue ? 'ON' : 'OFF');
            
            // Save settings
            this.saveSettings();
            
            // Apply specific settings
            if (settingKey === 'muted') {
                this.audio.toggleMute();
            } else if (settingKey === 'fullscreen') {
                this.toggleFullscreen();
            }
        });
        
        // Store references for cleanup
        this[`${settingKey}Elements`] = { labelText, buttonBg, handle, toggleText, toggleArea };
    }
    
    createBackButton() {
        const backButton = this.add.text(this.scale.width / 2, this.panelBounds.y + this.panelBounds.height - 50, 'BACK TO MENU', {
            fontSize: '20px',
            fill: '#ffffff',
            stroke: '#000000',
            strokeThickness: 3,
            fontFamily: 'Xirod, Arial, sans-serif',
            fontWeight: 'bold',
            backgroundColor: '#e74c3c',
            padding: { x: 20, y: 10 }
        });
        backButton.setOrigin(0.5);
        backButton.setInteractive();
        
        // Add hover effects
        backButton.on('pointerover', () => {
            backButton.setScale(1.05);
            backButton.setTint(0xcccccc);
        });
        
        backButton.on('pointerout', () => {
            backButton.setScale(1);
            backButton.clearTint();
        });
        
        backButton.on('pointerdown', () => {
            this.scene.start('MainMenuScene');
        });
        
        this.backButton = backButton;
    }
    
    createResetButton() {
        const resetButton = this.add.text(this.scale.width / 2, this.panelBounds.y + this.panelBounds.height - 100, 'RESET TO DEFAULTS', {
            fontSize: '18px',
            fill: '#ffffff',
            stroke: '#000000',
            strokeThickness: 2,
            fontFamily: 'Xirod, Arial, sans-serif',
            fontWeight: 'bold',
            backgroundColor: '#3498db',
            padding: { x: 20, y: 10 }
        });
        resetButton.setOrigin(0.5);
        resetButton.setInteractive();

        resetButton.on('pointerover', () => {
            resetButton.setScale(1.05);
            resetButton.setTint(0xcccccc);
        });

        resetButton.on('pointerout', () => {
            resetButton.setScale(1);
            resetButton.clearTint();
        });

        resetButton.on('pointerdown', () => {
            this.resetSettingsToDefaults();
        });

        this.resetButton = resetButton;
    }

    resetSettingsToDefaults() {
        const defaultSettings = {
            musicVolume: 0.7,
            sfxVolume: 0.8,
            muted: false,
            hardMode: false,
            autoSave: true,
        };
        this.settings = defaultSettings;
        this.saveSettings();

        // Update visual elements to reflect defaults
        this.createAudioSettings();
        this.createGameplaySettings();

        this.tweens.add({
            targets: [this.settingsPanel, this.settingsTitle, this.backButton, this.resetButton],
            scale: 1,
            duration: 600,
            ease: 'Back.easeOut',
            easeParams: [1.7],
            stagger: 100
        });
    }
    
    addEntranceAnimation() {
        // Safety check - ensure all elements exist before animating
        if (!this.settingsPanel || !this.settingsTitle || !this.backButton || !this.resetButton) {
            console.warn('Some UI elements not ready for animation, skipping entrance animation');
            return;
        }
        
        // Set initial scale for animation
        this.settingsPanel.setScale(0.8);
        this.settingsTitle.setScale(0.8);
        this.backButton.setScale(0.8);
        this.resetButton.setScale(0.8);
        
        // Animate entrance
        this.tweens.add({
            targets: [this.settingsPanel, this.settingsTitle, this.backButton, this.resetButton],
            scale: 1,
            duration: 600,
            ease: 'Back.easeOut',
            easeParams: [1.7],
            stagger: 100
        });
    }
    
    loadSettings() {
        try {
            const savedSettings = localStorage.getItem('superstrike_settings');
            if (savedSettings) {
                this.settings = JSON.parse(savedSettings);
            }
        } catch (error) {
            console.log('Failed to load settings from localStorage');
            this.settings = {};
        }
        
        // Set default values for missing settings
        this.settings = {
            musicVolume: this.settings.musicVolume ?? 0.7,
            sfxVolume: this.settings.sfxVolume ?? 0.8,
            muted: this.settings.muted ?? false,
            hardMode: this.settings.hardMode ?? false,
            autoSave: this.settings.autoSave ?? true,
            fullscreen: this.settings.fullscreen ?? false,
            showFPS: this.settings.showFPS ?? false,
            ...this.settings
        };
    }
    
    saveSettings() {
        try {
            localStorage.setItem('superstrike_settings', JSON.stringify(this.settings));
        } catch (error) {
            console.log('Failed to save settings to localStorage');
        }
    }
}