import * as PIXI from 'pixi.js'
import { Ease } from 'pixi-ease'

import CardSprite from './card-sprite'
import CharacterSprite from './character-sprite'
import EffectSprite from './effect-sprite'
import Engine from './engine'
import Timer from './timer'
import Button from './button'
import GridContainer from './grid-container'
// import * as log from '../log'

const viewScale = {
  resolution: 1, 
  scaleFactor: 1,
  fontFactor: 1,
  coordinateFactor: 1,
  assetPostfix: ''
}
  
export function calculateViewScale(gameWidth, viewWidth, gameHeight, viewHeight) {
  viewScale.viewWidth = viewWidth
  viewScale.viewHeight = viewHeight
  if (window.devicePixelRatio >= 2) {
    viewScale.resolution = 2
    viewScale.scaleFactor = 1 // (viewHeight / gameHeight)
    viewScale.coordinateFactor = (1 / viewScale.resolution)
    viewScale.fontFactor = 1
    viewScale.assetPostfix = '@2x'
  } else if (window.devicePixelRatio >= 1.75) {
    viewScale.resolution = 1.75
    viewScale.assetPostfix = '@1.75x'
    viewScale.scaleFactor = 1
    viewScale.fontFactor = 1
    viewScale.coordinateFactor = 0.5 // (1 / viewScale.resolution)
  } else {
    viewScale.resolution = 1
    viewScale.assetPostfix = ''
    viewScale.scaleFactor = 1
    viewScale.fontFactor = 1.2
    viewScale.coordinateFactor = 1 // (1 / viewScale.resolution)
  }

  const widthScale = viewWidth * viewScale.resolution / gameWidth
  const heightScale = viewHeight * viewScale.resolution / gameHeight
  let scaleFactor = (widthScale < heightScale) ? widthScale : heightScale
  if (scaleFactor > 1) {
    if (scaleFactor <= 1.1) {
      scaleFactor = 1
    } else if (scaleFactor < 1.4) {
      /* 
        TODO - WTF
        See Board.playerCardLocation()
        On desktop, if scaleFactor !== 1 then the player's card location.y is wrong
        It somehow has to do with the relationship between scaleFactor and coordinateFactor
      */
      // scaleFactor = 1.1
      scaleFactor = 1
    } else {
      scaleFactor = 1.1
    }
  }

  // console.log(`devicePixelRatio:${window.devicePixelRatio} gameWidth:${gameWidth} viewWidth:${viewWidth} gameHeight:${gameHeight} viewHeight:${viewHeight}`)
  // console.log(`calculateViewScale() widthScale:${widthScale.toFixed(2)} heightScale:${heightScale.toFixed(2)} => ${scaleFactor.toFixed(2)}`)
  viewScale.scaleFactor = scaleFactor
  // console.log(`calculateViewScale() ${JSON.stringify(viewScale, null, 2)}`)
  
  return viewScale
}

export function scaleFont(size) {
  return (window.devicePixelRatio >= 1.75) ? (size * 0.5) : size
}

export function scale(coordinate) {
  return coordinate * viewScale.coordinateFactor
}

export function unscale(coordinate) {
  return coordinate / viewScale.coordinateFactor
}

export function spriteSheetPath(name) {
  return `assets/${name}${viewScale.assetPostfix}.json`
}

export function deviceInfo() {
  const mobile = PIXI.utils.isMobile
  const result = {
    userAgent: navigator.userAgent,
    formFactor: null,
    manufacturer: null,
    browser: null
  }

  if (mobile.phone) {
    result.formFactor = 'Phone'
  } else if (mobile.tablet) {
    result.formFactor = 'Tablet'
  } else {
    result.formFactor = 'Desktop'
  }

  if (mobile.apple.device) {
    result.manufacturer = 'Apple'
  } else if (mobile.android.device) {
    result.manufacturer = 'Android'
  } else {
    result.manufacturer = 'Other'
  }

  const agent = navigator.userAgent.toLowerCase()
  if (agent.indexOf('chrome') !== -1 ) {
    result.browser = 'Chrome'
  } else if (agent.indexOf('firefox') !== -1 ) {
    result.browser = 'Firefox'
  } else if (agent.indexOf('msie') !== -1 ) {
    result.browser = 'IE'
  } else if (agent.indexOf('edge') !== -1 ) {
    result.browser = 'IE Edge'
  } else if (agent.indexOf('safari') !== -1 ) {
    result.browser = 'Safari'
  } else if (agent.indexOf('opera') !== -1 ) {
    result.browser = 'Opera'
  } else {
    result.browser = 'Other'
  }

  return result
}

