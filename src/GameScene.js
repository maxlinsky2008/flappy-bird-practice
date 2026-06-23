// GameScene.js — all the game logic lives here.
// A "Scene" in Phaser is one screen of the game. This single scene handles
// the start screen, the playing state, and the game-over state.

import Phaser from 'phaser'
import { GAME_WIDTH, GAME_HEIGHT } from './main.js'

// ---------------------------------------------------------------------------
// DIFFICULTY SETTINGS — change these numbers to change how the game feels.
// This is the fun part to experiment with! Bigger/smaller values do this:
// ---------------------------------------------------------------------------
const GRAVITY = 1200 // how hard the bird falls (bigger = falls faster)
const FLAP_STRENGTH = 380 // how strong each tap pushes the bird up
const PIPE_SPEED = 180 // how fast pipes move left (bigger = harder)
const PIPE_GAP = 160 // size of the gap to fly through (smaller = harder)
const PIPE_SPACING = 1500 // milliseconds between new pipes (smaller = harder)
const PIPE_WIDTH = 60 // how wide each pipe is
const GROUND_HEIGHT = 60 // height of the ground strip at the bottom
const BIRD_RADIUS = 14 // size of the bird
// ---------------------------------------------------------------------------

export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene')
  }

  create() {
    // Game state: 'ready' (waiting to start), 'playing', or 'over'.
    this.state = 'ready'
    this.score = 0
    this.best = Number(localStorage.getItem('flappyBest') || 0)

    // --- Build simple shape "textures" so physics objects have something to show ---
    this.makeTextures()

    // --- Ground (a strip along the bottom the bird can crash into) ---
    const groundY = GAME_HEIGHT - GROUND_HEIGHT
    this.add
      .rectangle(0, groundY, GAME_WIDTH, GROUND_HEIGHT, 0xded895)
      .setOrigin(0, 0)
    this.add
      .rectangle(0, groundY, GAME_WIDTH, 6, 0x9bb648)
      .setOrigin(0, 0) // a small darker line on top of the ground
    // Invisible physics body for the ground so the bird collides with it.
    this.ground = this.physics.add.staticImage(
      GAME_WIDTH / 2,
      groundY + GROUND_HEIGHT / 2,
      'pixel'
    )
    this.ground.setDisplaySize(GAME_WIDTH, GROUND_HEIGHT).refreshBody()
    this.ground.setVisible(false)

    // --- Clouds (drift slowly across the sky for a bit of life) ---
    this.createClouds()

    // --- The bird ---
    this.bird = this.physics.add.image(GAME_WIDTH * 0.3, GAME_HEIGHT / 2, 'bird')
    this.bird.setCircle(BIRD_RADIUS) // round collision shape
    this.bird.body.allowGravity = false // no falling until the game starts

    // --- A group to hold all pipe pieces ---
    this.pipes = this.physics.add.group()

    // --- Collisions: hitting a pipe or the ground ends the game ---
    this.physics.add.collider(this.bird, this.ground, () => this.gameOver())
    this.physics.add.overlap(this.bird, this.pipes, () => this.gameOver())

    // --- Score text (top center) ---
    this.scoreText = this.add
      .text(GAME_WIDTH / 2, 60, '0', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '48px',
        color: '#ffffff',
        stroke: '#000000',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setDepth(10)

    // --- Message text (e.g. "Tap to start" / "Game Over") ---
    this.messageText = this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 40, 'Tap to start', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '28px',
        color: '#ffffff',
        stroke: '#000000',
        strokeThickness: 5,
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(10)

    // --- Input: tap/click anywhere, or press SPACE, to flap ---
    this.input.on('pointerdown', () => this.handleInput())
    this.input.keyboard.on('keydown-SPACE', () => this.handleInput())

    // Pipe spawn timer is created when the game starts (in startGame()).
    this.pipeTimer = null
  }

  // Draw tiny 1x1 and shaped textures we can reuse for the bird and pipes.
  makeTextures() {
    // A single white pixel — handy for stretching into rectangles (ground/pipes).
    if (!this.textures.exists('pixel')) {
      const g = this.add.graphics()
      g.fillStyle(0xffffff, 1)
      g.fillRect(0, 0, 1, 1)
      g.generateTexture('pixel', 1, 1)
      g.destroy()
    }

    // A green pipe texture (a rounded-ish rectangle).
    if (!this.textures.exists('pipe')) {
      const g = this.add.graphics()
      g.fillStyle(0x5ab33e, 1)
      g.fillRect(0, 0, PIPE_WIDTH, GAME_HEIGHT)
      g.fillStyle(0x3f8a2b, 1) // darker edge for a little depth
      g.fillRect(PIPE_WIDTH - 8, 0, 8, GAME_HEIGHT)
      g.generateTexture('pipe', PIPE_WIDTH, GAME_HEIGHT)
      g.destroy()
    }

    // A fluffy white cloud — a few overlapping circles plus a flat bottom.
    if (!this.textures.exists('cloud')) {
      const w = 100
      const h = 50
      const g = this.add.graphics()
      g.fillStyle(0xffffff, 1)
      g.fillRect(14, 30, 72, 18) // flat base
      g.fillCircle(30, 32, 18) // left puff
      g.fillCircle(54, 24, 24) // big middle puff
      g.fillCircle(76, 32, 16) // right puff
      g.generateTexture('cloud', w, h)
      g.destroy()
    }

    // The bird: a yellow circle with a small eye.
    if (!this.textures.exists('bird')) {
      const d = BIRD_RADIUS * 2
      const g = this.add.graphics()
      g.fillStyle(0xffd400, 1)
      g.fillCircle(BIRD_RADIUS, BIRD_RADIUS, BIRD_RADIUS)
      g.fillStyle(0xffffff, 1)
      g.fillCircle(BIRD_RADIUS + 4, BIRD_RADIUS - 4, 4) // eye white
      g.fillStyle(0x000000, 1)
      g.fillCircle(BIRD_RADIUS + 5, BIRD_RADIUS - 4, 2) // pupil
      g.generateTexture('bird', d, d)
      g.destroy()
    }
  }

  // Scatter a handful of clouds across the upper sky. Each gets a slightly
  // different size and drift speed so they don't look like clones.
  createClouds() {
    this.clouds = []
    const count = 4
    for (let i = 0; i < count; i++) {
      const x = Phaser.Math.Between(0, GAME_WIDTH)
      const y = Phaser.Math.Between(40, GAME_HEIGHT * 0.45)
      const cloud = this.add
        .image(x, y, 'cloud')
        .setDepth(-1) // behind pipes and the bird
        .setAlpha(0.9)
      cloud.setScale(Phaser.Math.FloatBetween(0.6, 1.2))
      // Pixels per second this cloud drifts to the left.
      cloud.driftSpeed = Phaser.Math.Between(8, 20)
      this.clouds.push(cloud)
    }
  }

  // Move clouds left every frame, wrapping them back to the right when they
  // slide off the left edge. delta is the milliseconds since the last frame.
  updateClouds(delta) {
    if (!this.clouds) return
    for (const cloud of this.clouds) {
      cloud.x -= cloud.driftSpeed * (delta / 1000)
      if (cloud.x < -cloud.displayWidth / 2) {
        cloud.x = GAME_WIDTH + cloud.displayWidth / 2
        cloud.y = Phaser.Math.Between(40, GAME_HEIGHT * 0.45)
      }
    }
  }

  // Called on every tap/click/space press. What it does depends on the state.
  handleInput() {
    if (this.state === 'ready') {
      this.startGame()
      this.flap()
    } else if (this.state === 'playing') {
      this.flap()
    } else if (this.state === 'over') {
      this.scene.restart() // start a fresh game
    }
  }

  startGame() {
    this.state = 'playing'
    this.messageText.setVisible(false)
    this.bird.body.allowGravity = true
    this.bird.body.setGravityY(GRAVITY)

    // Start spawning pipes on a repeating timer.
    this.pipeTimer = this.time.addEvent({
      delay: PIPE_SPACING,
      callback: this.spawnPipes,
      callbackScope: this,
      loop: true,
    })
    this.spawnPipes() // spawn the first pair right away
  }

  // Push the bird upward.
  flap() {
    this.bird.setVelocityY(-FLAP_STRENGTH)
  }

  // Create one pair of pipes (top + bottom) with a gap in the middle.
  spawnPipes() {
    const minTop = 60
    const maxTop = GAME_HEIGHT - GROUND_HEIGHT - PIPE_GAP - 60
    const gapTop = Phaser.Math.Between(minTop, maxTop) // random gap position
    const x = GAME_WIDTH + PIPE_WIDTH

    // Top pipe: hangs down from the top, ending at gapTop.
    const top = this.pipes.create(x, gapTop, 'pipe').setOrigin(0.5, 1)
    // Bottom pipe: starts at gapTop + PIPE_GAP and goes down.
    const bottom = this.pipes
      .create(x, gapTop + PIPE_GAP, 'pipe')
      .setOrigin(0.5, 0)

    for (const pipe of [top, bottom]) {
      pipe.body.allowGravity = false
      pipe.body.setVelocityX(-PIPE_SPEED)
      pipe.body.setImmovable(true)
    }

    // Mark the top pipe as the one we score when the bird passes it.
    top.scored = false
  }

  update(_time, delta) {
    // Clouds drift in every state (ready / playing / over).
    this.updateClouds(delta)

    if (this.state !== 'playing') return

    // Tilt the bird based on whether it's rising or falling (a nice touch).
    const vy = this.bird.body.velocity.y
    this.bird.angle = Phaser.Math.Clamp(vy / 12, -25, 90)

    // Ceiling: don't let the bird fly off the top.
    if (this.bird.y < 0) {
      this.bird.y = 0
      this.bird.setVelocityY(0)
    }

    // Score + cleanup: check each pipe.
    this.pipes.getChildren().forEach((pipe) => {
      // Award a point once the bird passes a scoring pipe.
      if (pipe.scored === false && pipe.x + PIPE_WIDTH / 2 < this.bird.x) {
        pipe.scored = true
        this.addScore()
      }
      // Remove pipes once they've gone off the left edge.
      if (pipe.x < -PIPE_WIDTH) {
        pipe.destroy()
      }
    })
  }

  addScore() {
    this.score += 1
    this.scoreText.setText(String(this.score))
  }

  gameOver() {
    if (this.state === 'over') return // only run once
    this.state = 'over'

    // Stop spawning and freeze all pipes.
    if (this.pipeTimer) this.pipeTimer.remove()
    this.pipes.setVelocityX(0)

    // Save best score.
    if (this.score > this.best) {
      this.best = this.score
      localStorage.setItem('flappyBest', String(this.best))
    }

    // Let the bird drop and stop responding (it landed/crashed).
    this.bird.setVelocityX(0)

    // Show the game-over message.
    this.messageText
      .setText(`Game Over\nScore: ${this.score}   Best: ${this.best}\n\nTap to play again`)
      .setVisible(true)
  }
}
