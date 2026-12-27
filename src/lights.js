import * as THREE from 'three'

// Lighting system including weather effects, shadows, and ambient occlusion
const LightingSystem = {
  // Core lights
  ambientLight: null,
  sunLight: null,
  hemiLight: null,

  // Weather state
  weather: 'clear', // clear, cloudy, rain, storm, fog
  previousWeather: 'clear',
  transitionProgress: 0,

  // Shadow system
  shadowLight: null,
  shadowMap: null,
  shadowCamera: null,

  // Fog system
  fog: null,

  // Light intensity parameters
  sunIntensity: 1,
  skyIntensity: 0.5,

  init: function(scene) {
    this.createLights(scene)
    this.createShadowSystem(scene)
    this.createFog(scene)
  },

  createLights: function(scene) {
    // Ambient light
    this.ambientLight = new THREE.AmbientLight(0x444466, 0.5)
    scene.add(this.ambientLight)

    // Hemisphere light (sky/ground color mixing)
    this.hemiLight = new THREE.HemisphereLight(0x88aaff, 0x446688, 0.4)
    scene.add(this.hemiLight)

    // Sun light (will be updated by SkySystem)
    this.sunLight = new THREE.DirectionalLight(0xffffff, 1)
    this.sunLight.castShadow = true
    this.sunLight.shadow.mapSize.width = 1024
    this.sunLight.shadow.mapSize.height = 1024
    this.sunLight.shadow.bias = -0.0001
    this.sunLight.shadow.radius = 4
    this.sunLight.shadow.normalBias = 0.05
    // Shadow camera bounds
    this.sunLight.shadow.camera.near = 0.5
    this.sunLight.shadow.camera.far = 200
    this.sunLight.shadow.camera.left = -50
    this.sunLight.shadow.camera.right = 50
    this.sunLight.shadow.camera.top = 50
    this.sunLight.shadow.camera.bottom = -50
    scene.add(this.sunLight)
  },

  createShadowSystem: function(scene) {
    // Additional shadow support for NPCs (blob shadows)
    this.shadowLight = new THREE.DirectionalLight(0xffffff, 0.3)
    this.shadowLight.castShadow = true
    this.shadowLight.shadow.mapSize.width = 512
    this.shadowLight.shadow.mapSize.height = 512
    this.shadowLight.shadow.bias = -0.0005
    this.shadowLight.shadow.radius = 2
    this.shadowLight.shadow.camera.near = 0.5
    this.shadowLight.shadow.camera.far = 50
    this.shadowLight.shadow.camera.left = -20
    this.shadowLight.shadow.camera.right = 20
    this.shadowLight.shadow.camera.top = 20
    this.shadowLight.shadow.camera.bottom = -20
    scene.add(this.shadowLight)
  },

  createFog: function(scene) {
    this.fog = new THREE.Fog(0x111122, 10, 100)
    scene.fog = this.fog
  },

  // Weather transition system
  setWeather: function(newWeather, duration = 3000) {
    this.previousWeather = this.weather
    this.weather = newWeather
    this.transitionProgress = 0

    // Start transition
    this.startWeatherTransition(duration)
  },

  startWeatherTransition: function(duration) {
    const startTime = performance.now()

    const animateTransition = () => {
      this.transitionProgress = (performance.now() - startTime) / duration

      if (this.transitionProgress >= 1) {
        this.transitionProgress = 1
        this.applyWeatherState()
        return
      }

      this.applyPartialWeatherState()
      requestAnimationFrame(animateTransition)
    }

    requestAnimationFrame(animateTransition)
  },

  applyWeatherState: function() {
    switch (this.weather) {
      case 'clear':
        this.applyClearWeather()
        break
      case 'cloudy':
        this.applyCloudyWeather()
        break
      case 'rain':
        this.applyRainWeather()
        break
      case 'storm':
        this.applyStormWeather()
        break
      case 'fog':
        this.applyFogWeather()
        break
    }
  },

  applyClearWeather: function() {
    // Sunny: bright, sharp shadows
    this.sunLight.intensity = 1.0
    this.sunLight.color.setHex(0xffffff)
    this.ambientLight.intensity = 0.5
    this.hemiLight.color.setHex(0x88aaff)
    this.hemiLight.intensity = 0.4
    this.fog.density = 0.02
    this.fog.color.setHex(0x111122)

    // Remove fog particles for clear
    // (would dispatch event for particle systems)
  },

  applyCloudyWeather: function() {
    // Cloudy: diffused light, softer shadows
    this.sunLight.intensity = 0.6
    this.sunLight.color.setHex(0xcccccc)
    this.ambientLight.intensity = 0.7
    this.hemiLight.color.setHex(0xaaaaee)
    this.hemiLight.intensity = 0.5
    this.fog.density = 0.05
    this.fog.color.setHex(0x222244)
  },

  applyRainWeather: function() {
    // Rain: dark, very diffused light, puddles reflect
    this.sunLight.intensity = 0.3
    this.sunLight.color.setHex(0x9999aa)
    this.ambientLight.intensity = 0.8
    this.hemiLight.color.setHex(0x888899)
    this.hemiLight.intensity = 0.6
    this.fog.density = 0.1
    this.fog.color.setHex(0x333344)

    // Rain would trigger particle systems
    // (would dispatch event for rain particles)
  },

  applyStormWeather: function() {
    // Storm: very dark, turbulent, frequent lightning
    this.sunLight.intensity = 0.1
    this.sunLight.color.setHex(0x667788)
    this.ambientLight.intensity = 0.9
    this.hemiLight.color.setHex(0x556677)
    this.hemiLight.intensity = 0.7
    this.fog.density = 0.15
    this.fog.color.setHex(0x444455)

    // Lightning would be triggered randomly
    // (would dispatch event for lightning effects)
  },

  applyFogWeather: function() {
    // Fog: medium visibility, atmospheric perspective
    this.sunLight.intensity = 0.5
    this.sunLight.color.setHex(0xaa9988)
    this.ambientLight.intensity = 0.6
    this.hemiLight.color.setHex(0x778899)
    this.hemiLight.intensity = 0.5
    this.fog.density = 0.08
    this.fog.color.setHex(0x556677)
  },

  // Update shadow camera to follow player
  updateShadowCamera: function(playerPosition) {
    if (this.shadowLight) {
      this.shadowLight.position.copy(playerPosition).add(new THREE.Vector3(0, 20, 0))
    }
    if (this.sunLight) {
      this.sunLight.position.copy(playerPosition).add(new THREE.Vector3(0, 50, 0))
    }
  },

  // Get current weather
  getWeather: function() {
    return this.weather
  }
}

// Export
export { LightingSystem }