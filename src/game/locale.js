export function localeText() {
  return {
    loading: 'Loading...',
    mainMenu: {
      play: 'Play',
      guide: 'How to Play'
    },
    characterSelect: {
      title: 'Choose your fighter!'
    },
    game: {
      title: 'Bar Fight!',
      actions: {
        quit: 'Quit',
        continue: 'Continue',
        heal: 'Rest & Continue',
        victory: 'Victory!',
        restart: 'Restart'
      },
      messages: {
        healed: 'Full health restored'
      }
    },
    board: {
      matchStartButton: 'Fight!',
      matchWinButton: 'You win!',
      matchLoseButton: 'Defeat'
    },
    rewards: {
      rest: {
        title: 'Rest',
        description: 'Restore full health.',
        confirmation: 'Full health restored.'
      },
      train: {
        title: 'Train',
        description: 'Increase your maximum health by 10%.',
        confirmation: 'Your maximum health will be increased by 10%.'
      },
      upgrade: {
        title: 'Sharpen',
        description: 'Upgrade a card in your deck, increase its power.',
        selection: 'Select the card that you want to upgrade.',
        confirmation: 'Upgrade this card?',
        completion: 'Card upgraded. Ready to roll!'
      },
      remove: {
        title: 'Focus',
        description: 'Remove an unwanted card from your deck.',
        selection: 'Select the card that you want to remove.',
        confirmation: 'Remove this card?',
        completion: 'Card removed, steps towards a lean and mean deck.'
      },
      add: {
        title: 'Seek',
        description: 'Add a new card to your deck.',
        selection: 'Select the card that you want to add.',
        confirmation: 'Add this card?',
        completion: 'Enjoy your new card!'
      },
      done: {
        title: 'Done'
      }
    },
    characters: {
      hero: {
        name: 'Hiro',
        quips: [
          'In my father\'s name.',
          'Never disrespect my family.',
          'My path is clear.'
        ]
      },
      teacher: {
        name: 'Master Zjen',
        quips: [
          'You have much to learn.',
          'Study your failures.'
        ]
      },
      baker: {
        name: 'Bagel',
        quips: [
          'I will bake you a cake.',
          'Victory is most delicious.'
        ]
      },
      mother: {
        name: 'Nāsu Nurse',
        quips: [
          'Don\'t forget your umbrella.',
          'I am always right, trust me.'
        ]
      },
      spy: {
        name: 'Snitch',
        quips: [
          'Check your pockets.',
          'The knife cuts deeply.'
        ]
      },
      enforcer: {
        name: 'Enforcer',
        quips: [
          'Do as I say',
          'You cannot get away'
        ]
      },
      lawyer: {
        name: 'Konsheruju',
        quips: [
          'I will bury you in paperwork.',
          'Check your mail for a summons.',
          'See you in court.'
        ]
      },
      quips: [
        'You cannot hope to defeat me.',
        'Learn your lesson well...',
        'Victory is mine.'
      ]
    },
    opponents: {
      boss: {
        name: 'Boss man',
        quips: [
          'You will never escape'
        ]
      }
    }
  }
}