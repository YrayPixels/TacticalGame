export default class ResponsiveTextSystem {
    constructor() {
        this.baseWidth = 1920; // Base width for scaling calculations
        this.baseHeight = 1080; // Base height for scaling calculations
        this.minFontSize = 12; // Minimum font size
        this.maxFontSize = 72; // Maximum font size
    }

    // Calculate responsive font size based on screen dimensions
    calculateResponsiveFontSize(baseFontSize, screenWidth, screenHeight) {
        const baseSize = parseInt(baseFontSize);
        const scaleX = screenWidth / this.baseWidth;
        const scaleY = screenHeight / this.baseHeight;
        const scale = Math.min(scaleX, scaleY); // Use the smaller scale to prevent overflow
        
        const responsiveSize = Math.max(
            this.minFontSize, 
            Math.min(this.maxFontSize, Math.floor(baseSize * scale))
        );
        
        return `${responsiveSize}px`;
    }

    // Fit text to container with automatic wrapping and scaling
    fitTextToContainer(textElement, containerWidth, containerHeight, options = {}) {
        const {
            maxLines = 5,
            preserveAspectRatio = true,
            minScale = 0.5,
            maxScale = 1.5
        } = options;

        // First, try to wrap text to fit width
        this.wrapTextToWidth(textElement, containerWidth);

        // If text is still too tall, scale it down
        if (textElement.height > containerHeight) {
            const scale = containerHeight / textElement.height;
            const finalScale = Math.max(minScale, Math.min(maxScale, scale));
            textElement.setScale(finalScale);
        }

        return textElement;
    }

    // Wrap text to fit within specified width
    wrapTextToWidth(textElement, maxWidth) {
        const originalText = textElement.text;
        const words = originalText.split(' ');
        const lines = [];
        let currentLine = '';

        words.forEach(word => {
            const testLine = currentLine + (currentLine ? ' ' : '') + word;
            const testText = this.createTestText(textElement.scene, testLine, textElement.style);
            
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
        return lines;
    }

    // Create a test text element for measuring
    createTestText(scene, text, style) {
        return scene.add.text(0, 0, text, style);
    }

    // Get responsive text style object
    getResponsiveTextStyle(baseStyle, screenWidth, screenHeight) {
        const responsiveStyle = { ...baseStyle };
        
        if (baseStyle.fontSize) {
            responsiveStyle.fontSize = this.calculateResponsiveFontSize(
                baseStyle.fontSize, 
                screenWidth, 
                screenHeight
            );
        }
        
        if (baseStyle.strokeThickness) {
            const baseThickness = parseInt(baseStyle.strokeThickness);
            const scale = Math.min(screenWidth / this.baseWidth, screenHeight / this.baseHeight);
            responsiveStyle.strokeThickness = Math.max(1, Math.floor(baseThickness * scale));
        }
        
        return responsiveStyle;
    }

    // Create responsive text with automatic fitting
    createResponsiveText(scene, x, y, text, baseStyle, containerWidth, containerHeight, options = {}) {
        const responsiveStyle = this.getResponsiveTextStyle(baseStyle, scene.scale.width, scene.scale.height);
        const textElement = scene.add.text(x, y, text, responsiveStyle);
        
        if (containerWidth && containerHeight) {
            this.fitTextToContainer(textElement, containerWidth, containerHeight, options);
        }
        
        return textElement;
    }

    // Get responsive settings based on screen size
    getResponsiveSettings(screenWidth, screenHeight) {
        if (screenWidth <= 768) {
            return {
                deviceType: 'mobile',
                fontSizeMultiplier: 0.8,
                spacingMultiplier: 0.7,
                buttonSizeMultiplier: 0.8
            };
        } else if (screenWidth <= 1024) {
            return {
                deviceType: 'tablet',
                fontSizeMultiplier: 0.9,
                spacingMultiplier: 0.85,
                buttonSizeMultiplier: 0.9
            };
        } else {
            return {
                deviceType: 'desktop',
                fontSizeMultiplier: 1.0,
                spacingMultiplier: 1.0,
                buttonSizeMultiplier: 1.0
            };
        }
    }

    // Calculate responsive spacing
    calculateResponsiveSpacing(baseSpacing, screenWidth, screenHeight) {
        const responsiveSettings = this.getResponsiveSettings(screenWidth, screenHeight);
        return Math.floor(baseSpacing * responsiveSettings.spacingMultiplier);
    }

    // Calculate responsive button size
    calculateResponsiveButtonSize(baseSize, screenWidth, screenHeight) {
        const responsiveSettings = this.getResponsiveSettings(screenWidth, screenHeight);
        return Math.floor(baseSize * responsiveSettings.buttonSizeMultiplier);
    }

    // Auto-adjust text position for mobile devices
    adjustTextPositionForDevice(textElement, screenWidth, screenHeight) {
        const responsiveSettings = this.getResponsiveSettings(screenWidth, screenHeight);
        
        if (responsiveSettings.deviceType === 'mobile') {
            // Adjust position for mobile screens
            const currentX = textElement.x;
            const currentY = textElement.y;
            
            // Ensure text doesn't go off-screen on mobile
            const margin = 20;
            const adjustedX = Math.max(margin, Math.min(screenWidth - margin, currentX));
            const adjustedY = Math.max(margin, Math.min(screenHeight - margin, currentY));
            
            textElement.setPosition(adjustedX, adjustedY);
        }
        
        return textElement;
    }

    // Create multi-line text with responsive sizing
    createMultiLineText(scene, x, y, lines, baseStyle, containerWidth, containerHeight) {
        const textGroup = scene.add.container(x, y);
        const lineHeight = parseInt(baseStyle.fontSize || '16') * 1.2;
        
        lines.forEach((line, index) => {
            const lineStyle = { ...baseStyle };
            const responsiveFontSize = this.calculateResponsiveFontSize(
                lineStyle.fontSize || '16px',
                scene.scale.width,
                scene.scale.height
            );
            
            const textLine = scene.add.text(0, index * lineHeight, line, {
                ...lineStyle,
                fontSize: responsiveFontSize
            });
            textLine.setOrigin(0, 0);
            
            // Fit text to container if specified
            if (containerWidth && containerHeight) {
                this.fitTextToContainer(textLine, containerWidth, lineHeight);
            }
            
            textGroup.add(textLine);
        });
        
        return textGroup;
    }
}
