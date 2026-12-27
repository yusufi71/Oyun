import * as THREE from 'three'
import { World } from '@dimforge/rapier3d-compat'
import { player } from './player.js'
import { PhysicsEngine } from './physics.js'
import { AnimationSystem } from './animations.js'
import { ChunkManager } from './chunk.js'
import { SkySystem } from './sky.js'
import { LightingSystem } from './lights.js'

// Scene
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x1a1a2e)

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(innerWidth, innerHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
document.body.appendChild(renderer.domElement)

// Camera
const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 1000)
camera.position.set(0, 5, 10)

// Physics world
const rapierWorld = new World({ gravity: new THREE.Vector3(0, -9.81, 0) })
PhysicsEngine.init(rapierWorld)

// Player initialization
const playerMesh = player.init(scene, rapierWorld, null)

// Animation system
const animationMixer = new THREE.AnimationMixer(playerMesh)
const animationSystem = new AnimationSystem(animationMixer)
animationSystem.init(animationMixer)

// Lighting system
LightingSystem.init(scene)

// Chunk/city generation
ChunkManager.init(scene)

// Ground physics body
const groundBody = rapierWorld.createCollisionObject(
  new THREE.Box3(new THREE.Vector3(-100, 0, -100), new THREE.Vector3(100, 0, 100)),
  { mass: 0, friction: 0.9, restitution: 0.1 }
)

// Ground mesh
const groundGeo = new THREE.PlaneGeometry(100, 100)
const groundMat = new THREE.MeshStandardMaterial({ color: 0x2a2a3e, side: THREE.DoubleSide })
groundGeo.rotateX(-Math.PI / 2)
const groundMesh = new THREE.Mesh(groundGeo, groundMat)
groundMesh.receiveShadow = true
scene.add(groundMesh)

// Main light
const mainLight = new THREE.DirectionalLight(0xffffff, 1)
mainLight.position.set(50, 50, 50)
mainLight.castShadow = true
mainLight.shadow.mapSize.width = 1024
mainLight.shadow.mapSize.height = 1024
mainLight.shadow.bias = -0.0001
mainLight.shadow.camera.near = 0.5
mainLight.shadow.camera.far = 200
mainLight.shadow.camera.left = -50
mainLight.shadow.camera.right = 50
mainLight.shadow.camera.top = 50
mainLight.shadow.camera.bottom = -50
scene.add(mainLight)

// Sky system
SkySystem.init(scene)

// Input state
const keys = {
  forward: false,
  backward: false,
  left: false,
  right: false,
  jump: false,
  punch: false,
  block: false,
  run: false
}

// Touch joystick
const joystick = { x: 0, y: 0, active: false }
const touchStartX = 0, touchStartY = 0

// Create joystick area
const joystickArea = document.createElement('div')
joystickArea.style.position = 'absolute'
joystickArea.style.width = '150px'
joystickArea.style.height = '150px'
joystickArea.style.bottom = '100px'
joystickArea.style.left = '50px'
joystickArea.style.transform = 'translateX(-50%)'
joystickArea.style.background = 'rgba(0,0,0,0.5)'
joystickArea.style.borderRadius = '50%'
joystickArea.style.pointerEvents = 'none'
joystickArea.style.zIndex = '100'
joystickArea.innerHTML = 'JOYSTICK'
document.body.appendChild(joystickArea)

// Create camera drag area
const cameraArea = document.createElement('div')
cameraArea.style.position = 'absolute'
cameraArea.style.width = '200px'
cameraArea.style.height = '200px'
cameraArea.style.top = '100px'
cameraArea.style.right = '50px'
cameraArea.style.background = 'rgba(0,0,0,0.3)'
cameraArea.style.pointerEvents = 'auto'
cameraArea.style.zIndex = '100'
cameraArea.innerHTML = 'DRAG CAMERA'
document.body.appendChild(cameraArea)

// Touch events
joystickArea.addEventListener('touchstart', (e) => {
  joystick.active = true
  touchStartX = e.touches[0].clientX
  touchStartY = e.touches[0].clientY
})

joystickArea.addEventListener('touchmove', (e) => {
  if (!joystick.active) return
  const dx = e.touches[0].clientX - touchStartX
  const dy = e.touches[0].clientY - touchStartY
  joystick.x = Math.max(-1, Math.min(1, dx / 100))
  joystick.y = Math.max(-1, Math.min(1, -dy / 100))

  keys.forward = joystick.y > 0.1
  keys.backward = joystick.y < -0.1
  keys.right = joystick.x > 0.1
  keys.left = joystick.x < -0.1

  e.preventDefault()
})

