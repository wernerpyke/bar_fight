import Card from './card'
import Character from './character'
import Engine from '../engine/engine'
import * as log from '../log'

const CARD_LEVELS = [1, 1, 1,	1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2]

const FIGHTER = {
  attackUpgrades:   [1,1,1,2,2,2,2,3,1,1,2,2,2,2,3,3],
  healUpgrades:     [0,0,1,1,1,1,2,2,1,1,1,1,2,2,2,2],
  buffUpgrades:     [1,0,0,0,1,1,1,1,1,1,1,1,2,2,2,2],
  debuffUpgrades:   [0,0,0,0,0,1,1,1,0,0,1,1,1,1,1,1]
}

const TANK = {
  attackUpgrades: [1,1,1,2,2,3,3,3,1,1,2,2,3,3,3,3],
  healUpgrades:   [0,0,0,1,1,1,1,2,1,1,1,1,1,1,2,2],
  buffUpgrades:   [1,0,0,1,1,1,1,1,1,1,1,1,2,2,2,2],
  debuffUpgrades: [0,0,0,0,0,0,1,1,0,0,1,1,1,1,1,1]
}

const HEALER = {
  attackUpgrades: [1,0,1,1,1,2,2,2,1,1,2,2,2,2,3,3],
  healUpgrades: [1,1,1,1,2,2,2,3,2,2,2,2,2,2,3,3],
  buffUpgrades: [0,0,0,1,1,1,1,1,0,0,1,1,2,2,1,1],
  debuffUpgrades: [0,0,0,0,0,0,1,1,0,0,0,0,1,1,1,1]
}

const BUFFER = {
  attackUpgrades: [1,0,1,1,1,2,2,2,1,1,2,2,2,2,2,2],
  healUpgrades: [0,0,0,1,1,1,1,2,1,1,1,1,1,1,2,2],
  buffUpgrades: [1,1,1,1,2,2,2,2,1,1,2,2,3,3,3,3],
  debuffUpgrades: [0,0,0,0,0,0,1,1,0,0,0,0,1,1,1,1]
}

const SAPPER = {
  attackUpgrades: [1,0,0,1,1,2,2,2,1,1,2,2,3,3,2,2],
  healUpgrades: [0,0,0,1,1,1,1,2,1,1,1,1,1,1,2,2],
  buffUpgrades: [0,0,0,0,0,0,1,1,0,0,0,0,1,1,1,1],
  debuffUpgrades: [1,1,1,2,2,2,2,2,1,1,2,2,2,2,3,3]
}

export default class DeckBuilder {
  /**
   * @param {Character} character
   */
  constructor(character) {
    this.character = character
    
    let stats = null
    switch(character.type) {
    case Character.TYPE.FIGHTER:
      stats = FIGHTER
      break
    case Character.TYPE.TANK:
      stats = TANK
      break
    case Character.TYPE.HEALER:
      stats = HEALER
      break
    case Character.TYPE.BUFFER:
      stats = BUFFER
      break
    case Character.TYPE.SAPPER:
      stats = SAPPER
      break
    default:
      log.error(`DeckBuilder() invalid type ${character.type}`)
      stats = FIGHTER
    }

    const statsIndex = this.character.level - 1
    this.cardLevel = CARD_LEVELS[statsIndex]
    this.attackUpgrades = stats.attackUpgrades[statsIndex]
    this.healUpgrades = stats.healUpgrades[statsIndex]
    this.buffUpgrades = stats.buffUpgrades[statsIndex]
    this.debuffUpgrades = stats.debuffUpgrades[statsIndex]

    /** @type {[Card]} */
    this.cards = []
  }

  /**
   * @param {Card} card 
   */
  add(card) {
    if (Array.isArray(card)) {
      for(let c of card) {
        c.setToLevel(this.cardLevel)
        this.cards.push(c)
      }
    } else {
      card.setToLevel(this.cardLevel)
      this.cards.push(card)
    }
  }

  boost(card) {
    if (this.character.isPlayer || this.character.level >= 10) {
      this.add(card)
    }
  }

  buildStartingDeck() {
    this._upgrade(Card.TYPE.ATTACK, this.attackUpgrades)
    this._upgrade(Card.TYPE.HEAL, this.healUpgrades)
    this._upgrade(Card.TYPE.BUFF, this.buffUpgrades)
    this._upgrade(Card.TYPE.DEBUFF, this.debuffUpgrades)

    return this.cards
  }

  buildAddableCards() {
    // See Rewards.addableCards()
    
    Engine.shuffle(this.cards)
    if(this.cards.length > 3) {
      this.cards.splice((3 - 1), (this.cards.length - 3))
    }

    log.debug(`DeckBuilder.buildAddableCards() upgrade ${this.cards[0].title}`)
    this.cards[0].upgrade()
    if (this.character.level > 5) {
      this.cards[1].upgrade()
    }
    if (this.character.level > 10) {
      this.cards[2].upgrade()
    }

    return this.cards
  }

  _upgrade(type, count) {
    // log.debug(`DeckBuilder._upgrade() character:${this.character.displayName} ${type} ${count}`)
    if (count === 0) {
      return
    }
    
    let upgraded = 0
    for(let card of this.cards) { // TODO - implement randomising?
      if(card.type === type) {
        card.upgrade()
        upgraded++
        if (upgraded >= count) {
          return
        }
      }
    }
    // log.error(`DeckBuilder._upgrade() character:${this.character.displayName} does not have ${count} ${type} cards`)
  }
}