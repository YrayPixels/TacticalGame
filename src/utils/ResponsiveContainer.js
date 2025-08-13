import Phaser from 'phaser';

export default class ResponsiveContainer extends Phaser.GameObjects.Container {
    constructor(scene, x = 0, y = 0, options = {}) {
        super(scene, x, y);
        scene.add.existing(this);
        
        this.options = {
            responsive: true,
            minWidth: 100,
            maxWidth: 800,
            minHeight: 50,
            maxHeight: 600,
            padding: { top: 10, right: 10, bottom: 10, left: 10 },
            margin: { top: 0, right: 0, bottom: 0, left: 0 },
            autoSize: true,
            centerContent: true,
            ...options
        };
        
        this.originalSize = { width: 0, height: 0 };
        this.responsiveSettings = this.getResponsiveSettings();
        
        // Bind resize handler
        this.resizeHandler = this.handleResize.bind(this);
        scene.scale.on('resize', this.resizeHandler);
    }

    // Get responsive settings based on screen size
    getResponsiveSettings() {
        const width = this.scene.scale.width;
        const height = this.scene.scale.height;
        
        if (width <= 768) {
            return {
                deviceType: 'mobile',
                scale: 0.8,
                spacing: 15,
                fontSize: Math.max(12, Math.floor(width * 0.04))
            };
        } else if (width <= 1024) {
            return {
                deviceType: 'tablet',
                scale: 0.9,
                spacing: 20,
                fontSize: Math.max(14, Math.floor(width * 0.035))
            };
        } else {
            return {
                deviceType: 'desktop',
                scale: 1.0,
                spacing: 25,
                fontSize: Math.max(16, Math.floor(width * 0.03))
            };
        }
    }

    // Handle screen resize
    handleResize() {
        if (this.options.responsive) {
            this.responsiveSettings = this.getResponsiveSettings();
            this.updateLayout();
        }
    }

    // Update container layout based on responsive settings
    updateLayout() {
        if (this.options.autoSize) {
            this.autoSize();
        }
        
        if (this.options.centerContent) {
            this.centerContent();
        }
        
        this.updateChildrenPositions();
    }

    // Automatically size container based on content
    autoSize() {
        let maxWidth = 0;
        let maxHeight = 0;
        
        this.each(child => {
            if (child.width && child.height) {
                maxWidth = Math.max(maxWidth, child.x + child.width / 2);
                maxHeight = Math.max(maxHeight, child.y + child.height / 2);
            }
        });
        
        const newWidth = Math.max(
            this.options.minWidth,
            Math.min(this.options.maxWidth, maxWidth * 2 + this.options.padding.left + this.options.padding.right)
        );
        
        const newHeight = Math.max(
            this.options.minHeight,
            Math.min(this.options.maxHeight, maxHeight * 2 + this.options.padding.top + this.options.padding.bottom)
        );
        
        this.setSize(newWidth, newHeight);
    }

    // Center content within container
    centerContent() {
        this.each(child => {
            if (child.setOrigin) {
                child.setOrigin(0.5);
            }
        });
    }

    // Update children positions based on responsive settings
    updateChildrenPositions() {
        const spacing = this.responsiveSettings.spacing;
        let currentY = -this.height / 2 + this.options.padding.top;
        
        this.each(child => {
            if (child.responsive !== false) {
                // Apply responsive scaling
                if (child.setScale) {
                    child.setScale(this.responsiveSettings.scale);
                }
                
                // Update position with responsive spacing
                child.setPosition(0, currentY);
                currentY += (child.height || 50) + spacing;
            }
        });
    }

    // Add child with responsive positioning
    addChild(element, options = {}) {
        const childOptions = {
            responsive: true,
            ...options
        };
        
        element.responsive = childOptions.responsive;
        this.add(element);
        
        if (this.options.autoSize) {
            this.autoSize();
        }
        
        return element;
    }

