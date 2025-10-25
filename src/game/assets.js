const _cards = {
  id: 'cards',
  unflipped: 'card_black.png',
  heal: 'card_green.png',
  attack: 'card_red.png',
  buff: 'card_yellow.png',
  debuff: 'card_blue.png'
}

const _characters = {
  id: 'characters',
  boss: 'boss.png',
  baker: 'baker.png',
  hero: 'hero.png',
  teacher: 'teacher.png',
  spy: 'hunter.png',
  enforcer: 'sherrif.png',
  mother: 'mother.png',
  lawyer: 'lawyer.png'
}

const _board = {
  id: 'board',
  counters: {
    health: 'character_health.png',
    stamina: 'character_stamina.png'
  },
  button: {
    neutral: 'button_neutral.png',
    success: 'button_success.png',
    fail: 'button_fail.png',
    reward: 'button_reward.png'
  },
  effects: {
    shield: 'effect_shield.png',
    poison: 'effect_poison.png',
    windUp: 'effect_wind_up.png',
    heal: 'effect_heal.png',
    blockHeal: 'effect_block_heal.png',
    damageSelf: 'effect_damage_self.png',
    stun: 'effect_stun.png',
    incrementalHeal: 'effect_incremental_heal.png',
    ghost: 'effect_ghost.png'
  },
  pause: 'clock.png'
}

const _rewards = {
  id: 'rewards',
  button: 'rewards_button.png',
  confirmButton: 'rewards_confirm_button.png',
  cancelButton: 'rewards_cancel_button.png',
  background: 'rewards_background.png'
}

const _backgrounds = {
  id: 'backgrounds',
  characterSelect: 'character_select.png',
  logo: 'logo.png'
}

const _menu = {
  id: 'menu'
}

export default class Assets {
  static get spriteSheets() {
    return [_board, _cards, _characters, _rewards, _backgrounds, _menu]
  }

  static get characters() {
    return _characters
  }

  static get board() {
    return _board
  }

  static get cards() {
    return _cards
  }

  static get rewards() {
    return _rewards
  }

  static get backgrounds() {
    return _backgrounds
  }

  static get menu() {
    return _menu
  }
}