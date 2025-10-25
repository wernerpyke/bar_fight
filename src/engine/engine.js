import * as PIXI from 'pixi.js'
import { spriteSheetPath } from '../engine/view'

import * as log from '../log'
import View from './view'
import Timer from './timer'
import Board from './board'
import CardContainer from './card-container'
import RewardsContainer from './rewards-container'
import DialogContainer from './dialog-container'
import MainMenu from './main-menu'

export default class Engine {
  constructor(env) {
    this.env = env

    this.view = new View(this.env)
    this.timer = new Timer(this.view.app)
  }

  async load(spriteSheets) {
    const loader = PIXI.Loader.shared
    const loadingText = this.view.centerText(this.env.loading.label, this.env.loading.text)
    for (let spriteSheet of spriteSheets) {
      // log.debug(`Engine.load() ${spriteSheet.id}`)
      loader.add(spriteSheetPath(spriteSheet.id))
    }
    
    loader.onLoad.add((loader /* resource */ ) => {
      // log.error(`Loaded: ${resource.url}`)
      loadingText.text = `${Math.round(loader.progress)}%`
    })

    const promise = new Promise((resolve, reject) => {
      loader.onError.add((error, loader, resource) => {
        log.error(error)
        loadingText.text = 'Error'
        reject(`Could not load ${resource.url}`)
      })
      try {
        loader.load((loader, resources) => {
          log.debug('Engine.load() done')
          this.view.resources = resources
          this.view.remove(loadingText)
          resolve()
        })
      } catch (e) {
        log.error(e)
        reject(`${e}`)
      }
    })
    return promise
  }

  /*
  setBackground(spriteSheet) {
    const tiles = this.view.tileSprites(spriteSheet, this.env)
    this.view.add(tiles)
  }
  */

  displayMainMenu(spriteSheet, handler) {
    this.menu = new MainMenu(this.env.mainMenu, this.view, spriteSheet, handler)
  }

  clearMainMenu() {
    this.view.remove(this.menu)
  }

  /**
   * 
   * @typedef {Object} GameHandler
   * @property {function()} pause
   * 
   * @param {*} spriteSheet
   * @param {GameHandler} handler
   * @returns {Board}
   */
  addBoard(spriteSheet, handler) {
    this.board = new Board(this.env.board, this, spriteSheet, handler)
    this.board.center()
    // log.debug(`Engine.addBoard() w:${this.board.width} h:${this.board.height} x:${this.board.x} y:${this.board.y}`)
    return this.board
  }

  clearBoard() {
    this.view.remove(this.board)
    this.board = null
  }

  async addCards(spriteSheet, playerAvatar, opponentAvatar, playerHandler, opponentHandler) {
    this.env.cards.background = this.env.cards.playerBackground
    const playerCards = new CardContainer(this.env.cards, this, spriteSheet, playerAvatar, playerHandler)
    playerCards.alignToBoard(this.board, true)

    this.env.cards.background = this.env.cards.opponentBackground
    const opponentCards = new CardContainer(this.env.cards, this, spriteSheet, opponentAvatar, opponentHandler)
    opponentCards.alignToBoard(this.board, false)

    return new Promise(resolve => {
      this.view.fadeIn([ playerCards, opponentCards ], 
        () => { resolve([playerCards, opponentCards]) }, 
        Engine.DURATION.FADE_SLOW)
    })
  }

  /**
   * @typedef {Object} RewardsHandler
   * @property {*} cardSpriteSheet
   * @property {*} characterStats
   * @property {[Card]} selectableCards
   * @property {[Card]} addableCards
   * @property {function()} rest
   * @property {function()} train
   * @property {function(Card)} upgrade
   * @property {function(Card)} remove
   * @property {function(Card)} add
   * @property {function()} done
   * 
   * 
   * @param {*} spriteSheet 
   * @param {RewardsHandler} handler 
   * @param {RewardsContainer.TYPE} excludeType 
   */
  displayRewards(spriteSheet, handler, excludeType) {
    this.rewards = new RewardsContainer(this.env.rewards, this, spriteSheet, handler, excludeType)
    this.rewards.align()
    this.view.fadeIn(this.rewards)
  }

  dismissRewards() {
    if (this.rewards) {
      this.view.fadeOut(this.rewards, () => {
        this.view.remove(this.rewards)
        this.rewards = null
      })
    }
  }

  /**
   * @typedef {Object} DialogButton
   * @property {string} title
   * @property {function} action
   * 
   * @param {*} spriteSheet 
   * @param {[DialogButton]} buttons 
   */
  displayDialog(spriteSheet, buttons) {
    this.dialog = new DialogContainer(this.env.dialog, this.view, spriteSheet, buttons)
    this.dialog.align()
    this.view.fadeIn(this.dialog)
  }

  dismissDialog(then = null) {
    if (this.dialog) {
      this.view.fadeOut(this.dialog, () => {
        this.view.remove(this.dialog)
        this.dialog = null
        if (then) {
          then()
        }
      })
    }
  }

  /**
   * @param {CardContainer} cards 
   */
  removeCards(cards) {
    this.view.fadeOut(cards, () => {
      this.view.remove(cards)
    })
  }

  /** @returns {import('./character-sprite').default} */
  makeCharacter(spriteSheet, spriteName) {
    return this.view.makeCharacter(spriteSheet, spriteName)
  }

  /** @returns {PIXI.Sprite} */
  makeCharacterAvatar(spriteSheet, spriteName) {
    return this.view.makeSprite(spriteSheet, spriteName)
  }
}

Engine.random = (from, to) => {
  if (from > 0) {
    return (Math.random() * to) + from
  } else {
    return Math.floor(Math.random() * (to-from+1)) + from
  }
}

Engine.shuffle = (array) => {
  /* Randomize array in-place using Durstenfeld shuffle algorithm */
  for (let i = (array.length - 1); i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1))
    var temp = array[i]
    array[i] = array[j]
    array[j] = temp
    // console.log(`Engine.shuffle() swap:${i}/${j}`)
  }
  return array
}

Engine.randomBoolean = (percentageLikelihood) => {
  const random = Engine.random(0, 100)
  log.debug(`Engine.randomBoolean() random:${random} <= percentageLikelihood:${percentageLikelihood} return:${(random <= percentageLikelihood)}`)
  return random <= percentageLikelihood
}

Engine.DURATION = {
  CHARACTER_MOVE: 500,
  CARDS_REFILL: 200,
  MOVE_FAST: 100,
  MOVE_NORMAL: 200,
  MOVE_SLOW: 500,
  SCALE: 200,
  THROW_CARD: 200,
  FLIP_CARD: 500,
  SHAKE_SHORT: 200,
  SHAKE_LONG: 500,
  FADE_NORMAL: 200,
  FADE_SLOW: 500
}

Engine.DELAY = {
  OPPONENT_MOVE: 800,
  START_MATCH: 300,
  MESSAGE_FADE: 500,
  DISPLAY_CARD_INFO: 800,
  GAME_ENDED: 1000
}