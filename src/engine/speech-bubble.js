import * as PIXI from 'pixi.js'

export default class SpeechBubble extends PIXI.Container {
  // Important - this should probably not be a ContentContainer
  // As that might cause scaling to be applied twice

  /**
   * 
   * @param {*} env 
   * @param {import('./view').default} view 
   * @param {string} title
   * @param {string} description
   */
  constructor(env, view, spreadSheet, title, description = null) {
    super()

    this.addChild(view.makeSprite(spreadSheet, env.background, false))

    if (description === null) {
      this.title = new PIXI.Text(title, env.text)
      this.title.anchor.set(0.5, 0.5)
      this.title.position.set(env.text.x, env.text.y)
      this.addChild(this.title)
    } else {
      this.title = new PIXI.Text(title, env.title)
      this.title.anchor.set(0, 0)
      this.title.position.set(env.title.x, env.title.y)
      this.addChild(this.title)
  
      description = new PIXI.Text(description, env.description)
      description.anchor.set(0, 0)
      description.position.set(env.description.x, env.description.y)
      this.addChild(description)
    }

    this.position.set(env.location.x, env.location.y)
    this.zIndex = 10
  }

  updateTitle(text) {
    this.title.text = text
  }
}