joystickArea.addEventListener('touchend', () => {
  joystick.active = false
  joystick.x = 0
  joystick.y = 0
  keys.forward = false
  keys.backward = false
  keys.right = false
  keys.left = false
})

// Camera drag
let isDragging = false
let lastMousePos = { x: 0, y: 0 }

cameraArea.addEventListener('mousedown', (e) => {
  isDragging = true
  lastMousePos = { x: e.clientX, y: e.clientY }
})

document.addEventListener('mousemove', (e) => {
  if (!isDragging) return
  const dx = e.clientX - lastMousePos.x
  const dy = e.clientY - lastMousePos.y
  camera.rotation.y -= dx * 0.005
  camera.rotation.x -= dy * 0.005
  camera.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, camera.rotation.x))
  lastMousePos = { x: e.clientX, y: e.clientY }
})

document.addEventListener('mouseup', () => { isDragging = false })

cameraArea.addEventListener('touchstart', (e) => {
  isDragging = true
  lastMousePos = { x: e.touches[0].clientX, y: e.touches[0].clientY }
})

cameraArea.addEventListener('touchmove', (e) => {
  if (!isDragging) return
  const dx = e.touches[0].clientX - lastMousePos.x
  const dy = e.touches[0].clientY - lastMousePos.y
  camera.rotation.y -= dx * 0.005
  camera.rotation.x -= dy * 0.005
  camera.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, camera.rotation.x))
  lastMousePos = { x: e.touches[0].clientX, y: e.touches[0].clientY }
  e.preventDefault()
})

cameraArea.addEventListener('touchend', () => { isDragging = false })

// Keyboard input
window.addEventListener('keydown', (e) => {
  switch (e.code) {
    case 'KeyW': keys.forward = true; break
    case 'KeyS': keys.backward = true; break
    case 'KeyA': keys.left = true; break
    case 'KeyD': keys.right = true; break
    case 'Space': keys.jump = true; break
    case 'KeyJ': keys.punch = true; break // J = punch button
    case 'KeyB': keys.block = true; break  // B = block
    case 'ShiftLeft': keys.run = true; break
  }
})

window.addEventListener('keyup', (e) => {
  switch (e.code) {
    case 'KeyW': keys.forward = false; break
    case 'KeyS': keys.backward = false; break
    case 'KeyA': keys.left = false; break
    case 'KeyD': keys.right = false; break
    case 'Space': keys.jump = false; break
    case 'KeyJ': keys.punch = false; break
    case 'KeyB': keys.block = false; break
    case 'ShiftLeft': keys.run = false; break
  }
})

// Punch execution
function handlePunch() {
  if (keys.punch && !player.isDodging && player.hitStagger <= 0) {
    player.punch()
  }
}

// Game loop
const clock = new THREE.Clock()
let lastUpdate = performance.now()

const animate = () => {
  const delta = Math.min(clock.getDelta(), 0.1)
  const time = clock.getElapsedTime()

  // Handle input
  handlePunch()

  // Update player physics and animation
  player.update(delta)

  // Sync physics body to mesh
  PhysicsEngine.syncAll()

  // Update animation system
  animationSystem.update(delta)

  // Update lighting
  const gameTime = SkySystem.gameTime
  const t = gameTime * Math.PI / 12
  const sunRadius = 50
  mainLight.position.set(
    sunRadius * Math.cos(t) * 1.5,
    sunRadius * Math.sin(t) * 0.7 + 10,
    sunRadius * Math.sin(t) * 1.2
  )

  // Update sun light
  if (SkySystem.isDay(time)) {
    LightingSystem.sunLight.intensity = 1.0
    LightingSystem.sunLight.color.setHex(0xffffff)
  } else {
    LightingSystem.sunLight.intensity = 0.2
    LightingSystem.sunLight.color.setHex(0x221133)
  }

  // Update shadow camera
  LightingSystem.updateShadowCamera(player.position)

  // Render
  renderer.render(scene, camera)

  requestAnimationFrame(animate)
}

// Start game loop
requestAnimationFrame(animate)

// Handle resize
window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(innerWidth, innerHeight)
})

console.log('City Rush - Open World 3D Action Game (Phase 4)')
console.log('Controls: WASD/joystick to move, Space to jump, J to punch, B to block, Shift to run')
console.log('Camera: drag right screen to look around')