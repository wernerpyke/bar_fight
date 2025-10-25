import CardHandler from './card-handler'
import { aiOpponentForLevel } from './ai/ai'

export default class OpponentCardHandler extends CardHandler {
  /**
   * 
   * @param {import('./game').default} game 
   * @param {*} spriteSheet 
   */
  constructor(game, cards, spriteSheet) {
    super(game, cards, spriteSheet, false)
    this.ai = aiOpponentForLevel(game.level, this)
  }

  /** @override */
  turnStarted() {
    super.turnStarted()
    this.ai.playNextCard()
  }

  /** @override */
  actionEnded(cardPositions) {
    super.actionEnded(cardPositions)

    // log.debug(`OpponentCardHandler.uiUpdateDone() active:${this.isActive}`)
    if (this.isActive && this.game.matchIsActive) {
      this.ai.playNextCard()
    }
  }
}
