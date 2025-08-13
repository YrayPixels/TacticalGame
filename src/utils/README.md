# CSS-like Layout System for Phaser

This system makes Phaser UI layout feel familiar to HTML/CSS developers. No more manual positioning!

## Quick Start

```javascript
import LayoutHelper from '../../utils/LayoutHelper.js';
import UIContainer from '../../utils/UIContainer.js';
import StyleSystem from '../../utils/StyleSystem.js';

export default class MyScene extends Phaser.Scene {
    preload() {
        // Load your images
        this.load.image('logo', 'assets/logo.png');
        this.load.image('background', 'assets/background.jpg');
        this.load.image('button-icon', 'assets/button.png');
    }
    
    create() {
        // Initialize all systems
        this.layout = new LayoutHelper(this);
        this.styles = new StyleSystem();
        
        // Add background image (like CSS background-image)
        this.styles.createBackgroundImage(this, 'background');
        
        // Create a centered logo
        const logo = this.styles.createImage(this, 0, 0, 'logo', 'logo');
        logo.setOrigin(0.5);
        this.layout.center(logo, 0.2);
        
        // Create image buttons
        const playButton = this.styles.createImageButton(this, 0, 0, 'button-icon', 
            () => this.scene.start('GameScene'), 'button-image');
        playButton.setOrigin(0.5);
        this.layout.center(playButton, 0.5);
    }
}
```

## Adding Images

### Method 1: Using StyleSystem (Recommended)

```javascript
// Create image with predefined style (like CSS class)
const logo = this.styles.createImage(this, 0, 0, 'logo', 'logo');

// Create interactive image button
const button = this.styles.createImageButton(this, 0, 0, 'button-icon', 
    () => console.log('clicked'), 'button-image');

// Create background image (covers entire screen)
this.styles.createBackgroundImage(this, 'background');
```

### Method 2: Using LayoutHelper

```javascript
// Add image at specific position
this.layout.addImageAt('logo', 0.5, 0.3, 0.5); // 50% from left, 30% from top, scale 0.5

// Add interactive image with hover effects
this.layout.addInteractiveImage('button', 0.5, 0.6, 0.4, 1.2); // scale 0.4, hover scale 1.2

// Add responsive image (scales on mobile)
this.layout.addResponsiveImage('icon', 0.5, 0.8, 0.3);

// Add background image
this.layout.addBackgroundImage('background');
```

### Method 3: Using UIContainer with Images

```javascript
const container = new UIContainer(this);
container.center();

// Add images to container (like adding <img> to a div)
const logo = this.styles.createImage(this, 0, 0, 'logo', 'logo');
const button = this.styles.createImageButton(this, 0, 0, 'button', action, 'button-image');

container.addChild(logo);
container.addChild(button);
```

## Image Styles (CSS-like Classes)

### Predefined Image Styles

```javascript
// Available styles: 'logo', 'icon', 'background', 'thumbnail', 'banner', 'button-image'
const logo = this.styles.createImage(this, 0, 0, 'logo', 'logo'); // scale 0.5, hover 0.6
const icon = this.styles.createImage(this, 0, 0, 'icon', 'icon'); // scale 0.3, hover 0.35
const button = this.styles.createImage(this, 0, 0, 'button', 'button-image'); // scale 0.4, hover 0.45
```

### Custom Image Styles

```javascript
// Add custom image style
this.styles.addImageStyle('my-logo', {
    scale: 0.8,
    hoverScale: 0.9,
    interactive: true
});

// Use custom style
const customLogo = this.styles.createImage(this, 0, 0, 'logo', 'my-logo');
```

## LayoutHelper (Simple Positioning)

### Centering
```javascript
// Center horizontally and vertically
this.layout.center(element);

// Center horizontally only
this.layout.centerX(element);

// Center vertically only  
this.layout.centerY(element);

// Position with percentages (like CSS)
this.layout.position(element, 0.5, 0.3); // 50% from left, 30% from top
```

### Flexbox-like Layout
```javascript
// Create a column of elements (like flex-direction: column)
this.layout.flexColumn(elements, startY, gap);

// Create a grid layout
this.layout.grid(elements, columns, startX, startY, gapX, gapY);
```

### Image-Specific Methods
```javascript
// Add image with positioning
this.layout.addImageAt('logo', 0.5, 0.2, 0.5);

// Add interactive image with hover
this.layout.addInteractiveImage('button', 0.5, 0.6, 0.4, 1.2);

// Add responsive image
this.layout.addResponsiveImage('icon', 0.5, 0.8, 0.3);

// Add background image
this.layout.addBackgroundImage('background');
```

## UIContainer (Advanced CSS-like)

