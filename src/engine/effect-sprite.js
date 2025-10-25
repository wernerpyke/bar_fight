import * as PIXI from 'pixi.js'
import { scale } from './view'

export default class EffectSprite extends PIXI.Sprite {
  constructor(texture, textStyle) {
    super(texture)
    this.anchor.set(0.5, 0.5)
    this.textStyle = textStyle
  }

  updateCounter(value) {
    // console.log(`EffectSprite.updateCounter() h:${this.height} sh:${scale(this.height)}`)
    if (value) {
      if(!this.counter) {
        this.counter = new PIXI.Text('', this.textStyle)
        this.counter.anchor.set(0.5, 0.5)
        this.counter.position.set(0, scale(this.height / 2))
        this.addChild(this.counter)
      }
      this.counter.text = `${value}`
    }
  }
}