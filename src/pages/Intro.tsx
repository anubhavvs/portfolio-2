import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { animated } from '@react-spring/web';

import styles from './Intro.module.css';
import Chevron from '../assets/chevron_right.svg?react';
import Social from './Social';
import type { PageProps } from '../types';

const Intro = ({ style, mouseEnter, mouseLeave }: PageProps) => {
  useEffect(() => {
    document.title = 'Anubhav Saha';
  }, []);

  return (
    <animated.section style={style} className={styles.intro}>
      <div className={styles.image}>
        <figure>
          <img src='/picture/me.jpg' alt='Anubhav Saha' />
        </figure>
      </div>
      <div className={styles.about}>
        <p className={styles.skills}>
          react, node, express, redux, react native, typescript, python
        </p>
        <p className={styles.specialization}>Mobile and Web</p>
        <h2 className={styles.title}>Software Engineer</h2>
        <p className={styles.desc}>
          Hello! I'm Anubhav Saha, a Frontend Developer for Web and Mobile. I
          love creating beautiful and intuitive interfaces for users. I have
          recently completed my Master of Science degree in Web Engineering from
          Technische Universität Chemnitz, Germany and I am currently working as
          an Associate Software Engineer at Webfleet. Apart from Web
          Technologies I have explored Machine Learning and Data Science. Other
          than these I love to play video games.
        </p>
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
