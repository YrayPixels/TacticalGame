export default class StyleSystem {
    constructor() {
        this.styles = {
            // Text styles (like CSS classes)
            'title': {
                fontSize: '64px',
                fill: '#ffffff',
                stroke: '#000000',
                strokeThickness: 4,
                fontFamily: 'Xirod, Arial, sans-serif',
                fontWeight: 'bold'
            },
            'subtitle': {
                fontSize: '28px',
                fill: '#e0e0e0',
                stroke: '#000000',
                strokeThickness: 2,
                fontFamily: 'Xirod, Arial, sans-serif'
            },
            'button': {
                fontSize: '32px',
                fill: '#ffffff',
                backgroundColor: '#4CAF50',
                padding: { x: 30, y: 15 },
                stroke: '#2E7D32',
                strokeThickness: 2,
                fontFamily: 'Xirod, Arial, sans-serif',
                fontWeight: 'bold'
            },
            'button-hover': {
                fontSize: '32px',
                fill: '#ffffff',
                backgroundColor: '#66BB6A',
                padding: { x: 30, y: 15 },
                stroke: '#388E3C',
                strokeThickness: 2,
                fontFamily: 'Xirod, Arial, sans-serif',
                fontWeight: 'bold'
            },
            'button-active': {
                fontSize: '32px',
                fill: '#ffffff',
                backgroundColor: '#2E7D32',
                padding: { x: 30, y: 15 },
                stroke: '#1B5E20',
                strokeThickness: 2,
                fontFamily: 'Xirod, Arial, sans-serif',
                fontWeight: 'bold'
            },
            'game-button': {
                fontSize: '24px',
                fill: '#ffffff',
                stroke: '#000000',
                strokeThickness: 3,
                fontFamily: 'Xirod, Arial, sans-serif',
                fontWeight: 'bold',
                shadow: {
                    offsetX: 2,
                    offsetY: 2,
                    color: '#000000',
                    blur: 0,
                    fill: true
                }
            },
            'game-button-hover': {
                fontSize: '24px',
                fill: '#ffffff',
                stroke: '#000000',
                strokeThickness: 3,
                fontFamily: 'Xirod, Arial, sans-serif',
                fontWeight: 'bold',
                shadow: {
                    offsetX: 3,
                    offsetY: 3,
                    color: '#000000',
                    blur: 0,
                    fill: true
                }
            },
            'menu-item': {
                fontSize: '20px',
                fill: '#ffffff',
                stroke: '#000000',
                strokeThickness: 1,
                fontFamily: 'Xirod, Arial, sans-serif'
            },
            'menu-item-hover': {
                fontSize: '20px',
                fill: '#4CAF50',
                stroke: '#000000',
                strokeThickness: 1,
                fontFamily: 'Xirod, Arial, sans-serif'
            },
            'small-text': {
                fontSize: '16px',
                fill: '#cccccc',
                stroke: '#000000',
                strokeThickness: 1,
                fontFamily: 'Xirod, Arial, sans-serif'
            },
            'large-text': {
                fontSize: '64px',
                fill: '#ffffff',
                stroke: '#000000',
                strokeThickness: 3,
                fontFamily: 'Xirod, Arial, sans-serif',
                fontWeight: 'bold'
            },
            'game-title': {
                fontSize: '72px',
                fill: '#ffffff',
                stroke: '#000000',
                strokeThickness: 6,
                fontFamily: 'Xirod, Arial, sans-serif',
                fontWeight: 'bold',
                shadow: {
                    offsetX: 4,
                    offsetY: 4,
                    color: '#000000',
                    blur: 0,
                    fill: true
                }
            },
            'game-subtitle': {
                fontSize: '32px',
                fill: '#ffd700',
                stroke: '#000000',
                strokeThickness: 3,
                fontFamily: 'Xirod, Arial, sans-serif',
                fontWeight: 'bold',
                shadow: {
                    offsetX: 2,
                    offsetY: 2,
                    color: '#000000',
                    blur: 0,
                    fill: true
                }
            }
        };

        // Image styles (like CSS classes for images)
        this.imageStyles = {
            'logo': {
                scale: 0.5,
                hoverScale: 0.6,
                interactive: true
            },
            'icon': {
                scale: 0.3,
                hoverScale: 0.35,
                interactive: true
            },
            'background': {
                scale: 'cover', // Special value for background images
                interactive: false
            },
            'thumbnail': {
                scale: 0.2,
                hoverScale: 0.25,
                interactive: true
            },
            'banner': {
                scale: 0.8,
                hoverScale: 0.85,
                interactive: false
            },
            'button-image': {
                scale: 0.4,
                hoverScale: 0.45,
                interactive: true
            }
        };
    }

    // Apply a style (like CSS class)
    applyStyle(element, styleName) {
        const style = this.styles[styleName];
        if (style) {
            element.setStyle(style);
        }
        return element;
    }

    // Create text with style (like CSS class)
    createText(scene, x, y, text, styleName = 'button') {
        const style = this.styles[styleName] || this.styles['button'];
        const textElement = scene.add.text(x, y, text, style);
        return textElement;
    }

    // Add hover effects (like CSS :hover)
    addHoverEffects(element, normalStyle = 'button', hoverStyle = 'button-hover') {
        const normal = this.styles[normalStyle];
        const hover = this.styles[hoverStyle];
        
        if (normal) element.setStyle(normal);
        
        element.on('pointerover', () => {
            if (hover) element.setStyle(hover);
        });
        
        element.on('pointerout', () => {
            if (normal) element.setStyle(normal);
        });
        
        return element;
    }

    // Create a styled button
    createButton(scene, x, y, text, action, styleName = 'button') {
        const button = this.createText(scene, x, y, text, styleName);
        button.setInteractive();
        button.on('pointerdown', action);
        
        // Add hover effects
        this.addHoverEffects(button, styleName, `${styleName}-hover`);
        
        // Add click effect
        button.on('pointerdown', () => {
            button.setStyle(this.styles[`${styleName}-active`] || this.styles[styleName]);
        });
        
        button.on('pointerup', () => {
            button.setStyle(this.styles[styleName]);
        });
        
        return button;
    }

    // Create a game-style button with custom styling
    createGameButton(scene, x, y, text, action, color = 0x4CAF50, width = 240, height = 50) {
        const buttonContainer = scene.add.container(x, y);
        
        // Create button background with rounded corners
        const buttonBg = scene.add.graphics();
        buttonBg.fillStyle(color, 1);
        buttonBg.fillRoundedRect(-width/2, -height/2, width, height, 15);
        buttonBg.lineStyle(4, 0xffffff, 1);
        buttonBg.strokeRoundedRect(-width/2, -height/2, width, height, 15);
        
        // Add inner highlight
        const highlight = scene.add.graphics();
        highlight.fillStyle(0xffffff, 0.3);
        highlight.fillRoundedRect(-width/2 + 5, -height/2 + 5, width - 10, height/2 - 5, 10);
        
        // Create button text
        const buttonText = scene.add.text(0, 0, text, {
            fontSize: '24px',
            fill: '#ffffff',
            stroke: '#000000',
            strokeThickness: 3,
            fontFamily: 'Xirod, Arial, sans-serif',
            fontWeight: 'bold',
            shadow: {
                offsetX: 2,
                offsetY: 2,
                color: '#000000',
                blur: 0,
                fill: true
            }
        });
        buttonText.setOrigin(0.5);
        
        // Add everything to button container
        buttonContainer.add([buttonBg, highlight, buttonText]);
        
        // Make interactive
        buttonContainer.setSize(width, height);
        buttonContainer.setInteractive();
        
        // Add hover effects
        buttonContainer.on('pointerover', () => {
            buttonContainer.setScale(1.05);
            buttonBg.setTint(0xffffff);
            buttonBg.setAlpha(0.8);
        });
        
        buttonContainer.on('pointerout', () => {
            buttonContainer.setScale(1);
            buttonBg.clearTint();
            buttonBg.setAlpha(1);
        });
        
        // Add click effects
        buttonContainer.on('pointerdown', () => {
            buttonContainer.setScale(0.95);
        });
        
        buttonContainer.on('pointerup', () => {
            buttonContainer.setScale(1.05);
            action();
        });
        
        return buttonContainer;
    }

    // Get style object (for custom modifications)
    getStyle(styleName) {
        return { ...this.styles[styleName] };
    }

    // Add custom style
    addStyle(name, style) {
        this.styles[name] = style;
    }

    // Image-specific methods
    createImage(scene, x, y, key, styleName = 'icon') {
        const imageStyle = this.imageStyles[styleName] || this.imageStyles['icon'];
        const image = scene.add.image(x, y, key);
        
        if (imageStyle.scale === 'cover') {
            // Handle background image scaling
            const scaleX = scene.scale.width / image.width;
            const scaleY = scene.scale.height / image.height;
            const scale = Math.max(scaleX, scaleY);
            image.setScale(scale);
        } else {
            image.setScale(imageStyle.scale);
        }
        
        if (imageStyle.interactive) {
            image.setInteractive();
            
            // Add hover effects for images
            image.on('pointerover', () => {
                image.setScale(imageStyle.hoverScale);
            });
            
            image.on('pointerout', () => {
                image.setScale(imageStyle.scale);
            });
        }
        
        return image;
    }

    // Create interactive image button
    createImageButton(scene, x, y, key, action, styleName = 'button-image') {
        const image = this.createImage(scene, x, y, key, styleName);
        image.on('pointerdown', action);
        return image;
    }

    // Create background image
    createBackgroundImage(scene, key) {
        return this.createImage(scene, scene.scale.width / 2, scene.scale.height / 2, key, 'background');
    }

    // Get image style object
    getImageStyle(styleName) {
        return { ...this.imageStyles[styleName] };
    }

    // Add custom image style
    addImageStyle(name, style) {
        this.imageStyles[name] = style;
    }
} 