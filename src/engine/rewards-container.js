import * as PIXI from 'pixi.js'
import ContentContainer from './content-container'
import * as log from '../log'
import Button from './button'
import CardSprite from './card-sprite'

export default class RewardsContainer extends ContentContainer {
  /**
   * @typedef {import('../game/card').default} Card
   * 
   * @typedef {Object} RewardsHandler
   * @property {*} cardSpriteSheet
   * @property {{level: number, health: { current: number, max: number}, canUpgrade: boolean}} characterStats
   * @property {[Card]} selectableCards
   * @property {[Card]} addableCards
   * @property {function()} rest
   * @property {function()} train
   * @property {function(Card)} upgrade
   * @property {function(Card)} remove
   * @property {function(Card)} add
   * @property {function()} done
   *  
   * @param {*} env 
   * @param {import('./engine').default } engine 
   * @param {*} spriteSheet
   * @param {RewardsHandler} handler
   * @param {RewardsContainer.TYPE} excludeRewardType
   */
  constructor(env, engine, spriteSheet, handler, excludeRewardType) {
    super(env, engine.view, spriteSheet)
    this.engine = engine
    this.handler = handler

    const stats = this.handler.characterStats

    const title = `level ${stats.level} Dojo`

    this.nextY = 0
    this.title = new PIXI.Text(title, env.title)
    this.title.anchor.set(0.5, 0)
    this.title.position.set(this.centerX, this.nextY) 
    this.addContentChild(this.title)

    this.nextY += this.title.height
    
    env.description.wordWrapWidth = this.width * 0.9
    env.description.wordWrap = true
    this.description = new PIXI.Text(env.description.text, env.description)
    this.description.anchor.set(0.5, 0)
    this.description.position.set(this.centerX, this.nextY)
    this.addContentChild(this.description)

    this.nextY += this.description.height + this.env.YUCK_PADDING

    if (excludeRewardType !== RewardsContainer.TYPE.REST) {
      const health = stats.health
      const label = {
        title: env.buttons.labels.rest.title,
        description: `Restore full health, currently ${health.current}/${health.max}.`
      }
      if (health.current !== health.max) {
        this._addButton(label, this._rest.bind(this))
      } else {
        this._disabledButton(label)
      }
    }
    
    if (excludeRewardType !== RewardsContainer.TYPE.TRAIN) {
      this._addButton(env.buttons.labels.train, this._train.bind(this))
    }
    
    if (excludeRewardType !== RewardsContainer.TYPE.UPGRADE) {
      if (stats.canUpgrade) {
        this._addButton(env.buttons.labels.upgrade, this._upgrade.bind(this))
      } else {
        this._disabledButton(env.buttons.labels.upgrade)
      }
    }
    
    if (excludeRewardType !== RewardsContainer.TYPE.REMOVE) {
      this._addButton(env.buttons.labels.remove, this._remove.bind(this))
    }
    
    if (excludeRewardType !== RewardsContainer.TYPE.ADD) {
      this._addButton(env.buttons.labels.add, this._add.bind(this))
    }

    /** @type {[Card]} */
    this.cards = []
  }

  align() {
    this.view.center(this)
  }

  _rest() {
    this._clearButtons(this.env.buttons.labels.rest.confirmation)
    this.handler.rest()
    this._done()
  }

  _train() {
    this._clearButtons(this.env.buttons.labels.train.confirmation)
    this.handler.train()
    this._done()
  }

  _upgrade() {
    log.debug('RewardsContainer._upgrade()')
    this._clearButtons(this.env.buttons.labels.upgrade.selection)
    this.cards = this.handler.upgradeAbleCards
    this._showCards((card) => { this._confirmUpgradeCard(card) })
  }

  /** @param {Card} card  */
  _confirmUpgradeCard(card) {
    log.debug(`RewardsContainer._confirmUpgradeCard() title:${card.title} level:${card.level}`)
    this._clearCards(this.env.buttons.labels.upgrade.confirmation)

    const currentLevel = card.level
    const currentDescription = card.description
    card.setToLevel(currentLevel + 1)
    const upgradeDescription = card.description
    card.setToLevel(currentLevel)
    const description = `Upgrade from\n${currentDescription}\nTo\n${upgradeDescription}` // TODO - hard coded text

    this._cardSelectionConfirm(card, description,
      (card) => { this._upgradeCard(card) },
      () => { this._upgrade() })
  }

  _upgradeCard(card) {
    log.debug(`RewardsContainer._upgradeCard() title:${card.title} level:${card.level}`)
    this._clearCards(this.env.buttons.labels.upgrade.completion)
    this.handler.upgrade(card)
    this._cardSelectionDone(card)
  }

  _remove() {
    log.debug('RewardsContainer._remove()')
    this._clearButtons(this.env.buttons.labels.remove.selection)
    this.cards = this.handler.removableCards
    this._showCards((card) => { this._confirmRemoveCard(card) })
  }

  _confirmRemoveCard(card) {
    log.debug(`RewardsContainer._confirmRemoveCard() title:${card.title} level:${card.level}`)
    this._clearCards(this.env.buttons.labels.remove.confirmation)
    this._cardSelectionConfirm(card, card.description,
      (card) => { this._removeCard(card) },
      () => { this._remove() })
  }

  _removeCard(card) {
    log.debug(`RewardsContainer._removeCard() title:${card.title} level:${card.level}`)
    this._clearCards(this.env.buttons.labels.remove.completion)
    this.handler.remove(card)
    this._cardSelectionDone(card)
  }

  _add() {
    log.debug('RewardsContainer._add()')
    this._clearButtons(this.env.buttons.labels.add.selection)
    this.cards = [] 
    for(let card of this.handler.addableCards) {
      this.cards.push(card)
    }
    this._showCards((card) => { this._confirmAddCard(card) })
  }

