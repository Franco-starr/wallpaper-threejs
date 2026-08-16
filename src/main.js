import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import './style.css'

const container = document.querySelector('#app')

const scene = new THREE.Scene()

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  100
)
camera.position.set(3, 2, 5)

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.outputColorSpace = THREE.SRGBColorSpace
container.appendChild(renderer.domElement)

const controls = new OrbitControls(camera, renderer.domElement)
controls.target.set(0, 0.5, 0)
controls.enableDamping = true

scene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 1.2))
const dirLight = new THREE.DirectionalLight(0xffffff, 2.5)
dirLight.position.set(5, 10, 5)
scene.add(dirLight)

const loader = new GLTFLoader()
let mixer = null
loader.load(
  '/model/Untitled.glb',
  (gltf) => {
    const model = gltf.scene
    const box = new THREE.Box3().setFromObject(model)
    const size = box.getSize(new THREE.Vector3()).length()
    const center = box.getCenter(new THREE.Vector3())
    model.position.sub(center)
    model.position.y += size * 0.15
    scene.add(model)

    const scale = 5 / size
    model.scale.setScalar(scale)
    camera.position.set(0, 1.5, 6)
    controls.target.set(0, 0.5, 0)

    if (gltf.animations.length > 0) {
      mixer = new THREE.AnimationMixer(model)
      gltf.animations.forEach((clip) => mixer.clipAction(clip).play())
    }
  },
  undefined,
  (error) => console.error('Error loading model:', error)
)

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

const clock = new THREE.Clock()
renderer.setAnimationLoop(() => {
  if (mixer) mixer.update(clock.getDelta())
  controls.update()
  renderer.render(scene, camera)
})
