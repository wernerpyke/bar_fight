import * as PIXI from 'pixi.js'
import Engine from './engine'
import ContentContainer from './content-container'
import CharacterSprite from './character-sprite'
import SpeechBubble from './speech-bubble'
import { scale } from './view'
import * as log from '../log'

/**
 * @typedef {import('./effect-sprite').default} EffectSprite
 * 
 * @typedef {Object} ActionUpdates
 * @property {number} health
 * @property {number} energy
 * @property {number} actions
 * 
 */

export default class Board extends ContentContainer {
  /**
   * @typedef {Object} GameHandler
   * @property {function()} pause
   * 
   * @typedef {Object} EffectPosition
   * @property {string} type
   * @property {EffectSprite} sprite
   * @property {number} x
   * @property {number} y
   * 
   * @param {*} env 
   * @param {import('./engine').default} engine 
   * @param {*} spriteSheet 
   * @param {GameHandler} handler
   */
  constructor(env, engine, spriteSheet, handler) {
    super(env, engine.view, spriteSheet)
    this.engine = engine
    this.handler = handler

    // required to make zIndex work
    this.content.sortableChildren = true

    this.playerCounter = new CharacterCounters(env.player.counter, engine.view, spriteSheet)
    this.opponentCounter = new CharacterCounters(env.opponent.counter, engine.view, spriteSheet)
    this.pauseButton = this.view.makeButton(spriteSheet, spriteSheet.pause)
    this.pauseButton.anchor.set(0.5, 0.5)
    this.pauseButton.position.set(this.centerX, (this.pauseButton.height / 2))
    this.pauseButton.onclick = () => { this._pause() }
    this.countersAdded = false

    /** @type {[EffectPosition]} */
    this.playerEffects = []
    for(let slot of this.env.player.effects.slots) {
      this.playerEffects.push({
        sprite: null,
        x: slot.x,
        y: slot.y
      })
    }

    /** @type {[EffectPosition]} */
    this.opponentEffects = []
    for(let slot of this.env.opponent.effects.slots) {
      this.opponentEffects.push({
        sprite: null,
        x: slot.x,
        y: slot.y
      })
    }
  }

  get playerCardLocation() {
    // TODO - WTF on desktop?
    // See View.calculateViewScale()
    const y = this.position.y + scale(this.env.height) + this.env.padding.top
    return { x: this.position.x, y: y }
  }

  get opponentCardLocation() {
    const y = this.position.y
    return { x: this.position.x, y: y }
  }

  displayBanner(text) {
    this.banner = new PIXI.Text(text, this.env.banner.text)
    this.banner.anchor.set(0.5, 0.5)
    this.banner.position.set(this.env.banner.location.x, this.env.banner.location.y)
    this.addContentChild(this.banner)
    this.view.fadeIn(this.banner)
  }

  clearBanner() {
    if (this.banner) {
      this.view.fadeOut(this.banner, () => {
        this.removeContentChild(this.banner)
      })
    }
    this.banner = null
  }

  displayQuip(text) {
    if (this.speechBubble) {
      this.speechBubble.updateTitle(text)
    } else {
      this.speechBubble = new SpeechBubble(this.env.quip, this.view, this.spriteSheet,  text)    
      this.addContentChild(this.speechBubble)
      this.view.fadeIn(this.speechBubble)
    }
  }

  clearQuip() {
    if (this.speechBubble) {
      this.removeContentChild(this.speechBubble)
      this.speechBubble = null
    }
  }

  /**
   * @param {import('./card-sprite').default} card 
   */
  displayCardInfo(card) {
    this.speechBubble = new SpeechBubble(this.env.cardInfo, this.view, this.spriteSheet, card.title, card.description)
    
    this.addContentChild(this.speechBubble)
    this.view.fadeIn(this.speechBubble)
  }

  clearCardInfo() {
    if (this.speechBubble) {
      this.removeContentChild(this.speechBubble)
      this.speechBubble = null
    }
  }

