import React, { useEffect, useRef } from 'react'

/**
 * NetPatternBg — Smooth animated interconnected net / mesh canvas background.
 * Renders soft emerald/white nodes linked by delicate mesh lines that gently
 * drift across dark green hero surfaces. Respects prefers-reduced-motion.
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
    const pointer = { x: -9999, y: -9999, active: false }

    const initNodes = () => {
      const area = width * height
      const targetCount = Math.max(
        34,
        Math.min(96, Math.round((area / 9500) * density))
      )
      nodes = Array.from({ length: targetCount }, (_, i) => {
        // Seed pseudo-even positions across canvas so the net feels balanced
        const cols = Math.max(4, Math.round(Math.sqrt((targetCount * width) / Math.max(1, height))))
        const rows = Math.max(2, Math.ceil(targetCount / cols))
        const col = i % cols
        const row = Math.floor(i / cols)
        const cellW = width / cols
        const cellH = height / rows
        return {
          x: (col + 0.15 + Math.random() * 0.7) * cellW,
          y: (row + 0.15 + Math.random() * 0.7) * cellH,
          vx: (Math.random() - 0.5) * 0.34,
          vy: (Math.random() - 0.5) * 0.3,
          r: 1.8 + (i % 3) * 0.7,
        }
      })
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

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height)

      const maxDist = Math.min(205, Math.max(145, width * 0.16))
      const maxDistSq = maxDist * maxDist

      // Soft node movement
      if (!reducedMotion) {
        for (const n of nodes) {
          n.x += n.vx
          n.y += n.vy
          if (n.x < -12) n.x = width + 12
          if (n.x > width + 12) n.x = -12
          if (n.y < -12) n.y = height + 12
          if (n.y > height + 12) n.y = -12
        }
      }

      // Draw net connections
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

        // Subtle interactive net links to cursor
        if (interactive && pointer.active && !reducedMotion) {
          const dx = a.x - pointer.x
          const dy = a.y - pointer.y
          const distSq = dx * dx + dy * dy
          const pointerRange = maxDist * 1.15
          if (distSq < pointerRange * pointerRange) {
            const alpha = (1 - Math.sqrt(distSq) / pointerRange) * 0.5
            ctx.strokeStyle = `rgba(236, 253, 245, ${alpha.toFixed(3)})`
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(pointer.x, pointer.y)
            ctx.stroke()
          }
        }
      }

      // Draw soft glowing intersection dots
      for (const n of nodes) {
        ctx.beginPath()
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(209, 250, 229, 0.55)'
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
