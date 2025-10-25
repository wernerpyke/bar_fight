import Card from '../card'
import { levelValue } from '../card'
import ShieldEffect from '../effects/shield'
import WindUpEffect from '../effects/wind-up'
import BoostHealEffect from '../effects/boost-heal'
import GhostEffect from '../effects/ghost'

/**
 * @typedef {import('../character').default} Character
 */

export class Shield extends Card {
  constructor() {
    super('Shield', Card.TYPE.BUFF, 4)
  }

  setToLevel(level) {
    super.setToLevel(level)
    this.shield = levelValue(level, 5, 10, 15) // equals Attack.Kick
  }

  /**
   * @param {Character} player 
   * @param {Character} opponent 
   */
  playOnto(player, opponent) {
    super.playOnto(player, opponent)
    player.addEffect(new ShieldEffect(this.shield))
  }

  get description() {
    return `Block the next ${this.shield} damage points.`
  }
}

export class Study extends Card {
  constructor() {
    super('Study', Card.TYPE.BUFF, 5)
  }

  setToLevel(level) { 
    super.setToLevel(level)
    this.percentage = levelValue(level, 80, 90, 100)
  }

  /**
   * @param {Character} player 
   * @param {Character} opponent 
   */
  playOnto(player, opponent) { // eslint-disable-line no-unused-vars
    // Important do not call super.playOnto(player, opponent)
    this.usage.playCount++

    const restoreTo = Math.round(player.energy.max * (this.percentage / 100))
    let restore = restoreTo - player.energy.current
    if (restore > 0) {
      player.incrementEnergy(restore)
    }
  }

  get description() {
    return `Restore your energy to ${this.percentage}% of maximum.`
  }
}

export class WindUp extends Card {
  constructor() {
    super('Wind Up', Card.TYPE.BUFF, 5)
  }

  setToLevel(level) { // eslint-disable-line no-unused-vars
    super.setToLevel(level)
    this.percentage = levelValue(level, 50, 50, 70)
    this.energy = levelValue(level, 0, 2, 3)
  }

  /**
   * @param {Character} player 
   * @param {Character} opponent 
   */
  playOnto(player, opponent) {
    super.playOnto(player, opponent) // important, first decrement player energy in super.playOnto()
    player.addEffect(new WindUpEffect(this.percentage))
    if (this.level > 1) {
      player.incrementEnergy(this.energy)
    }
  }

  get description() {
    if(this.level > 1) {
      return `Increase your next attack's damage by ${this.percentage}% and gain ${this.energy} energy.`
    } else {
      return `Increase your next attack's damage by ${this.percentage}%.`
    }
  }
}

export class Flex extends Card {
  constructor() {
    super('Flex', Card.TYPE.BUFF, 6)
  }

  setToLevel(level) {
    super.setToLevel(level)
    this.actions = levelValue(level, 2, 2, 2)
    this.energy = levelValue(level, 0, 3, 6)
  }

  /**
   * @param {Character} player 
   * @param {Character} opponent 
   */
  playOnto(player, opponent) {
    super.playOnto(player, opponent) // important, first decrement player energy in super.playOnto
    player.incrementActions(this.actions)
    if (this.energy > 0) {
      player.incrementEnergy(this.energy)
    }
  }

  get description() {
    if (this.level > 1) {
      return `Gain ${this.actions} actions this turn and ${this.energy} energy.`
    } else {
      return `Gain ${this.actions} actions this turn.`
    }
  }
}

export class HealthPotion extends Card {
  constructor() {
    super('Health Potion', Card.TYPE.BUFF, 4)
  }

  setToLevel(level) {
    super.setToLevel(level)
    this.percentage = levelValue(level, 30, 50, 70)
  }

  /**
   * @param {Character} player 
   * @param {Character} opponent 
   */
  playOnto(player, opponent) {
    player.addEffect(new BoostHealEffect(this.percentage))
    super.playOnto(player, opponent)
  }

  get description() {
    return `Increase the effect of your next heal by ${this.percentage}%.`
  }
}

export class GhostGuardian extends Card {
  constructor() {
    super('Ghost Guardian', Card.TYPE.BUFF, 5)
  }

  setToLevel(level) {
    super.setToLevel(level)
    this.gainPercentage = levelValue(this.level, 0, 50, 100)
  }

  /**
   * @param {Character} player 
   * @param {Character} opponent 
   */
  playOnto(player, opponent) {
    player.addEffect(new GhostEffect(this.gainPercentage))
    super.playOnto(player, opponent)
  }

  get description() {
    switch(this.level) {
    case 1:
      return 'The opponent\'s next attack will do no damage.'
    case 2:
      return 'The opponent\'s next attack will do no damage and you gain 50% of the attack\'s cost as energy.'
    case 3:
    default:
      return 'The opponent\'s next attack will do no damage and you gain the attack\'s cost as energy.'
    }
  }
}