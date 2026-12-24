import React from 'react';
import { Link } from 'react-router-dom';
import { animated } from '@react-spring/web';

import styles from './Contact.module.css';
import { contact } from '../content/content';
import ContactForm from '../components/ContactForm';
import Social from './Social';
import { useEffect } from 'react';
import type { PageProps } from '../types';

const Contact = ({ style, mouseEnter, mouseLeave }: PageProps) => {
  useEffect(() => {
    document.title = 'Contact Me';
  }, []);

  return (
    <animated.section style={style} className={styles.contact}>
      <div
        onMouseEnter={mouseEnter}
        onMouseLeave={mouseLeave}
        className={styles.breadcrumb}
      >
        <Link to='/'>
          <span className={styles.inactive}>Home</span>
        </Link>
        <span className={styles.active}> / Contact</span>
      </div>
      <section className={styles.main}>
        <div className={styles.image}>
          <figure>
            <img src={contact.image.src} alt={contact.image.alt} />
          </figure>
        </div>
        <div className={styles.contact_content}>
          <header>
            <h2 className={styles.heading}>Have a question?</h2>
          </header>
          <p className={styles.contact_bait}>{contact.body}</p>

          <ContactForm />
          <Social mouseEnter={mouseEnter} mouseLeave={mouseLeave} />
        </div>
      </section>
    </animated.section>
  );
};

export default Contact;
