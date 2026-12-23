import React, { useEffect } from 'react';

import Day from '../assets/day.svg?react';
import Night from '../assets/night.svg?react';

import styles from './Navbar.module.css';
import useStickyState from '../hooks/use-sticky';
import { siteSettings } from '../content/content';
import type { HoverHandlers, Theme } from '../types';

type NavbarProps = HoverHandlers & {
  toggleMenubar: () => void;
};

const Navbar = ({ toggleMenubar, mouseEnter, mouseLeave }: NavbarProps) => {
  const [mode, setMode] = useStickyState<Theme | null>(null, 'night');

  const nightMode = () => {
    setMode('night');
  };

  const dayMode = () => {
    setMode('day');
  };

  useEffect(() => {
    if (
      window.matchMedia('(prefers-color-scheme)').media !== 'not all' &&
      mode === null
    ) {
      setMode('night');
    }
  }, [mode, setMode]);

  useEffect(() => {
    document.documentElement.dataset.theme = mode === 'day' ? 'day' : 'night';
  }, [mode]);

  return (
    <nav className={styles.nav}>
      <div
        onMouseEnter={mouseEnter}
        onMouseLeave={mouseLeave}
        className={styles.logo}
      >
        {mode === 'day' ? (
          <div tabIndex={0} onClick={nightMode} className={styles.mode}>
            <Day className={styles.first} />
          </div>
        ) : (
          <div tabIndex={0} onClick={dayMode} className={styles.mode}>
            <Night className={styles.second} />
          </div>
        )}
        <a href='/'>
          <h1 className={styles.logo_text}>{siteSettings.siteName}</h1>
        </a>
      </div>
      <div className={styles.button_wrapper}>
        <button
          onMouseEnter={mouseEnter}
          onMouseLeave={mouseLeave}
          onClick={toggleMenubar}
          className={styles.menu_button}
        >
          Menu
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
