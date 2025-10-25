export default class Draggable {
  constructor(sprite) {
    this.sprite = sprite
    this.sprite.interactive = true
    this.sprite.buttonMode = true

    this.scaleNormal = this.sprite.scale.x
    this.scaleUp = (this.sprite.scale.x * 1.1)

    /*
    this.sprite.on('mousedown', () => { dragStart(this.sprite) })
    this.sprite.on('touchstart', () => { dragStart(this.sprite) })
    this.sprite.on('mousedown', () => { dragStart(this.sprite) })
    this.sprite.on('touchstart', () => { dragStart(this.sprite) })
    */
   
    this.sprite.on('pointerdown', (e) => { 
      this.data = e.data
      this.dragging = true
      dragStart(this) 
    })
    this.sprite.on('pointerup', () => { 
      this.dragging = true
      dragEnd(this) 
    })
    this.sprite.on('pointerupoutside', () => { 
      this.dragging = true
      dragEnd(this) 
    })
    this.sprite.on('pointermove', () => { dragMove(this) })
  }
}

function dragStart(draggable) {
  draggable.sprite.scale.x = draggable.scaleUp
  draggable.sprite.scale.y = draggable.scaleUp
}

function dragEnd(draggable) {
  draggable.sprite.scale.x = draggable.scaleNormal
  draggable.sprite.scale.y = draggable.scaleNormal

  draggable.dragging = false
  draggable.data = null
}

function dragMove(draggable) {
  if (draggable.dragging) {
    const newPosition = draggable.data.getLocalPosition(draggable.sprite.parent)
    draggable.sprite.x = newPosition.x
    draggable.sprite.y = newPosition.y
  }
}