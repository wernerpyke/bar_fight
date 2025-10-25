import * as log from '../../log'
import Card from '../card'

/**
 * @typedef {import('../card-handler').default} CardHandler 
 */
export function aiOpponentForLevel(level, cardHandler) {
  log.debug(`aiOpponentForLevel() ${level}`)
  switch(level) {
  case 1:
  case 2:
  case 3:
  case 4:
  case 5:
    return new DefaultOpponent(cardHandler)
  case 6: // boss
    return new AggressiveOpponent(cardHandler)
  case 7:
    return new DefaultOpponent(cardHandler)
  case 8:
  case 9:
  case 10:
  case 11:
  case 12: // boss
    return new AggressiveOpponent(cardHandler)
  case 13:
    return new DefaultOpponent(cardHandler)
  default:
    return new AggressiveOpponent(cardHandler)
  }   
}

class DefaultOpponent {
  /**
   * @param {CardHandler} cardHandler 
   */
  constructor(cardHandler) {
    this.handler = cardHandler
    this.character = cardHandler.character
    this.game = cardHandler.game
    log.ai(this.constructor.name)
  }

  playNextCard() {
    try {
      const positions = this.handler.positions

      if (this.character.energyIsEmpty && this._getEnergy(positions)) { // get energy
        return
      } else if (this.character.healthIsAtMax && this._avoidHeal(positions)) { // avoid heal
        return
      } else if (this.character.healthIsLow && this._getHealth(positions)) {
        return
      }

      if (this._anyPlayableCard(positions)) {
        return
      }

      if (this._discardExpensiveCard(positions)) {
        return
      }

      if(this._deckCard(positions)) {
        return
      }

      if (!this._getEnergy(positions)) {
        log.error('DefaultOpponent AI could not discard as last resort')
      }
    } catch (e) {
      log.error(e)
    }
  }

  _anyPlayableCard(positions) {
    for(let i = 3; i >= 1; i--) {
      const position = positions[i]
      if (position.card && this.character.canPlayCard(position.card)) {
        log.ai(`ANY PLAYABLE position:${position.id} card:${position.card.type}:${position.card.title}`)
        this.game.remoteOpponentPlaysCard(position.id)
        return true
      }
    }
    return false
  }

  _discardExpensiveCard(positions) {
    for(let i = 3; i >= 1; i--) {
      const position = positions[i]
      if(position.card && (position.card.cost > 3)) { // TODO - the '3' cost is arbitrary
        log.ai(`DISCARD EXPENSIVE position:${position.id} card:${position.card.type}:${position.card.title}:${position.card.title}`)
        this.game.remoteOpponentDiscardsCard(position.id)
        return true
      }
    }
    return false
  }

  _deckCard(positions) {
    const deck = positions[0]
    if (deck.card) {
      if (deck.flipped) {
        if (this.character.canPlayCard(deck.card)) {
          log.ai(`PLAY DECK position:${deck.id} card:${deck.card.type}${deck.card.title}`)
          this.game.remoteOpponentPlaysCard(deck.id)
          return true
        }
      } else {
        log.ai('FLIP DECK')
        this.game.remoteOpponentFlipsDeckCard()
        return true
      }
    }
    return false
  }

  _getEnergy(positions) {
    let discardIndex = -1
    let maxEnergy = 0
    for(let i = 1; i <= 3; i++) {
      const position = positions[i]
      const card = position.card
      if (card && (card.cost > maxEnergy)) {
        discardIndex = i
        maxEnergy = card.cost
      }
    }
    
    if (discardIndex >= 0) {
      const position = positions[discardIndex]
      log.ai(`GET ENERGY position:${position.id} card:${position.card.type}:${position.card.title}`)
      this.game.remoteOpponentDiscardsCard(position.id)
      return true
    }
    return false
  }

  _attack(positions) {
    for(let i = 1; i <= 3; i++) {
      const position = positions[i]
      if (position.card && position.card.typeIs(Card.TYPE.ATTACK) &&  this.character.canPlayCard(position.card)) {
        log.ai(`ATTACK position:${position.id} card:${position.card.type}:${position.card.title}`)
        this.game.remoteOpponentPlaysCard(position.id)
        return true
      }
    }
    return false
  }

  _avoidHeal(positions) {
    for(let i = 1; i <= 3; i++) {
      const position = positions[i]
      if (position.card && position.card.typeIsNot(Card.TYPE.HEAL) &&  this.character.canPlayCard(position.card)) {
        log.ai(`AVOID HEAL position:${position.id} card:${position.card.type}:${position.card.title}`)
        this.game.remoteOpponentPlaysCard(position.id)
        return true
      }
    }
    return false
  }

  _getHealth(positions) {
    for(let i = 1; i <= 3; i++) {
      const position = positions[i]
      if (position.card && position.card.typeIs(Card.TYPE.HEAL) &&  this.character.canPlayCard(position.card)) {
        log.ai(`GET HEALTH position:${position.id} card:${position.card.type}:${position.card.title}`)
        this.game.remoteOpponentPlaysCard(position.id)
        return true
      }
    }
    return false
  }
}

class AggressiveOpponent extends DefaultOpponent {
  playNextCard() {
    try {
      const positions = this.handler.positions
  
      if (this.character.energyIsEmpty && this._getEnergy(positions)) { // get energy
        return
      }

      if(this._attack(positions)) {
        return
      }
      
      if (this.character.healthIsAtMax && this._avoidHeal(positions)) { // avoid heal
        return
      }
      
      if (this.character.healthIsLow && this._getHealth(positions)) {
        return
      }
  
      if (this._anyPlayableCard(positions)) {
        return
      }
  
      if (this._discardExpensiveCard(positions)) {
        return
      }
  
      if(this._deckCard(positions)) {
        return
      }
  
      if (!this._getEnergy(positions)) {
        log.error('AggressiveOpponent AI could not discard as last resort')
      }
    } catch (e) {
      log.error(e)
    } 
  }
}