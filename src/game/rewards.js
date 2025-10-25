import Assets from './assets'
import RewardsContainer from '../engine/rewards-container'
import * as log from '../log'
import * as analytics from '../analytics'

/**
 * @typedef {import('./card').default} Card
 */

const MAX_UPGRADE_COUNT = 9
const MAX_REMOVE_COUNT = 9
const MAX_ADD_COUNT = 3

export default class Rewards {
  /**
   * @param {import('../engine/engine').default} engine 
   * @param {import('./character').default} character
   */
  constructor(engine, character) {
    this.engine = engine
    this.character = character

    this.previouslyUsedType = null
  }

  display(then) {
    this.then = then
    
    this.upgradeAbleCards = this._upgradeAbleCards()
    this.removableCards = this._removableCards()
    this.addableCards = this._addableCards()

    this.engine.displayRewards(Assets.rewards, this, this.previouslyUsedType)
  }

  rest() {
    analytics.rewards('Rest')
    this.previouslyUsedType = RewardsContainer.TYPE.REST
    this.character.levelUp.restoreHealth = true
  }

  train() {
    analytics.rewards('Train')
    this.previouslyUsedType = RewardsContainer.TYPE.TRAIN
    this.character.levelUp.boostHealth += 0.1
  }

  /** @param {Card} card */
  upgrade(card) {
    analytics.rewards('Upgrade', card)
    log.debug(`Rewards.upgrade() ${card.title}`)
    card.upgrade()
    this.previouslyUsedType = RewardsContainer.TYPE.UPGRADE
  }

  /** @param {Card} card */
  remove(card) {
    analytics.rewards('Remove', card)
    log.debug(`Rewards.remove() ${card.title}`)
    this.character.removeCard(card)
    this.previouslyUsedType = RewardsContainer.TYPE.REMOVE
  }

  /** @param {Card} card */
  add(card) {
    analytics.rewards('Add', card)
    log.debug(`Rewards.add() ${card.title}`)
    this.character.addCard(card)
    this.previouslyUsedType = RewardsContainer.TYPE.ADD
  }

  done() {
    this.engine.dismissRewards()
    this.then()
  }

  get cardSpriteSheet() {
    return Assets.cards
  }

  get characterStats() {
    return {
      level: this.character.level,
      health: this.character.health,
      canUpgrade: (this.upgradeAbleCards.length > 0)
    }
  }

  _upgradeAbleCards() {
    const cards = [] 
    for(let card of this.character.cards) {
      if (card.canUpgrade) {
        cards.push(card)
      }
    }

    cards.sort((a, b) => {
      return b.usage.playCount - a.usage.playCount
    })

    if(cards.length > MAX_UPGRADE_COUNT) {
      cards.splice((MAX_UPGRADE_COUNT - 1), (cards.length - MAX_UPGRADE_COUNT))
    }

    return cards
  }

  _removableCards() {
    const cards = Array.from(this.character.cards)

    cards.sort((a, b) => {
      return b.usage.discardCount - a.usage.discardCount
    })

    if(cards.length > MAX_REMOVE_COUNT) {
      cards.splice((MAX_REMOVE_COUNT - 1), (cards.length - MAX_REMOVE_COUNT))
    }

    return cards
  }

  _addableCards() {
    const cards = this.character.addableCards

    if(cards.length > MAX_ADD_COUNT) {
      cards.splice((MAX_ADD_COUNT - 1), (cards.length - MAX_ADD_COUNT))
    }

    return cards
  }
}