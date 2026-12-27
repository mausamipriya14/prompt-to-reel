import SceneKit

// A miniature with independently posed shoulders, elbows, knees, brows and eyes.
enum Role: Int { case applicant, interviewer, engineer, customer, rider }
enum Mood { case smile, thrilled, worried, surprised, thinking }
final class Person {
  let base: Node, body: Node, head: Node, role: Role, mouth: Node, lips: Node, teeth: Node
  var arms = [Node](), forearms = [Node](), legs = [Node](), eyes = [Node](), brows = [Node](),
    hands = [Node]()
  var skin: Int, shirt: Int
  init(_ parent: Node, _ role: Role) {
    self.role = role
    let k = role.rawValue
    skin = [0xC97544, 0xA45233, 0xE4915A, 0xB9683B, 0x9A5032][k]
    shirt = [0x7846EF, 0x174C65, 0x12BDBB, 0xF69A18, 0xFF5525][k]
    let hair = [0x281734, 0x35262B, 0x372337, 0x2A1724, 0x261B28][k]
    let pants = [0x29254B, 0x282E47, 0x414164, 0x204263, 0x1F365F][k]
    let boss = role == .interviewer
    let dev = role == .engineer
    let beard = role == .customer
    base = parent.add()
    body = base.add(0, 0.98, 0)
    head = body.add(0, 1.36, 0.02)
    base.shade(0, 0.014, 0, 2.3, 1.18)
    for side in [-1.0, 1.0] {
      let hip = base.add(side * 0.226, 0.97, 0)
      hip.link(V(0, 0, 0), V(side * 0.06, -0.71, 0), 0.164, pants)
      hip.box(side * 0.06, -0.83, 0.081, 0.4, 0.224, 0.57, boss ? 0x3E2630 : milk, 0.1)
      hip.box(side * 0.06, -0.924, 0.081, 0.41, 0.082, 0.58, boss ? ink : 0xE4C89A)
      if !boss { hip.box(side * 0.06, -0.748, 0.185, 0.315, 0.077, 0.122, shirt) }
      legs.append(hip)
      base.shade(side * 0.28, 0.018, 0.08, 0.68, 0.95)
    }
    body.box(0, 0.45, 0, 0.92, 1.06, 0.65, shirt, 0.285)
    body.can(0, 1.05, 0, 0.208, 0.4, skin)
    body.box(0, 0.082, 0, 0.9, 0.15, 0.64, boss ? pants : shirt, 0.074)
    if boss {
      body.box(0, 0.62, 0.321, 0.34, 0.69, 0.05, milk)
      body.box(0, 0.49, 0.372, 0.124, 0.58, 0.054, tomato)
      body.box(0, 0.83, 0.39, 0.16, 0.16, 0.076, tomato).turn(0, 0, pi / 4)
      for i in [-1.0, 1.0] {
        body.box(i * 0.24, 0.625, 0.343, 0.18, 0.69, 0.094, 0x2D6884).turn(0, 0, -i * 0.3)
      }
      body.box(0.31, 0.59, 0.39, 0.14, 0.066, 0.05, milk)
    } else if role == .applicant {
      body.ring(0, 0.944, 0, 0.323, 0.114, 0x9356FF).size(1.25, 1, 1)
      body.box(0, 0.27, 0.329, 0.62, 0.22, 0.071, 0x6635CB, 0.07)
      for d in [-1.0, 1.0] {
        body.link(V(d * 0.11, 0.88, 0.36), V(d * 0.13, 0.595, 0.36), 0.019, milk)
      }
    } else if dev {
      body.box(0, 0.43, 0.338, 0.21, 0.44, 0.05, milk)
      for d in [-1.0, 1.0] { body.link(V(d * 0.22, 0.98, 0.32), V(0, 0.48, 0.36), 0.02, ink) }
      body.box(0, 0.392, 0.39, 0.266, 0.256, 0.048, ink)
      body.box(0, 0.396, 0.42, 0.187, 0.148, 0.02, milk)
    } else {
      body.box(0, 0.605, 0.31, 0.87, 0.128, 0.045, milk)
      body.box(0, 0.446, 0.32, 0.868, 0.06, 0.04, milk)
    }
    for d in [-1.0, 1.0] {
      let arm = body.add(0.43 * d, 0.718, 0)
      arm.link(V(0, 0, 0), V(0, -0.445, 0), 0.15, shirt)
      let fore = arm.add(0, -0.445, 0)
      fore.link(V(0, 0, 0), V(0, -0.396, 0), 0.129, shirt)
      fore.can(0, -0.377, 0, 0.14, 0.118, boss ? milk : shirt)
      let hand = fore.add(0, -0.564, 0.014)
      hand.ball(0, 0, 0, 0.311, 0.37, 0.293, skin)
      hand.ball(-d * 0.105, 0.041, 0.087, 0.16, 0.207, 0.135, skin)
      arms.append(arm)
      forearms.append(fore)
      hands.append(hand)
    }
    // Ears, hair silhouettes and cheeks use the same local head pivot.
    head.ball(0, 0.025, 0, 1.52, 1.51, 1.366, skin)
    head.ball(0, -0.224, 0.057, 1.384, 1.075, 1.261, skin)
    if beard {
      head.ball(0, -0.402, 0.138, 1.365, 0.895, 1.205, hair)
      head.ball(0, -0.36, 0.624, 0.71, 0.395, 0.289, skin)
    }
    if boss {
      head.ball(0, 0.29, -0.154, 1.54, 1.05, 1.151, hair)
      head.ball(0.022, 0.265, 0.062, 1.466, 1.25, 1.272, skin)
      for d in [-1.0, 1.0] {
        head.ball(d * 0.677, 0.219, -0.066, 0.265, 0.584, 0.65, 0x534557)
        head.ball(d * 0.156, -0.284, 0.694, 0.415, 0.166, 0.155, hair).turn(0, 0, -d * 0.22)
      }
    } else if role == .rider {
      head.ball(0, 0.375, -0.08, 1.75, 1.26, 1.58, tomato)
      head.ball(0, 0.5, 0.48, 1.64, 0.18, 0.907, milk)
      for d in [-1.0, 1.0] { head.ball(d * 0.731, 0.015, 0, 0.261, 0.64, 0.672, tomato) }
    } else {
      head.ball(0, 0.369, -0.145, 1.63, 1.15, 1.39, hair)
      if dev {
        head.ball(-0.236, 0.92, -0.228, 0.823, 0.8, 0.85, hair)
        head.ring(-0.236, 0.77, -0.21, 0.343, 0.068, tomato)
        head.ball(0.263, 0.618, 0.376, 1.105, 0.47, 0.63, hair).turn(0, 0, -0.34)
        head.ball(-0.485, 0.556, 0.318, 0.684, 0.416, 0.623, hair).turn(0, 0, 0.47)
      } else {
        for i in 0..<9 {
          let a = Double(i) * pi / 8
          let p = head.ball(
            0.619 * cos(a), 0.448 + 0.226 * sin(a) + 0.05 * cos(5 * a), 0.325 + 0.098 * sin(a),
            0.52, 0.495, 0.54, hair)
          if beard {
            p.position.y += 0.079
            p.turn(0, 0, -0.45).size(0.492, 0.596, 0.469)
          }
        }
      }
      for d in [-1.0, 1.0] { head.ball(d * 0.685, 0.239, 0, 0.24, 0.628, 0.781, hair) }
    }
    for d in [-1.0, 1.0] {
      head.ball(d * 0.73, -0.082, 0.054, 0.316, 0.42, 0.277, skin)
      head.ball(d * 0.766, -0.075, 0.137, 0.18, 0.26, 0.163, 0xAA4833)
      if dev { head.ball(d * 0.77, -0.26, 0.17, 0.116, 0.116, 0.116, honey) }
      let eye = head.add(d * 0.282, 0.036, 0.615)
      eye.ball(0, 0, 0, 0.283, 0.36, 0.131, 0xFFFBEE)
      eye.ball(0, -0.008, 0.062, 0.181, 0.248, 0.085, 0x341B22)
      eye.ball(-0.031, 0.05, 0.109, 0.066, 0.068, 0.033, 0xFFFFFF)
      eyes.append(eye)
      let brow = head.add(d * 0.298, 0.299, 0.591)
      brow.ball(0, 0, 0, 0.335, 0.089, 0.095, hair)
      brows.append(brow)
      if dev || boss {
        head.ring(0.301 * d, 0.027, 0.728, 0.25, 0.029, boss ? 0x42272A : ink).turn(pi / 2)
        head.link(V(0.54 * d, 0.056, 0.725), V(0.739 * d, 0.073, 0.122), 0.025, ink)
      }
    }
    if dev || boss { head.link(V(-0.065, 0.048, 0.741), V(0.065, 0.048, 0.741), 0.026, ink) }
    head.ball(0, -0.133, 0.69, 0.214, 0.191, 0.217, skin)
    mouth = head.add(0, boss ? -0.426 : -0.382, beard ? 0.776 : 0.646)
    lips = mouth.ball(0, 0, 0, 0.341, 0.155, 0.082, 0x471A2B)
    teeth = mouth.box(0, 0.037, 0.037, 0.246, 0.061, 0.022, milk)
  }
  func pose(
    _ t: Double, _ mood: Mood, _ turn: Double, _ left: Double, _ right: Double, _ nod: Double = 0,
    _ walk: Double = 0, _ phone: Bool = false
  ) {
    let u = t * 4 + Double(role.rawValue) * 1.4
    let wave = sin(u)
    let stride = sin(t * 12) * walk
    body.position.y = 0.98 + 0.022 * wave + 0.072 * abs(stride)
    body.turn(0, 0.082 * sin(u / 2) + turn * 0.19, -0.045 * stride + 0.023 * wave)
    head.turn(
      nod + 0.039 * sin(u * 1.3), turn + 0.048 * sin(u * 0.7),
      0.036 * wave + (mood == .thinking ? -0.158 : 0))
    let surprised = mood == .surprised
    let happy = mood == .thrilled
    let down = mood == .worried
    let blink = (t + Double(role.rawValue) * 0.73 + 0.43).truncatingRemainder(dividingBy: 3.181)
    for i in 0..<2 {
      let d = Double(i * 2 - 1)
      let h = i == 0 ? left : right
      let hold = phone && i == 0
      arms[i].turn(
        hold ? -0.225 : -0.17 + 0.38 * stride * d, 0, d * (0.225 + h * 1.16 + 0.065 * wave))
      forearms[i].turn(
        hold ? -1.537 : -0.24 - 0.41 * h, 0, d * (hold ? 0.07 : h * 1.1 + 0.066 * sin(u * 1.63)))
      legs[i].turn(-0.508 * d * stride, 0, 0)
      eyes[i].scale.y =
        (0.065 + 0.935 * min(1, abs(0.079 - blink) / 0.078)) * (surprised ? 1.18 : happy ? 0.84 : 1)
      eyes[i].childNodes[1].position.x = 0.036 * turn
      eyes[i].childNodes[2].position.x = 0.036 * turn - 0.031
      brows[i].position.y =
        0.28 + (surprised || happy ? 0.086 : 0) + 0.014 * wave
        + (mood == .thinking && i == 0 ? 0.08 : 0)
      brows[i].eulerAngles.z = d * (down ? -0.35 : mood == .thinking ? 0.22 : -0.08)
    }
    teeth.isHidden = surprised || down || mood == .thinking
    lips.size(
      surprised ? 0.173 : happy ? 0.429 : 0.327,
      surprised ? 0.228 : happy ? 0.21 : down ? 0.054 : mood == .thinking ? 0.067 : 0.132, 0.086)
    teeth.position.y = happy ? 0.047 : 0.023
    mouth.eulerAngles.z = down ? 0.247 : 0
  }
  func mobile() {
    let n = hands[0].add(0, -0.19, 0.063).turn(1.82, 0, -0.05)
    n.box(0, 0, 0, 0.393, 0.696, 0.078, ink, 0.04)
    n.box(0, 0, 0.03, 0.35, 0.651, 0.035, 0x647497)
    n.ball(-0.091, 0.212, 0.061, 0.095, 0.095, 0.034, ink)
  }
}
