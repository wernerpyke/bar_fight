import { scaleFont } from '../../engine/view'
import * as SIZE from './size'
import * as COLOR from './colors'

const font = {
  banner: {
    size: scaleFont(104), stroke: scaleFont(4)
  },
  boardButton: {
    size: scaleFont(84), stroke: scaleFont(20)
  },
  heading: {
    size: scaleFont(72), stroke: scaleFont(20)
  },
  quip: {
    size: scaleFont(42), stroke: scaleFont(8)
  },
  description: {
    size: scaleFont(28), stroke: scaleFont(4)
  },
  characterTitle: {
    size: scaleFont(46), stroke: scaleFont(12)
  },
  buttonTitle: {
    size: scaleFont(52), stroke: scaleFont(8)
  },
  turnUpdateCounter: {
    size: scaleFont(48), stroke: scaleFont(12)
  },
  cardTitle: {
    size: scaleFont(24), stroke: scaleFont(8)
  },
  cardCost: {
    size: scaleFont(46), stroke: scaleFont(8)
  },
  boardCounter: {
    size: scaleFont(42), stroke: scaleFont(8)
  },
  boardMessage: {
    size: scaleFont(36), stroke: scaleFont(8)
  },
  cardInfoTitle: {
    size: scaleFont(36), stroke: 0
  },
  effectCounter: {
    size: scaleFont(24), stroke: scaleFont(4)
  },
  dialogDescription: {
    size: scaleFont(36), stroke: scaleFont(8)
  }
}

export const NORMAL = 'Cabin'
export const WILD = 'Bangers'

export const LOADING = {
  fontFamily: NORMAL,
  fill: COLOR.BLACK,
  stroke: COLOR.WHITE,
  fontSize: font.heading.size,
  strokeThickness: font.heading.stroke,
  align: 'center'
}

export const MAIN_MENU_BUTTON = {
  fontFamily: WILD,
  fill: COLOR.BLACK,
  stroke: COLOR.WHITE,
  fontSize: font.boardButton.size,
  strokeThickness: font.boardButton.stroke,
  align: 'center'
}

export const CHARACTER_SELECT_HEADING = {
  x: scaleFont(SIZE.BOARD_WIDTH / 2),
  y: 0,
  fontFamily: WILD,
  fill: COLOR.BLACK,
  stroke: COLOR.WHITE,
  fontSize: font.heading.size,
  strokeThickness: font.heading.stroke,
  align: 'center'
}

export const CHARACTER_SELECT_TITLE = {
  x: 0,
  y: scaleFont(120),
  fontFamily: NORMAL,
  fill: COLOR.BLACK,
  stroke: COLOR.WHITE,
  fontSize: font.characterTitle.size,
  strokeThickness: font.characterTitle.stroke,
  align: 'center'
}

export const BOARD_BUTTON = {
  fontFamily: WILD,
  fill: COLOR.BLACK,
  stroke: COLOR.WHITE,
  fontSize: font.boardButton.size,
  strokeThickness: font.boardButton.stroke,
  letterSpacing: scaleFont(4),
  align: 'center'
}

export const BOARD_BANNER = {
  fontFamily: WILD,
  fill: COLOR.YELLOW,
  stroke: COLOR.BLACK,
  fontSize: font.banner.size,
  strokeThickness: font.banner.stroke,
  letterSpacing: scaleFont(2),
  dropShadow: true,
  dropShadowColor: COLOR.PINK,
  dropShadowDistance: scaleFont(10),
  align: 'center',
}

export const BOARD_QUIP = {
  x: scaleFont(310),
  y: scaleFont(80),
  fontFamily: NORMAL,
  fill: COLOR.BLACK,
  stroke: COLOR.WHITE,
  fontSize: font.quip.size,
  strokeThickness: font.quip.stroke,
  wordWrap: true,
  wordWrapWidth: scaleFont(520),
  align: 'center'
}

export const AVATAR_COUNTER = {
  fontFamily: NORMAL,
  fill: COLOR.BLACK,
  stroke: COLOR.WHITE,
  fontSize: font.boardCounter.size,
  strokeThickness: font.boardCounter.stroke,
  align: 'center'
}

export const CARD_TITLE = {
  x: 0,
  y: scaleFont(100),
  fontFamily: WILD,
  fill: COLOR.BLACK,
  stroke: COLOR.WHITE,
  fontSize: font.cardTitle.size,
  strokeThickness: font.cardTitle.stroke,
  letterSpacing: scaleFont(2),
  wordWrap: true,
  wordWrapWidth: scaleFont(120),
  align: 'center'
}

export const CARD_COST = {
  x: scaleFont(48),
  y: scaleFont(-100),
  fontFamily: NORMAL,
  fill: COLOR.BLACK,
  stroke: COLOR.WHITE,
  fontSize: font.cardCost.size,
  strokeThickness: font.cardCost.stroke,
  align: 'right'
}

export const CARD_INFO_TITLE = {
  x: scaleFont(100),
  y: scaleFont(20),
  fontFamily: NORMAL,
  fill: COLOR.BLACK,
  fontSize: font.cardInfoTitle.size,
  align: 'left'
}

