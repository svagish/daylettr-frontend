import { MotionConfig } from "framer-motion";
import { Home } from "./pages/Home";

function App() {
  // reducedMotion="user" → every framer-motion animation in the app
  // degrades to instant (or opacity-only) when the OS prefers reduced motion.
  return (
    <MotionConfig reducedMotion="user">
      <Home />
    </MotionConfig>
  )
}

export default App;
