import Character from '../character'
import Assets from '../assets'
import * as Attack from '../cards/attacks'
import * as Heal from '../cards/heals'
import * as Buff from '../cards/buffs'
import * as Debuff from '../cards/debuffs'
import { localeText } from '../locale'
import DeckBuilder from '../deck-builder'
import Card from '../card'
import { levelValue } from '../card'
import Effect from '../effect'
import * as log from '../../log'

const TEXT = localeText().characters.lawyer
const STATS = {
  actionsInTurn: [ 3,3,3,3,3,4,4,4,4,4,5,5,5,5,5,5],
  health: [10,11,12,13,15,18,21,25,30,36,44,52,63,76,91,109],
  energy: [10,10,10,10,10,11,11,12,12,13,13,13,15,15,15,15]
}

export default class Lawyer extends Character {
  constructor(isPlayer) {
    super('Lawyer', Lawyer.displayName, Assets.characters.lawyer, Character.TYPE.SAPPER, STATS, isPlayer)
  }

  setLevel(level) {
    super.setLevel(level)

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

    // Attack
    builder.add(new PaperCut())
    builder.add(new Lecture())
    builder.add(new LegalBrief())
    // Heal
    builder.add(new Heal.Rest())
    // Buff
    builder.add(new Prepare())
    // Debuff
    builder.add(new BlockHeal())
    builder.add(new DamageSelfOnAttack())
    builder.add(new Debuff.Bamboozle())

    builder.boost(new TakeAdvice())

    this.cards = builder.buildStartingDeck()
  }

  get addableCards() {
    const builder = new DeckBuilder(this)

    builder.add(new Attack.TakeAdvantage())
    builder.add(new Attack.Kick())

    builder.add(new Heal.Meditate())

    builder.add(new Buff.Study())

    builder.add(new Debuff.Raid())

    return builder.buildAddableCards()
  }

  /** @returns {[string]} */
  get quips() {
    return TEXT.quips
  }
}
Lawyer.displayName = TEXT.name

class PaperCut extends Attack.Slide {
  constructor() {
    super() // 'Paper Cut', Card.TYPE.ATTACK, 1)
    this.title = 'Paper Cut'
  }
}

class Lecture extends Card { // == Attack.Slam
  constructor() {
    super('Lecture', Card.TYPE.ATTACK, 4)
  }

  setToLevel(level) {
    super.setToLevel(level)
    this.damage = levelValue(level, 6, 12, 16)
    this.selfDamage = levelValue(level, 20, 20, 20)
  }

  /**
   * @param {Character} player 
   * @param {Character} opponent 
   */
  playOnto(player, opponent) {
    super.playOnto(player, opponent)
    const damage = player.applyEffectsToDamageDealt(this.damage)
    opponent.decrementHealth(damage)

    const self = Math.round(player.health.current * this.selfDamage / 100)

    player.decrementHealth(self)
  }

  get description() {
    return `Deal ${this.damage} damage to the opponent\nand reduce your own health by ${this.selfDamage}%.`
  }
}

class LegalBrief extends Card {
  constructor() {
    super('Legal Brief', Card.TYPE.ATTACK, 3)
  }

  setToLevel(level) {
    super.setToLevel(level)
    this.damage = levelValue(level, 3, 6, 12)
    this.energy = levelValue(level, 2, 4, 4)
  }

  /**
   * @param {Character} player 
   * @param {Character} opponent 
   */
  playOnto(player, opponent) {
    super.playOnto(player, opponent)
    const damage = player.applyEffectsToDamageDealt(this.damage)
    opponent.decrementHealth(damage)
    opponent.decrementEnergy(this.energy)
  }

  get description() {
    return `Deal ${this.damage} damage to the opponent\nand reduce their energy by ${this.energy}.`
  }
}

class TakeAdvice extends Card {
  constructor() {
    super('Take Advice', Card.TYPE.HEAL, 3)
  }

