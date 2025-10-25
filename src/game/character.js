import * as log from '../log'
import Stats from './characters/stats'
import Engine from '../engine/engine'
import { localeText } from './locale'

/**
 * @typedef {import('./effect').default} Effect
 * @typedef {import('./card').default} Card
 * 
 */

const TEXT = localeText()

export default class Character {
  constructor(id, displayName, spriteName, type, stats, isPlayer) {
    this.id = id
    this._displayName = displayName
    this.spriteName = spriteName
    this.type = type
    this.stats = stats
    this.isPlayer = isPlayer

    this._effects = []
    this.effectsDidChange = false

    this.levelUp = {
      restoreHealth: false,
      boostHealth: 1
    }

    /**
     * @typedef {Object} ActionUpdates
     * @property {number} health
     * @property {number} energy
     * @property {number} actions
     */
    this.actionUpdates = { health: 0, energy: 0, actions: 0 }

    /** @type {[Card]} */
    this.cards = []
  }

  setLevel(level) {
    this.level = level

    let levelHealth = this._calculateLevelHealth(level)

    if(!this.health) {
      this.health = {
        current: levelHealth,
        max: levelHealth
      }
    } else if (this.isPlayer) {
      if (this.levelUp.boostHealth !== 1) {
        // Apply the health boost earned through rewards
        const boostedHealth = Math.round(levelHealth * this.levelUp.boostHealth)
        log.debug(`Character.setLevel() boost health by ${this.levelUp.boostHealth} from ${levelHealth} to ${boostedHealth}`)
        levelHealth = boostedHealth
        if (this.health.current === this.health.max) {
          // If the player's health is being boosted and current=max 
          // then boost both
          this.health.current = levelHealth
        }
      }

      // current health is carried over by the player between matches 
      // i.e. health.current does not reset for the player
      this.health.max = levelHealth

      // unless the 'Rest' reward was selected
      if (this.levelUp.restoreHealth) {
        this.health.current = levelHealth
        this.levelUp.restoreHealth = false
      }
    } else {
      log.error('Character.setLevel() non-player character with existing health - this should not happen')
      this.health = {
        current: levelHealth,
        max: levelHealth
      }
    }

    const levelEnergy = this._calculateLevelEnergy(level)    
    this.energy = {
      current: levelEnergy,
      max: levelEnergy
    }

    this.actionsInTurn = this.stats.actionsInTurn[(level - 1)]
  }

  turnStarted() {
    if (this.actionsInNextTurn) {
      // character had a buff/debuff applied in the previous turn
      this.actionsRemainingInTurn = this.actionsInNextTurn
      this.actionsInNextTurn = null
    } else {
      this.actionsRemainingInTurn = this.actionsInTurn
    }
  }

  resetChangesInAction() {
    // log.debug(`Character.resetChangesThisTurn(${this.spriteName}) changesThisTurn:${JSON.stringify(this.changesThisTurn)}`)
    this.actionUpdates = { health: 0, energy: 0, actions: 0 }
  }

  turnEnded() {
    this.actionsRemainingInTurn = 0
  }

  /** 
   * @param {import(./card).default} card
   */
  canPlayCard(card) {
    return this.energy.current >= card.cost
  }

  /**
   * @param {number} by
   */
  incrementHealth(by) {
    for(let effect of this.effects) {
      if (effect.affectHealthReceived) {
        by = effect.affectHealthReceived(by)
        this.effectsDidChange = true
      }
    }

    if (by > 0) {
      this.actionUpdates.health += by
      this.health.current += by
      if (this.health.current > this.health.max) { this.health.current = this.health.max }
    }
  }

  /**
   * @param {number} by
   */
  incrementEnergy(by) {
    this.actionUpdates.energy += by
    this.energy.current += by
    if (this.energy.current > this.energy.max) { this.energy.current = this.energy.max }
  }

  /**
   * @param {number} by
   */
  decrementHealth(by) {
    let damage = by
    for(let effect of this.effects) {
      if (effect.affectsDamageReceived) {
        damage = effect.affectDamageReceived(damage)
        this.effectsDidChange = true
      }
    }
    if (damage > 0) {
      this.actionUpdates.health -= damage
      this.health.current -= damage
      if (this.health.current < 0) { this.health.current = 0 }
    }
  }

