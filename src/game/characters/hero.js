import Character from '../character'
import Assets from '../assets'
import * as Attack from '../cards/attacks'
import * as Heal from '../cards/heals'
import * as Buff from '../cards/buffs'
import * as Debuff from '../cards/debuffs'
import { localeText } from '../locale'
import DeckBuilder from '../deck-builder'

const TEXT = localeText().characters.hero
const STATS = {
  actionsInTurn:  [ 3,3,3,3,3,4,4,4,4,4,5,5,5,5,5,5],
  health:         [10,11,12,13,15,  18, 21,25,30,36,44, 52, 63,76,91,109],
  energy:         [10,10,10,10,10,  11, 11,12,12,13,13, 13, 15,15,15,15]
}

export default class Hero extends Character {
  constructor(isPlayer) {
    super('Hero', Hero.displayName, Assets.characters.hero, Character.TYPE.FIGHTER, STATS, isPlayer)
  }

  setLevel(level) {
    super.setLevel(level)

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
    builder.add(new Attack.Throw())
    builder.add(new PowerPunch())

    builder.add(new Heal.Rest())
    
    builder.add(new Buff.Shield())
    builder.add(new Buff.WindUp())
    
    builder.add(new Debuff.Insult())

    builder.boost(new Heal.Snooze())

    this.cards = builder.buildStartingDeck()
  }

  get addableCards() {
    const builder = new DeckBuilder(this)

    builder.add(new Attack.Slide())
    builder.add(new Attack.Slam())
    builder.add(new Attack.Fury())

    builder.add(new Heal.Meditate())

    builder.add(new Buff.Study())

    builder.add(new Debuff.Bamboozle())

    return builder.buildAddableCards()
  }

  /** @returns {[string]} */
  get quips() {
    return TEXT.quips
  }
}
Hero.displayName = TEXT.name

class PowerPunch extends Attack.CounterStrike {
  constructor() {
    super()
    this.title = 'Power Punch'
  }
}