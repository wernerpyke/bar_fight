import * as PIXI from 'pixi.js'
/**
 * 
 * @typedef {Object} ActionUpdates
 * @property {number} health
 * @property {number} energy
 * @property {number} actions
 * 
 */

export default class CharacterSprite extends PIXI.Container {
  constructor(texture) {
    super()

    this.scaleNormal = 2
    this.scaleUp = 2.5
    this.zIndex = 1

    this.sprite = new PIXI.Sprite(texture)
    this.sprite.anchor.set(0.5, 0.5)
    this.sprite.scale.set(this.scaleNormal, this.scaleNormal)
    this.addChild(this.sprite)

    this._animatableChanges = null
  }

  displayName(name, env) {
    const text = new PIXI.Text(name, env)
    text.anchor.set(0.5, 0)
    text.position.set(env.x, env.y)
    this.addChild(text)
  }

  popUp() {
    this.zIndex = 5
  }

  popDown() {
    this.zIndex = 1
  }

  onclick(then) {
    this.callback = then

    this.sprite.interactive = true
    this.sprite.buttonMode = true

    this.sprite.on('pointerdown', () => { 
      this.clicked = true
      this.scale.set(1.1, 1.1)
    })
    
    this.sprite.on('pointerup', () => {
      if (this.clicked) {
        this.scale.set(1,1)
        this.callback()
      }
    })
  }

  get isActive() {
    return this.zIndex === 5
  }

  /**
   * @param {ActionUpdates} changes
   */
  set animatableUpdates(changes) {
    const animate = []
    
    if (changes.health > 0) {
      animate.push({ type: CharacterSprite.ACTIONUPDATES.HEALTH_UP, value: `+${changes.health}` })
    } else if (changes.health < 0) {
      animate.push({ type: CharacterSprite.ACTIONUPDATES.HEALTH_DOWN, value: changes.health })
    }

    if (changes.energy > 0) {
      animate.push({ type: CharacterSprite.ACTIONUPDATES.ENERGY_UP, value: `+${changes.energy}` })
    } else if (changes.energy < 0) {
      animate.push({ type: CharacterSprite.ACTIONUPDATES.ENERGY_DOWN, value: changes.energy })
    }

    if (changes.actions > 0) {
      animate.push({ type: CharacterSprite.ACTIONUPDATES.ACTIONS_UP, value: `+${changes.actions}` })
    } else if (changes.actions < 0) {
      animate.push({ type: CharacterSprite.ACTIONUPDATES.ACTIONS_DOWN, value: changes.actions })
    }

    if (animate.length > 0) {
      this._animatableChanges = animate
    }
  }

  get animatableUpdates() {
    const changes = this._animatableChanges
    this._animatableChanges = null
    return changes
  }
}
CharacterSprite.ACTIONUPDATES = {
  HEALTH_UP: 'health_up',
  HEALTH_DOWN: 'health_down',
  ENERGY_UP: 'energy_up',
  ENERGY_DOWN: 'energy_down',
  ACTIONS_UP: 'actions_up',
  ACTIONS_DOWN: 'actions_down'
}