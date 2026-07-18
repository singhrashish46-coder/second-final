import { motion } from 'framer-motion'
import SectionHead from '@components/common/SectionHead'
import { TESTIMONIALS } from '@constants'

const TestimonialsSection = () => (
  <section id="words" style={{ padding: 'clamp(64px,9vw,108px) 0', background: '#000', position:'relative', overflow:'hidden' }}>
    <div style={{ maxWidth:'var(--maxw)', margin:'0 auto', padding:'0 clamp(16px,4vw,32px)' }}>
      <SectionHead title="What clients say" subtitle="Real results, real feedback." />

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))', gap:'20px' }}>
        {TESTIMONIALS.map((t, i) => (
          <motion.div
            key={i}
            initial={{ opacity:0, y:32 }}
            whileInView={{ opacity:1, y:0 }}
            viewport={{ once:true }}
            transition={{ duration:0.55, delay:i*0.12, ease:[0.22,1,0.36,1] }}
            style={{
              borderRadius:'20px', padding:'clamp(24px,3vw,32px)',
              background:'rgba(255,255,255,0.068)',
              border:'1px solid rgba(255,255,255,0.12)',
              position:'relative', overflow:'hidden',
              transition:'border-color 0.25s, background 0.25s, transform 0.25s',
              cursor:'default',
            }}
            whileHover={{
              y: -3,
              borderColor: 'rgba(255,212,0,0.22)',
              background: 'rgba(255,255,255,0.088)',
              transition: { duration: 0.25, ease: 'easeOut' },
            }}
          >
            {/* Watermark */}
            <div aria-hidden="true" style={{ position:'absolute', top:'-14px', right:'16px', fontFamily:'Georgia,serif', fontSize:'120px', color:'rgba(255,212,0,0.06)', lineHeight:1, pointerEvents:'none', userSelect:'none' }}>"</div>

            {/* Stars */}
            <div style={{ color:'#FFD400', letterSpacing:'2px', marginBottom:'16px', fontSize:'12px' }}>
              {'★'.repeat(t.stars)}
            </div>

            <p style={{ fontFamily:'"Inter",sans-serif', fontSize:'15.5px', lineHeight:1.72, color:'rgba(255,255,255,0.75)', marginBottom:'24px', position:'relative' }}>
              "{t.quote}"
            </p>

            <div style={{ display:'flex', alignItems:'center', gap:'12px' }}>
              <div style={{ width:'38px', height:'38px', borderRadius:'50%', flexShrink:0, background:'linear-gradient(135deg,#FFD400 0%,#6a5100 100%)', border:'1.5px solid rgba(255,212,0,0.2)' }} />
              <div>
                <div style={{ fontFamily:'"Syne",sans-serif', fontWeight:700, fontSize:'14.5px', color:'#fff' }}>{t.name}</div>
                <div style={{ fontFamily:'"Space Mono",monospace', fontSize:'10px', color:'rgba(255,255,255,0.452)', letterSpacing:'0.04em', marginTop:'2px' }}>{t.role}</div>
              </div>
            </div>

            {/* Bottom accent */}
            <motion.div
              initial={{ scaleX:0 }}
              whileInView={{ scaleX:1 }}
              viewport={{ once:true }}
              transition={{ duration:0.65, delay:i*0.12+0.25 }}
              style={{ position:'absolute', bottom:0, left:0, right:0, height:'1.5px', background:'linear-gradient(90deg,transparent,rgba(255,212,0,0.45),transparent)', transformOrigin:'left' }}
            />
          </motion.div>
        ))}
      </div>
    </div>
  </section>
)

export default TestimonialsSection
