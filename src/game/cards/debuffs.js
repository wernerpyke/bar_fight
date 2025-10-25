import Card from '../card'
import { levelValue } from '../card'
import * as log from '../../log'
import PoisonEffect from '../effects/poison'
import Engine from '../../engine/engine'
import StunEffect from '../effects/stun'

/**
 * @typedef {import('../game').default} Game
 * @typedef {import('../character').default} Character
 * 
 * @typedef {Object} CardPosition
 * @property {string} id
 * @property {Card} card
 * @property {boolean} flipped
 * 
 */

export class Whine extends Card {
  constructor() {
    super('Whine', Card.TYPE.DEBUFF, 4)
  }

  setToLevel(level) {
    super.setToLevel(level)
    this.reduce = levelValue(level, 3, 5, 7)
  }
  
  /**
     * @param {Character} player 
     * @param {Character} opponent 
     */
  playOnto(player, opponent) {
    opponent.decrementEnergy(this.reduce)
    super.playOnto(player, opponent)
  }
  
  get description() {
    return `Reduce opponent's energy by ${this.reduce}.`
  }
}

export class Insult extends Card {
  constructor() {
    super('Insult', Card.TYPE.DEBUFF, 4)
  }

  setToLevel(level) {
    super.setToLevel(level)
    this.reduce = levelValue(level, 6, 8, 10)
    this.actions = levelValue(level, 1, 1, 2)
  }

  /**
   * @param {Character} player 
   * @param {Character} opponent 
   */
  playOnto(player, opponent) {
    super.playOnto(player, opponent)
    opponent.decrementEnergy(this.reduce)
    opponent.incrementActionsInNextTurn(this.actions)
  }

  get description() {
    return `Reduce opponent's energy by ${this.reduce} but increase opponent's actions in their next rounf by ${this.actions}.`
  }
}

export class Curse extends Card {
  constructor() {
    super('Curse', Card.TYPE.DEBUFF, 4)
  }

  setToLevel(level) {
    super.setToLevel(level)
    this.actions = levelValue(level, 1, 2, 3)
  }

  /**
   * @param {Character} player 
   * @param {Character} opponent 
   */
  playOnto(player, opponent) {
    opponent.decrementActionsInNextTurn(this.actions)
    super.playOnto(player, opponent)
  }

  get description() {
    return `Reduce opponent's actions in their next turn by ${this.actions}.`
  }
}

export class Poison extends Card {
  constructor() {
    super('Poison', Card.TYPE.DEBUFF, 4)
  }

  setToLevel(level) {
    super.setToLevel(level)
    this.energy = levelValue(level, 1, 2, 3)
  }

  /**
   * @param {Character} player 
   * @param {Character} opponent 
   */
  playOnto(player, opponent) {
    opponent.addEffect(new PoisonEffect(this.energy))
    super.playOnto(player, opponent)
  }

  get description() {
    return `The opponent's actions cost an additional ${this.energy} energy in their next turn.`
  }
}

export class Raid extends Card {
  constructor() {
    super('Raid', Card.TYPE.DEBUFF, 4)
  }

  setToLevel(level) {
    super.setToLevel(level)
    // nothing to do
  }

  /**
   * @param {Character} player 
   * @param {Character} opponent 
   */
  playOnto(player, opponent) { 
    super.playOnto(player, opponent)
    return this
  }

  /**
   * @param {Game} game
   * @param {Character} player 
   * @param {Character} opponent 
   * @param {[CardPosition]} playerCardPositions
   * @param {[CardPosition]} opponentCardPositions
   */
  async executeAction(game, player, opponent, playerCardPositions, opponentCardPositions, isPlayer) { // eslint-disable-line no-unused-vars
    let position = null

    if(this.level === 1) {
      position = this._chooseRandomAttack(opponentCardPositions)
    } else {
      position = this._chooseMostPowerfulAttack(opponentCardPositions)
    }
    
    if (position) {
      // log.debug(`Raid.executeAction() PLAY ${positionToPlay.card.title} damage:${positionToPlay.card.damage}`)
      await game.cardActionPlaysOppositeCard(position, isPlayer)
    } else if(this.level === 3) {
      position = this._chooseMostPowerfulCard(opponentCardPositions)
      if(position) {
        await game.cardActionDiscardsOppositeCard(position, isPlayer)
      } else {
        log.debug('Raid.executeAction() OPPONENT HAS CARDS TO DISCARD')  
      }
    } else {
      log.debug('Raid.executeAction() OPPONENT HAS NO ATTACK CARDS TO PLAY')
    }
  }

  get description() {
    switch(this.level) {
    case 1:
      return 'Play a random attack in the opponent\'s hand against them.'
    case 2:
      return 'Play the most powerful attack in the opponent\'s hand against them.'
    default:
      return 'Play the most powerful attack in the opponent\'s hand against them or discard the most powerful other card.'
    }
  }