  /**
   * @param {number} by
   * @param {boolean} silent if false changes are recorded for display on the board
   */
  decrementEnergy(by, silent = false) {
    if (!silent) {
      this.actionUpdates.energy -= by
    }
    this.energy.current -= by
    if (this.energy.current < 0) { this.energy.current = 0 }
  }

  /**
   * @param {number} by
   */
  decrementActions(by) {
    this.actionUpdates.actions -= by
    this.actionsRemainingInTurn -= by
    if (this.actionsRemainingInTurn <= 0) { this.actionsRemainingInTurn = 0 } 
  }

  /**
   * @param {number} by
   */
  incrementActions(by) {
    this.actionUpdates.actions += by
    this.actionsRemainingInTurn += by
  }

  /**
   * @param {number} by
   */
  decrementActionsInNextTurn(by) {
    this.actionUpdates.actions -= by // TODO - not really ideal?

    if (this.actionsInNextTurn) {
      this.actionsInNextTurn -= by
    } else {
      this.actionsInNextTurn = (this.actionsInTurn - by)
    }
    if (this.actionsInNextTurn <= 0) { this.actionsInNextTurn = 1 } 
  }

  /**
   * @param {number} by
   */
  incrementActionsInNextTurn(by) {
    this.actionUpdates.actions += by // TODO - not really ideal?
    
    if (this.actionsInNextTurn) {
      this.actionsInNextTurn += by
    } else {
      this.actionsInNextTurn = this.actionsInTurn + by
    }
  }

  /**
   * @param {Effect} effect 
   */
  addEffect(effect) {
    for(let existing of this._effects) {
      if (existing.type === effect.type) {
        log.debug(`Character.addEffect() stacking effect:${effect.type}`)
        existing.stack(effect)
        this.effectsDidChange = true
        return
      }
    }

    log.debug(`Character.addEffect() adding effect:${effect.type}`)
    this._effects.push(effect)
    this.effectsDidChange = true
  }

  /**
   * @param {Effect} effect 
   */
  removeEffect(effect) {
    for(let i = 0; i < this._effects.length; i++) {
      if (this._effects[i].type === effect.type) {
        this._effects.splice(i, 1)
        return
      }
    }
    this.effectsDidChange = true
  }

  clearEffects() {
    this._effects = []
  }

  applyEffectsToDamageDealt(damage) {
    for(let effect of this.effects) {
      if (effect.affectsDamageDealt) {
        damage = effect.affectDamageDealt(damage, this)
        this.effectsDidChange = true
      }
    }
    return damage
  }

  /** @param {Card} card */
  removeCard(card) {
    for(let i = 0; i < this.cards.length; i++) {
      if (this.cards[i].isCard(card)) {
        this.cards.splice(i, 1)
        return
      }
    }
    log.error(`Character.removeCard() could not find ${card.title} ${card.level}`)
  }

  /** @param {Card} card */
  addCard(card) {
    this.cards.push(card)
  }

  get displayName() {
    return this._displayName
  }

  get isDead() {
    return this.health.current <= 0
  }

  /** @returns {[Effect]} */
  get effects() {
    return this._effects
  }

  /** @returns {[string]} */
  get quips() {
    return TEXT.characters.quips
  }

  get victoryQuip() {
    const quips = this.quips
    return quips[Engine.random(0, (quips.length - 1))]
  }

  get addableCards() {
    return []
  }

  get energyIsEmpty() {
    return this.energy.current === 0
  }

  get healthIsLow() {
    return this.health.current <= (this.health.max / 2.5) // TODO - make this more intelligent
  }

  get healthIsAtMax() {
    return this.health.current === this.health.max
  }

  get isBoss() {
    return false
  }

  _calculateLevelHealth(level) {
    const index = level - 1
    let health = this.stats.health[index]
    if (!this.isPlayer && !this.isBoss) {
      health = Math.round(health * Stats.opponentHealthModifier[index])
    }
    return health
  }

  _calculateLevelEnergy(level) {
    const index = level - 1
    let energy = this.stats.energy[index]
    if (!this.isPlayer && !this.isBoss) {
      energy = Math.round(energy * Stats.opponentEnergyModifier[index])
    }
    return energy
  }
}
Character.TYPE = {
  FIGHTER: 'fighter',
  TANK: 'tank',
  BUFFER: 'buffer',
  HEALER: 'healer',
  SAPPER: 'sapper'
}