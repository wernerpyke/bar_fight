import Engine from '../engine/engine'
import Assets from './assets'
import PlayerCardHandler from './player-card-handler'
import OpponentCardHandler from './opponent-card-handler'
import Card from './card'
import Effect from './effect'
import Rewards from './rewards'
import { localeText } from './locale'
import * as log from '../log'
import * as analytics from '../analytics'


const MAX_LEVEL = 16

const TEXT = localeText()

/**
 * @typedef {import('../engine/card-container').default} CardContainer
 * @typedef {import('./character').default} Character 
 * @typedef {import('./card-handler').default} CardHandler
 * 
 * @typedef {Object} CardPosition
 * @property {string} id
 * @property {Card} card
 * @property {boolean} flipped
 * 
 * @typedef {Object} CharacterInfo
 * @property {Character} character
 * @property {CardHandler} handler
 * @property {CardContainer} cards
 * @property {Rewards} rewards
 * 
 * 
 */
export default class Game {
  /**
   * 
   * @param {import('../engine/engine').default} engine 
   * @param {import('./character-select').default} characters
   * @param {function()} restartHandler
   */
  constructor(engine, characters, restartHandler) {
    this.engine = engine
    this.characters = characters
    this.restartHandler = restartHandler
    this.level = 1

    /**
     * @type {CharacterInfo}
     */
    this.player = {
      character: characters.player,
      handler: null,
      cards: null,
      sprites: {
        character: null,
        avatar: null
      },
      rewards: new Rewards(this.engine, characters.player)
    }
  }

  start() {
    /*
    // Useful way of testing RewardsContainer directly
    this.player.character.setLevel(1)
    this.player.rewards.display(() => {
      console.log('REWARDS DONE')
    })
    return 
    // */

    const opponentCharacter = this.characters.opponentForLevel(this.level)

    analytics.startLevel(this)

    if(!this.board) {
      this.board = this.engine.addBoard(Assets.board, this)
    }

    this.player.character.setLevel(this.level)
    opponentCharacter.setLevel(this.level)
    
    const cardSprites = Assets.cards
    const characterSprites = Assets.characters

    this.player.handler = new PlayerCardHandler(this, this.player.character, cardSprites)
    this.player.sprites.character = this.engine.makeCharacter(characterSprites, this.player.character.spriteName)
    this.player.sprites.avatar = this.engine.makeCharacterAvatar(characterSprites, this.player.character.spriteName)

    /**
     * @type {CharacterInfo}
     */
    this.opponent = {
      character: opponentCharacter,
      handler: new OpponentCardHandler(this, opponentCharacter, cardSprites),
      cards: null,
      sprites: {
        character: this.engine.makeCharacter(characterSprites, opponentCharacter.spriteName),
        avatar: this.engine.makeCharacterAvatar(characterSprites, opponentCharacter.spriteName)
      }
    }

    this.startingPlayer = this.player

    this.board.displayBanner(`level ${this.level}\n${opponentCharacter.displayName}`)
    this.board.startMatch(
      this.player.sprites.character,
      this.opponent.sprites.character)
      .then(() => {
        this.board.clearBanner()

        this.engine.addCards(cardSprites,
          this.player.sprites.avatar, this.opponent.sprites.avatar,
          this.player.handler, this.opponent.handler)
          .then(cards => {
            this.player.cards = cards[0]
            this.opponent.cards = cards[1]

            let playerLoaded = false
            let opponentLoaded = false

            this.player.cards.loadDeck(
              this.player.handler.shuffleDeck(true),
              () => {
                // console.log(`Game.start() Player deck loaded opponentLoaded:${opponentLoaded}`)
                playerLoaded = true
                if (opponentLoaded) { this._startMatch() }
              })
            
            this.opponent.cards.loadDeck(
              this.opponent.handler.shuffleDeck(),
              () => {
                // console.log(`Game.start() Opponent deck loaded playerLoaded:${playerLoaded}`)
                opponentLoaded = true
                if (playerLoaded) { this._startMatch() }
              })
          })
      })
  }

