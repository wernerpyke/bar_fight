import Card from '../card'
import { levelValue } from '../card'
import * as log from '../../log'
import StunEffect from '../effects/stun'

/**
 * @typedef {import('../character').default} Character
 */

export class Slide extends Card {
  constructor() {
    super('Slide', Card.TYPE.ATTACK, 1)
  }

  setToLevel(level) {
    super.setToLevel(level)
    this.damage = levelValue(level, 2, 3, 4)
  }

  playOnto(player, opponent) {
    super.playOnto(player, opponent)
    const damage = player.applyEffectsToDamageDealt(this.damage)
    opponent.decrementHealth(damage)
  }

  get description() {
    return `Deal ${this.damage} damage to the opponent.`
  }
}

export class Punch extends Card {
  constructor() {
    super('Punch', Card.TYPE.ATTACK, 3)
  }

  setToLevel(level) {
    super.setToLevel(level)
    this.damage = levelValue(level, 4, 6 ,10)
  }

  /**
   * @param {Character} player 
   * @param {Character} opponent 
   */
  playOnto(player, opponent) {
    super.playOnto(player, opponent)
    const damage = player.applyEffectsToDamageDealt(this.damage)
    opponent.decrementHealth(damage)
  }

  get description() {
    return `Deal ${this.damage} damage to the opponent.`
  }
}

export class Kick extends Card {
  constructor() {
    super('Kick', Card.TYPE.ATTACK, 4)
  }

  setToLevel(level) {
    super.setToLevel(level)
    this.damage = levelValue(level, 5, 10, 15)
  }

  /**
   * @param {Character} player 
   * @param {Character} opponent 
   */
  playOnto(player, opponent) {
    super.playOnto(player, opponent)
    const damage = player.applyEffectsToDamageDealt(this.damage)
    opponent.decrementHealth(damage)
  }

  get description() {
    return `Deal ${this.damage} damage to the opponent.`
  }
}

export class Throw extends Card {
  constructor() {
    super('Throw', Card.TYPE.ATTACK, 5)
  }

  setToLevel(level) {
    super.setToLevel(level)
    this.damage = levelValue(level, 6, 12, 16)
  }

  /**
   * @param {Character} player 
   * @param {Character} opponent 
   */
  playOnto(player, opponent) {
    super.playOnto(player, opponent)
    const damage = player.applyEffectsToDamageDealt(this.damage)
    opponent.decrementHealth(damage)
    if (this.level === 3) {
      opponent.addEffect(new StunEffect(50))
    }
  }

  get description() {
    if (this.level <= 2) {
      return `Deal ${this.damage} damage to the opponent.`
    } else {
      return `Deal ${this.damage} damage to the opponent and apply Stun (50% chance of attacks doing no damage).`
    }
  }
}

export class Slam extends Card {
  constructor() {
    super('Slam', Card.TYPE.ATTACK, 4)
  }

  setToLevel(level) {
    super.setToLevel(level)
    this.damage = levelValue(level, 6, 12, 16)
    this.selfDamage = levelValue(level, 1, 2, 2)
  }

  /**
   * @param {Character} player 
   * @param {Character} opponent 
   */
  playOnto(player, opponent) {
    super.playOnto(player, opponent)
    const damage = player.applyEffectsToDamageDealt(this.damage)
    opponent.decrementHealth(damage)
    player.decrementHealth(this.selfDamage)
  }

  get description() {
    return `Deal ${this.damage} damage to the opponent and ${this.selfDamage} to yourself.`
  }
}

export class CounterStrike extends Card {
  constructor() {
    super('Counter Strike', Card.TYPE.ATTACK, 4)
  }

  setToLevel(level) {
    super.setToLevel(level)
    this.percentage = levelValue(level, 50,60,75)
  }

  /**
   * @param {Character} player 
   * @param {Character} opponent 
   */
  playOnto(player, opponent) {
    const energy = player.energy.current + opponent.energy.current
    super.playOnto(player, opponent)
    let damage = Math.round(energy * this.percentage / 100)
    damage = player.applyEffectsToDamageDealt(damage)
    opponent.decrementHealth(damage)
  }

  get description() {
    return `Deal damage equal to ${this.percentage}% of your and the opponent's combined energy.`
  }
}

export class TakeAdvantage extends Card {
  constructor() {
    super('Take the Advantage', Card.TYPE.ATTACK, 4)
  }

  setToLevel(level) {
    super.setToLevel(level)
    this.damage = levelValue(level, 4, 8, 12)
    this.bonusDamage = levelValue(level, 1, 2, 3)
  }

  /**
   * @param {Character} player 
   * @param {Character} opponent 
   */
  playOnto(player, opponent) {
    let damage = this.damage
    // log.debug(`Card TakeAdvantage.playOnto() player:${player.energy.current} >? ${opponent.energy.current}`)
    if (player.energy.current > opponent.energy.current) {
      // log.debug(`Card TakeAdvantage.playOnto() adding bonusDamage:${this.bonusDamage}`)
      damage += this.bonusDamage
    }
    damage = player.applyEffectsToDamageDealt(damage)
    opponent.decrementHealth(damage)

    super.playOnto(player, opponent)
  }

  get description() {
    return `Deal ${this.damage} damage. If your energy is greater than the opponent's, deal an additional ${this.bonusDamage} damage.`
  }
}

export class Fury extends Card {
  constructor() {
    super('Fists of Fury', Card.TYPE.ATTACK, 4)
  }

  setToLevel(level) {
    super.setToLevel(level)
    this.damage = levelValue(level, 4, 8, 12)
    this.increase = levelValue(level, 10, 10, 20)
    this.playCount = 0
  }

  /**
   * @param {Character} player 
   * @param {Character} opponent 
   */
  playOnto(player, opponent) {
    super.playOnto(player, opponent)
    let damage = this._totalDamage()
    this.playCount++
    
    damage = player.applyEffectsToDamageDealt(damage)
    opponent.decrementHealth(damage)
  }

  _totalDamage() {
    let bonus = Math.round(this.damage * this.playCount * (this.increase / 100))
    if ((this.playCount > 0) && (bonus === 0)) {
      bonus = 1
    }
    return this.damage + bonus
  }

  get description() {
    const damage = this._totalDamage(this.playCount + 1)

    return `Deal ${damage} damage. Base damage of ${this.damage} increases by ${this.increase}% each time the card is played.`
  }
}

export class Shake extends Card {
  constructor() {
    super('Shake', Card.TYPE.ATTACK, 3)
  }

  setToLevel(level) {
    super.setToLevel(level)
    this.damage = levelValue(level, 2, 3, 4)
    this.energy = levelValue(level, 2, 3, 4)
  }  

  /**
   * @param {Character} player 
   * @param {Character} opponent 
   */
  playOnto(player, opponent) {
    super.playOnto(player, opponent)
    const damage = player.applyEffectsToDamageDealt(this.damage)
    opponent.decrementHealth(damage)
    opponent.decrementEnergy(this.energy)
  }

  get description() {
    return `Deal ${this.damage} damage to the opponent and reduce their energy by ${this.energy}.`
  }
}