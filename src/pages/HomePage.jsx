import Hero               from '@components/sections/Hero'
import ToolsSection       from '@components/sections/ToolsSection'
import ProofBar           from '@components/sections/ProofBar'
import WorkSection        from '@components/sections/WorkSection'
import ProcessSection     from '@components/sections/ProcessSection'
import TestimonialsSection from '@components/sections/TestimonialsSection'
import AboutSection       from '@components/sections/AboutSection'
import CTASection         from '@components/sections/CTASection'

const HomePage = () => (
  <main>
    <Hero />
    <ToolsSection />
    <ProofBar />
    <WorkSection />
    <ProcessSection />
    <TestimonialsSection />
    <AboutSection />
    <CTASection />
  </main>
)

export default HomePage