  _chooseRandomAttack(positions) {
    const shuffled = Engine.shuffle(Array.from(positions))
    for(let position of shuffled) {
      const card = position.card
      // console.log(`Raid.executeAction() flipped:${position.flipped} type:${card.type} title:${card.title}`)
      if (position.flipped && (card.type === Card.TYPE.ATTACK)) {
        return position
      }
    }
  }

  _chooseMostPowerfulAttack(positions) {
    let mostPowerful = null
    for(let position of positions) {
      const card = position.card
      if (position.flipped && (card.type === Card.TYPE.ATTACK)) {
        if((!mostPowerful) || (card.cost > mostPowerful.card.cost)) {
          mostPowerful = position
        }
      }
    }
    return mostPowerful
  }

  _chooseMostPowerfulCard(positions) {
    let mostPowerful = null
    for(let position of positions) {
      const card = position.card
      if (position.flipped) {
        if((!mostPowerful) || (card.cost > mostPowerful.card.cost)) {
          mostPowerful = position
        }
      }
    }
    return mostPowerful
  }
}

export class Threaten extends Card {
  constructor() {
    super('Threaten', Card.TYPE.DEBUFF, 5)
  }

  setToLevel(level) {
    super.setToLevel(level)
    this.damage = levelValue(level, 2, 4, 8)
    this.percentage = levelValue(level, 80, 90, 100)
  }

  /**
   * @param {Character} player 
   * @param {Character} opponent 
   */
  playOnto(player, opponent) {
    const reduceBy = Math.ceil(opponent.energy.current * this.percentage / 100)
    opponent.decrementEnergy(reduceBy)
    opponent.decrementHealth(this.damage)
    player.decrementActions(player.actionsRemainingInTurn)
    super.playOnto(player, opponent)
  }

  get description() {
    return `Deal ${this.damage} damage, reduce opponent's energy by ${this.percentage}% and end your turn.`
  }
}

export class StickUp extends Card {
  constructor() {
    super('Stick-up', Card.TYPE.DEBUFF, 6)
  }

  setToLevel(level) {
    super.setToLevel(level)
    this.cards = levelValue(level, 1, 2, 3)
  }

  /**
   * @param {Character} player 
   * @param {Character} opponent 
   */
  playOnto(player, opponent) {
    super.playOnto(player, opponent)
    return this
  }

  /**
   * @param {Game} game
   * @param {Character} player 
   * @param {Character} opponent 
   * @param {[CardPosition]} playerCardPositions
   * @param {[CardPosition]} opponentCardPositions
   */
  async executeAction(game, player, opponent, playerCardPositions, opponentCardPositions, isPlayer) { // eslint-disable-line no-unused-vars
    const shuffled = Engine.shuffle(Array.from(opponentCardPositions))

    let positions = []
    for(let position of shuffled) {
      if (position.flipped) {
        positions.push(position)
        if (positions.length >= this.cards) {
          break
        }
      }
    }

    for(let position of positions) {
      if(position.card) {
        await game.cardActionDiscardsOppositeCard(position, isPlayer)
      }
    }
  }

  get description() {
    if(this.level === 1) {
      return 'Discard a random card from the opponent\'s hand.'
    } else {
      return `Discard ${this.cards} random cards from the opponent's hand.`
    }
  }
}

export class Bamboozle extends Card {
  constructor() {
    super('Bamboozle', Card.TYPE.DEBUFF, 6)
  }

  setToLevel(level) {
    super.setToLevel(level)
    this.energy = levelValue(level, 0, 3, 4)
  }

  get description() {
    if(this.level === 1) {
      return 'Shuffle the opponent\'s cards.'
    } else {
      return `Shuffle the opponent's cards and reduce their energy by ${this.energy}.`
    }
  }

  /**
   * @param {Character} player 
   * @param {Character} opponent 
   */
  playOnto(player, opponent) {
    super.playOnto(player, opponent)
    if (this.energy > 0) {
      opponent.decrementEnergy(this.energy, false)
    }
    return this
  }

  /**
   * @param {Game} game
   * @param {Character} player 
   * @param {Character} opponent 
   * @param {[CardPosition]} playerCardPositions
   * @param {[CardPosition]} opponentCardPositions
   */
  async executeAction(game, player, opponent, playerCardPositions, opponentCardPositions, isPlayer) { // eslint-disable-line no-unused-vars
    await game.cardActionShufflesOpponentDeck(isPlayer)
  }
}

export class MegaStun extends Card {
  constructor() {
    super('Mega Stun', Card.TYPE.DEBUFF, 4)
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
    super.playOnto(player, opponent)
    opponent.addEffect(new StunEffect(this.percentage))
  }

  get description() {
    return `Apply the Stun effect to the opponent (attacks have a ${this.percentage}% chance of dealing no damage).`
  }
}