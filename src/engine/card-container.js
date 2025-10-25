import * as PIXI from 'pixi.js'
import { scale, unscale } from './view'
import ContentContainer from './content-container'
import Engine from './engine'
import CardInteractions from './card-interactions'
import * as log from '../log'

export default class CardContainer extends ContentContainer {
  /**
   * @param {*} env 
   * @param {import('./engine').default } engine 
   * @param {*} spriteSheet 
   * @param {PIXI.Sprite} avatar 
   * @param {import('../game/card-handler').default} handler 
   */
  constructor(env, engine, spriteSheet, avatar, handler) {
    super(env, engine.view, spriteSheet)
    this.engine = engine
    this.handler = handler
  
    this.cardSize = env.card
    const cardWidth = this.cardSize.width
    const cardHeight = this.cardSize.height
    const positionY = scale(cardHeight / 2)
    this.positions = [
      { id: CardContainer.POSITION.DECK, x: 0, y:positionY, zIndex: 5, card: null },
      { id: CardContainer.POSITION.ONE, x: 0, y:positionY, zIndex: 3, card: null },
      { id: CardContainer.POSITION.TWO, x: 0, y:positionY, zIndex: 2, card: null },
      { id: CardContainer.POSITION.THREE, x: 0, y:positionY, zIndex: 1, card: null }
    ]

    // required to make zIndex work
    this.content.sortableChildren = true

    // set the player avatar and counter
    this.avatar = new AvatarContainer(this.env.avatar, avatar)
    this.addContentChild(this.avatar)

    // card info
    this.cardInfo = { isWaiting: false, isDisplayed: false }

    // now calculate the x positions of the card slots
    
    // TODO - the below is not really completely understood
    // Why do we need to unscale() avatar.width?
    let positionX = scale(this.avatar.position.x) + unscale(avatar.width) // + env.padding

    this.positions[CardContainer.POSITION.ONE].x = positionX
    positionX += scale(cardWidth / 1.5)
    this.positions[CardContainer.POSITION.TWO].x = positionX
    positionX += scale(cardWidth / 1.5)
    this.positions[CardContainer.POSITION.THREE].x = positionX

    /** @type {[import('./card-sprite').default]} */
    this.deck = []
  }

  /**
   * 
   * @param {import('./board').default} board 
   * @param {*} isPlayer 
   */
  alignToBoard(board, isPlayer) {
    if (isPlayer) {
      this.activeLocation = board.playerCardLocation
      this.inActiveLocation = {
        x: this.activeLocation.x,
        y: (this.activeLocation.y + (this.height * 0.1))
      }
    } else {
      this.activeLocation = board.opponentCardLocation
      this.inActiveLocation = {
        x: this.activeLocation.x,
        y: (this.activeLocation.y - (this.height * 0.1))
      }
    }
    
    this.position.set(this.inActiveLocation.x, this.inActiveLocation.y)
  }

  clearDeck(then) {
    const cards = []
    for(let position of this.positions) {
      if (position.card) {
        cards.push(position.card)
        position.card = null
      }
    }

    for(let card of this.deck) {
      cards.push(card)
    }

    this.view.fadeOut(cards, () => {
      for(let card of cards) {
        this.removeContentChild(card)
      }
      then()
    })
  }

  loadDeck(cards, then) {
    this.deck = []
    for(let card of cards) {
      card = this.view.makeCard(this.spriteSheet, card, this.spriteSheet.unflipped)  
      this.deck.push(card)
    }

    // log.debug(`CardContainer.loadDeck(${this.handler.id}) ${this.deck.length}`)

    // the last card is at the end of the array
    const tempDeck = [].concat(this.deck)
    const deckPosition = this.positions[CardContainer.POSITION.DECK]
    const cardWidth = tempDeck[0].width
    const from = {
      x: (cardWidth * -1),
      y: deckPosition.y
    }
    const to = {
      x: deckPosition.x + (cardWidth / 2),
      y: deckPosition.y
    }

    this._animateCardsOntoDeck(tempDeck, from, to, () => {
      this._animateDeckFlipTo(CardContainer.POSITION.THREE, () => {
        this._animateDeckFlipTo(CardContainer.POSITION.TWO, () => {
          this._animateDeckFlipTo(CardContainer.POSITION.ONE, () => {
            // the last card takes the deck position
            const card = this.deck.shift()
            this._placeCardInPosition(card, this.positions[CardContainer.POSITION.DECK])

            this._setUpInteractions()
            this._updateHandlerCards()
            then()
          })
        })
      })
    })
  }

