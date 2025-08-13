import Phaser from 'phaser';

export default class UIContainer extends Phaser.GameObjects.Container {
    constructor(scene, x = 0, y = 0) {
        super(scene, x, y);
        scene.add.existing(this);
        
        this.layout = {
            display: 'flex', // 'flex' or 'grid'
            flexDirection: 'column', // 'row' or 'column'
            justifyContent: 'center', // 'start', 'center', 'end', 'space-between'
            alignItems: 'center', // 'start', 'center', 'end'
            gap: 20,
            padding: { top: 0, right: 0, bottom: 0, left: 0 },
            width: 'auto',
            height: 'auto'
        };
        
        this.children = [];
    }

    // CSS-like flexbox methods
    setDisplay(display) {
        this.layout.display = display;
        this.updateLayout();
        return this;
    }

    setFlexDirection(direction) {
        this.layout.flexDirection = direction;
        this.updateLayout();
        return this;
    }

    setJustifyContent(justify) {
        this.layout.justifyContent = justify;
        this.updateLayout();
        return this;
    }

    setAlignItems(align) {
        this.layout.alignItems = align;
        this.updateLayout();
        return this;
    }

    setGap(gap) {
        this.layout.gap = gap;
        this.updateLayout();
        return this;
    }

    setPadding(padding) {
        this.layout.padding = { ...this.layout.padding, ...padding };
        this.updateLayout();
        return this;
    }

    // Add child with automatic layout
    addChild(element) {
        this.children.push(element);
        this.add(element);
        this.updateLayout();
        return this;
    }

    // Remove child
    removeChild(element) {
        const index = this.children.indexOf(element);
        if (index > -1) {
            this.children.splice(index, 1);
            this.remove(element);
            this.updateLayout();
        }
        return this;
    }

    // Update layout based on CSS-like properties
    updateLayout() {
        if (this.layout.display === 'flex') {
            this.updateFlexLayout();
        } else if (this.layout.display === 'grid') {
            this.updateGridLayout();
        }
    }

    updateFlexLayout() {
        if (this.children.length === 0) return;

        const isColumn = this.layout.flexDirection === 'column';
        const totalGap = (this.children.length - 1) * this.layout.gap;
        
        // Calculate total size
        let totalSize = 0;
        this.children.forEach(child => {
            if (isColumn) {
                totalSize += child.height || 50;
            } else {
                totalSize += child.width || 100;
            }
        });
        totalSize += totalGap;

        // Calculate starting position
        let currentPos = 0;
        if (this.layout.justifyContent === 'center') {
            currentPos = -totalSize / 2;
        } else if (this.layout.justifyContent === 'end') {
            currentPos = -totalSize;
        }

        // Position children
        this.children.forEach(child => {
            if (isColumn) {
                child.setPosition(0, currentPos);
                currentPos += (child.height || 50) + this.layout.gap;
            } else {
                child.setPosition(currentPos, 0);
                currentPos += (child.width || 100) + this.layout.gap;
            }
        });
    }

    updateGridLayout() {
        // Simple 2-column grid for now
        const columns = 2;
        const gap = this.layout.gap;
        
        this.children.forEach((child, index) => {
            const row = Math.floor(index / columns);
            const col = index % columns;
            const x = col * ((child.width || 100) + gap);
            const y = row * ((child.height || 50) + gap);
            child.setPosition(x, y);
        });
    }

    // CSS-like utility methods
    center() {
        this.setPosition(this.scene.scale.width / 2, this.scene.scale.height / 2);
        return this;
    }

    centerX() {
        this.setPosition(this.scene.scale.width / 2, this.y);
        return this;
    }

    centerY() {
        this.setPosition(this.x, this.scene.scale.height / 2);
        return this;
    }
} 