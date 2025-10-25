export default class Timer {
  constructor(app) {
    this.ticker = app.ticker
  }

  onceAfter(waitMS, then) {
    let waited = 0

    let fn = () => {
      const elapsed = this.ticker.elapsedMS
      waited += elapsed
      if (waited >= waitMS) {
        this.ticker.remove(fn)
        then()
      }
    }
    this.ticker.add(fn)
  }
}