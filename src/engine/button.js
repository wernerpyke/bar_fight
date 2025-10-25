import * as PIXI from 'pixi.js'

export default class Button extends PIXI.Sprite {
  constructor(texture, text, textStyle, description = null, descriptionStyle = null) {
    super(texture)
    this.anchor.set(0.5, 0.5)

    if (description) {
      const t = new PIXI.Text(text, textStyle)
      t.anchor.set(0.5, 1)
      this.addChild(t)

      descriptionStyle.wordWrapWidth = this.width * 0.9
      descriptionStyle.wordWrap = true
      const d = new PIXI.Text(description, descriptionStyle)
      d.anchor.set(0.5,0)
      this.addChild(d)
    } else if(text) {
      const t = new PIXI.Text(text, textStyle)
      t.anchor.set(0.5, 0.5)
      this.addChild(t)
    }

    this.clicked = false
    this.zIndex = 10
  }

  /**
   * @param {function} callback
   */
  set onclick(callback) {
    this.callback = callback
  }

  /**
   * @param {import('./view').default} view 
   */
  display(view = null) {
    if (!this.callback && view) {
      // display disabled
      view.scale(this, 0.5, 1)
      return
    }

    if (view) {
      view.scale(this, 0.5, 1, () => {
        this.interactive = true
        this.buttonMode = true
      })
    } else {
      this.interactive = true
      this.buttonMode = true
    }
    
    this.on('pointerdown', () => { 
      this.clicked = true
      this.scale.set(1.1, 1.1)
    })
  
    const touchEnd = () => {
      if (this.clicked) {
        this.scale.set(1,1)
        this.callback()
      }
    }
    
    this.on('pointerup', touchEnd)
    this.on('pointerupoutside', touchEnd)
  }
}