  clearBannerAndCharacters() {
    this.clearBanner()
    this.clearQuip()
    if (this.player) {
      this.removeContentChild(this.player)
      this.player = null
    }
    if (this.opponent) {
      this.removeContentChild(this.opponent)
      this.opponent = null
    }
  }

  /**
   * @param {CharacterSprite} player
   * @param {CharacterSprite} opponent
   */
  async startMatch(player, opponent) {
    this.player = player
    this.opponent = opponent

    this.addContentChild(this.player)
    this.addContentChild(this.opponent)
    this.player.position.set(this.env.player.location.aside.x, this.env.player.location.aside.y)
    this.opponent.position.set(this.env.opponent.location.aside.x, this.env.opponent.location.aside.y)

    return new Promise((resolve) => {
      this.view.moveBatch([
        {
          sprite: player,
          location: this.env.player.location.neutral
        },
        {
          sprite: opponent,
          location: this.env.opponent.location.neutral
        }
      ], Engine.DURATION.MOVE_SLOW, () => { 
        this.engine.timer.onceAfter(Engine.DELAY.START_MATCH, () => {
          this._displayButton(this.env.labels.matchStartButton, 
            this.spriteSheet.button.neutral, () => { resolve() })
        })
      })
    })
  }

  endMatch(playerWins, quip, then) {
    log.debug(`Board.endMatch() playerWins:${playerWins}`)
    let buttonType = null
    let buttonText = null
    
    if (playerWins) {
      buttonType = this.spriteSheet.button.success
      buttonText = this.env.labels.matchWinButton
      if (!this.player.isActive) {
        this.activatePlayer()
      }
      this.view.shake(this.opponent, () => {
        this.view.fadeOut(this.opponent, () => {
          this.removeContentChild(this.opponent)
        })
      })
    } else { // player loses
      buttonType = this.spriteSheet.button.fail
      buttonText = this.env.labels.matchLoseButton
      if (!this.opponent.isActive) {
        this.activateOpponent()
      }
      this.view.shake(this.player, () => {
        this.view.fadeOut(this.player, () => {
          this.removeContentChild(this.player)
        })
      })
    }

    this._displayButton(buttonText, buttonType, () => {
      if(playerWins) {
        this.view.move(
          this.player, 
          this.env.winnerLocation, 
          Engine.DURATION.MOVE_NORMAL, () => {
            this.displayQuip(quip)
          })
      } else {
        this.view.move(
          this.opponent, 
          this.env.winnerLocation, 
          Engine.DURATION.MOVE_NORMAL, () => {
            this.displayQuip(quip)
          })
      }
      then()
    })
  }

  activatePlayer() {
    this.player.popUp()
    this.opponent.popDown()
    this.view.scaleBatch([
      {
        sprite: this.player.sprite,
        scale: this.player.scaleUp
      },
      {
        sprite: this.opponent.sprite,
        scale: this.opponent.scaleNormal
      }
    ], () => {
      this._displayCounters()
    })
  }

  activateOpponent() {
    this.opponent.popUp()
    this.player.popDown()
    this.view.scaleBatch([
      {
        sprite: this.player.sprite,
        scale: this.player.scaleNormal
      },
      {
        sprite: this.opponent.sprite,
        scale: this.opponent.scaleUp
      }
    ], () => {
      this._displayCounters()
    })
  }

  updatePlayerEffects(effects) {
    log.debug('Board.updatePlayerEffects()')
    this._updateEffects(effects, this.playerEffects)
  }

  updateOpponentEffects(effects) {
    log.debug('Board.updateOpponentEffects()')
    this._updateEffects(effects, this.opponentEffects)
  }

  updateCounters(player, opponent) {
    this.playerCounter.update(player)
    this.opponentCounter.update(opponent)
  }

  /**
   * 
   * @param {ActionUpdates} playerUpdates 
   * @param {ActionUpdates} opponentUpdates 
   */
  setCharacterActionUpdates(playerUpdates, opponentUpdates) {
    this.player.animatableUpdates = playerUpdates
    this.opponent.animatableUpdates = opponentUpdates
  }

  async playerAttacks() {
    return new Promise((resolve) => {
      this.view.animateAttack(this.player, this.env.player.location, this.opponent, 
        () => { this._animateActionUpdates() }, // checkpoint
        () => { resolve() }) // then
    })
  }

