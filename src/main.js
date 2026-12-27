import * as THREE from 'three'
import { World } from '@dimforge/rapier3d-compat'

// Scene
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x1a1a2e)

// Camera
const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 1000)
camera.position.set(0, 5, 10)

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true, canvas: document.createElement('canvas') })
renderer.setSize(innerWidth, innerHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
document.body.appendChild(renderer.domElement)

// Light
const sun = new THREE.DirectionalLight(0xffffff, 1)
sun.position.set(5, 10, 7.5)
scene.add(sun)

// Ground
const groundGeo = new THREE.PlaneGeometry(50, 50)
const groundMat = new THREE.MeshStandardMaterial({ color: 0x2a2a3e, side: THREE.DoubleSide })
const ground = new THREE.Mesh(groundGeo, groundMat)
ground.rotation.x = -Math.PI / 2
scene.add(ground)

// Crates - rotating cubes
const crateCount = 8
const crates = []
for (let i = 0; i < crateCount; i++) {
  const crateGeo = new THREE.BoxGeometry(2, 2, 2)
  const crateMat = new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(0.6 + Math.random() * 0.1, 0.5, 0.4) })
  const crate = new THREE.Mesh(crateGeo, crateMat)
  crate.position.set(Math.random() * 20 - 10, 2, Math.random() * 20 - 10)
  crate.userData.speed = 0.01 + Math.random() * 0.02
  crate.userData.rotationSpeed = new THREE.Vector3(
    Math.random() * 0.01,
    Math.random() * 0.01,
    Math.random() * 0.01
  )
  scene.add(crate)
  crates.push(crate)
}

// Rapier physics context
const rapier = new RapierContext({ mode: 'fixed' })

// Ground body in rapier
const groundBody = rapier.createCollisionObject(
  new THREE.Box3(new THREE.Vector3(-25, 0, -25), new THREE.Vector3(25, 0, 25)),
  { mass: 0, friction: 0.9, restitution: 0.1 }
)

// Main cube
const cubeGeo = new THREE.BoxGeometry(1, 1, 1)
const cubeMat = new THREE.MeshStandardMaterial({ color: 0x00ff00 })
const cube = new THREE.Mesh(cubeGeo, cubeMat)
cube.position.y = 2
scene.add(cube)

// Rapier body for cube
const cubeBody = rapier.createCollisionObject(
  new THREE.Box3(new THREE.Vector3(-0.5, 0, -0.5), new THREE.Vector3(0.5, 1, 0.5)),
  { mass: 1, density: 1 }
)

// Animation loop
const clock = new THREE.Clock()

const animate = () => {
  const delta = clock.getDelta()
  const time = clock.getElapsedTime()

  // Rotate crates
  crates.forEach(crate => {
    crate.rotation.x += crate.userData.rotationSpeed.x * delta * 100
    crate.rotation.y += crate.userData.rotationSpeed.y * delta * 100
    crate.rotation.z += crate.userData.rotationSpeed.z * delta * 100
    crate.position.y = 2 + Math.sin(time * crate.userData.speed) * 1
  })

  // Sync cube with rapier
  const cubePos = cubeBody.translation()
  const cubeQuat = cubeBody.rotation()
  cube.position.set(cubePos.x, cubePos.y, cubePos.z)
  cube.quaternion.set(cubeQuat.x, cubeQuat.y, cubeQuat.z, cubeQuat.w)

  // Rotate main cube
  cube.rotation.y += 0.01

  // Render
  renderer.render(scene, camera)

  requestAnimationFrame(animate)
}

animate()

// Handle resize
window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(innerWidth, innerHeight)
})