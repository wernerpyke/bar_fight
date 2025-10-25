export default class Stats {
  static get opponentHealthModifier() {
    return [
      0.7, 0.8, 0.8, 0.9, 0.9,
      1.0, 1.0, 1.0, 1.0, 1.0,
      1.1, 1.1, 1.1, 1.1, 1.2,
      1.2
    ]
  }

  static get opponentEnergyModifier() {
    return [
      1, 1, 1, 0.9, 0.9,
      0.9, 0.9, 0.9, 1, 1,
      1, 1, 1, 1, 1, 
      1
    ]
  }
}