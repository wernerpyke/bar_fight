// manually load babel Promise regenerator
import 'regenerator-runtime/runtime'

import WebFont from 'webfontloader'

import Env from './game/env'
import Engine from './engine/engine'
import Assets from './game/assets'
import CharacterSelect from './game/character-select'
import Game from './game/game'
import { displayDeviceInfo } from './device-info'
import * as log from './log'
import * as analytics from './analytics'

const container = document.getElementById('app')

if (queryStringIncludes('device')) {
  displayDeviceInfo(container)
} else {
  initialiseLogging()
  initialiseFonts(() => {
    initialiseEngine(container)
  })
}

function initialiseEngine(container) {
  const env = new Env(container)
  const engine = new Engine(env)
  engine.load(Assets.spriteSheets)
    .then(() => {
      displayMenu(engine, env)
    })
    .catch(error => {
      log.error(`Could not load resources: ${error}`)
    })
}

/**
 * @param {Engine} engine 
 * @param {*} env 
 */
function displayMenu(engine, env) {
  engine.displayMainMenu(Assets.menu, {
    playGame: () => {
      engine.clearMainMenu()
      selectCharacter(engine, env)
    },
    displayGuide: () => {
      analytics.displayGuide()
      engine.timer.onceAfter(200, () => {
        window.location.href='/guide.html'
      })
    }
  })
}

/**
 * @param {Engine} engine 
 * @param {*} env 
 */
function selectCharacter(engine, env) {
  analytics.displayCharacterSelect()
  const characters = new CharacterSelect(engine, env.characterSelect)
  characters.selectPlayer()
    .then(() => {
      analytics.selectCharacter()
      const game = new Game(engine, characters, () => { displayMenu(engine, env) })
      game.start()
    })
}

function initialiseFonts(then) {
  WebFont.load({
    google: {
      families: ['Cabin', 'Bangers']
    },
    active: () => {  then() },
    fontinactive: (font) => {
      log.error(`initialiseFonts() could not load ${font}`)
      then()  
    },
    inactive: () => { 
      log.error('initialiseFonts() could not load fonts')
      then()
    }
  })
}

function initialiseLogging() {
  const url = window.location.href
  const query = window.location.search
  
  window.DEBUG_ENABLED = query.indexOf('debug') >= 0
  window.ANALYTICS_ENABLED = (url.indexOf('barfight.io') >= 0) || (query.indexOf('analytics=y') >= 0)
  if (query.indexOf('analytics=n') >= 0) {
    window.ANALYTICS_ENABLED = false
  }

  window.onerror = (message, source, lineno, colno, error) => {
    log.error(`window.onerror ${message} source:${source} lineno:${lineno} error:${error}`)
  }

  window.onError = (message, source, lineno, colno, error) => {
    log.error(`window.onError ${message} source:${source} lineno:${lineno} error:${error}`)
  }

  window.addEventListener('unhandledrejection', (event) => {
    log.error(`Promise rejection:${event.reason}`)
  })

  if(window.ANALYTICS_ENABLED) {
    log.debug('Analytics enabled')
    analytics.initialise()
  } else {
    log.debug('Analytics disabled')
  }
}

function queryStringIncludes(variable) {
  var query = window.location.search.substring(1)
  var vars = query.split('&')
  for (var i = 0; i < vars.length; i++) {
    var pair = vars[i].split('=')
    if (decodeURIComponent(pair[0]) === variable) {
      return true
    }
  }
  return false
}

/*
function queryStringValue(variable) {
  var query = window.location.search.substring(1)
  var vars = query.split('&')
  for (var i = 0; i < vars.length; i++) {
    var pair = vars[i].split('=')
    if (decodeURIComponent(pair[0]) === variable) {
      return decodeURIComponent(pair[1])
    }
  }
  console.log(`queryStringValue() ${variable} not found`)
  return null
}
*/

/* iOS re-orientation fix 
if (navigator.userAgent.match(/iPhone/i) || navigator.userAgent.match(/iPad/i)) {
  // iOS hides Safari address bar
  window.addEventListener('load',() => {
    setTimeout(() => {
      window.scrollTo(0, 1)
    }, 1000)
  })
}
*/

