import CardHandler from './card-handler'

export default class PlayerCardHandler extends CardHandler {
  constructor(game, cards, spriteSheet) {
    super(game, cards, spriteSheet, true)
  }
}