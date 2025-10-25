// import * as log from './log'
import {GameAnalytics, EGAProgressionStatus, EGAErrorSeverity} from 'gameanalytics'

export function initialise() {
  GameAnalytics.setEnabledInfoLog(window.DEBUG_ENABLED)
  GameAnalytics.setEnabledVerboseLog(false)
  GameAnalytics.initialize('9e5994e0833517a1d68b37c9ea4056f2', '488bf57c6feefd24b62a05fcb2610eee79d556b5')
}

export function displayGuide() {
  if(window.ANALYTICS_ENABLED) {
    GameAnalytics.addProgressionEvent(EGAProgressionStatus.Complete, 'Guide')
  }
}

export function displayCharacterSelect() {
  if(window.ANALYTICS_ENABLED) {
    GameAnalytics.addProgressionEvent(EGAProgressionStatus.Start, 'SelectCharacter')
  }
}

export function selectCharacter() {
  if(window.ANALYTICS_ENABLED) {
    GameAnalytics.addProgressionEvent(EGAProgressionStatus.Complete, 'SelectCharacter')
  }
}

export function startLevel(game) {
  // `player:${game.player.character.id}|opponent:${opponentCharacter.id}`
  if(window.ANALYTICS_ENABLED) {
    GameAnalytics.addProgressionEvent(EGAProgressionStatus.Start, `Level${game.level}`)
  }
}

export function winLevel(game) {
  if(window.ANALYTICS_ENABLED) {
    GameAnalytics.addProgressionEvent(EGAProgressionStatus.Complete, `Level${game.level}`)
  }
}

export function loseLevel(game) {
  if(window.ANALYTICS_ENABLED) {
    GameAnalytics.addProgressionEvent(EGAProgressionStatus.Fail, `Level${game.level}`)
  }
}

export function quitLevel(game) {
  if(window.ANALYTICS_ENABLED) {
    GameAnalytics.addProgressionEvent(EGAProgressionStatus.Complete, `Level${game.level}`, 'Quit')
  }
}

export function rewards(event, card = null) {
  if(window.ANALYTICS_ENABLED) {
    if (card) {
      GameAnalytics.addDesignEvent(`Rewards:${event}:${card.title}`)
      // track('Rewards', event, `card:${card.title}`)
    } else {
      GameAnalytics.addDesignEvent(`Rewards:${event}`)
      // track('Rewards', event)
    }
  }
}

export function error(error) {
  if(window.ANALYTICS_ENABLED) {
    GameAnalytics.addErrorEvent(EGAErrorSeverity.Error, `${error}`)
    // window.ga('send', 'exception', { 'exDescription': `${error}`, 'exFatal': false })
  }
}

/*
export function track(category, event, data = null) {
  if(window.ANALYTICS_ENABLED) {
    if (data) {
      if (typeof data === 'object') {
        data = JSON.stringify(data)
      }
      log.debug(`Analytics.track() ${category} ${event} ${data}`)
      window.ga('send', 'event', {
        eventCategory: category,
        eventAction: event,
        eventLabel: data
      })
    } else {
      log.debug(`Analytics.track() ${category} ${event}`)
      window.ga('send', 'event', {
        eventCategory: category,
        eventAction: event
      })
    }
  }
}

export function game(game, event, data = null) {
  track('Game', `Level:${game.level}:${event}`, data)
}
*/