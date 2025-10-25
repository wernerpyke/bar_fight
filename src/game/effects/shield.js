import Effect from '../effect'
import Assets from '../assets'
import * as log from '../../log'

export default class ShieldEffect extends Effect {
  constructor(counter) {
    super('shield', counter, Assets.board.effects.shield)
  }

  stack(effect) {
    log.debug(`ShieldEffect.stack() from:${this.counter} to:${(this.counter + effect.counter)}`)
    this.counter += effect.counter
  }

  get affectsDamageReceived() {
    return true
  }

  /**
   * @param {number} damage 
   * @returns {number} the remaining damage
   */
  affectDamageReceived(damage) {
    let remainder = (damage > this.counter) ? (damage - this.counter) : 0
    log.debug(`ShieldEffect.affectDamageReceived() damage:${damage} counter:${this.counter} => ${remainder}`)
    this.counter -= damage
    if (this.counter <= 0) {
      this.remove = true
    }
    return remainder
  }
}