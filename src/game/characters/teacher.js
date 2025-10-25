import Character from '../character'
import Assets from '../assets'
import { localeText } from '../locale'
import DeckBuilder from '../deck-builder'
import * as Attack from '../cards/attacks'
import * as Heal from '../cards/heals'
import * as Buff from '../cards/buffs'
import * as Debuff from '../cards/debuffs'

const TEXT = localeText().characters.teacher

const STATS = {
  actionsInTurn: [4,	4,	4,	4,	4,	5,	5,	5,	5,	5,	6,	6,	6,	6,	6,	6],
  health: [8,	9,	10,	11,	12,	13,	14,	16,	17,	19,	21,	23,	25,	28,	30,	33],
  energy: [11,	11,	12,	12,	13,	13,	15,	15,	16,	16,	18,	18,	19,	19,	21,	21]
}

export default class Teacher extends Character {
  constructor(isPlayer) {
    super('Teacher', Teacher.displayName, Assets.characters.teacher, Character.TYPE.BUFFER, STATS, isPlayer)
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
    3	buffUpgrades
    1	debuffUpgrades
    */
    
    builder.add(new Attack.Slide())
    builder.add(new Attack.Slam())
    builder.add(new Attack.Throw())

    builder.add(new Heal.Meditate())
    
    builder.add(new Buff.Study())
    builder.add(new Buff.Flex())
    builder.add(new Buff.GhostGuardian())
     
    builder.add(new Debuff.Curse())

    builder.boost(new Heal.Blossom())

    this.cards = builder.buildStartingDeck()
  }

  get addableCards() {
    const builder = new DeckBuilder(this)
      
    builder.add(new Attack.Punch())
    builder.add(new Attack.Shake())
    builder.add(new Attack.TakeAdvantage())

    builder.add(new Heal.Snooze())
      
    builder.add(new Buff.WindUp())

    builder.add(new Debuff.MegaStun())

    return builder.buildAddableCards()
  }

  /** @returns {[string]} */
  get quips() {
    return TEXT.quips
  }
}
Teacher.displayName = TEXT.name