  startTurn() {
    // log.debug(`CardContainer(${this.handler.id}).startRound()${this._describe()}`)
    this.view.move(this, this.activeLocation, Engine.DURATION.MOVE_NORMAL, () => {
      if (this.interactions) {
        this.interactions.enable()
      }
      this.handler.turnStarted()
      this.avatar.update(this.handler)
    })
  }

  endTurn() {
    // log.debug(`CardContainer(${this.handler.id}).endRound()${this._describe()}`)
    if (this.interactions) {
      this.interactions.disable()
    }

    this.view.move(this, this.inActiveLocation, Engine.DURATION.MOVE_NORMAL, () => {
      this.handler.turnEnded()
      this.avatar.update(this.handler)
    })
  }

  /**
   * @param {import('./card-sprite').default} card 
   */
  triggerCardInfoDisplay(card) {
    if (this.cardInfo.isDisplayed) {
      this.engine.board.clearCardInfo()
    } else if (this.cardInfo.isWaiting) {
      return
    }

    this.cardInfo.isWaiting = true
    this.cardInfo.isDisplayed = false
    this.engine.timer.onceAfter(Engine.DELAY.DISPLAY_CARD_INFO, () => {
      if (this.cardInfo.isWaiting) {
        log.debug(`CardContainer.triggerCardInfoDisplay() ${card._describe()}`)
        this.engine.board.displayCardInfo(card)
        this.cardInfo.isDisplayed = true
        this.cardInfo.isWaiting = false
      }
    })
  }

  cancelCardInfoDisplay() {
    if (this.cardInfo.isDisplayed) {
      log.debug('CardContainer.cancelCardInfoDisplay()')
      this.engine.board.clearCardInfo()
    }
    this.cardInfo.isDisplayed = false
    this.cardInfo.isWaiting = false
  }

  /* =========    =========== */

  playCardAtPosition(positionId) {
    // log.debug(`CardContainer.autoHandlerPlaysCard() positionId:${positionId}`)
    const position = this.positions[positionId]
    if (position) {
      this._playCard(position.card, position)
    } else {
      log.error(`CardContainer.autoHandlerPlaysCard() invalid positionID:${positionId}`)
    }
  }

  discardCardAtPosition(positionId) {
    const position = this.positions[positionId]
    if (position) {
      this._discardCard(position.card, position)
    } else {
      log.error(`CardContainer.autoHandlerDiscardsCard() invalid positionID:${positionId}`)
    }
  }

  flipDeckCard() {
    this._actionStarted()
    const position = this.positions[CardContainer.POSITION.DECK]
    this.view.flipCard(position.card, () => {
      this._neutraliseCard(position.card, position)
      this.handler.cardFlipped(position.card.card)
      this._actionEnded()
    })
  }

  /* ====== Card actions ====== */

  cardActionPlays(positionId) {
    const position = this.positions[positionId]
    position.card.select()
    this.view.throw(position.card, this.playToLocation, () => {
      position.card.deselect()
      this._removeCard(position, true)
      this._refill(position, () => { 
        this._updateHandlerCards()  
      })
    })
  }

  async cardActionDiscards(positionId) {
    const position = this.positions[positionId]
    return new Promise(resolve => {
      position.card.select()
      this.view.throw(position.card, this.discardToLocation, () => {
        position.card.deselect()
        this._removeCard(position, true)
        this._refill(position, () => { 
          this._updateHandlerCards()
          resolve()
        })
      })
    })
  }

  /* ====== Card actions ====== */

  _animateCardsOntoDeck(deck, from, to, then) {
    if (deck.length === 0) {
      then()
      return
    }
  
    const card = deck.pop()
    this.addContentChild(card)
  
    card.position.set(from.x, from.y)
    card.angle = Engine.random(-5, 10)
    this.view.move(card, to, Engine.DURATION.MOVE_FAST, () => {
      this._animateCardsOntoDeck(deck, from, to, then)
    })
  }

