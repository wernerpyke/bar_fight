import Effect from '../effect'

import Assets from '../assets'
import * as log from '../../log'

export default class BoostHealEffect extends Effect {
  constructor(percentage) {
    super('boost-heal', `${percentage}%`, Assets.board.effects.heal)
    this.percentage = percentage
  }

  get affectsHealthReceived() {
    return true
  }

  affectHealthReceived(health) {
    const boost = Math.round(health * this.percentage / 100)
    log.debug(`HealEffect.affectHealthReceived() health:${health} boost:${boost} => ${(health + boost)}`)
    this.remove = true
    return health + boost
  }
}