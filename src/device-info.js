import { calculateViewScale, deviceInfo } from './engine/view'
import * as SIZE from './game/env/size'

export function displayDeviceInfo(container) {
  let viewWidth = container.clientWidth
  let viewHeight = container.offsetHeight
  if (viewHeight === 0) {
    viewHeight = window.innerHeight
  }

  const viewScale = calculateViewScale(SIZE.BOARD_WIDTH, viewWidth, SIZE.GAME_HEIGHT, viewHeight)
  const device = deviceInfo()

  console.log(JSON.stringify(device, null, 2))

  const content = `
    <div id="deviceInfo">
    <ul>
        <li>formFactor:${device.formFactor}</li>
        <li>manufacturer:${device.manufacturer}</li>
        <li>browser:${device.browser}</li>
        <li>devicePixelRatio: ${window.devicePixelRatio}</li>
        <li>viewWidth: ${viewWidth}</li>
        <li>viewHeight: ${viewHeight}</li>
        <li>viewScale.resolution: ${viewScale.resolution}</li>
        <li>viewScale.scaleFactor: ${viewScale.scaleFactor}</li>
        <li>viewScale.fontFactor: ${viewScale.fontFactor}</li>
        <li>viewScale.coordinateFactor: ${viewScale.coordinateFactor}</li>
        <li>viewScale.assetPostfix: ${viewScale.assetPostfix}</li>
    </ul>
    <p>${device.userAgent}</p>
    </div>`
  container.innerHTML = content
}