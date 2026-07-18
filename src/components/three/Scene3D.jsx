/**
 * Scene3D — a single low-poly wireframe icosahedron drifting slowly and
 * leaning toward the cursor / scroll position. Decorative only — sits
 * behind the Hero's real content (pointer-events: none) and never
 * affects layout or any other section.
 *
 * Deliberately plain three.js (no @react-three/fiber) so the render
 * loop stays fully hand-controlled, matching the vanilla-JS approach
 * already used by CursorGlow elsewhere in this codebase:
 *   - three.js itself is dynamically imported, so its ~150kb chunk is
 *     code-split and streams in AFTER Hero's critical content paints
 *     (this component is also lazy-loaded from Hero.jsx on top of that)
 *   - capped devicePixelRatio (max 1.75) — protects GPU-bound phones
 *   - paused via IntersectionObserver the instant it scrolls off-screen
 *   - fully skipped on prefers-reduced-motion
 *   - mouse-follow only on fine-pointer devices; still slow-rotates on
 *     touch devices, just doesn't chase a cursor that isn't there
 *   - geometry / material / renderer are all explicitly disposed on
 *     unmount — no leaks across route changes
 */
import { useEffect, useRef } from 'react'

const Scene3D = () => {
  const mountRef = useRef(null)

  useEffect(() => {
    const mount = mountRef.current
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!mount || reduceMotion) return

    const coarsePointer = window.matchMedia('(pointer: coarse)').matches
    let disposed = false
    let cleanup = () => {}

    import('three').then((THREE) => {
      if (disposed || !mount) return

      const width = mount.clientWidth || 1
      const height = mount.clientHeight || 1

      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100)
      camera.position.z = 6

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
      renderer.setSize(width, height)
      mount.appendChild(renderer.domElement)

      const geometry = new THREE.IcosahedronGeometry(1.6, 0)
      const material = new THREE.MeshBasicMaterial({
        color: 0xF5C20A, wireframe: true, transparent: true, opacity: 0.5,
      })
      const mesh = new THREE.Mesh(geometry, material)
      scene.add(mesh)

      const target = { x: 0, y: 0 }
      const current = { x: 0, y: 0 }
      let frameId = null
      let running = false

      const onPointerMove = (e) => {
        target.x = (e.clientX / window.innerWidth - 0.5) * 2
        target.y = (e.clientY / window.innerHeight - 0.5) * 2
      }
      if (!coarsePointer) window.addEventListener('pointermove', onPointerMove, { passive: true })

      const onResize = () => {
        if (!mount) return
        const w = mount.clientWidth || 1
        const h = mount.clientHeight || 1
        camera.aspect = w / h
        camera.updateProjectionMatrix()
        renderer.setSize(w, h)
      }
      window.addEventListener('resize', onResize)

      const tick = () => {
        if (!running) return
        current.x += (target.x - current.x) * 0.04
        current.y += (target.y - current.y) * 0.04
        mesh.rotation.x += 0.0018
        mesh.rotation.y += 0.0026
        mesh.rotation.z = current.x * 0.15
        mesh.position.y = -current.y * 0.3
        renderer.render(scene, camera)
        frameId = requestAnimationFrame(tick)
      }

      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && !running) {
          running = true
          frameId = requestAnimationFrame(tick)
        } else if (!entry.isIntersecting) {
          running = false
          if (frameId) cancelAnimationFrame(frameId)
        }
      }, { threshold: 0.05 })
      observer.observe(mount)

      cleanup = () => {
        running = false
        if (frameId) cancelAnimationFrame(frameId)
        observer.disconnect()
        window.removeEventListener('resize', onResize)
        if (!coarsePointer) window.removeEventListener('pointermove', onPointerMove)
        geometry.dispose()
        material.dispose()
        renderer.dispose()
        if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement)
      }
    })

    return () => {
      disposed = true
      cleanup()
    }
  }, [])

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    />
  )
}

export default Scene3D
