export default class LayoutHelper {
    constructor(scene) {
        this.scene = scene;
        this.width = scene.scale.width;
        this.height = scene.scale.height;
    }

    // CSS-like flexbox centering
    center(element, y = 0.5) {
        element.setPosition(this.width / 2, this.height * y);
        return element;
    }

    // CSS-like flexbox with gap
    flexColumn(elements, startY = 0.2, gap = 60) {
        elements.forEach((element, index) => {
            const y = this.height * startY + (index * gap);
            element.setPosition(this.width / 2, y);
        });
        return elements;
    }

    // CSS-like grid layout
    grid(elements, columns = 2, startX = 0.1, startY = 0.3, gapX = 0.2, gapY = 80) {
        elements.forEach((element, index) => {
            const row = Math.floor(index / columns);
            const col = index % columns;
            const x = this.width * (startX + col * gapX);
            const y = this.height * startY + (row * gapY);
            element.setPosition(x, y);
        });
        return elements;
    }

    // CSS-like absolute positioning with percentages
    position(element, xPercent = 0.5, yPercent = 0.5) {
        element.setPosition(this.width * xPercent, this.height * yPercent);
        return element;
    }

    // CSS-like margin/padding
    addMargin(element, margin = 20) {
        const currentX = element.x;
        const currentY = element.y;
        element.setPosition(currentX + margin, currentY + margin);
        return element;
    }

    // CSS-like responsive positioning
    responsive(element, breakpoint = 768) {
        if (this.width < breakpoint) {
            // Mobile layout
            element.setScale(0.8);
        } else {
            // Desktop layout
            element.setScale(1);
        }
        return element;
    }

    // Image-specific methods
    addImage(key, x = 0, y = 0, scale = 1) {
        const image = this.scene.add.image(x, y, key);
        image.setScale(scale);
        return image;
    }

    // Add image with CSS-like positioning
    addImageAt(key, xPercent = 0.5, yPercent = 0.5, scale = 1) {
        const image = this.addImage(key, 0, 0, scale);
        this.position(image, xPercent, yPercent);
        return image;
    }

    // Add background image (covers entire screen)
    addBackgroundImage(key) {
        const image = this.addImage(key, this.width / 2, this.height / 2);
        // Scale to cover the screen
        const scaleX = this.width / image.width;
        const scaleY = this.height / image.height;
        const scale = Math.max(scaleX, scaleY);
        image.setScale(scale);
        return image;
    }

    // Add image with responsive scaling
    addResponsiveImage(key, xPercent = 0.5, yPercent = 0.5, maxScale = 1) {
        const image = this.addImageAt(key, xPercent, yPercent, maxScale);
        this.responsive(image);
        return image;
    }

    // Create image with hover effects
    addInteractiveImage(key, xPercent = 0.5, yPercent = 0.5, scale = 1, hoverScale = 1.1) {
        const image = this.addImageAt(key, xPercent, yPercent, scale);
        image.setInteractive();
        
        image.on('pointerover', () => {
            image.setScale(scale * hoverScale);
        });
        
        image.on('pointerout', () => {
            image.setScale(scale);
        });
        
        return image;
    }
} 