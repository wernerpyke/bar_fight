import Effect from '../effect'
import Assets from '../assets'
import * as log from '../../log'

export default class WindUpEffect extends Effect {
  constructor(percentage) {
    super('wind-up', `${percentage}%`, Assets.board.effects.windUp)
    this.percentage = percentage
  }

  get affectsDamageDealt() {
    return true
  }

  affectDamageDealt(damage) {
    super.remove = true
    log.debug(`WindUpEffect.affectDamageDealt() ${damage} => ${Math.round(damage + (damage * this.percentage / 100))}`)
    return Math.round(damage + (damage * this.percentage / 100))
  }
}