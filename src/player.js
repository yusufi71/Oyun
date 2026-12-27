import * as THREE from 'three'

// Player state
const player = {
  position: new THREE.Vector3(0, 2, 0),
  velocity: new THREE.Vector3(0, 0, 0),
  direction: new THREE.Vector3(0, 0, -1),
  speed: 5,
  canJump: true,
  isGrounded: true,
  isRunning: false,

  // Animation states
  animState: 'idle',
  lastAnimTime: 0,

  // Input
  moveForward: false,
  moveBackward: false,
  moveLeft: false,
  moveRight: false,
  jump: false,
  interact: false,
  punchType: 'light', // light, medium, heavy
  blockInput: false,

  // Melee/Combat state
  isBlocking: false,
  isDodging: false,
  dodgeCooldown: 0,
  hitStagger: 0,
  hitDirection: new THREE.Vector3(0, 0, 0),

  // UI references
  mesh: null,
  mixer: null,

  // Physics
  physicsBody: null,

  // Initialize player
  init: function(scene, physicsWorld, animationMixer) {
    this.mesh = this.createMesh(scene)
    this.mixer = animationMixer
    this.physicsBody = physicsWorld.createBody(
      { x: 0, y: 2, z: 0 },
      { width: 0.8, height: 1.8, depth: 0.5 },
      { mass: 1, type: 'dynamic' }
    )
    return this.mesh
  },

  // Create player mesh
  createMesh: function(scene) {
    // Torso
    const torsoGeo = new THREE.BoxGeometry(0.8, 1.8, 0.5)
    const torsoMat = new THREE.MeshStandardMaterial({ color: 0xcc4444 })
    const torso = new THREE.Mesh(torsoGeo, torsoMat)
    torso.position.y = 1
    scene.add(torso)

    // Head
    const headGeo = new THREE.BoxGeometry(0.5, 0.5, 0.5)
    const headMat = new THREE.MeshStandardMaterial({ color: 0xff6666 })
    const head = new THREE.Mesh(headGeo, headMat)
    head.position.y = 2.2
    torso.add(head)

    // Arms
    const armGeo = new THREE.BoxGeometry(0.3, 1.2, 0.3)
    const leftArm = new THREE.Mesh(armGeo, torsoMat)
    leftArm.position.set(-0.4, 0.8, 0)
    torso.add(leftArm)

    const rightArm = new THREE.Mesh(armGeo, torsoMat)
    rightArm.position.set(0.4, 0.8, 0)
    torso.add(rightArm)

    // Legs
    const legGeo = new THREE.BoxGeometry(0.3, 1.5, 0.3)
    const leftLeg = new THREE.Mesh(legGeo, torsoMat)
    leftLeg.position.set(-0.2, -0.7, 0)
    torso.add(leftLeg)

    const rightLeg = new THREE.Mesh(legGeo, torsoMat)
    rightLeg.position.set(0.2, -0.7, 0)
    torso.add(rightLeg)

    return torso
  },

  // Update input from keyboard/touch
  updateInput: function(keys) {
    // Movement
    this.moveForward = keys.forward || false
    this.moveBackward = keys.backward || false
    this.moveLeft = keys.left || false
    this.moveRight = keys.right || false
    this.jump = keys.jump || false
    this.blockInput = keys.block || false

    // Punch type selection (based on button hold duration or combo)
    // Light punch: tap, Heavy punch: hold longer
    if (keys.punch) {
      this.punchType = 'light' // Will be updated by combo system
    }
  },

  // Execute punch/combo
  punch: function() {
    if (this.isBlocking || this.isDodging || this.hitStagger > 0) return

    // Determine punch strength based on current state
    const isRunning = this.velocity.length() > 1

    if (isRunning) {
      // Running heavy attack
      this.executeMelee('heavy_running')
    } else if (this.hitStagger > 0) {
      // Can't attack while staggered
      return
    } else {
      // Light attack (combo)
      this.executeMelee('light')
    }
  },

  // Execute melee attack
  executeMelee: function(attackType) {
    // Set animation state
    const attackMap = {
      light: 'punch_light',
      heavy: 'punch_heavy',
      heavy_running: 'punch_heavy'
    }

    const animState = attackMap[attackType] || 'punch_light'
    this.setAnimationState(animState)

    // Apply physics impact based on attack type
    const damageMap = {
      light: 5,
      heavy: 15
    }

    const damage = damageMap[attackType] || 5

    // Notify combat system
    this.onMeleeAttack(damage)

    // Reset punch type after attack
    setTimeout(() => {
      this.punchType = 'light'
    }, 500)
  },

  // Called when player melee attack hits something
  onMeleeAttack: function(damage) {
    // This would be called by the combat system
    // For now, just log and apply some visual effect
    console.log(`Melee attack hit for ${damage} damage`)
  },

  // Set animation state
  setAnimationState: function(state) {
    this.animState = state
    this.lastAnimTime = performance.now() / 1000

    // Play animation via mixer if available
    // Would use AnimationSystem here
  },

  // Take damage
  takeDamage: function(damage, hitZone, attackerPosition) {
    // Apply damage to health (not implemented fully)
    // this.health -= damage

    // Set stagger based on hit zone
    const staggerDurations = {
      head: 0.5,
      torso: 0.3,
      left_arm: 0.2,
      right_arm: 0.2,
      left_leg: 0.8,
      right_leg: 0.8
    }

    this.hitStagger = (staggerDurations[hitZone] || 0.3) * 30 // in frames
    this.hitDirection.set(
      attackerPosition.x - this.position.x,
      attackerPosition.y - this.position.y,
      attackerPosition.z - this.position.z
    ).normalize()

    // Apply hit reaction physics
    if (this.physicsBody) {
      const hitForce = damage * 2
      PhysicsEngine.applyKnockback(
        'player',
        hitForce,
        this.hitDirection
      )
    }

    // Reset stagger after delay
    setTimeout(() => {
      this.hitStagger = 0
    }, (staggerDurations[hitZone] || 0.3) * 1000)
  },

  // Jump
  jump: function() {
    if (this.canJump && this.isGrounded) {
      this.velocity.y = 8
      this.isGrounded = false
      this.canJump = false
      this.setAnimationState('jump')
    }
  },

  // Reset jump state after landing
  resetJumpState: function() {
    this.canJump = true
  },

  // Update player per frame
  update: function(deltaTime) {
    // Movement
    const move = new THREE.Vector3(0, 0, 0)

    if (this.moveForward) move.z -= 1
    if (this.moveBackward) move.z += 1
    if (this.moveLeft) move.x -= 1
    if (this.moveRight) move.x += 1

    // Normalize diagonal
    if (move.length() > 0) move.normalize()

    // Apply rotation
    move.applyQuaternion(this.mesh.quaternion)

    // Speed
    let speed = this.speed
    if (this.isRunning && this.isGrounded) speed *= 1.5

    this.velocity.x = move.x * speed
    this.velocity.z = move.z * speed

    // Gravity
    if (!this.isGrounded) {
      this.velocity.y -= 9.81 * deltaTime * 30
    }

    // Update position
    this.position.addScaledVector(this.velocity, deltaTime)
    this.mesh.position.copy(this.position)

    // Ground check (simple)
    if (this.mesh.position.y <= 1.5) {
      this.mesh.position.y = 1.5
      this.isGrounded = true
      this.canJump = true
      this.velocity.y = 0
    }

    // Animation update
    this.updateAnimation(deltaTime)

    // Dodge cooldown
    if (this.dodgeCooldown > 0) {
      this.dodgeCooldown -= deltaTime
    }

    // Stagger decrement
    if (this.hitStagger > 0) {
      this.hitStagger -= deltaTime * 30
    }
  },

  // Update animation
  updateAnimation: function(deltaTime) {
    const now = performance.now() / 1000

    // Determine animation based on state
    const hasMovement = Math.abs(this.velocity.x) > 0.1 || Math.abs(this.velocity.z) > 0.1

    if (this.hitStagger > 0) {
      this.animState = 'hit_heavy' // Prioritize hit animation
    } else if (!this.isGrounded) {
      this.animState = 'jump'
    } else if (hasMovement && this.velocity.length() > 1.5) {
      this.animState = 'run'
    } else if (hasMovement) {
      this.animState = 'walk'
    } else {
      this.animState = 'idle'
    }
  }
}

// Export player API
export { player }

// Global physics engine reference (will be set main.js)
window.PhysicsEngine = { applyKnockback: () => {} }