  pause() {
    log.debug('Game.pause()')
    this.engine.displayDialog(Assets.rewards, [
      {
        title: TEXT.game.actions.quit, 
        action: () => {  
          analytics.quitLevel(this)
          this.engine.dismissDialog(() => {  this._restart()  }) 
        }
      },
      {
        title: TEXT.game.actions.continue, 
        action: () => {  this.engine.dismissDialog() }
      }
    ])
  }

  endAction() {
    this.player.character.resetChangesInAction()
    this.opponent.character.resetChangesInAction()

    if (this.player.character.isDead) {
      log.debug('Game.endAction() PLAYER is dead')
      this.board.endMatch(false, this.opponent.character.victoryQuip, () => {
        this._matchEnded(false)
      })
      return false
    } else if (this.opponent.character.isDead) {
      log.debug('Game.endAction() OPPONENT is dead')
      this.board.endMatch(true, this.player.character.victoryQuip, () => {
        this._matchEnded(true)
      })
      return false
    }
    return true // continue
  }

  endTurn(isPlayer) {
    // Check for effects that need to be removed
    // let turnWasForPlayer = (playerId ===  this.player.handler.id)
    for(let effect of this.player.character.effects) {
      effect.turnEnded(isPlayer)
      if (effect.hasBeenUpdated) {
        this.player.character.effectsDidChange = true
      }
    }
    for(let effect of this.opponent.character.effects) {
      effect.turnEnded(!isPlayer)
      if (effect.hasBeenUpdated) {
        this.opponent.character.effectsDidChange = true
      }
    }
    if (this.player.character.effectsDidChange || 
       this.opponent.character.effectsDidChange) {
      this._updateCounters()
    }

    // if (playerId ===  this.player.handler.id) {
    if (isPlayer) {
      this.player.cards.endTurn()
      this.opponent.cards.startTurn()

      this.board.activateOpponent()
    } else {
      this.opponent.cards.endTurn()
      this.player.cards.startTurn()

      this.board.activatePlayer()
    }
  }

  /** 
   * @param {Card} card
   * @param {boolean} cardIsFlipped
   */
  async playCard(card, isPlayer, cardIsFlipped) {
    let playedBy = null
    let onto = null
    if (isPlayer) {
      playedBy = this.player
      onto = this.opponent
    } else {
      playedBy = this.opponent
      onto = this.player
    }

    if(!cardIsFlipped) {
      /**
       * Game Rule - penalise blind plays, as follows:
       *  if character has enough energy
       *    energy -= Math.floor(card.cost * 0.5)
       *  else
       *    health -= Math.floor((card.cost - character.energy.current) / 2)
       */
      if (playedBy.character.energy.current >= card.cost) {
        const penalty = Math.floor(card.cost * 0.5)
        playedBy.character.decrementEnergy(penalty)
        log.debug(`Game.playCard() !cardIsFlipped ENERGY penalty:${penalty}`)
      } else {
        const penalty = Math.floor((card.cost - playedBy.character.energy.current) / 2)
        playedBy.character.decrementHealth(penalty)
        log.debug(`Game.playCard() !cardIsFlipped HEALTH penalty:${penalty}`)
      }
    }

    /**
     * Game Rule - attacker effects are applied before defender effects
     * This does mean that, in some cases, the attacker can get a buff effect prior
     * To that card being canceled by the defender's effects
     */
    for(let effect of playedBy.character.effects) {
      if (effect.affectsAttacker) {
        effect.affectAttacker(playedBy.character)
        playedBy.character.effectsDidChange = true
      }
    }

    let effectCancelsCard = false
    for(let effect of onto.character.effects) {
      if (effect.affectsDefender) {
        const result = effect.affectDefender(onto.character, card)
        if (result === Effect.RESULT.CANCEL) {
          effectCancelsCard = true
        }
        onto.character.effectsDidChange = true
      }
    }
    
    let action = null
    if(!effectCancelsCard) {
      action = card.playOnto(playedBy.character, onto.character)
    } else {
      card.canceledPlayOnto(playedBy.character)
    }
    
    await this._animateCharacterAction(
      card, 
      isPlayer)
    
    if (action) {
      // Important - update counters now so that the player's
      // energy goes down (in the UI) now
      this._updateCounters()

      await action.executeAction(this, 
        playedBy.character, 
        onto.character,
        playedBy.handler.positions,
        onto.handler.positions,
        isPlayer)

      this._updateCounters()
    } else {
      this._updateCounters()
    }
  }