  _confirmAddCard(card) {
    log.debug(`RewardsContainer._confirmAddCard() title:${card.title} level:${card.level}`)
    this._clearCards(this.env.buttons.labels.add.confirmation)
    this._cardSelectionConfirm(card, card.description,
      (card) => { this._addCard(card) },
      () => { this._add() })
  }

  _addCard(card) {
    log.debug(`RewardsContainer._addCard() title:${card.title} level:${card.level}`)
    this._clearCards(this.env.buttons.labels.add.completion)
    this.handler.add(card)
    this._cardSelectionDone(card)
  }

  _clearCards(descriptionText) {
    this.clearContentsOfType(CardSprite)
    this.description.text = descriptionText
    this.nextY = this.title.position.y + this.title.height + this.description.height + this.env.YUCK_PADDING
  }

  _clearButtons(descriptionText) {
    this.clearContentsOfType(Button)
    this.description.text = descriptionText
    this.nextY = this.title.position.y + this.title.height + this.description.height + this.env.YUCK_PADDING
  }

  _cardSelectionConfirm(card, description, confirmationHandler, cancelationHandler) {
    const spriteSheet = this.handler.cardSpriteSheet
    const sprite = this.view.makeCard(spriteSheet, card, spriteSheet.unflipped)
    sprite.flip()
    sprite.position.set(this.centerX, this.env.confirm.cardY)
    this.addContentChild(sprite)

    const descriptionText = new PIXI.Text(description, this.env.confirm.font)
    descriptionText.anchor.set(0.5, 0)
    descriptionText.position.set(this.centerX, this.env.confirm.textY)
    this.addContentChild(descriptionText)

    const cancel = this._showCancelButton(sprite, confirm, () => {
      this.removeContentChild(descriptionText)
      cancelationHandler()
    })
    const confirm = this._showConfirmButton(sprite, cancel, () => { 
      this.removeContentChild(descriptionText)
      confirmationHandler(card) 
    })

    cancel.display(this.view)
    confirm.display(this.view)
  }

  _cardSelectionDone(card) {
    const spriteSheet = this.handler.cardSpriteSheet
    const sprite = this.view.makeCard(spriteSheet, card, spriteSheet.unflipped)
    sprite.flip()
    sprite.position.set(this.centerX, this.env.confirm.cardY)
    this.addContentChild(sprite)

    this._done(sprite)
  }

  _done() {
    const done = this._addButton(this.env.buttons.labels.done, () => { this.handler.done() })
    done.position.y = this.env.buttons.doneY
  }

  _showCards(cardSelectionHandler) {
    // required to make zIndex work
    this.content.sortableChildren = true

    const spriteSheet = this.handler.cardSpriteSheet
    this.nextY += this.env.cards.padding

    let x = this.env.cards.startX
    let columns = 0
    for (let card of this.cards) {
      const cardSprite = this.view.makeCard(spriteSheet, card, spriteSheet.unflipped)
      cardSprite.position.set(x, this.nextY)
      cardSprite.flip()
      this.addContentChild(cardSprite)
      
      cardSprite.interactive = true
      cardSprite.buttonMode = true
      cardSprite.on('pointerdown', () => {
        cardSprite.select()
      })
      cardSprite.on('pointerup', () => {
        cardSprite.deselect()
        cardSelectionHandler(cardSprite.card)
      })
      cardSprite.on('pointerupoutside', () => {
        cardSprite.deselect()
      })

      columns++
      x += cardSprite.width
      if (columns === 3) { // TODO - yuck hardcoded
        x = this.env.cards.startX
        this.nextY += cardSprite.height
        columns = 0
      }
    }
  }

  _showConfirmButton(sprite, cancel, confirmationHandler) {
    const confirm = this.engine.view.makeButton(
      this.spriteSheet,
      this.spriteSheet.confirmButton)
    confirm.position.set(this.env.buttons.confirmX, this.env.buttons.doneY)
    this.addContentChild(confirm)

    confirm.onclick = () => {
      this.removeContentChild(sprite)
      this.removeContentChild(cancel)
      this.removeContentChild(confirm)
      confirmationHandler()
    }
    return confirm
  }

  _showCancelButton(sprite, confirm, cancelationHandler) {
    const cancel = this.engine.view.makeButton(
      this.spriteSheet,
      this.spriteSheet.cancelButton)
    cancel.position.set(this.env.buttons.cancelX, this.env.buttons.doneY)
    this.addContentChild(cancel)

    cancel.onclick = () => {
      this.removeContentChild(sprite)
      this.removeContentChild(cancel)
      this.removeContentChild(confirm)
      cancelationHandler()
    }
    return cancel
  }

  _addButton(label, onclick) {
    const button = this.engine.view.makeButton(
      this.spriteSheet, 
      this.spriteSheet.button, 
      label.title, 
      this.env.buttons.enabledFont.title,
      label.description,
      this.env.buttons.enabledFont.description)
    button.position.set(this.centerX, this.nextY)
    
    this.addContentChild(button)

    this.nextY += button.height

    button.onclick = onclick
    button.display(this.view)
    return button
  }

  _disabledButton(label) {
    const button = this.engine.view.makeButton(
      this.spriteSheet, 
      this.spriteSheet.button, 
      label.title, 
      this.env.buttons.disabledFont.title,
      label.description,
      this.env.buttons.disabledFont.description)
    button.position.set(this.centerX, this.nextY)
    
    this.addContentChild(button)

    this.nextY += button.height

    button.display(this.view)
    return button
  }
}
RewardsContainer.TYPE = {
  REST: 'rest',
  TRAIN: 'train',
  UPGRADE: 'upgrade',
  ADD: 'add',
  REMOVE: 'remove'
}
