import React, { useEffect, useRef } from 'react'

/**
 * NetPatternBg — Live animated interconnected net / mesh canvas background.
 * Features gently drifting emerald/mint nodes, crisp triangulated net links,
 * soft breathing hub halos, and luminous signal pulses traveling along edges.
 * Respects prefers-reduced-motion.
 */
export function NetPatternBg({ density = 1, interactive = true }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches

    let width = 0
    let height = 0
    let rafId = null
    let nodes = []
    let pulses = []
    let frame = 0
    const pointer = { x: -9999, y: -9999, active: false }

    const initNodes = () => {
      const area = width * height
      const targetCount = Math.max(
        34,
        Math.min(92, Math.round((area / 9800) * density))
      )
      nodes = Array.from({ length: targetCount }, (_, i) => {
        const cols = Math.max(4, Math.round(Math.sqrt((targetCount * width) / Math.max(1, height))))
        const rows = Math.max(2, Math.ceil(targetCount / cols))
        const col = i % cols
        const row = Math.floor(i / cols)
        const cellW = width / cols
        const cellH = height / rows
        return {
          x: (col + 0.14 + Math.random() * 0.72) * cellW,
          y: (row + 0.14 + Math.random() * 0.72) * cellH,
          vx: (Math.random() - 0.5) * 0.42,
          vy: (Math.random() - 0.5) * 0.36,
          r: 1.8 + (i % 3) * 0.75,
          isHub: i % 7 === 0,
          phase: Math.random() * Math.PI * 2,
        }
      })
      pulses = []
    }

    const resize = () => {
      const parent = canvas.parentElement
      if (!parent) return
      const rect = parent.getBoundingClientRect()
      width = Math.max(1, Math.floor(rect.width))
      height = Math.max(1, Math.floor(rect.height))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      initNodes()
    }

    const spawnPulse = (maxDistSq) => {
      if (pulses.length >= 14 || nodes.length < 2) return
      const fromIdx = Math.floor(Math.random() * nodes.length)
      const a = nodes[fromIdx]
      const candidates = []
      for (let j = 0; j < nodes.length; j++) {
        if (j === fromIdx) continue
        const b = nodes[j]
        const dx = a.x - b.x
        const dy = a.y - b.y
        if (dx * dx + dy * dy < maxDistSq) candidates.push(j)
      }
      if (!candidates.length) return
      const toIdx = candidates[Math.floor(Math.random() * candidates.length)]
      pulses.push({
        from: fromIdx,
        to: toIdx,
        t: 0,
        speed: 0.012 + Math.random() * 0.014,
      })
    }

    const drawFrame = () => {
      frame += 1
      ctx.clearRect(0, 0, width, height)

      const maxDist = Math.min(210, Math.max(145, width * 0.165))
      const maxDistSq = maxDist * maxDist

      // Smooth node drift
      if (!reducedMotion) {
        for (const n of nodes) {
          n.x += n.vx
          n.y += n.vy
          if (n.x < -14) n.x = width + 14
          if (n.x > width + 14) n.x = -14
          if (n.y < -14) n.y = height + 14
          if (n.y > height + 14) n.y = -14
        }
        if (frame % 14 === 0) spawnPulse(maxDistSq)
      }

      // Draw interconnected net lines
      ctx.lineWidth = 1.05
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i]
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const distSq = dx * dx + dy * dy
          if (distSq < maxDistSq) {
            const alpha = (1 - Math.sqrt(distSq) / maxDist) * 0.42
            ctx.strokeStyle = `rgba(167, 243, 208, ${alpha.toFixed(3)})`
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }

        // Interactive cursor web links
        if (interactive && pointer.active && !reducedMotion) {
          const dx = a.x - pointer.x
          const dy = a.y - pointer.y
          const distSq = dx * dx + dy * dy
          const pointerRange = maxDist * 1.15
          if (distSq < pointerRange * pointerRange) {
            const alpha = (1 - Math.sqrt(distSq) / pointerRange) * 0.56
            ctx.strokeStyle = `rgba(236, 253, 245, ${alpha.toFixed(3)})`
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(pointer.x, pointer.y)
            ctx.stroke()
          }
        }
      }

      // Draw live glowing signal pulses traveling along net edges
      if (!reducedMotion) {
        const alive = []
        for (const p of pulses) {
          p.t += p.speed
          if (p.t >= 1) continue
          const a = nodes[p.from]
          const b = nodes[p.to]
          if (!a || !b) continue
          const px = a.x + (b.x - a.x) * p.t
          const py = a.y + (b.y - a.y) * p.t
          const fade = Math.sin(p.t * Math.PI)

          const glow = ctx.createRadialGradient(px, py, 0.5, px, py, 9)
          glow.addColorStop(0, `rgba(236, 253, 245, ${(fade * 0.9).toFixed(3)})`)
          glow.addColorStop(0.45, `rgba(52, 211, 153, ${(fade * 0.55).toFixed(3)})`)
          glow.addColorStop(1, 'rgba(16, 185, 129, 0)')

          ctx.fillStyle = glow
          ctx.beginPath()
          ctx.arc(px, py, 9, 0, Math.PI * 2)
          ctx.fill()

          ctx.fillStyle = `rgba(255, 255, 255, ${(fade * 0.95).toFixed(3)})`
          ctx.beginPath()
          ctx.arc(px, py, 2.2, 0, Math.PI * 2)
          ctx.fill()

          alive.push(p)
        }
        pulses = alive
      }

      // Draw net intersection dots + subtle pulsing hub halos
      const nowSec = frame * 0.035
      for (const n of nodes) {
        if (n.isHub && !reducedMotion) {
          const pulseRatio = 0.5 + 0.5 * Math.sin(nowSec + n.phase)
          const haloR = n.r + 4 + pulseRatio * 7
          ctx.beginPath()
          ctx.arc(n.x, n.y, haloR, 0, Math.PI * 2)
          ctx.strokeStyle = `rgba(110, 231, 183, ${(0.22 * (1 - pulseRatio * 0.45)).toFixed(3)})`
          ctx.lineWidth = 1.2
          ctx.stroke()
        }

        ctx.beginPath()
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2)
        ctx.fillStyle = n.isHub ? 'rgba(236, 253, 245, 0.85)' : 'rgba(209, 250, 229, 0.6)'
        ctx.fill()
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(drawFrame)
      }
    }

    const handleMove = (e) => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = e.clientX - rect.left
      pointer.y = e.clientY - rect.top
      pointer.active = true
    }

    const handleLeave = () => {
      pointer.active = false
    }

    const observer = new ResizeObserver(resize)
    if (canvas.parentElement) observer.observe(canvas.parentElement)

    resize()
    if (!reducedMotion) {
      // Seed initial pulses so the live net feels active on frame 1
      const maxDist = Math.min(210, Math.max(145, width * 0.165))
      for (let k = 0; k < 6; k++) spawnPulse(maxDist * maxDist)
    }
    drawFrame()

    const host = canvas.parentElement
    if (interactive && host && !reducedMotion) {
      host.addEventListener('pointermove', handleMove)
      host.addEventListener('pointerleave', handleLeave)
    }

    return () => {
      observer.disconnect()
      if (rafId) cancelAnimationFrame(rafId)
      if (host) {
        host.removeEventListener('pointermove', handleMove)
        host.removeEventListener('pointerleave', handleLeave)
      }
    }
  }, [density, interactive])

  return (
    <canvas
      ref={canvasRef}
      className="cg-net-canvas"
      aria-hidden="true"
    />
  )
}
