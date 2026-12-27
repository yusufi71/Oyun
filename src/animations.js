import * as THREE from 'three'

// Animation system for player melee and hit reactions
// Manages blend between idle/walk/run/jump/punch/aim/hit/fall/get-up

const AnimationSystem = {
  // Current animation state
  currentState: 'idle',
  previousState: 'idle',

  // Animation mixer
  mixer: null,

  // State machine data
  stateData: {
    idle: { duration: 0, loop: true, next: ['walk', 'run', 'jump', 'punch', 'hit'] },
    walk: { duration: 0.5, loop: true, next: ['idle', 'run', 'jump', 'punch', 'hit'] },
    run: { duration: 0.3, loop: true, next: ['idle', 'walk', 'jump', 'punch', 'hit'] },
    jump: { duration: 1.0, loop: false, next: ['fall', 'get-up', 'idle'] },
    fall: { duration: 1.5, loop: false, next: ['get-up', 'idle'] },
    get_up: { duration: 1.0, loop: false, next: ['idle'] },
    punch: { duration: 0.8, loop: false, next: ['idle', 'walk', 'run'] },
    punch_light: { duration: 0.4, loop: false, next: ['idle'] },
    punch_heavy: { duration: 1.2, loop: false, next: ['idle'] },
    aim: { duration: 0, loop: true, next: ['idle', 'walk', 'run', 'shoot'] },
    hit: { duration: 0.3, loop: false, next: ['get-up', 'idle'] },
    hit_light: { duration: 0.2, loop: false, next: ['get-up', 'idle'] },
    hit_heavy: { duration: 0.5, loop: false, next: ['get-up', 'idle'] },
    shoot: { duration: 0.5, loop: false, next: ['idle', 'walk'] },
    die: { duration: 2.0, loop: false, next: [] }
  },

  // Animation state transitions
  transitions: {
    // From idle
    idle: {
      walk: { blend: 0.2 },
      run: { blend: 0.3 },
      punch_light: { blend: 0.4 },
      punch_heavy: { blend: 0.6 },
      hit_light: { blend: 0.5 },
      hit_heavy: { blend: 0.8 },
      jump: { blend: 0.7 }
    },
    // From walk
    walk: {
      idle: { blend: 0.3 },
      run: { blend: 0.3 },
      punch_light: { blend: 0.5 },
      hit_light: { blend: 0.6 }
    },
    // From run
    run: {
      idle: { blend: 0.4 },
      walk: { blend: 0.3 },
      punch_heavy: { blend: 0.7 }
    },
    // From punch
    punch: {
      idle: { blend: 0.3 },
      walk: { blend: 0.2 }
    },
    // From hit
    hit: {
      get_up: { blend: 0.8 },
      idle: { blend: 0.3 }
    },
    // From get_up
    get_up: {
      idle: { blend: 0.5 }
    }
  },

  init: function(mixer) {
    this.mixer = mixer
    this.currentState = 'idle'
    this.previousState = 'idle'
    console.log('Animation system initialized')
  },

  // Set animation state with transition
  setState: function(newState, overrideDuration = null) {
    // Validate transition
    const currentData = this.stateData[this.currentState] || {}
    const allowedNext = currentData.next || []

    // Check if transition is allowed
    if (allowedNext.includes(newState) || newState === 'idle') {
      const duration = overrideDuration || this.stateData[newState]?.duration || 0.3

      // Play transition animation
      if (this.mixer && this.mixer.clipAction) {
        const clip = this.getClipForState(newState)
        if (clip) {
          const action = this.mixer.clipAction(clip)
          action.setDuration(duration)
          action.setLoop(this.stateData[newState]?.loop || false)
          action.play()

          // Update state
          this.previousState = this.currentState
          this.currentState = newState

          // Set timeout to auto-transition if needed
          if (this.stateData[newState]?.next && this.stateData[newState].next.length > 0) {
            // Could auto-transition based on animation end
          }
        }
      }

      return true
    }

    console.warn(`Invalid transition from ${this.currentState} to ${newState}`)
    return false
  },

  // Get Three.js clip for a state
  getClipForState: function(state) {
    // Map states to animation clip names
    const clipMap = {
      idle: 'Idle',
      walk: 'Walk',
      run: 'Run',
      jump: 'Jump',
      fall: 'Fall',
      get_up: 'GetUp',
      punch: 'Punch',
      punch_light: 'PunchLight',
      punch_heavy: 'PunchHeavy',
      aim: 'Aim',
      hit: 'Hit',
      hit_light: 'HitLight',
      hit_heavy: 'HitHeavy',
      shoot: 'Shoot',
      die: 'Die'
    }

    return clipMap[state]
  },

  // Update animation system per frame
  update: function(delta) {
    if (this.mixer) {
      this.mixer.update(delta)
    }
  }
}

// Export
export { AnimationSystem }