export default class View {
  constructor(env) {
    this.env = {
      width: viewScale.viewWidth, // env.width,
      height: viewScale.viewHeight, // env.height,
      scaleFactor: viewScale.scaleFactor,
      cards: env.cards,
      grid: env.grid
    }

    // Use the native window resolution as the default resolution
    // will support high-density displays when rendering
    PIXI.settings.RESOLUTION = viewScale.resolution // window.devicePixelRatio
    
    // If true PixiJS will Math.floor() x/y values when rendering, stopping pixel interpolation. 
    // Advantages can include sharper image quality (like text) and faster rendering on canvas. The main disadvantage is movement of objects may appear less smooth.
    PIXI.settings.ROUND_PIXELS = true

    /* Do not use
    // Disable interpolation when scaling, will make texture be pixelated
    // PIXI.settings.SCALE_MODE = PIXI.SCALE_MODES.NEAREST
    */

    this.app = new PIXI.Application({ 
      width: this.env.width,
      height: this.env.height,
      antialias: true,    // default: false
      transparent: true,
      autoDensity: true, // very important, to enable @2x scaling
      resolution: viewScale.resolution
    })
    this.app.renderer.autoResize = true

    this.timer = new Timer(this.app)

    // TODO - necessary to make zIndex work?
    // this.app.stage.sortableChildren = true

    env.container.appendChild(this.app.view)
  }

  /**
   * 
   * @param {*} spriteSheet 
   * @param {*} card 
   * @param {*} unflipped 
   * @returns {CardSprite}
   */
  makeCard(spriteSheet, card, unflipped) {
    const spriteSheetId = spriteSheetPath(spriteSheet.id)
    const env = this.env.cards.card
    const front = this.resources[spriteSheetId].textures[card.background]
    const back = this.resources[spriteSheetId].textures[unflipped]

    const sprite = new CardSprite(front, back, card, env)
    return sprite
  }

  /** @returns {CharacterSprite} */
  makeCharacter(spriteSheet, spriteName) {
    const spriteSheetId = spriteSheetPath(spriteSheet.id)
    const sprite = this.resources[spriteSheetId].textures[spriteName]
    const character = new CharacterSprite(sprite)
    return character
  }

  /** @returns {EffectSprite} */
  makeEffect(spriteSheet, spriteName, textStyle) {
    const spriteSheetId = spriteSheetPath(spriteSheet.id)
    const texture = this.resources[spriteSheetId].textures[spriteName]
    const effect = new EffectSprite(texture, textStyle)
    return effect
  }

  /** @returns PIXI.Sprite */
  makeSprite(spriteSheet, spriteName, anchorCenter = true) {
    const spriteSheetId = spriteSheetPath(spriteSheet.id)
    const texture = this.resources[spriteSheetId].textures[spriteName]
    const sprite = new PIXI.Sprite(texture)
    if (anchorCenter) {
      sprite.anchor.set(0.5, 0.5)
    } else {
      sprite.anchor.set(0,0)
    }
    return sprite
  }

  makeButton(spriteSheet, spriteName, text, textStyle, description = null, descriptionStyle = null) {
    const spriteSheetId = spriteSheetPath(spriteSheet.id)
    const texture = this.resources[spriteSheetId].textures[spriteName]
    return new Button(texture, text, textStyle, description, descriptionStyle)
  }

  displayGrid(env, spriteSheet, title, sprites) {
    const grid = new GridContainer(env, this, spriteSheet, title, sprites)
    this.add(grid)
    this.center(grid)
    return grid
  }

  add(sprite) {
    this.app.stage.addChild(sprite)
  }

  remove(child) {
    this.app.stage.removeChild(child)
  }

