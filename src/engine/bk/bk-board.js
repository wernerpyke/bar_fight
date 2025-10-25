import GameContainer from '../game-container'
import * as log from '../../log'

export default class BkBoard extends GameContainer {
  constructor(env, style, renderer, spriteSheet) {
    super(env.board, style, renderer)

    this.dimensions = {
      rows: env.board.rows,
      columns: env.board.columns
    }
    this.tileWidth = env.tiles.width
    this.tileHeight = env.tiles.height

    this.selection = {
      position: null,
      highlightedPosition: null,
      piece: null
    }

    super.tileContentSprites(spriteSheet)
    this.pieces = []

    enableInteractions(this)
  }

  addPiece(spriteSheet, spriteName, position) {
    const piece = this.renderer.makeBoardPiece(spriteSheet, spriteName)
    piece.boardPosition = position
    this.content.addChild(piece)

    const p = this.centerLocationOf(position)
    piece.position.set(p.x, p.y)

    this.pieces.push(piece)

    return piece
  }

  /*
  removePiece(piece) {
      
  }
  */

  startSelect(position) {
    log.debug(`Board.startSelect() ${JSON.stringify(position)}`)

    this.selection.position = position
    this.selection.highlightedPosition = position

    this.renderer.addOutline(this.tileSpriteAt(position))

    for(let piece of this.pieces) {
      if (piece.isAtPosition(position)) {
        this.selection.piece = piece
        piece.select()
        break
      }   
    }
  }

  endSelect() {
    if (this.selection) {
      const endPosition = this.selection.highlightedPosition
      log.debug(`Board.endPositionSelect() ${JSON.stringify(endPosition)}`)

      if (this.selection.piece) {
        const piece = this.selection.piece
        piece.boardPosition = endPosition
        
        const p = this.centerLocationOf(endPosition)
        this.renderer.moveTo(piece, p, () => {
          piece.deselect()
        })
      }
      this.renderer.removeOutline(this.tileSpriteAt(endPosition))

      this.selection.position = null
      this.selection.highlightedPosition = null
      this.selection.piece = null
    }
  }

  highlight(position) {
    if (this.selection.highlightedPosition) {
      this.renderer.removeOutline(this.tileSpriteAt(this.selection.highlightedPosition))
    }
    this.selection.highlightedPosition = position
    this.renderer.addOutline(this.tileSpriteAt(position))
  }

  positionAt(location) {
    return {
      row: (Math.floor(location.y / this.tileHeight) + 1),
      column: (Math.floor(location.x / this.tileWidth) + 1)
    }
  }

  centerLocationOf(position) {
    return {
      x: (position.column * this.tileWidth) - (this.tileWidth / 2),
      y: (position.row * this.tileHeight) - (this.tileHeight / 2)
    }
  }

  tileSpriteAt(position) {
    // Renderer.tileSprites() does
    // row first then column, so:
    // 0 1 2 3
    // 4 5 6 7
    // 8 9 etc
    const index = (this.dimensions.rows * (position.row - 1)) + (position.column - 1)
    return super.contentChildAt(index)
  }
}

function enableInteractions(board) {
  board.interactive = true
  board.buttonMode = true
    
  board.on('pointerdown', (event) => { 
    touchStart(board, event) 
  })
  board.on('pointerup', () => { 
    touchEnd(board) 
  })
  board.on('pointerupoutside', () => { 
    touchEnd(board) 
  })
  board.on('pointermove', () => { touchMove(board) })
}

function touchStart(board, event) {
  board.interaction = event.data

  const position = board.positionAt(board.interaction.getLocalPosition(board))
  board.startSelect(position)
}
  
function touchEnd(board) {
  if (board.interaction) {
    board.endSelect()
  }
  board.interaction = null
}
  
function touchMove(board) {
  if (!board.interaction) {
    return
  }

  const location = board.interaction.getLocalPosition(board)
  if (board.locationIsWithinContent(location)) {
    // the pointer is within the board
    const position = board.positionAt(location)
    const highlighted = board.selection.highlightedPosition
    if ((position.row !== highlighted.row) || 
        (position.column !== highlighted.column)) {
      // position has changed
    
      board.highlight(position)
    }
  }

  if (board.selection.piece) {
    // drag the selected piece
    board.selection.piece.x = location.x
    board.selection.piece.y = location.y
  }
}