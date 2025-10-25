import * as PIXI from 'pixi.js'
import CardContainer from './card-container'

export default class CardSprite extends PIXI.Container {
  constructor(front, back, card, env) {
    super()

    this.card = card

    this.front = new PIXI.Sprite(front)
    this.back = new PIXI.Sprite(back)
    this.front.anchor.set(0.5, 0.5)
    this.back.anchor.set(0.5, 0.5)

    this.titleText = new PIXI.Text(this.title, new PIXI.TextStyle(env.title))
    this.titleText.anchor.set(0.5,1)
    this.titleText.position.set(env.title.x, env.title.y)

    this.cost = new PIXI.Text(card.cost, new PIXI.TextStyle(env.cost))
    this.cost.anchor.set(1,0)
    this.cost.position.set(env.cost.x, env.cost.y)

    this.scaleNormal = 1
    this.scaleUp = 1.1
    
    this.scale.x = this.scaleNormal
    this.scale.y = this.scaleNormal

    this.marked = {
      to: CardContainer.MARK.NEUTRAL,
      outline: null
    }

    this.flipped = false
    this.addChild(this.back)
  }

  flip() {
    this.flipped = true
    this.removeChild(this.back)
    this.addChild(this.front)
    this.addChild(this.titleText)
    this.addChild(this.cost)
  }

  select() {
    this.scale.x = this.scaleUp
    this.scale.y = this.scaleUp
    this.zIndex += 5
  }

  deselect() {
    this.scale.x = this.scaleNormal
    this.scale.y = this.scaleNormal
    this.zIndex -= 5
  }

  markNeutral() {
    this.marked.to = CardContainer.MARK.NEUTRAL
    this.angle = 0
  }

  markToPlay() {
    this.marked.to = CardContainer.MARK.PLAY
    if (this.angle < 10) {
      this.angle++
    }
  }

  markToDiscard() {
    this.marked.to = CardContainer.MARK.DISCARD
    if (this.angle > -10) {
      this.angle--
    }
  }

  get title() {
    return `${this.card.title} ${toRomanNumerals(this.card.level)}`
  }

  get description() {
    return this.card.description
  }

  _describe() {
    return `${this.card.type}${this.card.level} ${this.card.cost}`
  }
}

function toRomanNumerals(number) {
  switch(number) {
  case 1:
    return 'I'
  case 2:
    return 'II'
  case 3:
    return 'III'
  default:
    return number
  }
}