  move(sprite, location, duration, then = null) {
    let x = (location.x !== null) ? location.x : sprite.x
    let y = (location.y !== null) ? location.y : sprite.y

    const distance = Math.abs(sprite.x - x) + Math.abs(sprite.y - y)
    if (distance === 0) {
      if (then) {
        then()
      }
      return
    }

    const ease = new Ease({ duration: duration, ease: 'easeInOutQuad' })
    ease.add(sprite, {  x: x, y: y })
    if (then) {
      ease.once('complete', () => { then() })
    }
  }

  moveBatch(sprites, duration, then) {
    if (sprites.length === 0) {
      then()
      return
    }

    const ease = new Ease({ duration: duration, ease: 'easeInOutQuad' })
    for (let sprite of sprites) {
      let x = (sprite.location.x !== null) ? sprite.location.x : sprite.sprite.x
      let y = (sprite.location.y !== null) ? sprite.location.y : sprite.sprite.y
      ease.add(sprite.sprite, {  x: x, y: y })
    }
    ease.once('complete', () => { then() })
  }

  moveSequence(sprite, sequence, duration, then) {
    const s = new MoveSequence(sprite, sequence, duration, then)
    s.run()
  }

  /**
   * 
   * @param {CharacterSprite} attacker
   * @param {*} location
   * @param {CharacterSprite} defendant
   * @param {function} checkpoint
   * @param {function} then
   */
  animateAttack(attacker, location, defendant, checkpoint, then) {
    const attack = new Ease({duration: Engine.DURATION.MOVE_NORMAL, ease: 'easeInQuad'})
    const back = new Ease({duration: Engine.DURATION.MOVE_NORMAL, ease: 'easeInQuad'})
    const shake = new Ease({duration: Engine.DURATION.SHAKE_SHORT, ease: 'easeInQuad'})
    attack.add(attacker, { x: location.attack.x, y: location.attack.y })
    attack.once('complete', () => { 
      back.add(attacker, { x: location.neutral.x, y: location.neutral.y })
      shake.add(defendant, { shake: 5 })
      checkpoint()
      back.once('complete', () => { 
        then()
      })
    })
  }

  /**
   * @param {CharacterSprite} defender
   * @param {*} location
   * @param {function} checkpoint
   * @param {function} then
  animateDefend(defender, location, checkpoint, then) {
    const defend = new Ease({duration: Engine.DURATION.MOVE_NORMAL, ease: 'easeInQuad'})
    const back = new Ease({duration: Engine.DURATION.MOVE_NORMAL, ease: 'easeInQuad'})
    defend.add(defender, { x: location.defend.x, y: location.defend.y })
    defend.once('complete', () => {
      back.add(defender, { x: location.neutral.x, y: location.neutral.y })
      checkpoint()
      back.once('complete', () => { 
        then()
      })
    })
  }
  */

  /**
   * @param {CharacterSprite} character 
   * @param {function} checkpoint
   * @param {function} then
   */
  animateSwell(character, checkpoint, then) {
    const downScale = character.scale.x
    const upScale = downScale * 1.1
    const up = new Ease({ duration: Engine.DURATION.SCALE, ease: 'easeInQuad' })
    const down = new Ease({ duration: Engine.DURATION.SCALE, ease: 'easeInQuad' })

    up.add(character, { scale: upScale })
    up.once('complete', () => {
      checkpoint()
      down.add(character, { scale: downScale })
      down.once('complete', () => {
        then()
      })
    })
  }

  /**
   * @param {CharacterSprite} character
   * @param {function} checkpoint
   * @param {function} then
   */
  animateShrink(character, checkpoint, then) {
    const downScale = character.scale.x
    const upScale = downScale * 0.9
    const up = new Ease({ duration: Engine.DURATION.SCALE, ease: 'easeInQuad' })
    const down = new Ease({ duration: Engine.DURATION.SCALE, ease: 'easeInQuad' })

    up.add(character, { scale: upScale })
    up.once('complete', () => {
      checkpoint()
      down.add(character, { scale: downScale })
      down.once('complete', () => {
        then()
      })
    })
  }

