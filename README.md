# Brick Breaker Game

A classic brick breaker game built with React + Vite + TypeScript, featuring 100 progressively challenging levels. You have to use a ball that bounces off a little platform to break bricks. You can move the little platform to where you want it. There are 100 different levels starting from easy and going to extreme.

## Features

- **100 Levels**: Progressive difficulty from easy to extreme
- **Power-ups**: Multi-ball, wider paddle, slower ball, extra life, and more
- **Level Patterns**: 10 different brick patterns (checkerboard, pyramid, diamond, etc.)
- **Persistence**: Game progress saved in IndexedDB, settings in localStorage
- **Sound Effects**: Procedurally generated using Web Audio API
- **Responsive Controls**: Keyboard (arrow keys) and mouse support
- **Level Selection**: Unlock and replay any level
- **Settings**: Customizable audio, difficulty, and theme

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **IndexedDB** (via idb) - Game progress storage
- **Canvas API** - Game rendering
- **Web Audio API** - Sound effects

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Visit `http://localhost:5173` to play the game.

### Build for Production

```bash
npm run build
```

The built files will be in the `dist` folder, ready for static hosting.

### Preview Production Build

```bash
npm run preview
```

## How to Play

1. **Start Game**: Click "New Game" or "Continue" from the main menu
2. **Controls**:
   - **Arrow Keys**: Move paddle left/right
   - **Mouse**: Move paddle to cursor position
   - **Space**: Launch ball
   - **Escape**: Pause game
3. **Objective**: Break all bricks to complete the level
4. **Lives**: You have 3 lives. Don't let the ball fall off the bottom!
5. **Power-ups**: Catch falling power-ups to gain advantages

## Power-ups

- 🔵 **Multi-ball**: Spawns additional balls
- 🟢 **Wider Paddle**: Increases paddle width
- 🟠 **Slower Ball**: Reduces ball speed
- 🔴 **Extra Life**: Grants an additional life
- 🟣 **Laser**: (Future feature)
- 🔷 **Sticky Paddle**: (Future feature)

## Level Progression

- **Levels 1-25**: Easy - 3-6 rows, 8-10 columns
- **Levels 26-50**: Medium - 6-9 rows, 10-12 columns
- **Levels 51-75**: Hard - 9-12 rows, 12-14 columns
- **Levels 76-100**: Extreme - 12-15 rows, 14 columns

## Project Structure

```
src/
├── components/       # React components
│   ├── Game/        # Game canvas and UI
│   ├── Menu/        # Menus (main, level select, pause)
│   └── Settings/    # Settings menu
├── hooks/           # Custom React hooks
├── services/        # Business logic
│   ├── audio/       # Sound manager
│   ├── levels/      # Level generator
│   └── storage/     # Storage (IndexedDB, localStorage)
├── types/           # TypeScript types
├── utils/           # Utilities (physics, collision)
└── styles/          # CSS files
```

## License

MIT

## Deployment

This game can be deployed to any static hosting service:

- **GitHub Pages**: `npm run build` and deploy the `dist` folder
- **Netlify**: Connect your repo and build with `npm run build`
- **Vercel**: Connect your repo and deploy
- **AWS S3**: Upload the `dist` folder contents

## Future Enhancements

- Leaderboards
- Daily challenges
- Custom level editor
- Particle effects
- More power-up types
- Boss levels
- Achievement system
- Multiplayer mode 
