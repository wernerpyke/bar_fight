import Card from '../card'
import { levelValue } from '../card'
import IncrementalHealEffect from '../effects/incremental-heal'

/**
 * @typedef {import('../character').default} Character
 */

export class Rest extends Card {
  constructor() {
    super('Rest', Card.TYPE.HEAL, 3)
  }

  setToLevel(level) {
    super.setToLevel(level)
    this.heal = levelValue(level, 6, 8, 12)
  }

  /**
   * @param {Character} player 
   * @param {Character} opponent 
   */
  playOnto(player, opponent) {
    player.incrementHealth(this.heal)
    super.playOnto(player, opponent)
  }

  get description() {
    return `Heal for ${this.heal}.`
  }
}

export class Snooze extends Card {
  constructor() {
    super('Snooze', Card.TYPE.HEAL, 3)
  }

  setToLevel(level) {
    super.setToLevel(level)
    this.loseActions = levelValue(level, 1, 1, 2)
    this.heal = levelValue(level, 6, 10, 16)
  }

  /**
   * @param {Character} player 
   * @param {Character} opponent 
   */
  playOnto(player, opponent) {
    player.incrementHealth(this.heal)
    player.decrementActions(this.loseActions)
    super.playOnto(player, opponent)
  }

  get description() {
    if (this.loseActions > 1) {
      return `Heal for ${this.heal} but lose ${this.loseActions} actions this turn.`
    } else {
      return `Heal for ${this.heal} but lose 1 action this turn.`
    }
  }
}

export class Meditate extends Card {
  constructor() {
    super('Meditate', Card.TYPE.HEAL, 3)
  }

  setToLevel(level) {
    super.setToLevel(level)
    this.heal = levelValue(level, 50, 70, 80)
  }

  /**
   * @param {Character} player 
   * @param {Character} opponent 
   */
  playOnto(player, opponent) {
    const heal = Math.round(player.energy.current * this.heal / 100)
    player.incrementHealth(heal)
    super.playOnto(player, opponent)
  }

  get description() {
    return `Heal for ${this.heal}% of your current energy.`
  }
}

export class Blossom extends Card {
  constructor() {
    super('Blossom', Card.TYPE.HEAL, 4)
  }

  setToLevel(level) {
    super.setToLevel(level)
    this.heal = levelValue(level, 6, 8, 12)
    this.incrementalHeal = levelValue(level, 1, 2, 3)
  }

  /**
   * @param {Character} player 
   * @param {Character} opponent 
   */
  playOnto(player, opponent) {
    super.playOnto(player, opponent)
    player.incrementHealth(this.heal)
    player.addEffect(new IncrementalHealEffect(this.incrementalHeal))
  }

  get description() {
    return `Heal for ${this.heal} and an additional ${this.incrementalHeal} for each subsequent card played this turn.`
  }
}