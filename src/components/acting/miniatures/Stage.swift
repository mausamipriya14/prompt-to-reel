import AppKit
import SceneKit

typealias Node = SCNNode
typealias V = SCNVector3
let pi = Double.pi
let ink = 0x191731
let milk = 0xFFF1D9
let honey = 0xFFB326
let tomato = 0xFE543C
let sky = 0x39B1EC
let mint = 0x26D6AB
let violet = 0x975AF7
let palette = [0xFA414B, 0xFFB312, 0x19C787, 0x429EF8, 0x1DCACD, 0xA370FF]
func rgb(_ c: Int, _ alpha: Double = 1) -> NSColor {
  NSColor(
    srgbRed: Double(c >> 16 & 255) / 255, green: Double(c >> 8 & 255) / 255,
    blue: Double(c & 255) / 255, alpha: alpha)
}
func ease(_ t: Double, _ a: Double, _ b: Double) -> Double {
  let x = min(1, max(0, (t - a) / (b - a)))
  return x * x * (3 - 2 * x)
}
func arc(_ t: Double, _ a: Double, _ d: Double) -> Double {
  let x = (t - a) / d
  return x < 0 || x > 1 ? 0 : 4 * x * (1 - x)
}
func bounce(_ t: Double, _ start: Double) -> Double {
  let d = max(t - start, 0)
  return 1 - exp(-9 * d) * cos(14 * d)
}
private var paints = [Int: SCNMaterial]()
func paint(_ c: Int) -> SCNMaterial {
  if let m = paints[c] { return m }
  let m = SCNMaterial()
  m.diffuse.contents = rgb(c)
  m.specular.contents = rgb(0x363039)
  m.shininess = 0.29
  m.lightingModel = .blinn
  paints[c] = m
  return m
}
extension Node {
  @discardableResult func add(
    _ x: Double = 0, _ y: Double = 0, _ z: Double = 0, _ shape: SCNGeometry? = nil, _ c: Int = milk
  ) -> Node {
    let n = Node()
    n.position = V(x, y, z)
    n.geometry = shape
    shape?.materials = [paint(c)]
    addChildNode(n)
    return n
  }
  @discardableResult func size(_ x: Double, _ y: Double? = nil, _ z: Double? = nil) -> Node {
    scale = V(x, y ?? x, z ?? x)
    return self
  }
  @discardableResult func turn(_ x: Double = 0, _ y: Double = 0, _ z: Double = 0) -> Node {
    eulerAngles = V(x, y, z)
    return self
  }
  @discardableResult func ball(
    _ x: Double, _ y: Double, _ z: Double, _ w: Double, _ h: Double, _ d: Double, _ c: Int
  ) -> Node {
    let s = SCNSphere(radius: 0.5)
    s.segmentCount = 28
    return add(x, y, z, s, c).size(w, h, d)
  }
  @discardableResult func box(
    _ x: Double, _ y: Double, _ z: Double, _ w: Double, _ h: Double, _ d: Double, _ c: Int,
    _ r: Double = 0.04
  ) -> Node {
    let b = SCNBox(width: w, height: h, length: d, chamferRadius: min(r, min(w, min(h, d)) * 0.49))
    b.chamferSegmentCount = 4
    return add(x, y, z, b, c)
  }
  @discardableResult func can(
    _ x: Double, _ y: Double, _ z: Double, _ r: Double, _ h: Double, _ c: Int
  ) -> Node {
    let s = SCNCylinder(radius: r, height: h)
    s.radialSegmentCount = 48
    return add(x, y, z, s, c)
  }
  @discardableResult func ring(
    _ x: Double, _ y: Double, _ z: Double, _ r: Double, _ tube: Double, _ c: Int
  ) -> Node {
    let s = SCNTorus(ringRadius: r, pipeRadius: tube)
    s.ringSegmentCount = 42
    s.pipeSegmentCount = 10
    return add(x, y, z, s, c)
  }
  @discardableResult func link(_ a: V, _ b: V, _ r: Double, _ c: Int) -> Node {
    let v = SIMD3<Float>(Float(b.x - a.x), Float(b.y - a.y), Float(b.z - a.z))
    let shape = SCNCapsule(capRadius: r, height: Double(simd_length(v)) + 2 * r)
    shape.radialSegmentCount = 16
    let n = add((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, shape, c)
    n.simdOrientation = simd_quatf(from: SIMD3<Float>(0, 1, 0), to: simd_normalize(v))
    return n
  }
  @discardableResult func label(
    _ s: String, _ x: Double, _ y: Double, _ z: Double, _ w: Double, _ c: Int, _ h: Double = 0.3
  ) -> Node {
    let txt = SCNText(string: s, extrusionDepth: 0.16)
    txt.font = NSFont.systemFont(ofSize: 9, weight: .black)
    txt.flatness = 0.17
    let n = add(x, y, z, txt, c)
    let (a, b) = n.boundingBox
    n.pivot = SCNMatrix4MakeTranslation((a.x + b.x) / 2, (a.y + b.y) / 2, 0)
    return n.size(min(w / (b.x - a.x), h / (b.y - a.y)))
  }
  @discardableResult func shade(_ x: Double, _ y: Double, _ z: Double, _ w: Double, _ d: Double)
    -> Node
  {
    let s = SCNPlane(width: w, height: d)
    let n = add(x, y, z, s)
    s.materials = [contact]
    n.turn(-pi / 2)
    return n
  }
}
private let contact: SCNMaterial = {
  let im = NSImage(size: NSSize(width: 128, height: 128))
  im.lockFocus()
  let g = NSGradient(starting: rgb(0x140C28, 0.59), ending: rgb(0x1B1032, 0))!
  g.draw(
    fromCenter: NSPoint(x: 64, y: 64), radius: 0, toCenter: NSPoint(x: 64, y: 64), radius: 64,
    options: [])
  im.unlockFocus()
  let m = SCNMaterial()
  m.lightingModel = .constant
  m.diffuse.contents = im
  m.writesToDepthBuffer = false
  return m
}()
class Set3D {
  let scene = SCNScene(), camera = Node(), stage = Node()
  var beats = [(Double) -> Void]()
  init() {
    let root = scene.rootNode
    root.addChildNode(stage)
    camera.camera = SCNCamera()
    camera.camera?.usesOrthographicProjection = false
    camera.camera?.orthographicScale = 8
    camera.camera?.zNear = 0.05
    camera.camera?.zFar = 90
    root.addChildNode(camera)
    scene.background.contents = rgb(0x334063)
    func light(
      _ type: SCNLight.LightType, _ color: Int, _ power: Double, _ x: Double, _ y: Double,
      _ z: Double
    ) {
      let n = root.add(x, y, z)
      let l = SCNLight()
      l.type = type
      l.color = rgb(color)
      l.intensity = power
      n.light = l
      if power == 790 {
        l.castsShadow = true
        l.shadowColor = rgb(0x261528, 0.46)
        l.shadowMapSize = CGSize(width: 1536, height: 1536)
        l.shadowRadius = 6
        l.shadowSampleCount = 12
        l.shadowBias = 0.009
        l.orthographicScale = 6
        l.zNear = 0.1
        l.zFar = 40
      }
      if type != .ambient { n.look(at: V(0, 1.5, 0)) }
    }
    light(.ambient, 0xFFEBF4, 465, 0, 0, 0)
    light(.directional, 0xFFF1D6, 790, -4, 8, 5)
    light(.directional, 0xBFD9FF, 310, 5, 4, 3)
    light(.directional, 0xFFF7D2, 860, 2, 5, -5)
    aim(0, 2.512, 8, 0.164, 0)
  }
  func aim(_ x: Double, _ y: Double, _ height: Double, _ pitch: Double, _ yaw: Double) {
    camera.camera?.fieldOfView = 360 / pi * atan(height / 26)
    camera.position = V(
      x + 13 * sin(yaw) * cos(pitch), y + 13 * sin(pitch), 13 * cos(yaw) * cos(pitch))
    camera.turn(-pitch, yaw)
  }
  func tick(_ t: Double) { for run in beats { run(t) } }
}