  /** 
   * @param {Card} card
   */
  discardCard(card, isPlayer) {
    if (isPlayer) {
      card.discardFrom(this.player.character)
    } else {
      card.discardFrom(this.opponent.character)
    }
    this._updateCounters()
  }

  get matchWillEnd() {
    return this.player.character.isDead || this.opponent.character.isDead
  }

  get matchIsActive() {
    return !this.player.character.isDead && !this.opponent.character.isDead
  }

  /* ================== AI ================== */

  remoteOpponentPlaysCard(positionId) {
    this.engine.timer.onceAfter(Engine.DELAY.OPPONENT_MOVE, () => {
      this.opponent.cards.playCardAtPosition(positionId)
    })
  }

  remoteOpponentDiscardsCard(positionId) {
    this.engine.timer.onceAfter(Engine.DELAY.OPPONENT_MOVE, () => {
      this.opponent.cards.discardCardAtPosition(positionId)
    })
  }

  remoteOpponentFlipsDeckCard() {
    this.engine.timer.onceAfter(Engine.DELAY.OPPONENT_MOVE, () => {
      this.opponent.cards.flipDeckCard()
    })
  }

  /* ================== AI ================== */

  /* ================== Card Actions ================== */

  /**
   * 
   * @param {CardPosition} oppositePosition 
   * @param {*} isPlayer 
   */
  async cardActionPlaysOppositeCard(oppositePosition, isPlayer) {
    let playedBy = null
    let onto = null
    
    /**
     * @type {CardContainer}
     */
    let playFrom = null
    if (isPlayer) {
      playedBy = this.player.character
      onto = this.opponent.character
      playFrom = this.opponent.cards
    } else {
      playedBy = this.opponent.character
      onto = this.player.character
      playFrom = this.player.cards
    }
    
    // Important - in this condition
    // the playedBy character's energy needs to be restored after this card is played
    const currentEnergy = playedBy.energy.current
    oppositePosition.card.playOnto(playedBy, onto)
    playedBy.energy.current = currentEnergy

    // play the card from the opposite hand
    playFrom.cardActionPlays(oppositePosition.id)

    await this._animateCharacterAction(oppositePosition.card, isPlayer)
  }

  /**
   * 
   * @param {CardPosition} position 
   * @param {*} isPlayer 
   */
  async cardActionDiscardsOppositeCard(position, isPlayer) {
    /** @type {Character} */
    let from = null
    /** @type {CardContainer} */
    let discardFrom = null
    if (isPlayer) {
      from = this.opponent.character
      discardFrom = this.opponent.cards
    } else {
      from = this.player.character
      discardFrom = this.player.cards
    }

    log.debug(`Game.cardActionDiscardsOppositeCard() from:${from.spriteName}`)

    // Important - in this condition
    // the playedBy character's energy needs to be restored after this card is played
    const currentEnergy = from.energy.current
    position.card.discardFrom(from)
    from.energy.current = currentEnergy

    await discardFrom.cardActionDiscards(position.id)
  }

  async cardActionShufflesOpponentDeck(isPlayer) {
    /** @type {CardContainer} */
    let shuffleCards = null
    let shuffledDeck = null
    if (isPlayer) {
      shuffleCards = this.opponent.cards
      shuffledDeck = this.opponent.handler.shuffleDeck()
    } else {
      shuffleCards = this.player.cards
      shuffledDeck = this.player.handler.shuffleDeck()
    }

    log.debug('Game.cardActionShufflesOpponentDeck()')

    return new Promise(resolve => {
      shuffleCards.clearDeck(() => {
        shuffleCards.loadDeck(shuffledDeck,
          () => {
            resolve()
          })
      })
    })
  }

  /* ================== Card Actions ================== */

