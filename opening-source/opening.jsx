import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { motion, useReducedMotion } from 'motion/react';
import { Plus, ArrowDownRight } from 'lucide-react';

const ease = [0.16, 1, 0.3, 1];
const greetings = [
  '你好！欢迎来到钟尉的作品集。',
  '很高兴见到你。往下看看精选作品吧！',
  '又见面啦！想了解钟尉，也可以打开简历。'
];

function Opening() {
  const reduced = useReducedMotion();
  const waveTimer = useRef(null);
  const greetingCount = useRef(0);
  const [greeting, setGreeting] = useState('');
  const [waving, setWaving] = useState(false);
  const [hasWave, setHasWave] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  useEffect(() => () => clearTimeout(waveTimer.current), []);
  const enter = (y, duration, delay = 0) => ({
    initial: reduced ? false : { opacity: 0, y },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduced ? 0 : duration, delay: reduced ? 0 : delay, ease }
  });

  function sayHello() {
    setGreeting(greetings[greetingCount.current % greetings.length]);
    greetingCount.current += 1;
    setWaving(true);
    clearTimeout(waveTimer.current);
    waveTimer.current = setTimeout(() => setWaving(false), 1450);
  }

  function facePointer(event) {
    if (reduced || event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    setTilt({
      x: (.5 - (event.clientY - rect.top) / rect.height) * 8,
      y: ((event.clientX - rect.left) / rect.width - .5) * 11
    });
  }

  const gesture = waving && !reduced
    ? { y: [0, -8, 0, -4, 0], rotate: [0, -2.5, 2, -1, 0] }
    : { y: 0, rotate: 0 };

  return (
    <section className="video-opening robot-opening" aria-labelledby="opening-title">
      <motion.div className="robot-stage" {...enter(14, 1.05)}>
        <motion.button type="button" className="robot-button" aria-label="和机器人打招呼" aria-describedby="robot-message"
          onClick={sayHello} onPointerMove={facePointer} onPointerLeave={() => setTilt({ x: 0, y: 0 })}
          animate={reduced ? {} : { rotateX: tilt.x, rotateY: tilt.y }}
          transition={{ type: 'spring', stiffness: 170, damping: 21 }}>
          <motion.span className={`robot-art${hasWave && waving ? ' is-waving' : ''}`}
            animate={gesture} transition={{ duration: .85, ease: 'easeInOut' }}>
            <img className="robot-portrait" src="assets/robot-idle-cutout.png" alt="灰白头盔、橙色笑眼的机器人" />
            <img className="robot-wave" src="assets/robot-wave.png" alt="" onLoad={() => setHasWave(true)} aria-hidden="true" />
          </motion.span>
        </motion.button>
        <div className="robot-response">
          <p id="robot-message" aria-live="polite" aria-atomic="true">{greeting || '点一下机器人，和它打个招呼。'}</p>
          <button type="button" onClick={sayHello} className="opening-pill robot-hello">{greeting ? '再打个招呼' : '打个招呼'}</button>
        </div>
      </motion.div>
      <motion.nav className="opening-nav" aria-label="网站导航" {...enter(-16, .8)}>
        <div className="opening-nav-left">
          <a className="opening-logo" href="#opening"><span>ZW / DESIGN</span></a>
          <details className="opening-menu">
            <summary className="opening-pill is-dark"><span className="opening-icon is-white"><Plus size={12} strokeWidth={3} /></span>菜单</summary>
            <div className="opening-menu-links">
              <a href="#top">作品集首页</a><a href="#work">作品分类</a><a href="#about">关于我</a><a href="assets/resume.pdf" target="_blank" rel="noopener">查看简历</a>
            </div>
          </details>
        </div>
        <a href="#work" className="opening-pill opening-system">浏览作品 <ArrowDownRight size={14} aria-hidden="true" /></a>
      </motion.nav>
      <motion.div className="opening-footer" {...enter(20, 1, .45)}>
        <div>
          <motion.p className="opening-subtitle" {...enter(16, .8, .55)}>钟尉 · 视觉设计作品集</motion.p>
          <motion.h1 id="opening-title" {...enter(20, .8, .7)}>Hello, I’m<br />Zhong Wei.</motion.h1>
          <motion.div className="opening-actions" {...enter(16, .8, .9)}>
            <a className="opening-pill is-dark" href="#work">浏览作品</a>
            <a className="opening-pill is-outline" href="assets/resume.pdf" target="_blank" rel="noopener">查看简历</a>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}

const mount = document.querySelector('#opening');
mount.dataset.react = 'true';
createRoot(mount).render(<Opening />);