  setToLevel(level) {
    super.setToLevel(level)
    this.heal = levelValue(level, 6, 8, 12)
    this.energy = levelValue(level, 20, 30, 40)
  }

  /**
   * @param {Character} player 
   * @param {Character} opponent 
   */
  playOnto(player, opponent) {
    super.playOnto(player, opponent)
    const energyLost = Math.round(player.energy.current * this.energy / 100)
    player.incrementHealth(this.heal)
    player.decrementEnergy(energyLost)
  }

  get description() {
    return `Heal for ${this.heal} but lose an additional ${this.energy}% of your energy.`
  }
}

class Prepare extends Buff.Flex {
  constructor() {
    super()
    this.title = 'Prepare'
  }
}

class BlockHeal extends Card {
  constructor() {
    super('No First Aid', Card.TYPE.DEBUFF, 6)
  }

  setToLevel(level) {
    super.setToLevel(level)
    this.levelCount = levelValue(level, 1, 2, 2)
    this.percentage = levelValue(level, 100, 50, 70)
  }

  /**
   * @param {Character} player 
   * @param {Character} opponent 
   */
  playOnto(player, opponent) {
    opponent.addEffect(new BlockHealEffect(this.levelCount, this.percentage))
    super.playOnto(player, opponent)
  }

  get description() {
    switch(this.level) {
    case 1:
      return 'Block opponent from healing their next turn.'
    default:
      return `Reduce opponent heal by ${this.percentage}% in their next two turns.`
    }
  }
}

class BlockHealEffect extends Effect {
  constructor(levelCount, percentage) {
    super('block-heal', `${percentage}% x ${levelCount}`, Assets.board.effects.blockHeal)
    this.levelCount = levelCount
    this.percentage = percentage
  }
    
  get affectsHealthReceived() {
    return true
  }

  turnEnded(turnWasForThisCharacter) {
    if (turnWasForThisCharacter) {
      this.levelCount--
      if (this.levelCount === 0) {
        this.remove = true
      } else {
        this.counter = `${this.percentage}% x ${this.levelCount}`
      }
    }
  }
    
  affectHealthReceived(health) {
    const reduced = health - Math.round(health * this.percentage / 100)
    log.debug(`BlockHealEffect.affectHealthReceived() health:${health} reduced:${reduced}`)
    return reduced
  }
}

class DamageSelfOnAttack extends Card {
  constructor() {
    super('Slap Yourself', Card.TYPE.DEBUFF, 4)
  }
    
  setToLevel(level) {
    super.setToLevel(level)
    this.levelCount = levelValue(level, 1, 2, 2)
    this.damage = levelValue(level, 1, 1, 2)
  }
    
  /**
    * @param {Character} player 
    * @param {Character} opponent 
    */
  playOnto(player, opponent) {
    opponent.addEffect(new DamageSelfOnAttackEffect(this.levelCount, this.damage))
    super.playOnto(player, opponent)
  }
    
  get description() {
    switch(this.level) {
    case 1:
      return `Opponent deals ${this.damage} to themselves if they play an attack in their next turn.`
    default:
      return `Opponent deals ${this.damage} to themselves if they play an attack in their next 2 turns.`
    }
  }
}

class DamageSelfOnAttackEffect extends Effect {
  constructor(levelCount, damage) {
    super('damage-self', `${damage} x ${levelCount}`, Assets.board.effects.damageSelf)
    this.levelCount = levelCount
    this.damage = damage
  }

  turnEnded(turnWasForThisCharacter) {
    if (turnWasForThisCharacter) {
      this.levelCount--
      if (this.levelCount === 0) {
        this.remove = true
      } else {
        this.counter = `${this.damage} x ${this.levelCount}`
      }
    }
  }

  get affectsDamageDealt() {
    return true
  }

  /**
   * @param {number} damage 
   * @param {Character} dealtByCharacter 
   */
  affectDamageDealt(damage, dealtByCharacter) {
    dealtByCharacter.decrementHealth(this.damage)
    return damage
  }
}