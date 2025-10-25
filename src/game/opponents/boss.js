import Character from '../character'
import Assets from '../assets'
import * as Attack from '../cards/attacks'
import * as Heal from '../cards/heals'
import * as Buff from '../cards/buffs'
import * as Debuff from '../cards/debuffs'
import { localeText } from '../locale'
import DeckBuilder from '../deck-builder'

const TEXT = localeText().opponents.boss
const STATS = {
  actionsInTurn:  [0,0,0,0,0, 4   ,0,0,0,0,0,  5   ,0,0,0, 5    ],
  health:         [0,0,0,0,0, 26  ,0,0,0,0,0,  60  ,0,0,0, 120  ],
  energy:         [0,0,0,0,0, 11  ,0,0,0,0,0,  13  ,0,0,0, 15   ]
}

export default class Boss extends Character {
  constructor() {
    super('Boss', Boss.displayName, Assets.characters.boss, Character.TYPE.FIGHTER, STATS, false)
  }

  get isBoss() {
    return true
  }

  get displayName() {
    if (this.level <= 6) {
      return `${super.displayName} 1/3`
    } else if (this.level <= 12) {
      return `${super.displayName} 2/3`
    } else {
      return `${super.displayName} 3/3`
    }
  }

  setLevel(level) {
    super.setLevel(level)

    const builder = new DeckBuilder(this)

    builder.add(new Attack.Punch())
    builder.add(new Attack.TakeAdvantage())
    builder.add(new Attack.Kick())
    builder.add(new Attack.Throw())
    builder.add(new Attack.Slam())

    builder.add(new Heal.Rest())
    
    builder.add(new Buff.Shield())
    builder.add(new Buff.Flex())
    
    builder.add(new Debuff.Insult())

    this.cards = builder.buildStartingDeck()
  }

  /** @returns {[string]} */
  get quips() {
    return TEXT.quips
  }
}
Boss.displayName = TEXT.name
