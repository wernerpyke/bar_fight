import * as PIXI from 'pixi.js'

export default class BKBoardPiece extends PIXI.Sprite {
  constructor(texture) {
    super(texture)
    this.scaleNormal = 1
    this.scaleUp = 1.1

    this.anchor.set(0.5, 0.5)
    this.scale.x = this.scaleNormal
    this.scale.y = this.scaleNormal

    this.boardPosition = null
  }

  select() {
    this.scale.x = this.scaleUp
    this.scale.y = this.scaleUp
  }

  deselect() {
    this.scale.x = this.scaleNormal
    this.scale.y = this.scaleNormal
  }

  isAtPosition(position) {
    if (this.boardPosition) {
      return (this.boardPosition.row === position.row) && (this.boardPosition.column === position.column)
    }
    return false
  }
}