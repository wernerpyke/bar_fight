import { scale } from './view'
import CardContainer from './card-container'

export default class CardInteractions {
  /**
   * @param {CardContainer} cardContainer 
   */
  constructor(cardContainer) {
    this.cardContainer = cardContainer
    this.cardSize = cardContainer.cardSize
    this.positions = cardContainer.positions
    this.view = cardContainer.view

    this.cardContainer.interactive = true
    this.cardContainer.buttonMode = true
        
    this.cardContainer.on('pointerdown', (event) => { 
      if (!this.enabled) {
        return
      }

      const location = event.data.getLocalPosition(this.cardContainer)
      this.interaction = {
        data: event.data,
        start: location
      }

      const position = this._positionAt(location)
      if (position >= 0) {
        this.selectedPosition = position
        this._startSelect(position)
      }
    })

    this.cardContainer.on('pointermove', () => {
      if ((!this.enabled) || (!this.interaction)) {
        return
      }
    
      const location = this.interaction.data.getLocalPosition(this.cardContainer)
      if (this.selectedPosition) {
        const deltaX = location.x - this.interaction.start.x
        const deltaY = location.y - this.interaction.start.y
        this._moveSelect(deltaX, deltaY)
      }
    })

    const endSelect = () => {
      if ((this.enabled) && (this.interaction)) {
        this._endSelect()
      }
      this.interaction = null
    }

    this.cardContainer.on('pointerup', endSelect)
    this.cardContainer.on('pointerupoutside', endSelect)
  }

  enable() {
    this.enabled = true
  }

  disable() {
    this.enabled = false
  }

  _positionAt(location) {
    for(let i = 0; i < this.positions.length; i++) {
      const position = this.positions[i]
      if (position.card) {
        const fromX = position.x
        const toX = position.x + scale(this.cardSize.width)
        if ((location.x >= fromX) && 
          (location.x <= toX)) {
          return i
        }
      }
    }
    return -1
  }

  _startSelect(position) {
    // log.debug(`Cards.startSelect() position:${position}`)
    this.selectedPosition = this.positions[position]
    if (this.selectedPosition.card) {
      this.selectedPosition.card.select()
      this.cardContainer.triggerCardInfoDisplay(this.selectedPosition.card)
    } else {
      this.selectedPosition = null
    }
  }

  _endSelect() {
    if (!this.selectedPosition) {
      return
    }
    this.cardContainer.cancelCardInfoDisplay()

    const position = this.selectedPosition
    const card = position.card

    switch (card.marked.to) {
    case CardContainer.MARK.PLAY:
      this.cardContainer._playCard(card, position)
      break
    case CardContainer.MARK.DISCARD:
      this.cardContainer._discardCard(card, position)
      break
    case CardContainer.MARK.NEUTRAL:
    default:
      if(card.flipped) {
        this.cardContainer._neutraliseCard(card, position)
      } else {
        // TODO - this is a little shaky
        // it assumes that only the top deck card could be unflipped
        this.cardContainer.flipDeckCard()
      }
    }
    this.selectedPosition = null
  }

  _moveSelect(deltaX, deltaY) {
    if ((!this.selectedPosition) || (!this.selectedPosition.card)) {
      return
    }

    const card = this.selectedPosition.card

    // drag the selected card
    // cards can only move up or down
    const newY = this.selectedPosition.y + deltaY
    const totalDeltaY = this.selectedPosition.y - newY
    card.position.set(card.position.x, newY)

    if (Math.abs(totalDeltaY) > (this.cardSize.height / 4)) {
      if (totalDeltaY > 0) {
        card.markToPlay()
      } else {
        card.markToDiscard()
      }
    } else {
      card.markNeutral()
    }
  }
}