  async opponentAttacks() {
    return new Promise((resolve) => {
      this.view.animateAttack(this.opponent, this.env.opponent.location, this.player,
        () => { this._animateActionUpdates() }, // checkpoint
        () => { resolve() }) // then
    })
  }

  async playerHeals() {
    return new Promise((resolve) => {
      this.view.animateSwell(this.player, 
        () => { this._animateActionUpdates() }, // checkpoint
        () => { resolve() } // then
      )
    })
  }

  async opponentHeals() {
    return new Promise((resolve) => {
      this.view.animateSwell(this.opponent, 
        () => { this._animateActionUpdates() }, // checkpoint
        () => { resolve() } // then
      )
    })
  }

  async playerBuffs() {
    return new Promise((resolve) => {
      this.view.animateSwell(this.player, 
        () => { this._animateActionUpdates() }, // checkpoint
        () => { resolve() } // then
      )
    })
  }

  async opponentBuffs() {
    return new Promise((resolve) => {
      this.view.animateSwell(this.opponent, 
        () => { this._animateActionUpdates() }, // checkpoint
        () => { resolve() } // then
      )
    })
  }

  async opponentDeBuffs() {
    return new Promise((resolve) => {
      this.view.animateShrink(this.opponent, 
        () => { this._animateActionUpdates() }, // checkpoint
        () => { resolve() } // then
      )
    })
  }

  async playerDeBuffs() {
    return new Promise((resolve) => {
      this.view.animateShrink(this.player, 
        () => { this._animateActionUpdates() }, // checkpoint
        () => { resolve() } // then
      )
    })
  }

  /* may be used by Game._animateCharacterAction()
  async playerDefends() {
    return new Promise((resolve) => {
      this.view.animateDefend(this.player, this.env.player.location,
        () => { this._animateCharacterChanges() }, // checkpoint
        () => { resolve() }) // then
    })
  }

  async opponentDefends() {
    return new Promise((resolve) => {
      this.view.animateDefend(this.opponent, this.env.opponent.location,
        () => { this._animateCharacterChanges() }, // checkpoint
        () => { resolve() }) // then
    })
  }
  */

  /* may be used by Game._matchEnded()
  deactivatePlayer() {
    this.player.popDown()
    this.view.scale(this.player.sprite, this.player.sprite.scale.x, this.player.scaleNormal)
  }
  */

  clearCounters() {
    this.removeContentChild(this.playerCounter)
    this.removeContentChild(this.opponentCounter)
    this.removeContentChild(this.pauseButton)

    for(let effect of this.playerEffects) {
      if (effect.sprite) {
        this.removeContentChild(effect.sprite)
        effect.type = null
        effect.sprite = null
      }
    }

    for(let effect of this.opponentEffects) {
      if (effect.sprite) {
        this.removeContentChild(effect.sprite)
        effect.type = null
        effect.sprite = null
      }
    }
    this.countersAdded = false
  }

  requestConfirmation(text, then) {
    this._displayButton(text, this.spriteSheet.button.neutral, then)
  }

  _pause() {
    log.debug('Board.pause()')
    this.handler.pause()
  }

  _animateActionUpdates() {
    const player = this.player.animatableUpdates
    const opponent = this.opponent.animatableUpdates

    if (player) {
      for(let animate of player) {
        this.view.evaporateCharacterChange(
          this.player, 
          animate.value, 
          this._actionUpdateTextStyle(animate.type))
      }
    }

    if (opponent) {
      for(let animate of opponent) {
        this.view.evaporateCharacterChange(
          this.opponent, 
          animate.value, 
          this._actionUpdateTextStyle(animate.type))
      }
    }
  }

