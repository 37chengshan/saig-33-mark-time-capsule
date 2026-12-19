// Pure ESM WebGL1 host for sar.glsl (adapted from holo-card-3d / saig-live2d-studio, MIT License).
import { SAR_SHADER_SRC } from './sarShader.mjs'

const TEXTURES = ['u_bg', 'u_mid', 'u_fg', 'u_map', 'u_spec']

export function createSarRenderer(canvas, look) {
  const gl =
    canvas.getContext('webgl', {
      alpha: false,
      antialias: true,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: true,
    }) || canvas.getContext('experimental-webgl')
  if (!gl) throw new Error('WebGL1 unavailable')

  const compile = (type, src) => {
    const s = gl.createShader(type)
    if (!s) throw new Error('createShader failed')
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(s) || 'shader compile failed'
      gl.deleteShader(s)
      throw new Error(log)
    }
    return s
  }

  const prog = gl.createProgram()
  if (!prog) throw new Error('createProgram failed')
  const vs = compile(gl.VERTEX_SHADER, 'attribute vec2 a_pos;void main(){gl_Position=vec4(a_pos,0.0,1.0);}')
  const fs = compile(gl.FRAGMENT_SHADER, SAR_SHADER_SRC)
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(prog) || 'link failed')
  }
  gl.useProgram(prog)

  const vbo = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  const pos = gl.getAttribLocation(prog, 'a_pos')
  gl.enableVertexAttribArray(pos)
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0)

  const locs = new Map()
  const L = (name) => {
    if (!locs.has(name)) locs.set(name, gl.getUniformLocation(prog, name))
    return locs.get(name) ?? null
  }
  const v3 = (name, c) => gl.uniform3f(L(name), c[0], c[1], c[2])

  v3('u_edgeBase', look.edgeBase)
  v3('u_edgeSpec', look.edgeSpec)
  v3('u_metalTint', look.metalTint)
  v3('u_auraCol', look.aura)
  v3('u_sandCol1', look.sand1)
  v3('u_sandCol2', look.sand2)
  v3('u_studioCol', look.studio)
  look.sequins.forEach((c, i) => v3('u_seqCol' + i, c))
  v3('u_partCol1', look.part1)
  v3('u_partCol2', look.part2)
  gl.uniform2f(L('u_astroCenter'), look.astro[0], look.astro[1])
  gl.uniform1i(L('u_motifKind'), look.motif)
  gl.uniform1i(L('u_breakoutOn'), 1)
  gl.uniform1i(L('u_propEnabled'), 0)
  gl.uniform2f(L('u_propTip'), 0.5, 0.25)
  v3('u_propTint', look.edgeSpec)
  gl.uniform1f(L('u_propGain'), 0)

  const glints = new Float32Array(60)
  look.glints.slice(0, 15).forEach((g, i) => glints.set(g, i * 4))
  gl.uniform4fv(L('u_glints[0]'), glints)
  gl.uniform1i(L('u_glintCount'), Math.min(15, look.glints.length))
  gl.uniform4f(L('u_charRect'), ...look.charRect)

  const tex = new Map()
  TEXTURES.forEach((name, i) => {
    gl.uniform1i(L(name), i)
    const t = gl.createTexture()
    tex.set(name, t)
    gl.activeTexture(gl.TEXTURE0 + i)
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([240, 236, 228, 255]))
  })
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)

  const R = new Float32Array(9)
  const RT = new Float32Array(9)
  function rot(yawDeg, pitchDeg, rollDeg) {
    const d = Math.PI / 180
    const cy = Math.cos(yawDeg * d),
      sy = Math.sin(yawDeg * d)
    const cx = Math.cos(pitchDeg * d),
      sx = Math.sin(pitchDeg * d)
    const cz = Math.cos(rollDeg * d),
      sz = Math.sin(rollDeg * d)
    const r00 = cz * cy - sz * sx * sy,
      r01 = -sz * cx,
      r02 = cz * sy + sz * sx * cy
    const r10 = sz * cy + cz * sx * sy,
      r11 = cz * cx,
      r12 = sz * sy - cz * sx * cy
    const r20 = -cx * sy,
      r21 = sx,
      r22 = cx * cy
    R.set([r00, r10, r20, r01, r11, r21, r02, r12, r22])
    RT.set([r00, r01, r02, r10, r11, r12, r20, r21, r22])
  }

  return {
    upload(name, source) {
      const i = TEXTURES.indexOf(name)
      if (i < 0) return
      gl.activeTexture(gl.TEXTURE0 + i)
      gl.bindTexture(gl.TEXTURE_2D, tex.get(name) ?? null)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
    },
    draw(s) {
      const w = canvas.width,
        h = canvas.height
      const cw = w * look.cardWidth,
        ch = cw * look.aspect
      const yawNorm = Math.max(-1, Math.min(1, s.yaw / 24))
      rot(s.yaw, s.pitch, 1.5 * yawNorm)
      gl.viewport(0, 0, w, h)
      TEXTURES.forEach((name, i) => {
        gl.activeTexture(gl.TEXTURE0 + i)
        gl.bindTexture(gl.TEXTURE_2D, tex.get(name) ?? null)
      })
      gl.uniform2f(L('u_res'), w, h)
      gl.uniform2f(L('u_cardSize'), cw, ch)
      gl.uniform1f(L('u_dCam'), 3.8 * cw)
      gl.uniform1f(L('u_time'), s.time)
      gl.uniform1f(L('u_yaw'), s.yaw)
      gl.uniform1f(L('u_pitch'), s.pitch)
      gl.uniform1f(L('u_hoverY'), -0.01 * h * yawNorm)
      gl.uniform1f(L('u_fade'), 1)
      gl.uniform1f(L('u_popAmt'), 1)
      gl.uniform1f(L('u_popPull'), s.pull || 0)
      gl.uniform2f(L('u_charPull'), s.pullX || 0, s.pullY || 0)
      gl.uniform1f(L('u_cardScale'), s.scale || 1)
      gl.uniform2f(L('u_gyroVel'), s.gx || 0, s.gy || 0)
      gl.uniform1i(L('u_holoPattern'), s.pattern ?? 4)
      gl.uniform1i(L('u_materialPreset'), s.material ?? 1)
      gl.uniform1i(L('u_bgMode'), s.bgMode ?? 2)
      gl.uniform1f(L('u_holoGain'), s.holo ?? 0.9)
      gl.uniform1f(L('u_glassGain'), s.glass ?? 1.1)
      gl.uniform1f(L('u_sandGain'), s.sand ?? 1.15)
      gl.uniform1f(L('u_depthGain'), s.depth ?? 0.85)
      gl.uniform1f(L('u_glintGain'), s.glint ?? 0.85)
      gl.uniform4f(L('u_faceLock'), 0.25, 0.22, 0.75, 0.56)
      gl.uniform2f(L('u_arm'), 0, 0)
      gl.uniform1i(L('u_lightingPreset'), look.lighting)
      gl.uniform1i(L('u_motifKind'), look.motif)
      gl.uniformMatrix3fv(L('u_R'), false, R)
      gl.uniformMatrix3fv(L('u_RT'), false, RT)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    },
    dispose() {
      tex.forEach((t) => gl.deleteTexture(t))
      gl.deleteBuffer(vbo)
      gl.deleteProgram(prog)
    },
  }
}