  /**
   * @param {CharacterSprite} character
   */
  evaporateCharacterChange(character, value, textStyle) {
    const fromX = Engine.random(-20, 20) // TODO - hard-coded
    const toX = (fromX * 2)

    const text = new PIXI.Text(`${value}`, textStyle)
    text.anchor.set(0.5, 1)
    text.position.set(fromX, -40) // TODO - hard-coded
    character.addChild(text)

    const ease = new Ease({ duration: Engine.DURATION.FADE_SLOW, ease: 'easeInQuad' })
    this.timer.onceAfter(200, () => { // TODO - hard-coded
      ease.add(text, { x: toX, y: -80, alpha: 0.5 }) // TODO - hard-coded
        .once('complete', () => {  character.removeChild(text) })
    })
  }

  scaleBatch(sprites, then = null) {
    const ease = new Ease({ duration: Engine.DURATION.SCALE, ease: 'easeInQuad' })
    for(let sprite of sprites) {
      ease.add(sprite.sprite, { scale: sprite.scale })
    }
    if (then) {
      ease.once('complete', () => { then() })
    }
  }

  scale(sprite, from, to, then = null) {
    sprite.scale.set(from, from)
    const ease = new Ease({ duration: Engine.DURATION.SCALE, ease: 'easeInQuad' })
    ease.add(sprite, { scale: to })
    if (then) {
      ease.once('complete', () => { then() })
    }
  }

  shake(sprite, then) {
    const ease = new Ease({ duration: Engine.DURATION.SHAKE_LONG, ease: 'easeInOutQuad' })
    ease.add(sprite, { shake: (sprite.width / 4), scale: 0.5 })
      .once('complete', () => { 
        then() 
      })
  }

  throw(sprite, location, then) {
    location = this.resolveLocation(location, sprite)

    let angle = Engine.random(0, 22)
    if (location.y > 0) {
      angle *= -1
    }

    const scale = new ScaleSprite(sprite, sprite.scale.x, (sprite.scale.x * 1.2))
    const ease = new Ease({ duration: Engine.DURATION.THROW_CARD, ease: 'easeInOutQuad' })
    ease.add(sprite, {  x: location.x, y: location.y, angle: angle }) // , { wait: 200 }
      .on('each', () => {
        scale.update()
      })
      .once('complete', () => { 
        then() 
      })
  }

  flipCard(card, then) {
    const duration = Engine.DURATION.FLIP_CARD / 2
    const easeIn = new Ease({ duration: duration, ease: 'easeInOutQuad' })
    const easeOut = new Ease({ duration: duration, ease: 'easeInOutQuad' })

    const flipIn =  { shake: 10, alpha: 0.5, scale: card.scaleUp }  // { skewY: 1.51 }
    const flipOut = { alpha: 1, scale: card.scaleNormal }  // { skewY: 0 }

    easeIn.add(card, flipIn)
      .once('complete', () => {
        card.flip()
        easeOut.add(card, flipOut )
          .once('complete', () => {
            then()
          })
      })
  }

  fadeOut(sprite, then = null) {
    let invalid = false
    if(!sprite) {
      invalid = true
    } else if (Array.isArray(sprite) && (sprite.length === 0)) {
      invalid = true
    }
    if(invalid) {
      if (then) { then() }
      return
    }

    const ease = new Ease({ duration: Engine.DURATION.FADE_NORMAL, ease: 'easeInQuad' })
    if (Array.isArray(sprite)) {
      for(let s of sprite) {
        ease.add(s, { alpha: 0 })  
      }
    } else {
      ease.add(sprite, { alpha: 0 })
    }

    if(then) {
      ease.once('complete', () => {  then() })
    }
  }

  fadeIn(sprite, then = null, duration = Engine.DURATION.FADE_NORMAL) {
    let invalid = false
    if(!sprite) {
      invalid = true
    } else if (Array.isArray(sprite) && (sprite.length === 0)) {
      invalid = true
    }
    if(invalid) {
      if (then) { then() }
      return
    }

    const ease = new Ease({ duration: duration, ease: 'easeInQuad' })
    if (Array.isArray(sprite)) {
      for(let s of sprite) {
        s.alpha = 0
        ease.add(s, { alpha: 1 })  
      }
    } else {
      sprite.alpha = 0
      ease.add(sprite, { alpha: 1 })
    }
    
    if (then) {
      ease.once('complete', () => { then() })
    }
  }

