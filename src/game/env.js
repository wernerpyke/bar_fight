import { scale, calculateViewScale } from '../engine/view'
import { localeText } from './locale'
import * as SIZE from './env/size'
import * as FONT from './env/font'

const TEXT = localeText()

export default class Env {
  constructor(container) {
    this.container = container
    this.width = container.clientWidth
    this.height = container.offsetHeight
    if (this.height === 0) {
      this.height = window.innerHeight
    }

    // console.log(`Env() offsetHeight:${container.offsetHeight} innerHeight:${window.innerHeight} => ${this.height}`)

    calculateViewScale(SIZE.BOARD_WIDTH, this.width, SIZE.GAME_HEIGHT, this.height)

    this.loading = {
      label: TEXT.loading,
      text: FONT.LOADING
    }

    this.mainMenu = {
      width: SIZE.BOARD_WIDTH,
      height: SIZE.GAME_HEIGHT,
      location: { y: scale(200) },
      background: { sprite: 'logo.png' },
      buttons: {
        sprite: 'menu_button.png',
        font: FONT.MAIN_MENU_BUTTON,
        play: {
          y: scale(680),
          title: TEXT.mainMenu.play
        },
        guide: {
          y: scale(820),
          title: TEXT.mainMenu.guide
        }
      }
    }

    this.characterSelect = {
      width: SIZE.BOARD_WIDTH,
      height: SIZE.GAME_HEIGHT,
      padding: {
        top: scale(20),
        left: 0
      },
      background: { sprite: 'character_select.png' },
      gridPadding: 0,
      heading: FONT.CHARACTER_SELECT_HEADING,
      characterTitle: FONT.CHARACTER_SELECT_TITLE
    }

    this.board = {
      width: SIZE.BOARD_WIDTH,
      height: SIZE.BOARD_HEIGHT,
      padding: {
        top: scale(240),
        bottom: scale(240)
      },
      background: { sprite: 'board.png' },
      player: {
        location: {
          aside: { x: scale(-120), y: scale(360) },
          neutral: { x: scale(240), y: scale(360) },
          attack: { x: scale(360), y: scale(360) },
          defend: { x: scale(200), y: scale(360) }
        },
        counter: {
          x: scale(20), y: scale(20),
          health: { x: 0, y: scale(50) },
          stamina: { x: 0, y: scale(150) },
          text: FONT.PLAYER_COUNTERS
        },
        effects: {
          slots: [
            { x: scale(300), y: scale(SIZE.BOARD_HEIGHT - 60) },
            { x: scale(220), y: scale(SIZE.BOARD_HEIGHT - 60) },
            { x: scale(140), y: scale(SIZE.BOARD_HEIGHT - 60) },
            { x: scale(60), y: scale(SIZE.BOARD_HEIGHT - 60) }
          ]
        }
      },
      opponent: {
        location: {
          aside: { x: scale(860), y: scale(360) },
          neutral: { x: scale(480), y: scale(360) },
          attack: { x: scale(360), y: scale(360) },
          defend: { x: scale(520), y: scale(360) }
        },
        counter: {
          x: scale(600), y: scale(20),
          health: { x: 0, y: scale(50) },
          stamina: { x: 0, y: scale(150) },
          text: FONT.OPPONENT_COUNTERS
        },
        effects: {
          slots: [
            { x: scale(SIZE.BOARD_WIDTH - 300), y: scale(SIZE.BOARD_HEIGHT - 60) },
            { x: scale(SIZE.BOARD_WIDTH - 220), y: scale(SIZE.BOARD_HEIGHT - 60) },
            { x: scale(SIZE.BOARD_WIDTH - 140), y: scale(SIZE.BOARD_HEIGHT - 60) },
            { x: scale(SIZE.BOARD_WIDTH - 60), y: scale(SIZE.BOARD_HEIGHT - 60) }
          ]
        }
      },
      labels: TEXT.board,
      button: {
        location: { x: scale(360), y: scale(500) },
        text: FONT.BOARD_BUTTON
      },
      banner: {
        location: { x: scale(360), y: scale(120) },
        text: FONT.BOARD_BANNER
      },
      cardInfo: {
        location: {x: scale(160), y: scale(100) },
        background: 'speech_bubble.png',
        title: FONT.CARD_INFO_TITLE,
        description: FONT.CARD_INFO_DESCRIPTION
      },
      winnerLocation: { x: scale(120), y: 60 },
      quip: {
        location: { x: scale(100), y: scale(-200) },
        background: 'speech_bubble.png',
        text: FONT.BOARD_QUIP
      },
      effectCounterText: FONT.EFFECT_COUNTER,
      turnUpdateText: {
        healthUp: FONT.HEALTH_UP, 
        healthDown: FONT.HEALTH_DOWN,
        energyUp: FONT.ENERGY_UP,
        energyDown: FONT.ENERGY_DOWN
      }
    }
    
    this.cards = {
      width: SIZE.BOARD_WIDTH,
      height: 240,
      padding: scale(8),
      avatar: {
        x: 0,
        y: 0,
        text: FONT.AVATAR_COUNTER
      },
      card: {
        width: 160,
        height: 228,
        title: FONT.CARD_TITLE,
        cost: FONT.CARD_COST
      },
      messages: FONT.CARD_MESSAGES,
      opponentBackground: { sprite: 'card_container_top.png' },
      playerBackground: { sprite: 'card_container_bottom.png' }
    }

    // set the cards padding etc
    this.cards.padding = (this.cards.height - this.cards.card.height) / 2
    this.cards.avatar.x = scale(this.cards.card.width + this.cards.padding)
    this.cards.avatar.y = scale(this.cards.card.height - SIZE.AVATAR_HEIGHT - 74) // TODO Bah! guessing

    this.rewards = {
      width: SIZE.BOARD_WIDTH,
      height: SIZE.GAME_HEIGHT,
      background: { sprite: 'rewards_background.png' },
      padding: 0,
      YUCK_PADDING: scale(100),
      cards: {
        startX: scale(200),
        padding: scale(40)
      },
      buttons: {
        doneY: scale(SIZE.GAME_HEIGHT - 200),
        cancelX: scale(140),
        confirmX: scale(480),
        labels: TEXT.rewards,
        enabledFont: {
          title: FONT.REWARD_BUTTON,
          description: FONT.REWARD_BUTTON_DESCRIPTION
        },
        disabledFont: {
          title: FONT.REWARD_BUTTON_DISABLED,
          description: FONT.REWARD_BUTTON_DESCRIPTION_DISABLED
        }
      },
      confirm: {
        cardY: scale(300),
        textY: scale(420),
        font: FONT.REWARDS_CONFIRM
      },
      title: FONT.REWARDS_TITLE,
      description: FONT.REWARDS_DESCRIPTION
    }

    this.dialog = {
      width: SIZE.BOARD_WIDTH,
      height: SIZE.GAME_HEIGHT,
      padding: {
        top: scale(80),
        left: 0
      },
      background: { sprite: 'rewards_background.png' },
      title: FONT.DIALOG_TITLE,
      buttonText: FONT.DIALOG_BUTTON
    }
  }
}

