import Effect from '../effect'
import Assets from '../assets'
import * as log from '../../log'

/**
 * @typedef {import('../character').default} Character
 */
export default class IncrementalHealEffect extends Effect {
  constructor(heal) {
    super('incremental-heal', heal, Assets.board.effects.incrementalHeal)
    this.heal = heal
  }

  get affectsAttacker() {
    return true
  }

  /**
   * @param {Character} character 
   */
  affectAttacker(character) { // eslint-disable-line no-unused-vars
    log.debug(`IncrementalHealEffect.affectAttacker() ${this.heal}`)
    character.incrementHealth(this.heal)
  }

  turnEnded(roundWasForThisCharacter) { // eslint-disable-line no-unused-vars
    if (roundWasForThisCharacter) {
      this.remove = true
    }
  }
}