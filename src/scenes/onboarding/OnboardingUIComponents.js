import Phaser from 'phaser';
import StyleSystem from '../../utils/StyleSystem.js';

export default class OnboardingUIComponents {
  constructor(scene) {
    this.scene = scene;
    this.styles = new StyleSystem();
  }

  createButton(text, action, color = 0x4caf50) {
    const buttonContainer = this.scene.add.container(0, 0);

    // Responsive button sizing
    const buttonWidth = Math.max(
      120,
      Math.min(160, this.scene.scale.width * 0.15)
    );
    const buttonHeight = Math.max(
      40,
      Math.min(50, this.scene.scale.height * 0.06)
    );

    const buttonBg = this.scene.add.graphics();
    buttonBg.fillStyle(color, 1);
    buttonBg.fillRoundedRect(
      -buttonWidth / 2,
      -buttonHeight / 2,
      buttonWidth,
      buttonHeight,
      15
    );
    buttonBg.lineStyle(3, 0xffffff, 1);
    buttonBg.strokeRoundedRect(
      -buttonWidth / 2,
      -buttonHeight / 2,
      buttonWidth,
      buttonHeight,
      15
    );

    const buttonText = this.scene.add.text(0, 0, text, {
      fontSize: this.getResponsiveFontSize("18px"),
      fill: "#ffffff",
      stroke: "#000000",
      strokeThickness: 2,
      fontFamily: "Xirod",
      fontWeight: "bold",
    });
    buttonText.setOrigin(0.5);
    buttonText.setName("buttonText");

    buttonContainer.add([buttonBg, buttonText]);
    buttonContainer.setSize(buttonWidth, buttonHeight);
    buttonContainer.setInteractive();

    // Responsive hover effects
    buttonContainer.on("pointerover", () => buttonContainer.setScale(1.05));
    buttonContainer.on("pointerout", () => buttonContainer.setScale(1));
    buttonContainer.on("pointerdown", () => {
      buttonContainer.setScale(0.95);
      if (this.scene.audio) {
        this.scene.audio.playSFX("sfx_button_click");
      }
    });
    buttonContainer.on("pointerup", () => {
      buttonContainer.setScale(1.05);
      action();
    });

    return buttonContainer;
  }

  createInputField(placeholder, onChange) {
    const inputContainer = this.scene.add.container(0, 0);

    // Responsive input sizing
    const inputWidth = Math.max(
      250,
      Math.min(300, this.scene.scale.width * 0.25)
    );
    const inputHeight = Math.max(
      40,
      Math.min(50, this.scene.scale.height * 0.06)
    );

    const inputBg = this.scene.add.graphics();
    inputBg.fillStyle(0x333333, 1);
    inputBg.fillRoundedRect(
      -inputWidth / 2,
      -inputHeight / 2,
      inputWidth,
      inputHeight,
      15
    );
    inputBg.lineStyle(3, 0x4caf50, 1);
    inputBg.strokeRoundedRect(
      -inputWidth / 2,
      -inputHeight / 2,
      inputWidth,
      inputHeight,
      15
    );

    const inputText = this.scene.add.text(
      -inputWidth / 2 + 10,
      0,
      placeholder,
      {
        fontSize: this.getResponsiveFontSize("18px"),
        fill: "#cccccc",
        fontFamily: "Xirod",
      }
    );
    inputText.setOrigin(0, 0.5);
    inputText.setName("inputText");

    inputContainer.add([inputBg, inputText]);
    inputContainer.setSize(inputWidth, inputHeight);
    inputContainer.setInteractive();

    inputContainer.on("pointerdown", () => {
      this.showTextInput(placeholder, onChange, inputWidth, inputHeight);
    });

    return inputContainer;
  }

  createFactionButton(faction, index) {
    const buttonContainer = this.scene.add.container(0, 0);

    // Responsive faction button sizing based on screen size
    const screenWidth = this.scene.scale.width;
    let buttonWidth, buttonHeight, fontSize;

    if (screenWidth < 480) {
      // Very small mobile
      buttonWidth = 120;
      buttonHeight = 40;
      fontSize = "12px";
    } else if (screenWidth < 768) {
      // Mobile
      buttonWidth = 140;
      buttonHeight = 45;
      fontSize = "14px";
    } else if (screenWidth < 1024) {
      // Tablet
      buttonWidth = 160;
      buttonHeight = 50;
      fontSize = "16px";
    } else {
      // Desktop
      buttonWidth = 180;
      buttonHeight = 55;
      fontSize = "18px";
    }

    const buttonBg = this.scene.add.graphics();
    buttonBg.fillStyle(
      Phaser.Display.Color.ValueToColor(faction.color).color,
      1
    );
    buttonBg.fillRoundedRect(
      -buttonWidth / 2,
      -buttonHeight / 2,
      buttonWidth,
      buttonHeight,
      12
    );
    buttonBg.lineStyle(2, 0xffffff, 1);
    buttonBg.strokeRoundedRect(
      -buttonWidth / 2,
      -buttonHeight / 2,
      buttonWidth,
      buttonHeight,
      12
    );

    const buttonText = this.scene.add.text(0, 0, faction.name, {
      fontSize: this.getResponsiveFontSize(fontSize),
      fill: "#ffffff",
      stroke: "#000000",
      strokeThickness: 1.5,
      fontFamily: "Xirod",
      fontWeight: "bold",
    });
    buttonText.setOrigin(0.5);

    buttonContainer.add([buttonBg, buttonText]);
    buttonContainer.setSize(buttonWidth, buttonHeight);
    buttonContainer.setInteractive();

    buttonContainer.on("pointerover", () => buttonContainer.setScale(1.05));
    buttonContainer.on("pointerout", () => buttonContainer.setScale(1));
    buttonContainer.on("pointerdown", () => {
      this.scene.selectFaction(faction.id);
      buttonContainer.setScale(0.95);
    });

    return buttonContainer;
  }

