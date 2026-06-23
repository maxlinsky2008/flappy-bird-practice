// main.js — this is where the game starts up.
// It tells Phaser how big the game is, how gravity works, and which
// "scene" (screen of gameplay) to run. The actual game lives in GameScene.js.

import Phaser from 'phaser'
import GameScene from './GameScene.js'

// The game's design size. We draw everything as if the screen is 400 wide
// and 600 tall (a tall, phone-shaped rectangle). Phaser then scales this to
// fit whatever screen it's actually shown on.
export const GAME_WIDTH = 400
export const GAME_HEIGHT = 600

const config = {
  type: Phaser.AUTO, // let Phaser pick WebGL or Canvas automatically
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  parent: 'game', // the <div id="game"> in index.html
  backgroundColor: '#70c5ce', // sky blue

  // Scale.FIT keeps the game's shape and resizes it to fit the screen,
  // and CENTER_BOTH centers it. This is what makes it look good on a phone.
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },

  // Arcade physics gives us simple gravity and collision detection.
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 0 }, // we turn gravity on per-object in GameScene
      debug: false, // set to true to see physics boxes while learning
    },
  },

  scene: [GameScene],
}

// Create the game. This single line boots everything.
new Phaser.Game(config)
