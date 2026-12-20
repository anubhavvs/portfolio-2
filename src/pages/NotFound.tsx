import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { animated } from '@react-spring/web';

import styles from './NotFound.module.css';
import Chevron from '../assets/chevron_right.svg?react';
import type { PageProps } from '../types';

const NotFound = ({ style, mouseEnter, mouseLeave }: PageProps) => {
  useEffect(() => {
    document.title = 'Page Not Found';
  }, []);

  return (
    <animated.section style={style} className={styles.not_found}>
      <div
        onMouseEnter={mouseEnter}
        onMouseLeave={mouseLeave}
        className={styles.breadcrumb}
      >
        <Link to='/'>
          <span className={styles.inactive}>Home</span>
        </Link>
        <span className={styles.active}> / 404</span>
      </div>

      <div className={styles.content}>
        <p className={styles.code}>404</p>
        <h2 className={styles.heading}>Not Found</h2>
        <p className={styles.description}>
          The page you&apos;re looking for doesn&apos;t exist, or it may have
          been moved. Let&apos;s get you back on track.
        </p>
        <div className={styles.links}>
          <Link
            onMouseEnter={mouseEnter}
            onMouseLeave={mouseLeave}
            className={styles.link}
            to='/'
          >
            Back Home <Chevron />
          </Link>
          <Link
            onMouseEnter={mouseEnter}
            onMouseLeave={mouseLeave}
            className={styles.link}
            to='/blog'
          >
            Read the Blog <Chevron />
          </Link>
        </div>
      </div>
    </animated.section>
  );
};

export default NotFound;
