import { useEffect, useRef, useState } from 'react'
import { motion, useInView }            from 'framer-motion'
import { PROOF_STATS }                  from '@constants'

const Counter = ({ target, suffix }) => {
  const [n, setN] = useState(0)
  const ref = useRef(null)
  const inView = useInView(ref, { once:true, margin:'-60px' })
  useEffect(() => {
    if (!inView) return
    const end = parseInt(target); if (isNaN(end)) { setN(target); return }
    const steps = Math.min(end, 60), interval = 1400/steps, inc = Math.ceil(end/steps)
    let cur = 0
    const t = setInterval(() => { cur += inc; if (cur >= end) { setN(end); clearInterval(t) } else setN(cur) }, interval)
    return () => clearInterval(t)
  }, [inView, target])
  return <span ref={ref}>{n}<b style={{ color:'#FFD400' }}>{suffix}</b></span>
}

const ProofBar = () => (
  <section style={{ borderTop:'1px solid rgba(255,255,255,0.12)', borderBottom:'1px solid rgba(255,255,255,0.12)', background:'#000', position:'relative', overflow:'hidden' }}>
    <div aria-hidden="true" style={{ position:'absolute', inset:0, pointerEvents:'none', background:'radial-gradient(ellipse 80% 150% at 50% 50%,rgba(255,212,0,0.04) 0%,transparent 70%)' }} />
    <div className="proof-grid" style={{ maxWidth:'var(--maxw)', margin:'0 auto', padding:'0 clamp(16px,4vw,32px)', display:'grid', position:'relative' }}>
      {PROOF_STATS.map((s, i) => (
        <motion.div key={s.desc} className={`proof-stat-cell proof-stat-${i}`}
          initial={{ opacity:0, y:22 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true, margin:'-40px' }}
          transition={{ duration:0.5, delay:i*0.09, ease:[0.22,1,0.36,1] }}
          style={{ padding:'clamp(28px,3.5vw,44px) clamp(20px,3vw,44px)' }}
        >
          <div className="font-display font-extrabold leading-none proof-num" style={{ fontSize:'clamp(34px,4vw,52px)', color:'#fff' }}>
            <Counter target={s.num} suffix={s.suffix} />
          </div>
          <p style={{ fontFamily:'"Inter",sans-serif', fontSize:'13px', color:'rgba(255,255,255,0.542)', marginTop:'10px', lineHeight:1.45 }}>
            {s.desc}
          </p>
        </motion.div>
      ))}
    </div>
  </section>
)
export default ProofBar
