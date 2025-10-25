import Character from '../character'
import Assets from '../assets'
import * as Attack from '../cards/attacks'
import * as Heal from '../cards/heals'
import * as Buff from '../cards/buffs'
import * as Debuff from '../cards/debuffs'
import { localeText } from '../locale'
import DeckBuilder from '../deck-builder'

const TEXT = localeText().characters.baker

const STATS = {
  actionsInTurn: [4,	4,	4	, 4,	4,	5,	5,	5,	5,	5,	6,	6,	6,	6,	6,	6],
  health: [9,	10,	11,	13,	14,	16,	19,	21,	23,	28,	30,	33,	40,	44,	48,	58],
  energy: [10,	10,	11,	11,	12,	12,	13,	13,	15,	15,	16,	16,	18,	18,	19,	19]
}

export default class Baker extends Character {
  constructor(isPlayer) {
    super('Baker', Baker.displayName, Assets.characters.baker, Character.TYPE.SAPPER, STATS, isPlayer)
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
    
    builder.add(new Attack.TakeAdvantage())
    builder.add(new Attack.Kick())
    builder.add(new Attack.Slide())

    builder.add(new Heal.Meditate())

    builder.add(new Buff.Study())
      
    builder.add(new Debuff.Insult())
    builder.add(new Debuff.Whine())
    builder.add(new Debuff.Curse())

    builder.boost(new Heal.Rest())

    this.cards = builder.buildStartingDeck()
  }

  get addableCards() {
    const builder = new DeckBuilder(this)

    builder.add(new Attack.Throw())
    builder.add(new Attack.Punch())
    builder.add(new Attack.Shake())
    
    builder.add(new Heal.Snooze())
    builder.add(new Buff.Flex())
    builder.add(new Debuff.Threaten())

    return builder.buildAddableCards()
  }

  /** @returns {[string]} */
  get quips() {
    return TEXT.quips
  }
}
Baker.displayName = TEXT.name