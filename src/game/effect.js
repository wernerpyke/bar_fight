/**
 * @typedef {import('./character').default} Character
 * @typedef {import('./card').default} Card
 */
export default class Effect {
  constructor(type, counter, spriteName) {
    this.type = type
    this._counter = counter
    this.spriteName = spriteName

    this.remove = false
  }

  stack(effect) { // eslint-disable-line no-unused-vars
    // do nothing
  }

  get affectsDamageReceived() {
    return false
  }

  /**
   * @param {number} damage 
   * @returns {number} the remaining damage
   */
  affectDamageReceived(damage) {
    return damage
  }

  get affectsDamageDealt() {
    return false
  }

  /**
   * 
   * @param {number} damage 
   * @param {Character} dealtByCharacter 
   */
  affectDamageDealt(damage, dealtByCharacter) { // eslint-disable-line no-unused-vars
    return damage
  }

  get affectsHealthReceived() {
    return false
  }

  /**
   * @param {number} health 
   * @returns {number} the remaining health
   */
  affectHealthReceived(health) {
    return health
  }

  get affectsAttacker() {
    return false
  }

  /**
   * @param {Character} character 
   */
  affectAttacker(character) { // eslint-disable-line no-unused-vars
    
  }

  get affectsDefender() {
    return false
  }

  /**
   * @param {Character} character 
   * @param {Card} card
   * @returns {Effect.RESULT}
   */
  affectDefender(character, card) { // eslint-disable-line no-unused-vars
    return Effect.RESULT.PROCEED
  }

  /**
   * @param {boolean} turnWasForThisCharacter true if the character that this effect is attached to was the player of this turn
   */
  turnEnded(turnWasForThisCharacter) { // eslint-disable-line no-unused-vars

  }

  get hasBeenUpdated() {
    const returnValue = this.remove || this.counterValueUpdated
    this.counterValueUpdated = false // TODO - is this ok?
    return returnValue
  }

  get hasBeenRemoved() {
    return this.remove
  }

  set counter(value) {
    this._counter = value
    this.counterValueUpdated = true
  }

  get counter() {
    return this._counter
  }
}
Effect.RESULT = {
  PROCEED: 0,
  CANCEL: 1
}