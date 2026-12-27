import * as THREE from 'three'
import { World } from '@dimforge/rapier3d-compat'

// Physics engine integration with Rapier
// Handles collision detection, physics body sync, and hit reactions

const PhysicsEngine = {
  // Rapier physics world
  world: null,

  // Player physics body reference
  playerBody: null,

  // Game objects with physics bodies
  physicsBodies: new Map(), // entityId -> { mesh, body, type }

  // Hit reaction callbacks
  hitCallbacks: [],

  init: function(rapierWorld) {
    this.world = rapierWorld

    // Set up collision event listener
    this.world.setCollisionEventCallback((events) => {
      this.handleCollisionEvents(events)
    })

    console.log('Physics engine initialized with Rapier')
  },

  // Create physics body for an entity
  createBody: function(entityId, position, size, mass, options = {}) {
    const shape = new THREE.Box3(
      new THREE.Vector3(position.x - size.width / 2, position.y - size.height / 2, position.z - size.depth / 2),
      new THREE.Vector3(position.x + size.width / 2, position.y + size.height / 2, position.z + size.depth / 2)
    )

    const body = this.world.createCollisionObject(
      shape,
      {
        mass: mass || 0,
        friction: options.friction || 0.5,
        restitution: options.restitution || 0.1,
        density: options.density || 1
      }
    )

    this.physicsBodies.set(entityId, { mesh: null, body, type: options.type || 'static' })
    return body
  },

  // Sync physics body to mesh position
  syncBody: function(entityId) {
    const data = this.physicsBodies.get(entityId)
    if (!data) return

    const pos = data.body.translation()
    const rot = data.body.rotation()

    if (data.mesh) {
      data.mesh.position.set(pos.x, pos.y, pos.z)
      data.mesh.quaternion.set(rot.x, rot.y, rot.z, rot.w)
    }
  },

  // Sync all physics bodies
  syncAll: function() {
    this.physicsBodies.forEach((data, entityId) => {
      this.syncBody(entityId)
    })
  },

  // Apply knockback force
  applyKnockback: function(entityId, force, direction) {
    const data = this.physicsBodies.get(entityId)
    if (!data || !data.body) return

    // Apply impulse based on direction and force
    const impulse = new THREE.Vector3(
      direction.x * force,
      direction.y * force,
      direction.z * force
    )
    data.body.applyImpulse(impulse)
  },

  // Apply damage-related physics
  applyDamage: function(entityId, damage, hitZone) {
    const data = this.physicsBodies.get(entityId)
    if (!data || !data.body) return

    let force = 0
    let direction = new THREE.Vector3(0, 1, 0) // default upward

    // Determine knockback based on hit zone
    switch (hitZone) {
      case 'head':
        force = damage * 3
        direction = new THREE.Vector3(0, 2, 0)
        break
      case 'torso':
        force = damage * 1.5
        direction = new THREE.Vector3(0, 1, 0)
        break
      case 'left_arm':
      case 'right_arm':
        force = damage * 1
        direction = new THREE.Vector3(-1, 0.5, 0) // arm side
        break
      case 'left_leg':
      case 'right_leg':
        force = damage * 2
        direction = new THREE.Vector3(0, -1, 0) // leg causes fall/limp
        break
      default:
        force = damage * 1.5
        direction = new THREE.Vector3(0, 1, 0)
    }

    this.applyKnockback(entityId, force, direction)
  },

  // Handle collision events between physics bodies
  handleCollisionEvents: function(events) {
    // Process collision events for hit reactions
    for (const event of events) {
      const { entity1, entity2, contact } = event

      // Check if either entity has a hit callback registered
      const callback1 = this.hitCallbacks.find(cb => cb.id === entity1)
      const callback2 = this.hitCallbacks.find(cb => cb.id === entity2)

      // Dispatch hit events
      if (callback1) {
        callback1.onHit(entity1, entity2, contact)
      }
      if (callback2 && callback2 !== callback1) {
        callback2.onHit(entity2, entity1, contact)
      }
    }
  },

  // Register a hit callback for an entity
  registerHitCallback: function(entityId, onHitCallback) {
    this.hitCallbacks.push({ id: entityId, onHit: onHitCallback })
  },

  // Get player physics body
  getPlayerBody: function() {
    return this.playerBody
  }
}

// Export
export { PhysicsEngine }