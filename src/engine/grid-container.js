import * as PIXI from 'pixi.js'
import { scale } from './view'
import ContentContainer from './content-container'

export default class GridContainer extends ContentContainer {
  constructor(env, view, spriteSheet, title, sprites) {
    super(env, view, spriteSheet)
    const heading = new PIXI.Text(title, this.env.heading)
    heading.anchor.set(0.5,0)
    heading.position.set(this.centerX, 0)
    this.addContentChild(heading)

    let x = 0
    let y = heading.height + this.env.gridPadding

    y += sprites[0].height / 2
    for(let sprite of sprites) {
      x += (sprite.width / 2)
      sprite.position.set(x, y)
      this.addContentChild(sprite)
      // console.log(`GridContainer() ADDED AT x:${x} y:${y}`)
      x += (sprite.width / 2) + this.env.gridPadding
      if (x >= scale(this.env.width)) {
        x = 0
        y += sprite.height // important, not (sprite.height / 2) because we're going from middle of row 1 to middle of row 2
        // console.log(`GridContainer() new ROW x:${x} y:${y}`)
      } else {
        // console.log(`GridContainer() nextX:${x}`)
      }
    }
  }
}