import * as PIXI from 'pixi.js'
import { scale } from './view'
// import * as log from '../log'

export default class ContentContainer extends PIXI.Container {
  /**
   * 
   * @param {*} env 
   * @param {import('./view').default} view 
   * @param {*} spriteSheet 
   */
  constructor(env, view, spriteSheet) {
    super()
    // Important: clone env because of /= scaleFactor below and not
    // wanting to update the global Env() values if this container is re-created multiple times
    this.env = Object.assign({}, env)
    this.env.scaledWidth = this.env.width
    this.env.scaledHeight = this.env.height

    this.env.paddingTop = 0
    this.env.paddingLeft = 0
    if (Number.isInteger(this.env.padding)) {
      this.env.paddingTop = this.env.padding
      this.env.paddingLeft = this.env.padding
    } else if (this.env.padding) {
      this.env.paddingTop = (this.env.padding.top) ? this.env.padding.top : 0
      this.env.paddingLeft = (this.env.padding.left) ? this.env.padding.left : 0
    }

    this.spriteSheet = spriteSheet
    this.view = view

    const scaleFactor = this.view.env.scaleFactor
    if (scaleFactor !== 1) {
      this.scale.x = scaleFactor
      this.scale.y = scaleFactor
      // Important - PIXI.Texture.White does not scale by itself based on it's parent scale
      this.env.scaledWidth = (this.env.width / scaleFactor)
      this.env.scaledHeight = (this.env.height / scaleFactor)
    } else {
      // TODO - it is unclear whether this is correct
      this.env.scaledWidth = scale(this.env.width)
      this.env.scaledHeight = scale(this.env.height)
    }

    if (env.background) {
      if (env.background.sprite) {
        this.background = this.view.makeSprite(this.spriteSheet, env.background.sprite, false)
        this.addChild(this.background)
      } else if (env.background.color) {
        this.background = new PIXI.Sprite(PIXI.Texture.WHITE)
        this.background.tint = env.background.color
        if (env.background.alpha) {
          this.background.alpha = env.background.alpha
        }
        this.background.width = this.env.scaledWidth
        this.background.height = this.env.scaledHeight
        this.background.position.set(0, 0)
        this.addChild(this.background)
      }
    }

    this.content = new PIXI.Container()
    this.content.position.set(this.env.paddingLeft, this.env.paddingTop)
    this.addChild(this.content)
    this.view.add(this)
  }

  contentChildAt(index) {
    return this.content.getChildAt(index)
  }

  addContentChild(child) {
    this.content.addChild(child)
  }

  removeContentChild(child) {
    this.content.removeChild(child)
  }

  clearContents() {
    this.content.removeChildren()
  }

  contentChildrenOfType(type) {
    const result = []
    for(let child of this.content.children) {
      if (child instanceof type) {
        result.push(child)
      }
    }
    return result
  }

  clearContentsOfType(type) {
    let i = 0
    while(i < this.content.children.length) {
      if (this.content.getChildAt(i) instanceof type) {
        this.content.removeChildAt(i)
      } else {
        i++
      }
    }
  }

  locationIsWithinContent(location) {
    // TODO - the below should take size.padding into consideration
    
    // also consider adding a method to deal with
    // board.interaction.getLocalPosition()
    
    return (location.x > 0) && 
      (location.y > 0) &&
      (location.x < this.env.width) && 
      (location.y < this.env.height)
  }

  get centerX() {
    return scale(this.env.width / 2)
  }

  center() {
    const backgroundCenter = this.view.calculateCenterLocation(this.background)
    this.position.x = backgroundCenter.x
    this.position.y = backgroundCenter.y
  }

  /*
  tileContentSprites(spriteSheet) {
    if (this.content) {
      this.removeChild(this.content)
    }
    this.content = this.view.tileSprites(spriteSheet, this.env)

    this.addChild(this.content)
    this.view.center(this.content, this)
  }
  */

  /*
  relativeLocationOf(container, content) {
    const target = {
      x: (container.x + container.content.x + content.x),
      y: (container.y + container.content.y + content.y)
    }
    const my = {
      x: (this.x + this.content.x),
      y: (this.y + this.content.y)
    }

    let relative = {
      x: 0,
      y: 0
    }

    relative.x = (target.x - my.x)
    relative.y = (target.y - my.y)

    // relative.y = 0 // -550 // -1136

    log.debug(`GameContainer.relativeLocationOf() 
      me:${JSON.stringify(my)}
      target:${JSON.stringify(target)}
      relative:${JSON.stringify(relative)}
      `)


    return relative
  }
  */
}