  _actionUpdateTextStyle(type) {
    switch(type) {
    case CharacterSprite.ACTIONUPDATES.HEALTH_UP:
      return this.env.turnUpdateText.healthUp
    case CharacterSprite.ACTIONUPDATES.HEALTH_DOWN:
      return this.env.turnUpdateText.healthDown
    case CharacterSprite.ACTIONUPDATES.ENERGY_UP:
      return this.env.turnUpdateText.energyUp
    case CharacterSprite.ACTIONUPDATES.ENERGY_DOWN:
      return this.env.turnUpdateText.energyDown
    case CharacterSprite.ACTIONUPDATES.ACTIONS_UP:
      return this.env.turnUpdateText.energyUp
    case CharacterSprite.ACTIONUPDATES.ACTIONS_DOWN:
    default:
      return this.env.turnUpdateText.energyDown
    }
  }

  _displayButton(text, background, onclick) {
    const button = this.view.makeButton(this.spriteSheet, background, text, this.env.button.text)
    this.addContentChild(button)
    button.position.set(this.env.button.location.x, this.env.button.location.y)
    button.onclick = () => {
      this.removeContentChild(button)
      onclick()
    }
    button.display(this.view)
  }

  _displayCounters() {
    if(!this.countersAdded) {
      this.addContentChild(this.playerCounter)
      this.addContentChild(this.opponentCounter)
      this.addContentChild(this.pauseButton)
      this.pauseButton.display()
      this.countersAdded = true
    }
  }

  _updateEffects(effects, positions) {
    // log.debug(`Board._updateEffects() count:${effects.length}`)

    for(let effect of effects) {
      log.debug(`Board._updateEffects() ${effect.type} ${effect.counter} ${effect.remove}`)
      const found = positions.find(position => { return position.type === effect.type })
      if(found) {
        if (effect.remove) {
          this.removeContentChild(found.sprite)
          found.type = null
          found.sprite = null
        } else {
          log.debug(`Board._updateEffects() UPDATE ${effect.type}=>${effect.counter}`)
          found.sprite.updateCounter(effect.counter)
        }
      } else {
        if (effect.remove) {
          log.error(`Board._updateEffects() could not find effect:${effect.type} to remove`)
        } else {
          const sprite = this.view.makeEffect(this.spriteSheet, effect.spriteName, this.env.effectCounterText)
          let added = false
          for(let position of positions) {
            if (!position.sprite) {
              log.debug(`Board._updateEffects() ADD ${effect.type} => ${effect.counter}`)
              position.type = effect.type
              position.sprite = sprite
              sprite.updateCounter(effect.counter)
              sprite.position.set(position.x, position.y)
              this.addContentChild(sprite)
              added = true
              break
            }
          }
          if(!added) {
            log.error(`Board._updateEffects() no more slots to add effect:${effect.type}`)
          }
        }
      }
    }
  }
}

class CharacterCounters extends PIXI.Container {
  constructor(env, view, spriteSheet) {
    super()

    this.position.set(env.x, env.y)
    
    this.health = {
      sprite: view.makeSprite(spriteSheet, spriteSheet.counters.health),
      text: new PIXI.Text('', new PIXI.TextStyle(env.text))
    }
    this.health.sprite.anchor.set(0, 0.5)
    this.health.sprite.position.set(env.health.x, env.health.y)
    this.addChild(this.health.sprite)

    this.energy = {
      sprite: view.makeSprite(spriteSheet, spriteSheet.counters.stamina),
      text: new PIXI.Text('', new PIXI.TextStyle(env.text))
    }
    this.energy.sprite.anchor.set(0, 0.5)
    this.energy.sprite.position.set(env.stamina.x, env.stamina.y)
    this.addChild(this.energy.sprite)

    if (env.text.x > 0) {
      // text is to the right of the sprite
      this.health.text.anchor.set(0, 0.5)
      this.energy.text.anchor.set(0, 0.5)
    } else {
      this.health.text.anchor.set(1, 0.5)
      this.energy.text.anchor.set(1, 0.5)
    }
    this.health.text.position.set(env.text.x, env.health.y)
    this.energy.text.position.set(env.text.x, env.stamina.y)

    this.addChild(this.health.text)
    this.addChild(this.energy.text)
  }

  update(character) {
    this.health.text.text = `${character.health.current} / ${character.health.max}`
    this.energy.text.text = `${character.energy.current} / ${character.energy.max}`
  }
}