  _animateDeckFlipTo(position, then) {
    position = this.positions[position]
    const card = this.deck.shift()
    card.angle = 0
    
    this.view.flipCard(card, () => {
      card.zIndex = position.zIndex
      position.card = card
  
      const to = {
        x: position.x + (card.width / 2),
        y: position.y
      }
      this.view.move(card, to, Engine.DURATION.MOVE_SLOW, () => {
        then()
      })
    })
  }

  _refill(position, then) {
    // log.debug('CardContainer._refill()')
    const batch = []
    switch(position.id) {
    case CardContainer.POSITION.THREE:
      // move two, one, deck
      batch.push({ from: CardContainer.POSITION.TWO, to: CardContainer.POSITION.THREE })
      // falls through
    case CardContainer.POSITION.TWO:
      // move one, deck
      batch.push({ from: CardContainer.POSITION.ONE, to: CardContainer.POSITION.TWO })
      // falls through
    case CardContainer.POSITION.ONE:
      // move deck
      batch.push({ from: CardContainer.POSITION.DECK, to: CardContainer.POSITION.ONE })
      this._moveCards(batch, () => {
        this._reloadDeck(then)
      })
      break
    case CardContainer.POSITION.DECK:
    default:
      this._reloadDeck(then)
    }
  }

  _reloadDeck(then) {
    // log.debug(`Cards._reloadDeck() ${this.deck.length}`)
    if (this.deck.length > 0) {
      const card = this.deck.shift()
      this._placeCardInPosition(card, this.positions[CardContainer.POSITION.DECK])
      then()
    } else {
      let reloadDeck = true
      for(let position of this.positions) {
        if (position.card) {
          // log.debug(`Cards._reloadDeck() reloadDeck=false because ${position.id}`)
          reloadDeck = false
          break
        }
      }
      if (reloadDeck) {
        this.loadDeck(this.handler.shuffleDeck(), then)
      } else {
        then()
      }
    }
  }

  _removeCard(position, immediate = false) {
    const card = position.card
    position.card = null
    if (card) {
      if (immediate) {
        super.removeContentChild(card)
      } else {
        this.view.fadeOut(card, () => {
          super.removeContentChild(card)
        })
      }
    }
    return card
  }

  _moveCards(moves, then) {
    let batch = []
    let cardToFlip = null
    for(let move of moves) {
      const from = this.positions[move.from]
      const to = this.positions[move.to]
      const card = from.card

      if (card) {
        if(!card.flipped) {
          cardToFlip = card
        }
  
        card.zIndex = to.zIndex
        to.card = card

        batch.push({
          sprite: card,
          location: {
            x: to.x + (card.width / 2),
            y: to.y
          }
        })
      }
      from.card = null
    }
    if (cardToFlip) {
      this.view.flipCard(cardToFlip, () => {
        this.view.moveBatch(batch, Engine.DURATION.MOVE_NORMAL, then)
      })
    } else {
      this.view.moveBatch(batch, Engine.DURATION.MOVE_NORMAL, then)
    }
  }

  _playCard(card, position) {
    /*
     Important note, the current energy check is only done for flipped cards
     This means that playing an unflipped card (from the deck) can be done without
     The player needing enough energy to do so - it's a risk/reward
     */
    if (card.flipped) {
      if (this.handler.canPlayCard(card.card)) {
        this._actionStarted()
        this.view.throw(card, this.playToLocation, () => {
          card.deselect()
          this.handler.playCard(card.card, true)
            .then(() => {
              this._playCardDone(position)
            })
        })
      } else {
        // Not enough energy
        log.debug(`CardContainer._playCard() not enough energy to play card ${card._describe()}`)
        this._displayMessage(this.env.messages.text.cannotPlayCard)
        // TODO - maybe add animation here
        this._neutraliseCard(card, position)
      }
    } else {
      this._actionStarted()
      this.view.throw(card, this.playToLocation, () => {
        this.view.flipCard(card, () => {
          card.deselect()
          this.handler.playCard(card.card, false)
            .then(() => {
              this._playCardDone(position)
            })
        })
      })
    }
  }

  _playCardDone(position) {
    this.avatar.update(this.handler)
    this._removeCard(position)
    if (this.handler.matchWillEnd) {
      this._actionEnded()
    } else {
      this._refill(position, () => { 
        this._actionEnded()
      })
    }
  }

