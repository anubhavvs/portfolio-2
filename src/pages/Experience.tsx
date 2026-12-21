import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { animated } from '@react-spring/web';
import Markdown from 'react-markdown';

import experienceData from '../data/experience.json';
import styles from './Experience.module.css';
import type { Experience as ExperienceEntry, PageProps } from '../types';

const entries: ExperienceEntry[] = experienceData;

const Experience = ({ style, mouseEnter, mouseLeave }: PageProps) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const entryRefs = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    document.title = 'Experience';

    if (typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      observed => {
        observed.forEach(entry => {
          if (entry.isIntersecting) {
            setActiveIndex(Number((entry.target as HTMLElement).dataset.index));
          }
        });
      },
      { rootMargin: '-35% 0px -45% 0px' }
    );

    entryRefs.current.forEach(entry => {
      if (entry) observer.observe(entry);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <animated.section style={style} className={styles.experience}>
      <div className={styles.header}>
        <div className={styles.breadcrumb}>
          <Link onMouseEnter={mouseEnter} onMouseLeave={mouseLeave} to='/'>
            <span className={styles.inactive}>Home</span>
          </Link>
          <span className={styles.active}> / Experience</span>
        </div>
        <h2 className={styles.title}>Experience</h2>
        <p className={styles.lead}>
          A timeline of my professional experience, newest first.
        </p>
      </div>

      <div className={styles.timeline}>
        {entries.map((entry, index) => (
          <article
            key={`${entry.company}-${entry.role}-${entry.period}`}
            ref={element => {
              entryRefs.current[index] = element;
            }}
            data-index={index}
            className={`${styles.entry} ${
              activeIndex === index ? styles.active : ''
            }`}
            aria-labelledby={`experience-role-${index}`}
          >
            <span className={styles.marker} aria-hidden='true' />
            <div className={styles.entry_header}>
              <span className={styles.period}>{entry.period}</span>
              <span className={styles.number}>
                {String(index + 1).padStart(2, '0')}
              </span>
            </div>
            <h3 id={`experience-role-${index}`} className={styles.role}>
              {entry.role}
            </h3>
            <p className={styles.company}>
              {entry.url ? (
                <a
                  href={entry.url}
                  target='_blank'
                  rel='noopener noreferrer'
                  onMouseEnter={mouseEnter}
                  onMouseLeave={mouseLeave}
                >
                  {entry.company}
                </a>
              ) : (
                entry.company
              )}
              {entry.location && (
                <span className={styles.location}> · {entry.location}</span>
              )}
            </p>
            {entry.description && (
              <div className={styles.description}>
                <Markdown>{entry.description}</Markdown>
              </div>
            )}
            {entry.tags?.length ? (
              <ul className={styles.tags} aria-label='Technologies'>
                {entry.tags.map(tag => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            ) : null}
          </article>
        ))}
      </div>
    </animated.section>
  );
};

export default Experience;
