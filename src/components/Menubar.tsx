import React from 'react';

import styles from './Navbar.module.css';
import { useSpring, animated, config } from '@react-spring/web';
import type { HoverHandlers } from '../types';

type MenubarProps = HoverHandlers & {
  open: boolean;
  toggleMenubar: () => void;
};

const Menubar = ({
  open,
  toggleMenubar,
  mouseEnter,
  mouseLeave,
}: MenubarProps) => {
  const sidebar = useSpring({
    transform: open ? `translateX(0)` : `translateX(120%)`,
    maxWidth: open ? '500px' : '0px',
    config: { ...config.gentle, duration: 750 },
  });

  return (
    <animated.div style={sidebar} className={styles.menubar}>
      <button
        onClick={toggleMenubar}
        onMouseEnter={mouseEnter}
        onMouseLeave={mouseLeave}
        className={styles.menubar_close}
      >
        Close
      </button>
      <ul>
        <li>
          <a
            className={styles.menubar_link}
            href='/'
            onMouseEnter={mouseEnter}
            onMouseLeave={mouseLeave}
          >
            Home
          </a>
        </li>
        <li>
          <a
            className={styles.menubar_link}
            href='/experience'
            onMouseEnter={mouseEnter}
            onMouseLeave={mouseLeave}
          >
            Experience
          </a>
        </li>
        <li>
          <a
            className={styles.menubar_link}
            href='/projects'
            onMouseEnter={mouseEnter}
            onMouseLeave={mouseLeave}
          >
            Work & Projects
          </a>
        </li>
        <li>
          <a
            className={styles.menubar_link}
            href='/blog'
            onMouseEnter={mouseEnter}
            onMouseLeave={mouseLeave}
          >
            Blog
          </a>
        </li>
        <li>
          <a
            className={styles.menubar_link}
            href='/contact'
            onMouseEnter={mouseEnter}
            onMouseLeave={mouseLeave}
          >
            Contact
          </a>
        </li>
      </ul>
    </animated.div>
  );
};

export default Menubar;
