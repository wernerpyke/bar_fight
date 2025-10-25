import Character from '../character'
import Assets from '../assets'
import * as Attack from '../cards/attacks'
import * as Heal from '../cards/heals'
import * as Buff from '../cards/buffs'
import * as Debuff from '../cards/debuffs'
import { localeText } from '../locale'
import DeckBuilder from '../deck-builder'

const TEXT = localeText().characters.enforcer
const STATS = {
  actionsInTurn: [ 3,3,3,3,3,4,4,4,4,4,5,5,5,5,5,5],
  health: [12,13,	15,	17,	19,	23,	25,	30,	33,	40,	44,	53,	58,	70,	77,	92],
  energy: [10,10,10,10,10,11,11,12,12,13,13,13,15,15,15,15]
}

export default class Enforcer extends Character {
  constructor(isPlayer) {
    super('Enforcer', Enforcer.displayName, Assets.characters.enforcer, Character.TYPE.TANK, STATS, isPlayer)
  }

  setLevel(level) {
    super.setLevel(level)

    // this.health.current = 1

    if(this.isPlayer && (this.cards.length > 0)) {
      return
    }

    const builder = new DeckBuilder(this)
    /*
    4	attackUpgrades
    2	healUpgrades
    2	buffUpgrades
    1	debuffUpgrades
    */
    
    builder.add(new Attack.Punch())
    builder.add(new Attack.Kick())
    builder.add(new Attack.Fury())
    builder.add(new Attack.Throw())

    builder.add(new Heal.Snooze())
    
    builder.add(new Buff.WindUp())
    builder.add(new Buff.Flex())

    builder.add(new Debuff.Curse())

    builder.boost(new Heal.Rest())

    this.cards = builder.buildStartingDeck()
  }

  get addableCards() {
    const builder = new DeckBuilder(this)

    builder.add([
      new Attack.CounterStrike(),
      new Buff.Study(),
      new Debuff.StickUp(),
      new Debuff.Raid(),
      new Attack.Slam(),
      new Heal.Meditate()
    ])

    return builder.buildAddableCards()
  }

  /** @returns {[string]} */
  get quips() {
    return TEXT.quips
  }
}
Enforcer.displayName = TEXT.name