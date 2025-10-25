import * as analytics from './analytics'

export function info(text) {
  console.log(text)
}
  
export function debug(text) {
  if (window.DEBUG_ENABLED) {
    console.log(`DEBUG: ${text}`)
  }
}

export function ai(text) {
  if (window.DEBUG_ENABLED) {
    console.log(`%c AI: ${text}`, 'color: green; font-weight: bold;')
  }
}
  
export function error(error) {
  analytics.error(error)
  
  let message = `ERROR: ${error}`
  console.error(message)
  if (error.stack) {
    console.error(error.stack)
    message = `${message}\n${error.stack}`
  }
  
  let p = document.getElementById('errorText')
  if (!p) {
    const app = document.getElementById('app')
    p = document.createElement('p')
    p.id = 'errorText'
    p.innerHTML = message
    p.onclick = () => { app.removeChild(p) }

    app.appendChild(p)
  } else {
    p.innerHTML = `${p.innerHTML}<br/>${message}`
  }
}
  
/*
let _debugEnabled = null
  
export function debugEnabled() {
  if (_debugEnabled === null) {
    _debugEnabled = window.location.search.indexOf('debug') >= 0
  }
  return _debugEnabled
}
*/