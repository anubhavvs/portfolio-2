import React from 'react';
import { Linkedin, GitHub } from 'react-feather';

import styles from './Social.module.css';
import { siteSettings } from '../content/content';
import type { HoverHandlers } from '../types';

const icons = {
  github: <GitHub />,
  linkedin: <Linkedin />,
} as const;

const Social = ({ mouseEnter, mouseLeave }: HoverHandlers) => {
  return (
    <div className={styles.social_links}>
      {siteSettings.socials.map(social => (
        <a
          key={social.platform}
          onMouseEnter={mouseEnter}
          onMouseLeave={mouseLeave}
          href={social.url}
          target='_blank'
          rel='noopener noreferrer'
          aria-label={social.label}
        >
          {icons[social.platform]}
        </a>
      ))}
    </div>
  );
};

export default Social;
