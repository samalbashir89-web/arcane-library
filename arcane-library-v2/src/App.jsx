import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import HallOfWorlds from './components/HallOfWorlds';
import MythologyWing from './components/MythologyWing';
import CollectionView from './components/CollectionView';
import './index.css';

const FADE = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.6 } },
  exit:    { opacity: 0, transition: { duration: 0.4 } },
};

export default function App() {
  const [screen, setScreen] = useState('hall');   // 'hall' | 'mythology' | 'collection'
  const [selectedWorld, setSelectedWorld] = useState(null);

  function enterMythology() { setScreen('mythology'); }
  function enterCollection(world) { setSelectedWorld(world); setScreen('collection'); }
  function backToHall()      { setScreen('hall'); }
  function backToMythology() { setScreen('mythology'); }

  return (
    <AnimatePresence mode="wait">
      {screen === 'hall' && (
        <motion.div key="hall" {...FADE} style={{ width:'100vw', height:'100vh' }}>
          <HallOfWorlds onEnterMythology={enterMythology} />
        </motion.div>
      )}
      {screen === 'mythology' && (
        <motion.div key="myth" {...FADE} style={{ width:'100vw', height:'100vh' }}>
          <MythologyWing onBack={backToHall} onOpenWorld={enterCollection} />
        </motion.div>
      )}
      {screen === 'collection' && (
        <motion.div key="coll" {...FADE} style={{ width:'100vw', height:'100vh' }}>
          <CollectionView world={selectedWorld} onBack={backToMythology} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
