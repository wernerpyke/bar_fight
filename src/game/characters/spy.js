import Character from '../character'
import Assets from '../assets'
import * as Attack from '../cards/attacks'
import * as Heal from '../cards/heals'
import * as Buff from '../cards/buffs'
import * as Debuff from '../cards/debuffs'
import { localeText } from '../locale'
import DeckBuilder from '../deck-builder'

const TEXT = localeText().characters.spy
const STATS = {
  actionsInTurn: [3,	3,	3,	3,	3,	4,	4,	4,	4,	4,	5,	5,	5,	5,	5,	5],
  health: [10,	11,	12,	15,	16,	18,	21,	23,	26,	31,	34,	37,	44,	49,	54,	65],
  energy: [10,	10,	11,	11,	12,	12,	13,	13,	15,	15,	16,	16,	18,	18,	19,	19]
}

export default class Spy extends Character {
  constructor(isPlayer) {
    super('Spy', Spy.displayName, Assets.characters.spy, Character.TYPE.SAPPER, STATS, isPlayer)
  }

  setLevel(level) {
    super.setLevel(level)

    // this.health.current = 1

    if(this.isPlayer && (this.cards.length > 0)) {
      return
    }

    const builder = new DeckBuilder(this)
    /*
    3	attackUpgrades
    2	healUpgrades
    1	buffUpgrades
    3	debuffUpgrades
    */
      
    builder.add(new Spit())
    builder.add(new Attack.Throw())
    builder.add(new Attack.CounterStrike())

    builder.add(new Heal.Rest())

    builder.add(new Buff.Study())
      
    builder.add(new Debuff.Threaten())
    builder.add(new Debuff.Poison())
    builder.add(new Debuff.Raid())

    builder.boost(new Heal.Meditate())

    this.cards = builder.buildStartingDeck()
  }

  get addableCards() {
    const builder = new DeckBuilder(this)
    
    builder.add(new Attack.Punch())
    builder.add(new Heal.Snooze())

    builder.add(new Buff.Shield())
    builder.add(new Debuff.Curse())

    return builder.buildAddableCards()
  }

  /** @returns {[string]} */
  get quips() {
    return TEXT.quips
  }
}
Spy.displayName = TEXT.name

class Spit extends Attack.Slide {
  constructor() {
    super()
    this.title = 'Spit'
  }
}