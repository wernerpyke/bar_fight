import Engine from '../engine/engine'
import Card from './card'

// import * as log from '../log'

/**
 * @typedef {Object} CardPosition
 * @property {string} id
 * @property {Card} card
 * @property {boolean} flipped
 */

export default class CardHandler {
  /**
   * 
   * @param {import('./game').default} game 
   * @param {import('./character').default} character
   * @param {*} spriteSheet 
   * @param {*} isPlayer 
   */
  constructor(game, character, spriteSheet, isPlayer) {
    this.game = game
    this.character = character
    this.spriteSheet = spriteSheet
    this.isPlayer = isPlayer

    this.isActive = false

    /** @type {[CardPosition]} */
    this._positions = []

    this.deck = this.character.cards
  }

  turnStarted() {
    this.isActive = true
    this.character.turnStarted()
  }

  actionStarted() {
    // Important - do not use character.decrementTurns()
    // as this would trigger character.changesThisTurn.turns -= 1
    this.character.actionsRemainingInTurn--
  }

  actionEnded() {
    if (this.game.endAction()) {
      if (this.character.actionsRemainingInTurn <= 0) {
        this.isActive = false
        this.character.turnEnded()
        this.game.endTurn(this.isPlayer)
      }
    }
  }

  turnEnded() {
    
  }

  /** 
   * @param {Card} card
   */
  canPlayCard(card) {
    return this.character.canPlayCard(card)
  }

  get matchWillEnd() {
    return this.game.matchWillEnd
  }

  get actionsRemainingInRound() {
    return this.character.actionsRemainingInTurn
  }

  /**
   * @param {[CardPosition]} positions
   */
  set positions(positions) {
    /*
    console.log('CardHandler.set positions()')
    for(let position of positions) {
      console.log(`id:${position.id} flipped:${position.flipped} card:${position.card.title}`)
    }
    //*/
    this._positions = positions
  }

  /**
   * @returns {[CardPosition]}
   */
  get positions() {
    return this._positions
  }

  /** 
   * @protected 
   * @param {Card} card
   * @param {boolean} cardIsFlipped
   */
  async playCard(card, cardIsFlipped) {
    await this.game.playCard(card, this.isPlayer, cardIsFlipped)
  }

  /** 
   * @protected 
   * @param {Card} card
   */
  cardDiscarded(card) {
    this.game.discardCard(card, this.isPlayer)
  }

  /** 
   * @protected 
   * @param {Card} card
   */
  cardFlipped(card) { // eslint-disable-line no-unused-vars
    // this.character.cardFlipped(card)
  }

  /** @protected */
  shuffleDeck(ensureOpeningHand = false) {
    Engine.shuffle(this.deck)

    /*
      When starting a match, the player's opening hand should:
      - favour their current health/energy situation
      - if health >= 30% of max, then have at least one attack in the opening hand
      - if health < 30%, then have at least one heal in the opening hand
    */
    if (ensureOpeningHand) {
      if (this.character.health.current >= (this.character.health.max * 0.3)) {
        ensureOpeningCard(this.deck, Card.TYPE.ATTACK)
      } else {
        ensureOpeningCard(this.deck, Card.TYPE.HEAL)
      }
    }
    return this.deck
  }
}

/**
 * 
 * @param {[Card]} cards 
 * @param {*} cardType 
 */
function ensureOpeningCard(cards, cardType) {
  /*
  const fetch = 'Ghost Guardian'
  for(let i = 0; i < cards.length; i++) {
    const card = cards[i]
    if (card.title === fetch) {
      console.log(`CardHandler.ensureOpeningCard() PROMO FETCHED ${fetch}`)
      card.setToLevel(2)
      const swap = cards[2]
      cards[2] = card
      cards[i] = swap
      break
    }
  }
  // */

  for(let i = 0; i < 3; i++) {
    if (cards[i].type === cardType) {
      // log.debug(`CardHandler.ensureOpeningCard() hand contains required type:${cardType} => ${cards[i].title}`)
      return
    }
  }

  for(let i = 0; i < cards.length; i++) {
    const card = cards[i]
    if (card.type === cardType) {
      const swap = cards[0]
      cards[0] = card
      cards[i] = swap
      // log.debug(`CardHandler.ensureOpeningCard() swapped in required type:${cardType} => swap:${swap.title} with:${card.title}`)
      return
    }
  }
}