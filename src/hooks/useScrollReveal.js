import { useRef } from 'react'
import { useInView } from 'framer-motion'

const useScrollReveal = ({ once = true, margin = '-10% 0px' } = {}) => {
  const ref = useRef(null)
  const isInView = useInView(ref, { once, margin })
  return { ref, isInView }
}

export default useScrollReveal