    // Create responsive button container
    createResponsiveButton(text, action, color = 0x4CAF50) {
        const buttonContainer = this.scene.add.container(0, 0);
        
        // Calculate responsive button size
        const baseWidth = 160;
        const baseHeight = 50;
        const responsiveWidth = Math.max(
            this.options.minWidth,
            Math.min(this.options.maxWidth, baseWidth * this.responsiveSettings.scale)
        );
        const responsiveHeight = Math.max(
            this.options.minHeight,
            Math.min(this.options.maxHeight, baseHeight * this.responsiveSettings.scale)
        );
        
        // Create button background
        const buttonBg = this.scene.add.graphics();
        buttonBg.fillStyle(color, 1);
        buttonBg.fillRoundedRect(-responsiveWidth/2, -responsiveHeight/2, responsiveWidth, responsiveHeight, 15);
        buttonBg.lineStyle(3, 0xffffff, 1);
        buttonBg.strokeRoundedRect(-responsiveWidth/2, -responsiveHeight/2, responsiveWidth, responsiveHeight, 15);
        
        // Create button text
        const buttonText = this.scene.add.text(0, 0, text, {
            fontSize: `${this.responsiveSettings.fontSize}px`,
            fill: '#ffffff',
            stroke: '#000000',
            strokeThickness: 2,
            fontFamily: 'Xirod',
            fontWeight: 'bold'
        });
        buttonText.setOrigin(0.5);
        
        buttonContainer.add([buttonBg, buttonText]);
        buttonContainer.setSize(responsiveWidth, responsiveHeight);
        buttonContainer.setInteractive();
        
        // Add hover effects
        buttonContainer.on('pointerover', () => buttonContainer.setScale(1.05));
        buttonContainer.on('pointerout', () => buttonContainer.setScale(1));
        buttonContainer.on('pointerdown', () => {
            buttonContainer.setScale(0.95);
            if (action) action();
        });
        
        return buttonContainer;
    }

    // Create responsive input container
    createResponsiveInput(placeholder, onChange) {
        const inputContainer = this.scene.add.container(0, 0);
        
        // Calculate responsive input size
        const baseWidth = 300;
        const baseHeight = 50;
        const responsiveWidth = Math.max(
            this.options.minWidth,
            Math.min(this.options.maxWidth, baseWidth * this.responsiveSettings.scale)
        );
        const responsiveHeight = Math.max(
            this.options.minHeight,
            Math.min(this.options.maxHeight, baseHeight * this.responsiveSettings.scale)
        );
        
        // Create input background
        const inputBg = this.scene.add.graphics();
        inputBg.fillStyle(0x333333, 1);
        inputBg.fillRoundedRect(-responsiveWidth/2, -responsiveHeight/2, responsiveWidth, responsiveHeight, 15);
        inputBg.lineStyle(3, 0x4CAF50, 1);
        inputBg.strokeRoundedRect(-responsiveWidth/2, -responsiveHeight/2, responsiveWidth, responsiveHeight, 15);
        
        // Create input text
        const inputText = this.scene.add.text(-responsiveWidth/2 + 10, 0, placeholder, {
            fontSize: `${this.responsiveSettings.fontSize}px`,
            fill: '#cccccc',
            fontFamily: 'Xirod'
        });
        inputText.setOrigin(0, 0.5);
        
        inputContainer.add([inputBg, inputText]);
        inputContainer.setSize(responsiveWidth, responsiveHeight);
        inputContainer.setInteractive();
        
        // Handle input interaction
        inputContainer.on('pointerdown', () => {
            this.showTextInput(placeholder, onChange, responsiveWidth, responsiveHeight);
        });
        
        return inputContainer;
    }

    // Show text input overlay
    showTextInput(placeholder, onChange, width, height) {
        const input = document.createElement('input');
        input.type = 'text';
        input.placeholder = placeholder;
        
        input.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: ${width}px;
            height: ${height}px;
            font-size: ${this.responsiveSettings.fontSize}px;
            font-family: 'Xirod', sans-serif;
            padding: 10px;
            border: 3px solid #4CAF50;
            border-radius: 15px;
            background: #333333;
            color: #ffffff;
            z-index: 1000;
            box-sizing: border-box;
        `;
        
        document.body.appendChild(input);
        input.focus();
        
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const value = input.value.trim();
                if (value && onChange) {
                    onChange(value);
                }
                document.body.removeChild(input);
            }
        });
        
        input.addEventListener('blur', () => {
            document.body.removeChild(input);
        });
    }

    // Clean up container
    destroy() {
        this.scene.scale.off('resize', this.resizeHandler);
        super.destroy();
    }
}