export const CARD_INFO_DESCRIPTION = {
  x: scaleFont(70),
  y: scaleFont(60),
  fontFamily: NORMAL,
  fill: COLOR.BLACK,
  fontSize: font.description.size,
  align: 'left',
  wordWrap: true,
  wordWrapWidth: scaleFont(500)
}

export const CARD_MESSAGES = {
  x: scaleFont(SIZE.BOARD_WIDTH/2),
  y: scaleFont(-60),
  fontFamily: NORMAL,
  fill: COLOR.BLACK,
  stroke: COLOR.WHITE,
  fontSize: font.boardMessage.size,
  strokeThickness: font.boardMessage.stroke,
  align: 'left',
  text: {
    cannotPlayCard: 'Not enough energy'
  }
}

export const EFFECT_COUNTER = {
  fontFamily: NORMAL,
  fill: COLOR.BLACK,
  stroke: COLOR.WHITE,
  fontSize: font.effectCounter.size,
  strokeThickness: font.effectCounter.stroke,
  align: 'center'
}

export const HEALTH_UP = {
  fontFamily: NORMAL,
  fill: COLOR.HEAL,
  stroke: COLOR.BLACK,
  fontSize: font.turnUpdateCounter.size,
  strokeThickness: font.turnUpdateCounter.stroke,
  align: 'center'
}

export const HEALTH_DOWN = {
  fontFamily: NORMAL,
  fill: COLOR.ATTACK,
  stroke: COLOR.BLACK,
  fontSize: font.turnUpdateCounter.size,
  strokeThickness: font.turnUpdateCounter.stroke,
  align: 'center'
}

export const ENERGY_UP = {
  fontFamily: NORMAL,
  fill: COLOR.BUFF,
  stroke: COLOR.BLACK,
  fontSize: font.turnUpdateCounter.size,
  strokeThickness: font.turnUpdateCounter.stroke,
  align: 'center'
}

export const ENERGY_DOWN = {
  fontFamily: NORMAL,
  fill: COLOR.DEBUFF,
  stroke: COLOR.BLACK,
  fontSize: font.turnUpdateCounter.size,
  strokeThickness: font.turnUpdateCounter.stroke,
  align: 'center'
}

export const PLAYER_COUNTERS = {
  x: scaleFont(100),
  fontFamily: NORMAL,
  fill: COLOR.BLACK,
  stroke: COLOR.WHITE,
  fontSize: font.boardCounter.size,
  strokeThickness: font.boardCounter.stroke,
  align: 'left'
} 

export const OPPONENT_COUNTERS = {
  x: scaleFont(-1),
  fontFamily: NORMAL,
  fill: COLOR.BLACK,
  stroke: COLOR.WHITE,
  fontSize: font.boardCounter.size,
  strokeThickness: font.boardCounter.stroke,
  align: 'right'
}

export const DIALOG_BUTTON = {
  fontFamily: NORMAL,
  fill: COLOR.BLACK,
  stroke: COLOR.WHITE,
  fontSize: font.buttonTitle.size,
  strokeThickness: font.buttonTitle.stroke,
  align: 'center'
}

export const DIALOG_TITLE = {
  text: 'Bar Fight!',
  fontFamily: WILD,
  fill: COLOR.BLACK,
  stroke: COLOR.WHITE,
  fontSize: font.heading.size,
  strokeThickness: font.heading.stroke,
  align: 'center'
}

export const REWARDS_TITLE = {
  text: 'Dojo',
  fontFamily: WILD,
  fill: COLOR.BLACK,
  stroke: COLOR.WHITE,
  fontSize: font.heading.size,
  strokeThickness: font.heading.stroke,
  align: 'center'
}

export const REWARDS_DESCRIPTION = {
  text: 'Prepare for your next match.',
  fontFamily: NORMAL,
  fill: COLOR.BLACK,
  stroke: COLOR.WHITE,
  fontSize: font.dialogDescription.size,
  strokeThickness: font.dialogDescription.stroke,
  align: 'center'
}

export const REWARD_BUTTON = {
  fontFamily: NORMAL,
  fill: COLOR.BLACK,
  stroke: COLOR.WHITE,
  fontSize: font.buttonTitle.size,
  strokeThickness: font.buttonTitle.stroke,
  align: 'center'
}

export const REWARD_BUTTON_DESCRIPTION = {
  fontFamily: NORMAL,
  fill: COLOR.BLACK,
  stroke: COLOR.WHITE,
  strokeThickness: font.description.stroke,
  fontSize: font.description.size,
  align: 'center'
}

export const REWARD_BUTTON_DISABLED = {
  fontFamily: NORMAL,
  fill: COLOR.GREY,
  stroke: COLOR.WHITE,
  fontSize: font.buttonTitle.size,
  strokeThickness: font.buttonTitle.stroke,
  align: 'center'
}

export const REWARD_BUTTON_DESCRIPTION_DISABLED = {
  fontFamily: NORMAL,
  fill: COLOR.GREY,
  stroke: COLOR.WHITE,
  strokeThickness: font.description.stroke,
  fontSize: font.description.size,
  align: 'center'
}

export const REWARDS_CONFIRM = {
  fontFamily: NORMAL,
  fill: COLOR.BLACK,
  fontSize: font.description.size,
  wordWrap: true,
  wordWrapWidth: scaleFont(540),
  align: 'center'
}