  calculateCenterLocation(sprite, into = null) {
    if (!into) {
      into = this.env
    }
    
    const x = (into.width - sprite.width) / 2
    const y = (into.height - sprite.height) / 2
    return { x: x, y: y }
  }

  center(sprite, into = null) {
    if (!into) {
      into = this.env
    }
    
    const x = (into.width - sprite.width) / 2
    const y = (into.height - sprite.height) / 2
    sprite.position.set(x, y)

    // console.log(`CENTER ${sprite.width} into ${into.width} => ${x}`)
    // this.debugOutline(sprite)
  }

  centerHorizontal(sprite, into = null) {
    if (!into) {
      into = this.env
    }
    const x = (into.width - sprite.width) / 2
    sprite.position.set(x, sprite.position.y)
  }

  centerVertically(sprite, into = null) {
    if (!into) {
      into = this.env
    }
    const y = (into.height - sprite.height) / 2
    sprite.position.set(sprite.position.x, y)
  }

  centerText(text, style) {
    const t = new PIXI.Text(text, new PIXI.TextStyle(style))
    t.anchor.set(0.5, 0.5)
    t.position.set((this.env.width / 2), (this.env.height / 2))
    this.app.stage.addChild(t)
    return t
  }

  resolveLocation(location, sprite) {
    const resolved = {
      x: location.x ? location.x : sprite.x,
      y: location.y ? location.y : sprite.y
    }

    switch (resolved.y) {
    case View.LOCATION.TOP_OF_SCREEN:
      resolved.y = -1800 // TODO this is arbitrary
      resolved.y = -800
      break
    case View.LOCATION.BOTTOM_OF_SCREEN:
      resolved.y = 800 // TODO this is arbitrary
      break
    }

    switch(resolved.x) {
    case View.LOCATION.CENTER_OF_SCREEN:
      resolved.x = (this.env.width / 2)
      break
    }

    return resolved
  }

  rootLocation(sprite) {
    if (sprite.parent) {
      const parentLocation = this.rootLocation(sprite.parent)
      // console.log(`View.rootLocation() ${sprite.name} parent:${sprite.parent.name} => x:${sprite.x} + parentX:${parentLocation.x}`)
      return {
        x: sprite.x + parentLocation.x,
        y: sprite.y + parentLocation.y
      }
    } else {
      // console.log(`View.rootLocation() ${sprite.name} => x:${sprite.x}`)
      return {
        x: sprite.x,
        y: sprite.y
      }
    }
  }

  debugOutline(sprite) {
    const lineWidth = 4
    const outline = new PIXI.Graphics()
    outline.lineStyle(lineWidth, 0xFF0000, 1.0)

    outline.drawRect(0, 0, sprite.width, sprite.height)

    sprite.addChild(outline)
  }
}

View.LOCATION = {
  CENTER_OF_SCREEN: 'center',
  TOP_OF_SCREEN: 'top',
  BOTTOM_OF_SCREEN: 'bottom'
}

class ScaleSprite {
  constructor(sprite, from, to) {
    this.sprite = sprite
    this.baseScale =  from
    this.maxScale =  to
    this.scaleIncrement =  (to - from) / 10 // TODO: this "/ 10" is arbitrary, should somehow relate to FPS and duration
    this.currentScale =  sprite.scale.x
    this.scaleUp =  true
  }

  update() {
    if (this.scaleUp) {
      if (this.currentScale < this.maxScale) {
        this.currentScale += this.scaleIncrement
        if (this.currentScale > this.maxScale) {
          this.currentScale = this.maxScale
        }
      } else {
        this.scaleUp = false
      }
    } else {
      if (this.currentScale > this.baseScale) {
        this.currentScale -= this.scaleIncrement
        if (this.currentScale < this.baseScale) {
          this.currentScale = this.baseScale
        }
      }
    }
    this.sprite.scale.x = this.currentScale
    this.sprite.scale.y = this.currentScale
  }
}

class MoveSequence {
  constructor(sprite, sequence, duration, then) {
    this.sprite = sprite
    this.sequence = sequence
    this.duration = duration / sequence.length
    this.then = then
  }

