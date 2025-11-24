'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface Snowflake {
  id: number;
  left: string;
  animationDuration: string;
  fontSize: string;
  opacity: number;
}

export default function Snowfall() {
  const [snowflakes, setSnowflakes] = useState<Snowflake[]>([]);

  useEffect(() => {
    const flakes: Snowflake[] = [];
    for (let i = 0; i < 50; i++) {
      flakes.push({
        id: i,
        left: `${Math.random() * 100}%`,
        animationDuration: `${Math.random() * 10 + 10}s`,
        fontSize: `${Math.random() * 10 + 10}px`,
        opacity: Math.random() * 0.6 + 0.3,
      });
    }
    setSnowflakes(flakes);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {snowflakes.map((flake) => (
        <motion.div
          key={flake.id}
          className="absolute text-white"
          style={{
            left: flake.left,
            top: '-20px',
            fontSize: flake.fontSize,
            opacity: flake.opacity,
          }}
          animate={{
            y: ['0vh', '100vh'],
            rotate: [0, 360],
          }}
          transition={{
            duration: parseFloat(flake.animationDuration),
            repeat: Infinity,
            ease: 'linear',
            delay: Math.random() * 5,
          }}
        >
          ❄
        </motion.div>
      ))}
    </div>
  );
}
