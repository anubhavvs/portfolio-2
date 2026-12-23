import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { animated } from '@react-spring/web';

import styles from './Intro.module.css';
import Chevron from '../assets/chevron_right.svg?react';
import { profile, siteSettings } from '../content/content';
import Social from './Social';
import type { PageProps } from '../types';

const Intro = ({ style, mouseEnter, mouseLeave }: PageProps) => {
  useEffect(() => {
    document.title = siteSettings.siteName;
  }, []);

  return (
    <animated.section style={style} className={styles.intro}>
      <div className={styles.image}>
        <figure>
          <img src={profile.image.src} alt={profile.image.alt} />
        </figure>
      </div>
      <div className={styles.about}>
        <p className={styles.skills}>{profile.skills.join(', ')}</p>
        <p className={styles.specialization}>{profile.specialization}</p>
        <h2 className={styles.title}>{profile.title}</h2>
        <p className={styles.desc}>{profile.bio}</p>
        <Social mouseEnter={mouseEnter} mouseLeave={mouseLeave} />
        <Link
          onMouseEnter={mouseEnter}
          onMouseLeave={mouseLeave}
          className={styles.next}
          to='/projects'
        >
          View Projects <Chevron />
        </Link>
      </div>
    </animated.section>
  );
};

export default Intro;
