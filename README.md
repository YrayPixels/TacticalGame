# Tower War: Tactical Conquest

A strategic tower defense game built with Phaser 3 where players control towers, spawn units, and battle for territory control.

## Features

- **Strategic Gameplay**: Drag from your towers to enemy towers to create persistent attack connections
- **Dynamic Tower System**: Towers level up based on unit count, allowing more simultaneous connections
- **AI Opponents**: Intelligent enemy AI with defensive formations, coordinated attacks, and strategic retreats
- **Power-up System**: Strategic power-ups to enhance gameplay
- **Multiplayer Ready**: Built-in multiplayer infrastructure for future expansion
- **Mobile Optimized**: Touch-friendly controls and responsive design

## Game Scenes

1. **MainMenuScene** - Main menu with Play, Settings, and How to Play options
2. **SettingsScene** - Game settings and configuration
3. **GameScene** - Main gameplay scene with towers, units, and AI
4. **UIScene** - Game UI overlay

## How to Play

1. **Start the Game**: Click "Play Game" from the main menu
2. **Control Towers**: Click and drag from your towers (blue) to enemy towers (red) or neutral towers (yellow)
3. **Create Connections**: Each connection sends units continuously until the source tower is depleted
4. **Tower Levels**: 
   - Level 1 (1-19 units): 1 connection maximum
   - Level 2 (20-39 units): 2 connections maximum  
   - Level 3 (40+ units): 3 connections maximum
5. **Strategy**: Coordinate multiple attacks, use power-ups, and manage your tower resources

## Development

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation
```bash
npm install
```

### Running Development Server
```bash
npm run dev
```

### Building for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## Project Structure

```
src/
├── classes/          # Game object classes (Unit, etc.)
├── data/            # Level data and game configuration
├── managers/        # Game systems (Audio, Power-ups, etc.)
├── scenes/          # Phaser scenes
├── systems/         # Game systems (Particles, Visual Effects)
├── utils/           # Utility classes (UI, Layout, etc.)
└── main.js          # Game entry point
```

## Assets

- **Towers**: Individual tower images for each team
- **Units**: Sprite sheet with different unit types
- **Audio**: Background music and sound effects
- **Backgrounds**: Game backgrounds and UI elements

## Technologies Used

- **Phaser 3.80.1** - Game framework
- **Vite** - Build tool and dev server
- **ES6 Modules** - Modern JavaScript
- **CSS-like Styling** - Custom style system for UI elements

## Game Mechanics

### Tower System
- Towers spawn units over time when not actively attacking
- Unit count determines tower level and connection capacity
- Towers can be captured by sending more units than defenders

### Connection System
- Persistent connections between towers
- Continuous unit flow along connections
- Visual feedback with team-colored lines

### AI System
- Adaptive difficulty based on game state
- Defensive formations when threatened
- Coordinated attacks on weak targets
- Strategic retreat and regrouping

## Future Enhancements

- [ ] Multiplayer gameplay
- [ ] Additional power-ups and special abilities
- [ ] Campaign mode with story progression
- [ ] Custom level editor
- [ ] Achievement system
- [ ] Sound and music options

## License

MIT License - See LICENSE file for details 