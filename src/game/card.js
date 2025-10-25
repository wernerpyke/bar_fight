import Assets from './assets'
import * as log from '../log'

/**
 * @typedef {import('./character').default} Character
 * 
 */
export default class Card {
  constructor(title, type, cost) {
    this.title = title
    this.type = type
    this.level = 1
    this.cost = cost

    this.damage = 0
    this.heal = 0
    // this.setToLevel(this.level)

    this.usage = {
      playCount: 0,
      discardCount: 0
    }
  }

  get background() {
    switch(this.type) {
    case Card.TYPE.ATTACK:
      return Assets.cards.attack
    case Card.TYPE.HEAL:
      return Assets.cards.heal
    /*
    case Card.TYPE.DEFEND:
      return Assets.cards.defend
    */
    case Card.TYPE.BUFF:
      return Assets.cards.buff
    case Card.TYPE.DEBUFF:
      return Assets.cards.debuff
    default:
      log.error(`Card.background() invalid card type:${this.type}`)
      return null
    }
  }

  /**
   * @param {Character} player 
   * @param {Character} opponent 
   */
  playOnto(player, opponent) { // eslint-disable-line no-unused-vars
    player.decrementEnergy(this.cost, true)
    this.usage.playCount++
  }

  /**
   * @param {Character} player 
   * @param {Character} opponent 
   */
  canceledPlayOnto(player) {
    player.decrementEnergy(this.cost, true)
    this.usage.playCount++
  }

  /**
   * @param {Character} player 
   */
  discardFrom(player) {
    player.incrementEnergy(this.cost)
    this.usage.discardCount++
  }

  upgrade() {
    if (this.level >= 3) {
      return
    }
    this.level++
    this.setToLevel(this.level)
  }

  setToLevel(level) {
    this.level = level
    // log.error(`Card.setToLevel() not implemented for ${this.constructor.name} at level ${level}`)
  }

  isCard(card) {
    return (this.title === card.title) && (this.level === card.level)
  }

  typeIsNot(type) {
    return this.type !== type
  }

  typeIs(type) {
    return this.type === type
  }

  get canUpgrade() {
    return this.level < 3
  }

  get description() {
    return `${this.type}(${this.level}) cost(${this.cost})`
  }
}

Card.TYPE = {
  HEAL: 'heal',
  ATTACK: 'attack',
  // DEFEND: 'defend',
  BUFF: 'buff',
  DEBUFF: 'debuff'
}

export function levelValue(level, one, two, three) {
  switch(level) {
  case 1:
    return one
  case 2:
    return two
  case 3:
    return three
  default:
    return one
  }
}