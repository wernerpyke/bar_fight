import ContentContainer from './content-container'

export default class MainMenu extends ContentContainer {
  /**
   * @typedef {import('../game/card').default} Card
   * 
   * @typedef {Object} MainMenuHandler
   * @property {function()} playGame
   * @property {function()} displayGuide
   *  
   * @param {*} env 
   * @param {*} view
   * @param {*} spriteSheet
   * @param {MainMenuHandler} handler
   */
  constructor(env, view, spriteSheet, handler) {
    super(env, view, spriteSheet)
    this.handler = handler

    this.view.centerHorizontal(this)
    this.position.y = env.location.y

    this.view.fadeIn(this, () => {
      const playButton = this.view.makeButton(spriteSheet, env.buttons.sprite, env.buttons.play.title, env.buttons.font)
      this.addContentChild(playButton)
      playButton.position.set(this.centerX, env.buttons.play.y)
      playButton.onclick = () => {
        handler.playGame()
      }
      playButton.display(this.view)

      const guideButton = this.view.makeButton(spriteSheet, env.buttons.sprite, env.buttons.guide.title, env.buttons.font)
      this.addContentChild(guideButton)
      guideButton.position.set(this.centerX, env.buttons.guide.y)
      guideButton.onclick = () => {
        handler.displayGuide()
      }
      guideButton.display(this.view)
    })
  }
}