### Basic Container
```javascript
const container = new UIContainer(this);
container.center(); // Center the container
```

### Flexbox Properties
```javascript
container
    .setFlexDirection('column') // 'row' or 'column'
    .setJustifyContent('center') // 'start', 'center', 'end', 'space-between'
    .setAlignItems('center') // 'start', 'center', 'end'
    .setGap(20) // Gap between elements
    .setPadding({ top: 10, right: 20, bottom: 10, left: 20 });
```

### Adding Elements
```javascript
// Add elements to container (like appending to a div)
container.addChild(button1);
container.addChild(button2);
container.addChild(button3);
```

## StyleSystem (CSS-like Styling)

### Predefined Styles
```javascript
// Available styles: 'title', 'subtitle', 'button', 'menu-item', 'small-text', 'large-text'
const title = this.styles.createText(this, 0, 0, 'My Title', 'title');
const button = this.styles.createButton(this, 0, 0, 'Click Me', action, 'button');
```

### Custom Styles
```javascript
// Add custom style
this.styles.addStyle('my-button', {
    fontSize: '24px',
    fill: '#ff0000',
    backgroundColor: '#000000',
    padding: { x: 15, y: 8 }
});

// Use custom style
const customButton = this.styles.createButton(this, 0, 0, 'Custom', action, 'my-button');
```

### Hover Effects
```javascript
// Add hover effects (like CSS :hover)
this.styles.addHoverEffects(element, 'normal-style', 'hover-style');
```

## Complete Example with Images

```javascript
export default class MenuScene extends Phaser.Scene {
    preload() {
        this.load.image('logo', 'assets/logo.png');
        this.load.image('background', 'assets/background.jpg');
        this.load.image('play-button', 'assets/play.png');
        this.load.image('settings-button', 'assets/settings.png');
    }
    
    create() {
        this.layout = new LayoutHelper(this);
        this.styles = new StyleSystem();
        
        // Background image (like CSS background-image)
        this.styles.createBackgroundImage(this, 'background');
        
        // Main container (like <div class="main">)
        const mainContainer = new UIContainer(this);
        mainContainer.center();
        
        // Logo (like <img class="logo">)
        const logo = this.styles.createImage(this, 0, 0, 'logo', 'logo');
        logo.setOrigin(0.5);
        
        // Title (like <h1>)
        const title = this.styles.createText(this, 0, 0, 'Game Menu', 'title');
        title.setOrigin(0.5);
        
        // Button container (like <div class="buttons">)
        const buttonContainer = new UIContainer(this);
        buttonContainer
            .setFlexDirection('row') // Horizontal layout
            .setJustifyContent('center')
            .setAlignItems('center')
            .setGap(30);
        
        // Image buttons (like <button class="image-button">)
        const playButton = this.styles.createImageButton(this, 0, 0, 'play-button', 
            () => this.scene.start('GameScene'), 'button-image');
        playButton.setOrigin(0.5);
        
        const settingsButton = this.styles.createImageButton(this, 0, 0, 'settings-button', 
            () => this.scene.start('SettingsScene'), 'button-image');
        settingsButton.setOrigin(0.5);
        
        // Add to button container
        buttonContainer.addChild(playButton);
        buttonContainer.addChild(settingsButton);
        
        // Add everything to main container
        mainContainer.addChild(logo);
        mainContainer.addChild(title);
        mainContainer.addChild(buttonContainer);
    }
}
```

## Image Tips

1. **Preload images** in the `preload()` method
2. **Use descriptive keys** for your images (e.g., 'logo', 'play-button', 'background')
3. **Set origin to 0.5** for centered positioning: `image.setOrigin(0.5)`
4. **Use percentage positioning** for responsive design
5. **Create custom image styles** for consistent sizing across your game
6. **Add hover effects** to make images feel interactive
7. **Use background images** for full-screen backgrounds

## Benefits

✅ **No more manual positioning** - Use percentages and flexbox-like layouts  
✅ **Responsive design** - Automatically adapts to screen size  
✅ **CSS-like syntax** - Familiar to web developers  
✅ **Reusable styles** - Create consistent UI across scenes  
✅ **Easy maintenance** - Change layout without touching positioning code  
✅ **Image support** - Easy image positioning and styling  
✅ **Interactive images** - Hover effects and click handlers  

## Tips

1. **Start with LayoutHelper** for simple scenes
2. **Use UIContainer** for complex layouts with multiple elements
3. **Create custom styles** for consistent branding
4. **Use percentages** instead of pixel values for responsive design
5. **Test on different screen sizes** - the system handles scaling automatically
6. **Preload all images** before using them
7. **Use image styles** for consistent sizing and behavior 