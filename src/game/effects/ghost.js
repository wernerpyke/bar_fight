import Effect from '../effect'

import Assets from '../assets'
import * as log from '../../log'
import Card from '../card'

/**
 * @typedef {import('../character').default} Character
 * @typedef {import('../card').default} Card
 */
export default class GhostEffect extends Effect {
  constructor(gainPercentage) {
    const counter = (gainPercentage > 0) ? `${gainPercentage}%` : ''
    super('ghost', counter, Assets.board.effects.ghost)
    this.gainPercentage = gainPercentage
  }

  get affectsDefender() {
    return true
  }

  /**
   * @param {Character} character 
   * @param {Card} card
   * @returns {Effect.RESULT}
   */
  affectDefender(character, card) {
    if (card.type === Card.TYPE.ATTACK) {
      const gain = Math.round(card.cost * this.gainPercentage / 100)
      if (gain > 0) {
        character.incrementEnergy(gain)
      }

      log.debug(`GhostEffect.affectDefender() CANCEL card:${card.type} cost:${card.cost} gain:${gain}`)

      this.remove = true
      return Effect.RESULT.CANCEL
    } else {
      return Effect.RESULT.PROCEED
    }

    /*
    

    if (this.includeDebuffs && (card.type === Card.TYPE.DEBUFF)) {
      result = Effect.RESULT.CANCEL
    }

    if (result === Effect.RESULT.CANCEL) {
      this.counter--
      if (this.counter <= 0) {
        
      }
      log.debug(`GhostEffect.affectDefender() CANCEL card:${card.type} counter:${this.counter} remove:${this.remove}`)
    } else {
      log.debug(`GhostEffect.affectDefender() PROCEED card:${card.type}`)
    }
    */
  }
}