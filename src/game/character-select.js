import { localeText } from './locale'
import Assets from './assets'
import Hero from './characters/hero'
import Teacher from './characters/teacher'
import Baker from './characters/baker'
import Spy from './characters/spy'
import Enforcer from './characters/enforcer'
import Mother from './characters/mother'
import Lawyer from './characters/lawyer'
import Boss from './opponents/boss'
import Game from './game'

/**
 * @typedef {import('../engine/engine').default} Engine
 * @typedef {import('./character').default} Character
 */

const TEXT = localeText()
const SPRITESHEET = Assets.characters

export default class CharacterSelect {
  /**
   * @param {Engine} engine 
   */
  constructor(engine, env) {
    this.engine = engine
    this.env = env

    this._player = {
      id: null,
      character: null
    }

    this._opponent = {
      id: null,
      character: null
    }
  }

  async selectPlayer() {
    return new Promise((resolve) => {
      const sprites = []
      for(let character of CharacterSelect.CHARACTERS) {
        const sprite = this.engine.view.makeCharacter(SPRITESHEET, character.sprite)
        sprite.displayName(character.name, this.env.characterTitle)
        sprite.onclick(() => {
          this.engine.view.remove(this.grid)
          this._player.character = characterForId(character.id, true)
          this._player.id = character.id
          resolve()
        })
        sprites.push(sprite)
      }
      this.grid = this.engine.view.displayGrid(this.env, 
        Assets.backgrounds, 
        TEXT.characterSelect.title, sprites)
      this.engine.view.fadeIn(this.grid)
    })
  }

  /** @returns {Character} */
  get player() {
    return this._player.character
  }

  /** @returns {Character} */
  opponentForLevel(level) {
    if (Game.isBossLevel(level)) {
      return new Boss()
    } else {
      const not = (this._opponent.id) ? this._opponent.id : this._player.id
      this._opponent.id = randomCharacterId(not)
      return characterForId(this._opponent.id, false)
    }
  }
}

CharacterSelect.CHARACTERS = [
  { id: 'hero', name: Hero.displayName, sprite: SPRITESHEET.hero }, 
  { id: 'enforcer', name: Enforcer.displayName, sprite: SPRITESHEET.enforcer },
  { id: 'teacher', name: Teacher.displayName, sprite: SPRITESHEET.teacher }, 
  { id: 'baker', name: Baker.displayName, sprite: SPRITESHEET.baker }, 
  { id: 'spy', name: Spy.displayName, sprite: SPRITESHEET.spy },
  { id: 'mother', name: Mother.displayName, sprite: SPRITESHEET.mother },
  { id: 'lawyer', name: Lawyer.displayName, sprite: SPRITESHEET.lawyer },
]

function randomCharacterId(not) {
  // return 'enforcer'

  let index = Math.round(Math.random() * (CharacterSelect.CHARACTERS.length - 1))
  let id = CharacterSelect.CHARACTERS[index].id
  while (id === not) {
    index++
    index %= CharacterSelect.CHARACTERS.length
    id = CharacterSelect.CHARACTERS[index].id
  }
  return id
}

function characterForId(id, isPlayer) {
  switch(id) {
  case 'teacher':
    return new Teacher(isPlayer)
  case 'baker':
    return new Baker(isPlayer)
  case 'spy':
    return new Spy(isPlayer)
  case 'enforcer':
    return new Enforcer(isPlayer)
  case 'mother':
    return new Mother(isPlayer)
  case 'lawyer':
    return new Lawyer(isPlayer)
  default:
    return new Hero(isPlayer)
  }
}