import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react'

const FRAMES = [0, 1, 2, 3].map((frame) => `${import.meta.env.BASE_URL}character/${frame}.jpg`)
const STEP = 90
const FRICTION = 2.15
const SETTLE_SPEED = 110
const MAX_SPEED = 1100

export function CharacterTurntable() {
  const spinRef = useRef<HTMLDivElement>(null)
  const framesRef = useRef<(HTMLImageElement | null)[]>([])
  const angleRef = useRef(0)
  const velRef = useRef(0)
  const glideRef = useRef<number | null>(null)
  const rafRef = useRef(0)
  const lastRef = useRef(0)
  const drag = useRef<{
    x: number
    y: number
    angle: number
    locked: boolean
    lastT: number
    vel: number
  } | null>(null)

  function apply(angle: number, speed: number) {
    const norm = ((angle % 360) + 360) % 360
    const index = Math.floor(norm / STEP) % 4
    const next = (index + 1) % 4
    const t = (norm % STEP) / STEP
    const blend = t * t * (3 - 2 * t)

    for (let frame = 0; frame < 4; frame += 1) {
      const img = framesRef.current[frame]
      if (!img) continue
      let opacity = 0
      let x = 0
      let scale = 1
      if (frame === index) {
        opacity = 1 - blend
        x = -blend * 6
        scale = 1 - blend * 0.07
      } else if (frame === next) {
        opacity = blend
        x = (1 - blend) * 6
        scale = 1 - (1 - blend) * 0.07
      }
      img.style.opacity = opacity < 0.012 ? '0' : opacity.toFixed(3)
      img.style.transform =
        opacity < 0.012 ? 'none' : `translate3d(${x.toFixed(2)}%, 0, 0) scaleX(${scale.toFixed(3)})`
    }

    const spin = spinRef.current
    if (!spin) return
    const blur = Math.min(1.6, Math.abs(speed) / 560)
    spin.style.filter = blur < 0.35 ? '' : `blur(${blur.toFixed(2)}px)`
  }

  function tick(now: number) {
    const dt = Math.min(0.034, (now - lastRef.current) / 1000 || 0.016)
    lastRef.current = now

    if (!drag.current?.locked) {
      let angle = angleRef.current
      let vel = velRef.current
      const glide = glideRef.current

      if (glide !== null) {
        const delta = glide - angle
        vel = delta * 8
        angle += delta * Math.min(1, dt * 8)
        if (Math.abs(glide - angle) < 0.25) {
          angle = glide
          vel = 0
          glideRef.current = null
        }
      } else if (Math.abs(vel) >= SETTLE_SPEED) {
        angle += vel * dt
        vel *= Math.exp(-FRICTION * dt)
      } else {
        const target = Math.round(angle / STEP) * STEP
        const delta = target - angle
        vel = delta * 9
        angle += delta * Math.min(1, dt * 9)
        if (Math.abs(target - angle) < 0.2) {
          angle = target
          vel = 0
        }
      }

      angleRef.current = angle
      velRef.current = vel
    }

    const speed = drag.current?.locked ? drag.current.vel : velRef.current
    apply(angleRef.current, speed)

    const resting =
      !drag.current?.locked &&
      glideRef.current === null &&
      velRef.current === 0 &&
      Math.abs(angleRef.current / STEP - Math.round(angleRef.current / STEP)) < 0.0001

    if (resting) rafRef.current = 0
    else rafRef.current = requestAnimationFrame(tick)
  }

  function kick() {
    if (rafRef.current) return
    lastRef.current = performance.now()
    rafRef.current = requestAnimationFrame(tick)
  }

  useEffect(() => {
    apply(0, 0)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      angle: angleRef.current,
      locked: false,
      lastT: performance.now(),
      vel: 0,
    }
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const current = drag.current
    if (!current) return
    const dx = event.clientX - current.x
    const dy = event.clientY - current.y
    if (!current.locked) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return
      if (Math.abs(dy) > Math.abs(dx)) {
        drag.current = null
        return
      }
      current.locked = true
      current.x = event.clientX
      current.angle = angleRef.current
      current.lastT = performance.now()
      velRef.current = 0
      glideRef.current = null
      event.currentTarget.setPointerCapture(event.pointerId)
      kick()
      return
    }

    const width = event.currentTarget.clientWidth || 1
    const next = current.angle - (dx / width) * 480
    const now = performance.now()
    const elapsed = now - current.lastT
    if (elapsed > 0 && elapsed < 48) {
      const instant = ((next - angleRef.current) / elapsed) * 1000
      current.vel = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, current.vel * 0.3 + instant * 0.7))
    }
    current.lastT = now
    angleRef.current = next
    apply(next, current.vel)
  }

  function endDrag(event: ReactPointerEvent<HTMLDivElement>) {
    const current = drag.current
    drag.current = null
    if (!current?.locked) return
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    velRef.current = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, current.vel))
    kick()
  }

  function spin(direction: number) {
    const origin = glideRef.current ?? angleRef.current
    const base = Math.round(origin / STEP) * STEP
    glideRef.current = (glideRef.current ?? base) + direction * STEP
    velRef.current = 0
    kick()
  }

  return (
    <div
      className="turntable"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <div ref={spinRef} className="turntable-spin">
        {FRAMES.map((src, frame) => (
          <img
            key={src}
            ref={(node) => {
              framesRef.current[frame] = node
            }}
            className="turntable-frame"
            src={src}
            alt=""
            draggable={false}
            style={{ opacity: frame === 0 ? 1 : 0 }}
          />
        ))}
      </div>
      <p className="turntable-hint">Arraste para girar</p>
      <button
        type="button"
        className="turn-nudge turn-nudge-left"
        aria-label="Girar para a esquerda"
        onPointerDown={(event) => event.stopPropagation()}
        onClick={() => spin(1)}
      >
        ‹
      </button>
      <button
        type="button"
        className="turn-nudge turn-nudge-right"
        aria-label="Girar para a direita"
        onPointerDown={(event) => event.stopPropagation()}
        onClick={() => spin(-1)}
      >
        ›
      </button>
    </div>
  )
}