  _startMatch() {
    this.board.updateCounters(this.player.character, this.opponent.character)
    if (this.startingPlayer.handler.isPlayer) {
      this.board.activatePlayer()
    } else {
      this.board.activateOpponent()
    }
    this.startingPlayer.cards.startTurn()
  }

  /**
   * 
   * @param {Card} card 
   * @param {*} isPlayer 
   */
  async _animateCharacterAction(card, isPlayer) {
    this.board.setCharacterActionUpdates(
      this.player.character.actionUpdates, 
      this.opponent.character.actionUpdates)
    
    switch (card.type) {
    case Card.TYPE.ATTACK:
      if (isPlayer) {
        await this.board.playerAttacks()
      } else {
        await this.board.opponentAttacks()
      }
      break
    case Card.TYPE.HEAL:
      if (isPlayer) {
        await this.board.playerHeals()
      } else {
        await this.board.opponentHeals()
      }
      break
    case Card.TYPE.BUFF:
      if (isPlayer) {
        await this.board.playerBuffs()
      } else {
        await this.board.opponentBuffs()
      }
      break
    case Card.TYPE.DEBUFF:
    default:
      if (isPlayer) {
        await this.board.opponentDeBuffs()
      } else {
        await this.board.playerDeBuffs()
      }
    }
  }

  _updateCounters() {
    if (this.player.character.effectsDidChange) {
      this.board.updatePlayerEffects(this.player.character.effects)
      this._removeSpentEffects(this.player.character)
    }
    if (this.opponent.character.effectsDidChange) {
      this.board.updateOpponentEffects(this.opponent.character.effects)
      this._removeSpentEffects(this.opponent.character)
    }
    this.board.updateCounters(this.player.character, this.opponent.character)
  }

  _matchEnded(playerDidWin) {
    log.debug(`Game._matchEnded() playerDidWin:${playerDidWin}`)
    if (playerDidWin) {
      analytics.winLevel(this)
    } else {
      analytics.loseLevel(this)
    }

    this.board.clearCounters()
    this.engine.removeCards(this.player.cards)
    this.engine.removeCards(this.opponent.cards)
      
    if (playerDidWin) {
      // Important - clear the player's effects only after the board has been updated
      this.player.character.clearEffects()
      
      const currentLevel = this.level
      if (currentLevel <= MAX_LEVEL) {
        this.level++
        log.debug(`Game._matchEnded() continue to level ${this.level}`)

        if (Game.isBossLevel(currentLevel)) {
          this.board.requestConfirmation(TEXT.game.actions.heal, () => {
            this.player.rewards.rest()
            this.board.displayQuip(TEXT.game.messages.healed)
            this.board.playerHeals()
              .then(() => {
                this.engine.timer.onceAfter(Engine.DELAY.MESSAGE_FADE, () => {
                  this.board.clearBannerAndCharacters()
                  this.player.rewards.display(() => { this.start() })
                })
              })
          })
        } else {
          this.board.requestConfirmation(TEXT.game.actions.continue, () => {
            this.board.clearBannerAndCharacters()
            this.player.rewards.display(() => { this.start() })
          })
        }
      } else {
        this.board.requestConfirmation(TEXT.game.actions.victory, () => { this._restart() })
      }
    } else {
      this.board.requestConfirmation(TEXT.game.actions.restart, () => {
        this._restart()
      })
    }
  }

  _restart() {
    this.board.clearBannerAndCharacters()
    this.board.clearCounters()
    this.engine.removeCards(this.player.cards)
    this.engine.removeCards(this.opponent.cards)

    this.board.displayBanner(TEXT.game.title)
    this.engine.timer.onceAfter(Engine.DELAY.GAME_ENDED, () => {
      this.engine.clearBoard()
      this.restartHandler()
    })
  }

  /** @param {Character} character */
  _removeSpentEffects(character) {
    let i = 0
    while (i < character.effects.length) {
      const effect = character.effects[i]
      if (effect.hasBeenRemoved) {
        log.debug(`Game._removeSpentEffects() removing ${effect.type}`)
        character.effects.splice(i, 1)
      } else {
        i++
      }
    }
    character.effectsDidChange = false
  }
}
Game.isBossLevel = (level) => {
  return (level === 6) || (level === 12) || (level === 16)
}