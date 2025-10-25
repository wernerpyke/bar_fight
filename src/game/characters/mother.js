import Character from '../character'
import Assets from '../assets'
import * as Attack from '../cards/attacks'
import * as Heal from '../cards/heals'
import * as Buff from '../cards/buffs'
import * as Debuff from '../cards/debuffs'
import { localeText } from '../locale'
import DeckBuilder from '../deck-builder'

const TEXT = localeText().characters.mother
const STATS = {
  actionsInTurn: [3,	3,	3,	3,	3,	4,	4,	4,	4,	4,	5,	5,	5,	5,	5,	5],
  health: [12,	13,	15,	16,	18,	21,	23,	28,	31,	37,	40,	48,	53,	64,	70,	84],
  energy: [9,	9,	10,	10,	10,	11,	11,	11,	12,	12,	12,	13,	13,	13,	13,	14]
}

export default class Mother extends Character {
  constructor(isPlayer) {
    super('Mother', Mother.displayName, Assets.characters.mother, Character.TYPE.HEALER, STATS, isPlayer)
  }

  setLevel(level) {
    super.setLevel(level)

    if(this.isPlayer && (this.cards.length > 0)) {
      return
    }

    const builder = new DeckBuilder(this)
    /*
    3	attackUpgrades
    3	healUpgrades
    2	buffUpgrades
    1	debuffUpgrades
    */

    builder.add(new Smack())
    builder.add(new Attack.Shake())
    builder.add(new Attack.Throw())

    builder.add(new Heal.Rest())
    builder.add(new Heal.Meditate())
    
    builder.add(new Buff.HealthPotion())
    builder.add(new Buff.Flex())

    builder.add(new Taunt())

    builder.boost(new Heal.Snooze())

    this.cards = builder.buildStartingDeck()
  }

  get addableCards() {
    const builder = new DeckBuilder(this)

    builder.add(new Attack.TakeAdvantage())
    builder.add(new Attack.Slam())
    builder.add(new Attack.Slide())
    
    builder.add(new Heal.Meditate())

    builder.add(new Buff.Shield())

    builder.add(new Debuff.Poison())

    return builder.buildAddableCards()
  }

  /** @returns {[string]} */
  get quips() {
    return TEXT.quips
  }
}
Mother.displayName = TEXT.name

class Smack extends Attack.Punch {
  constructor() {
    super()
    this.title = 'Smack'
  }
}

class Taunt extends Debuff.Insult {
  constructor() {
    super()
    this.title = 'Taunt'
  }
}