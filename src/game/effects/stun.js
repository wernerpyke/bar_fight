import Effect from '../effect'
import Assets from '../assets'
import Engine from '../../engine/engine'
import * as log from '../../log'

export default class StunEffect extends Effect {
  constructor(percentage) {
    super('stun', `${percentage}%`, Assets.board.effects.stun)
    this.percentage = percentage
  }

  get affectsDamageDealt() {
    return true
  }

  affectDamageDealt(damage) {
    let apply = Engine.randomBoolean(this.percentage)
    if (apply) {
      log.debug('StunEffect.affectDamageDealt() Yes')
      return 0
    } else {
      log.debug('StunEffect.affectDamageDealt() No')
      return damage
    }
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