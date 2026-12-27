import * as THREE from 'three'

// Chunk system for city generation
const ChunkManager = {
  // City parameters
  citySize: 200,
  buildingCount: 0,
  chunks: [],

  init: function(scene) {
    this.buildingCount = 0
    this.chunks = []
    this.generateCity(scene)
  },

  generateCity: function(scene) {
    // Generate procedural road grid
    const roadWidth = 10
    const blockSize = 50

    // Create road lines
    const roadMaterial = new THREE.MeshStandardMaterial({ color: 0x333333 })
    const sidewalkMaterial = new THREE.MeshStandardMaterial({ color: 0xcccccc })

    // Horizontal roads
    for (let i = -4; i <= 4; i++) {
      // Road strip
      const road = new THREE.Mesh(
        new THREE.PlaneGeometry(this.citySize * 2, roadWidth),
        roadMaterial
      )
      road.rotation.x = -Math.PI / 2
      road.position.set(i * blockSize, 0.1, 0)
      scene.add(road)

      // Sidewalks
      const leftSidewalk = new THREE.Mesh(
        new THREE.PlaneGeometry(roadWidth, this.citySize * 2),
        sidewalkMaterial
      )
      leftSidewalk.rotation.x = -Math.PI / 2
      leftSidewalk.position.set(i * blockSize - roadWidth / 2, 0.1, -this.citySize)
      scene.add(leftSidewalk)

      const rightSidewalk = new THREE.Mesh(
        new THREE.PlaneGeometry(roadWidth, this.citySize * 2),
        sidewalkMaterial
      )
      rightSidewalk.rotation.x = -Math.PI / 2
      rightSidewalk.position.set(i * blockSize + roadWidth / 2, 0.1, -this.citySize)
      scene.add(rightSidewalk)
    }

    // Vertical roads
    for (let i = -4; i <= 4; i++) {
      const road = new THREE.Mesh(
        new THREE.PlaneGeometry(this.citySize * 2, roadWidth),
        roadMaterial
      )
      road.rotation.x = -Math.PI / 2
      road.rotation.y = Math.PI / 2
      road.position.set(0, 0.1, i * blockSize)
      scene.add(road)

      const leftSidewalk = new THREE.Mesh(
        new THREE.PlaneGeometry(roadWidth, this.citySize * 2),
        sidewalkMaterial
      )
      leftSidewalk.rotation.x = -Math.PI / 2
      leftSidewalk.rotation.y = Math.PI / 2
      leftSidewalk.position.set(-this.citySize, 0.1, i * blockSize - roadWidth / 2)
      scene.add(leftSidewalk)

      const rightSidewalk = new THREE.Mesh(
        new THREE.PlaneGeometry(roadWidth, this.citySize * 2),
        sidewalkMaterial
      )
      rightSidewalk.rotation.x = -Math.PI / 2
      rightSidewalk.rotation.y = Math.PI / 2
      rightSidewalk.position.set(this.citySize, 0.1, i * blockSize + roadWidth / 2)
      scene.add(rightSidewalk)
    }

    // Generate buildings
    const buildingMaterials = [
      new THREE.MeshStandardMaterial({ color: 0x777777 }),
      new THREE.MeshStandardMaterial({ color: 0x555555 }),
      new THREE.MeshStandardMaterial({ color: 0x666666 }),
      new THREE.MeshStandardMaterial({ color: 0x444444 }),
    ]

    for (let i = 0; i < 50; i++) {
      const height = 3 + Math.random() * 7 // 3-10 floors
      const width = 5 + Math.random() * 15
      const depth = 5 + Math.random() * 10
      const material = buildingMaterials[Math.floor(Math.random() * buildingMaterials.length)]
      const xPos = (Math.random() - 0.5) * (this.citySize - 20)
      const zPos = - (Math.random() * this.citySize) + 20

      const building = new THREE.Mesh(
        new THREE.BoxGeometry(width, height * 3.5, depth),
        material
      )
      building.position.set(xPos, height / 2, zPos)
      building.castShadow = true
      building.receiveShadow = true
      scene.add(building)

      // Add windows
      this.addWindows(building, width, depth, height, material)

      this.buildingCount++
    }

    // Add props with InstancedMesh
    this.addProps(scene)
  },

  addWindows: function(building, width, depth, height, material) {
    const windowSize = 0.5
    const windowColor = new THREE.Color(0xffaa00) // warm yellow

    const floorCount = Math.max(1, Math.floor(height / 3.5))

    for (let floor = 1; floor <= floorCount; floor++) {
      for (let unit = 0; unit < 4; unit++) {
        const x = -width / 2 + (unit % 2) * (width / 2 + 0.2) + 0.25
        const z = -depth / 2 + Math.floor(unit / 2) * (depth / 2 + 0.2) + 0.25
        const y = -height / 2 + floor * 3.5 + 1.75

        if (Math.abs(x) < width / 2 - 0.3 && Math.abs(z) < depth / 2 - 0.3) {
          const window = new THREE.Mesh(
            new THREE.BoxGeometry(windowSize, windowSize * 1.5, 0.2),
            new THREE.MeshStandardMaterial({ color: windowColor })
          )
          window.position.set(x, y, z)
          window.castShadow = false
          window.receiveShadow = false
          building.add(window)
        }
      }
    }
  },

  addProps: function(scene) {
    // InstancedMesh for trees
    const treeGeometry = new THREE.ConeGeometry(1, 3, 8)
    const treeMaterial = new THREE.MeshStandardMaterial({ color: 0x228822 })

    const treeCount = 20
    const treeInstanced = new THREE.InstancedMesh(treeGeometry, treeMaterial, treeCount)
    treeInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage)

    for (let i = 0; i < treeCount; i++) {
      const matrix = new THREE.Matrix4()
      const angle = Math.random() * Math.PI * 2
      const radius = 20 + Math.random() * 30
      const x = Math.cos(angle) * radius
      const z = Math.sin(angle) * radius - 50
      const scale = 1 + Math.random() * 0.5

      matrix.makeTranslation(x, 0, z)
      matrix.scale.set(scale, scale, scale)
      treeInstanced.setMatrixAt(i, matrix)
    }

    treeInstanced.instanceMatrix.needsUpdate = true
    treeInstanced.castShadow = true
    treeInstanced.receiveShadow = true
    scene.add(treeInstanced)

    // Signs
    const signGeometry = new THREE.BoxGeometry(2, 3, 0.5)
    const signMaterial = new THREE.MeshStandardMaterial({ color: 0x555555, map: null })

    for (let i = 0; i < 10; i++) {
      const matrix = new THREE.Matrix4()
      const angle = Math.random() * Math.PI * 2
      const radius = 25 + Math.random() * 25
      const x = Math.cos(angle) * radius
      const z = Math.sin(angle) * radius - 50
      const sx = 1 + Math.random() * 0.5
      const sy = 0.5 + Math.random() * 1.5

      matrix.makeScale(sx, sy, 1)
      matrix.setPosition(x, 1.5, z)

      const sign = new THREE.Mesh(signGeometry, signMaterial)
      sign.castShadow = true
      sign.receiveShadow = true
      sign.applyMatrix4(matrix)
      scene.add(sign)
    }
  }
}

// Export
export { ChunkManager }