  _discardCard(card, position) {
    this._actionStarted()
    this.view.throw(card, this.discardToLocation, () => {
      this.handler.cardDiscarded(card.card)
      this.avatar.update(this.handler)

      this._removeCard(position, true)
      this._refill(position, () => { 
        this._actionEnded()
      })
    })
  }

  _neutraliseCard(card, position) {
    card.markNeutral()
    card.deselect()
    this._placeCardInPosition(card, position)
  }

  _actionStarted() {
    this.handler.actionStarted()
  }

  _actionEnded() {
    this._updateHandlerCards()
    this.handler.actionEnded() 
  }

  _updateHandlerCards() {
    const positions = []
    for(let position of this.positions) {
      if (position.card) {
        positions.push({
          id: position.id,
          card: position.card.card,
          flipped: position.card.flipped
        })
      } else {
        positions.push({
          id: position.id,
          card: null,
          flipped: false
        })
      }
    }
    this.handler.positions = positions
  }

  _setUpInteractions() {
    if (this.playToLocation) {
      // Important, only set this up once - otherwise there will be weirdness due
      // to the changing width of this.content as cards are added/removed
      return
    }

    if (this.handler.isPlayer) {
      this.playToLocation = { x: (this.content.width / 2), y: scale(this.cardSize.height * -1) }
      this.discardToLocation = { x: (this.content.width / 2), y: scale(this.cardSize.height * 4) }
      // enable mouse/touch events
      this.interactions = new CardInteractions(this)
    } else {
      // this is the opponent
      this.playToLocation = { x: (this.content.width / 2), y: scale(this.cardSize.height * 2) }
      this.discardToLocation = { x: (this.content.width / 2), y: scale(this.cardSize.height * -4) }
    }
  }

  _placeCardInPosition(card, position) {
    card.position.x = position.x + (card.width / 2)
    card.position.y = position.y
    card.angle = 0
    card.zIndex = position.zIndex
    position.card = card
  }

  _displayMessage(text) {
    const message = new PIXI.Text(text, new PIXI.TextStyle(this.env.messages))
    message.anchor.set(0.5,1)
    message.position.set(this.env.messages.x, this.env.messages.y)

    this.addContentChild(message)
    this.engine.timer.onceAfter(Engine.DELAY.MESSAGE_FADE, () => {
      this.view.fadeOut(message, () => {
        this.removeContentChild(message)
      })
    })
  }

  _describe() {
    let result = '\nPOSITIONS:\n'
    for(let position of this.positions) {
      if (position.card) {
        result = `${result}  position:${position.id} card:${position.card._describe()}\n`
      } else {
        result = `${result}  position:${position.id} empty\n`
      }
    }

    result = `${result}DECK:\n`
    for(let card of this.deck) {
      result = `${result}  card:${card._describe()}\n`
    }
    return result
  }

  /* may be used by Game._matchEnded()
  clearDeck() {
    for(let position of this.positions) {
      if (position.card) {
        this.removeContentChild(position.card)
        position.card = null
      }
    }

    for(let card of this.contentChildrenOfType(CardSprite)) {
      this.removeContentChild(card)
    }
  }
  */
}

class AvatarContainer extends PIXI.Container {
  constructor(env, avatar) {
    super()

    this.position.set(env.x, env.y)

    this.avatar = avatar
    this.avatar.anchor.set(0, 0)
    this.avatar.position.set(0, 0)
    this.addChild(avatar)

    this.actionsRemaining = new PIXI.Text('', new PIXI.TextStyle(env.text))
    this.actionsRemaining.anchor.set(0.5, 0)
    this.actionsRemaining.position.set((this.avatar.width / 2), this.avatar.height)
    this.addChild(this.actionsRemaining)
  }

  update(state) {
    if ((state.isActive) && (state.actionsRemainingInRound > 0)) {
      this.actionsRemaining.text = state.actionsRemainingInRound
    } else {
      this.actionsRemaining.text = ''
    }
  }
}

CardContainer.POSITION = {
  DECK: 0,
  ONE: 1,
  TWO: 2,
  THREE: 3
}

CardContainer.MARK = {
  NEUTRAL: 0,
  PLAY: 1,
  DISCARD: 2
}