  // Responsive resize method
  resize() {
    console.log("🔄 Resizing OnboardingUIComponents...");

    // Get current scale factors
    const scaleX = this.scene.scale.width / 1920;
    const scaleY = this.scene.scale.height / 1080;
    const scale = Math.min(scaleX, scaleY);

    console.log(
      `✅ OnboardingUIComponents resized (scale: ${scale.toFixed(2)})`
    );
  }

  // Get responsive scale factor
  getScale() {
    const scaleX = this.scene.scale.width / 1920;
    const scaleY = this.scene.scale.height / 1080;
    return Math.min(scaleX, scaleY);
  }

  createColorButton(currentColor, onChange) {
    const buttonContainer = this.scene.add.container(0, 0);

    // Responsive color button sizing
    const buttonSize = Math.max(
      40,
      Math.min(50, this.scene.scale.width * 0.04)
    );

    const buttonBg = this.scene.add.graphics();
    buttonBg.fillStyle(
      Phaser.Display.Color.ValueToColor(currentColor).color,
      1
    );
    buttonBg.fillCircle(0, 0, buttonSize / 2);
    buttonBg.lineStyle(3, 0xffffff, 1);
    buttonBg.strokeCircle(0, 0, buttonSize / 2);

    buttonContainer.add(buttonBg);
    buttonContainer.setSize(buttonSize, buttonSize);
    buttonContainer.setInteractive();

    buttonContainer.on("pointerdown", () => {
      this.showColorPicker(currentColor, onChange);
    });

    return buttonContainer;
  }

  showTextInput(placeholder, onChange, width, height) {
    const input = document.createElement("input");
    input.type = "text";
    input.placeholder = placeholder;

    // Responsive input styling
    const fontSize = Math.max(14, Math.min(18, window.innerWidth * 0.015));

    input.setAttribute("data-onboarding-input", "true");
    input.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: ${width}px;
            height: ${height}px;
            font-size: ${fontSize}px;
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

    let isRemoved = false;

    const removeInput = () => {
      if (!isRemoved && input.parentNode) {
        isRemoved = true;
        document.body.removeChild(input);
      }
    };

    input.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        const value = input.value.trim();
        if (value) {
          onChange(value);
          this.scene.updateInputDisplay();
        }
        removeInput();
      }
    });

    input.addEventListener("blur", () => {
      removeInput();
    });
  }

  showColorPicker(currentColor, onChange) {
    const colors = [
      "#FF0000",
      "#00FF00",
      "#0000FF",
      "#FFFF00",
      "#FF00FF",
      "#00FFFF",
      "#FFA500",
      "#800080",
    ];

    const pickerContainer = this.scene.add.container(0, 0);
    pickerContainer.setDepth(100);

    // Responsive color picker sizing
    const pickerWidth = Math.max(
      300,
      Math.min(400, this.scene.scale.width * 0.35)
    );
    const pickerHeight = Math.max(
      200,
      Math.min(300, this.scene.scale.height * 0.25)
    );

    const pickerBg = this.scene.add.graphics();
    pickerBg.fillStyle(0x333333, 0.95);
    pickerBg.fillRoundedRect(
      -pickerWidth / 2,
      -pickerHeight / 2,
      pickerWidth,
      pickerHeight,
      20
    );
    pickerBg.lineStyle(3, 0x4caf50, 1);
    pickerBg.strokeRoundedRect(
      -pickerWidth / 2,
      -pickerHeight / 2,
      pickerWidth,
      pickerHeight,
      20
    );

    const pickerTitle = this.scene.add.text(
      0,
      -pickerHeight / 2 + 30,
      "Choose Color",
      {
        fontSize: this.getResponsiveFontSize("24px"),
        fill: "#ffffff",
        fontFamily: "Xirod",
        fontWeight: "bold",
      }
    );
    pickerTitle.setOrigin(0.5);

    pickerContainer.add([pickerBg, pickerTitle]);

    // Responsive color button layout
    const buttonSize = Math.max(
      25,
      Math.min(30, Math.min(pickerWidth, pickerHeight) * 0.1)
    );
    const gap = buttonSize * 2;
    const cols = Math.floor(pickerWidth / gap);

    colors.forEach((color, index) => {
      const colorButton = this.scene.add.graphics();
      colorButton.fillStyle(Phaser.Display.Color.ValueToColor(color).color, 1);
      colorButton.fillCircle(0, 0, buttonSize);
      colorButton.lineStyle(3, 0xffffff, 1);
      colorButton.strokeCircle(0, 0, buttonSize);

      const col = index % cols;
      const row = Math.floor(index / cols);
      const x = -pickerWidth / 2 + gap + col * gap;
      const y = -pickerHeight / 2 + 80 + row * gap;
      colorButton.setPosition(x, y);

      colorButton.setInteractive();
      colorButton.on("pointerdown", () => {
        onChange(color);
        pickerContainer.destroy();
      });

      pickerContainer.add(colorButton);
    });

    this.scene.stepContainer.add(pickerContainer);
  }

  getResponsiveFontSize(baseSize) {
    const base = parseInt(baseSize);
    const scale = this.scene.scale.width / 1920;
    const responsiveSize = Math.max(12, Math.floor(base * scale));
    return `${responsiveSize}px`;
  }

  destroy() {
    // Clean up any remaining HTML elements
    const inputs = document.querySelectorAll("input[data-onboarding-input]");
    inputs.forEach((input) => {
      if (input.parentNode) {
        input.parentNode.removeChild(input);
      }
    });
  }
}