  run() {
    if (this.sequence.length === 0) {
      this.then()
      return // done
    }
    const ease = new Ease({duration: this.duration, ease: 'easeInQuad'})
    ease.add(this.sprite, this.sequence.shift())
    ease.once('complete', () => { this.run() })
  }
}


/*
  tileSprites(spriteSheet, into) {
    // log.debug(`View.tileSprites() ${spriteSheet.id}`)

    const tileContainer = new PIXI.Container()

    let spriteNames = null
    const textures = []
    if (!Array.isArray(spriteSheet.tiles)) {
      spriteNames = []
      for(let i = 0; i < spriteSheet.tiles.count; i++) {
        const spriteName = `${spriteSheet.tiles.prefix}${(i+1)}${spriteSheet.tiles.suffix}`
        spriteNames.push(spriteName)
      }
    } else {
      spriteNames = spriteSheet.tiles
    }

    for (let spriteName of spriteNames) {
      const texture = this.resources[spriteSheet.id].textures[spriteName]
      textures.push(texture)
    }
  
    const xCount = into.width / this.env.tileWidth
    const yCount = into.height / this.env.tileHeight

    let textureIndex = 0
    for(let y = 0; y < yCount; y++) {
      for(let x = 0; x < xCount; x++) {
        const sprite = new PIXI.Sprite(textures[textureIndex])

        sprite.x = (x * this.env.tileWidth)
        sprite.y = (y * this.env.tileHeight)
        
        // log.debug(`View.tileSprites() ${spriteNames[textureIndex]} x:${sprite.x} y:${sprite.y} w:${sprite.width}`)

        textureIndex += 1
        textureIndex %= textures.length
        
        tileContainer.addChild(sprite)
        // this.debugOutline(sprite)
      }
    }
    return tileContainer
  }

  addOutline(sprite) {
    const lineWidth = 8
    const outline = new PIXI.Graphics()
    outline.lineStyle(lineWidth, 0xFFFFFF, 0.6)
    const x = this.env.unscaledTileWidth / 2
    const y = this.env.unscaledTileHeight / 2
    const radius = (this.env.unscaledTileWidth / 2) - lineWidth
    outline.drawCircle(x, y, radius)
    outline.name = 'outline'
    sprite.addChild(outline)
    return outline
  }

  removeOutline(sprite) {
    const outline = sprite.getChildByName('outline')
    if (outline) {
      sprite.removeChild(outline)
    }
  }

  */


/*
  alignBelow(sprite, below) {
    sprite.position.y = below.position.y + below.height + this.env.verticalPadding
  }

  alignAbove(sprite, above) {
    sprite.position.y = above.position.y - sprite.height - this.env.verticalPadding
  }

  alignBottom(sprite, into = null) {
    if (!into) {
      into = this.env
    }
    let padding = 0
    if(into.verticalPadding) {
      padding = into.verticalPadding
    }
    const y = into.height - sprite.height - padding
    sprite.position.y = y
  }

  alignTop(sprite, into = null) {
    if (!into) {
      into = this.env
    }
    let padding = 0
    if(into.verticalPadding) {
      padding = into.verticalPadding
    }
    const y = padding
    sprite.position.y = y
  }
  */

/*

makeAnimatedSprite(spriteSheet, frames) {
    // https://www.codeandweb.com/texturepacker/tutorials/how-to-create-sprite-sheets-and-animations-with-pixijs5
    // animatedCapguy = new PIXI.AnimatedSprite(sheet.animations["capguy"]);
    const textures = []
    for(let frame of frames) {
      const texture = this.resources[spriteSheet.id].textures[frame]
      textures.push(texture)
    }
    const sprite = new PIXI.AnimatedSprite(textures, true)

    sprite.animationSpeed = 0.1
    sprite.play()
    
    this.app.stage.addChild(sprite)
    
    return sprite
  }

*/

/*
function getContainerOf(content) {
  if (content.parent) {
    if (content.parent instanceof GameContainer) {
      // log.debug(`View.getContainerOf() returns ${content.parent.name}`)
      return content.parent
    } else {
      return getContainerOf(content.parent)
    }
  } else {
    log.error(`View.getContainerOf() no container for ${content.name}`)
    return null
  }
}
*/