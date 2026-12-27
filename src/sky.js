import * as THREE from 'three'

// Day/Night cycle system
const SkySystem = {
  // Time parameters
  gameTime: 0, // 0-24, 0 = midnight, 12 = noon
  cycleSpeed: 1 / 60, // 60 seconds real time = 1 game hour (adjustable)

  // Sun/moon
  sun: null,
  moon: null,
  sunLight: null,

  // Sky sphere
  skySphere: null,

  // Material colors for different times
  colors: {
    midnight: 0x000033,
    early_dawn: 0x111144,
    dawn: 0x222255,
    morning: 0x333366,
    day: 0x444488,
    afternoon: 0x555599,
    sunset: 0x776655,
    evening: 0x886644,
    night: 0x221133,
  },

  init: function(scene) {
    this.createSky(scene)
    this.createSunAndLight(scene)
    this.startCycle()
  },

  createSky: function(scene) {
    // Sky sphere (transparent inside, colored outside)
    const skyGeo = new THREE.SphereGeometry(500, 32, 32)
    skyGeo.scale(-1, 1, 1) // invert inside

    const skyMaterial = new THREE.MeshBasicMaterial({
      color: this.colors.night,
      side: THREE.BackSide,
      fog: false,
    })

    this.skySphere = new THREE.Mesh(skyGeo, skyMaterial)
    scene.add(this.skySphere)
  },

  createSunAndLight: function(scene) {
    // Sun light (directional)
    this.sunLight = new THREE.DirectionalLight(0xffffff, 1)
    scene.add(this.sunLight)

    // Create sun object
    const sunGeo = new THREE.SphereGeometry(2, 16, 16)
    const sunMat = new THREE.MeshBasicMaterial({ color: 0xffffee })
    this.sun = new THREE.Mesh(sunGeo, sunMat)
    this.sun.position.set(0, 50, 0)
    scene.add(this.sun)

    // Moon
    this.moon = new THREE.Mesh(sunGeo, sunMat)
    this.moon.position.set(0, 50, 0)
    this.moon.visible = false // initially night
    scene.add(this.moon)
  },

  startCycle: function() {
    const skySystem = this

    function updateSun() {
      // Update game time
      skySystem.gameTime = (skySystem.gameTime + skySystem.cycleSpeed) % 24

      // Calculate sun/moon position based on time
      const t = skySystem.gameTime * Math.PI / 12 // 0 to 2π

      // Sun position in orbit
      const sunRadius = 50
      skySun.position.x = sunRadius * Math.cos(t)
      skySun.position.y = sunRadius * Math.sin(t) * 0.5 + 10 // keep it above ground
      skySun.position.z = sunRadius * Math.sin(t) * 0.8

      // Sun light direction
      skySunLight.direction.set(
        Math.cos(t),
        Math.sin(t) * 0.5 + 0.5,
        Math.sin(t) * 0.8
      ).normalize()

      // Color temperature based on time
      const color = skySystem.getColorForTime(skySystem.gameTime)
      skySunLight.color.setHex(color)
      skySunLight.intensity = skySystem.getIntensityForTime(skySystem.gameTime)

      // Sun visibility (day/night)
      skySun.visible = skySystem.isDay(skySystem.gameTime)
      skyMoon.visible = !skySystem.isDay(skySystem.gameTime)

      // Sky sphere color
      skySkySphere.material.color.setHex(color)

      requestAnimationFrame(updateSun)
    }

    requestAnimationFrame(updateSun)
  },

  getColorForTime: function(time) {
    if (time < 6) return this.colors.early_dawn // pre-dawn blue
    if (time < 7) return this.colors.morning
    if (time < 12) return this.colors.day
    if (time < 18) return this.colors.afternoon
    if (time < 19) return this.colors.sunset
    if (time < 21) return this.colors.evening
    return this.colors.night
  },

  getIntensityForTime: function(time) {
    if (time < 6 || time >= 20) return 0.2 // night
    if (time < 7 || time > 19) return 0.5 // dawn/dusk
    return 1.0 // day
  },

  isDay: function(time) {
    return time >= 7 && time < 19
  },

  setTime: function(hours) {
    this.gameTime = (hours % 24 + 24) % 24
  }
}

// Export
export { SkySystem }