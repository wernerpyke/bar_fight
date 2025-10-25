import Effect from '../effect'
import Assets from '../assets'
import * as log from '../../log'

export default class PoisonEffect extends Effect {
  constructor(counter) {
    super('poison', counter, Assets.board.effects.poison)
  }

  get affectsAttacker() {
    return true
  }

  /**
   * 
   * @param {import('./character').default} character 
   */
  affectAttacker(character) {
    log.debug(`PoisonEffect.affectAttacker() of:${character.spriteName}`)
    character.decrementEnergy(this.counter, false)
  }

  /**
   * @param {boolean} roundWasForThisCharacter true if the character that this effect is attached to was the player of this round
   */
  turnEnded(roundWasForThisCharacter) {
    if (roundWasForThisCharacter) {
      super.remove = true
    }
  }
}