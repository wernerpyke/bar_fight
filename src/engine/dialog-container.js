import * as PIXI from 'pixi.js'
import { scale } from './view'
import ContentContainer from './content-container'

export default class DialogContainer extends ContentContainer {
  /**
   * 
   * @typedef {Object} DialogButton
   * @property {string} title
   * @property {function} action
   *  
   * @param {*} env 
   * @param {import('./view').default } view 
   * @param {*} spriteSheet
   * @param {[DialogButton]} buttons
   */
  constructor(env, view, spriteSheet, buttons) {
    super(env, view, spriteSheet)
    this.YUCK = scale(100) // TODO - yuck, PIXI.Text.height is worthless?

    this.nextY = 0
    this.title = new PIXI.Text(env.title.text, env.title)
    this.title.anchor.set(0.5, 0)
    this.title.position.set(this.centerX, this.nextY) 
    this.addContentChild(this.title)

    this.nextY += this.title.height + this.YUCK

    for(let button of buttons) {
      this._addButton(button.title, button.action)
    }
  }

  align() {
    this.view.center(this)
  }

  _addButton(title, onclick) {
    const button = this.view.makeButton(
      this.spriteSheet,
      this.spriteSheet.button,
      title, 
      this.env.buttonText)
    button.position.set(this.centerX, this.nextY)
    
    this.addContentChild(button)

    this.nextY += button.height

    button.onclick = onclick
    button.display(this.view)
    return button
  }
}