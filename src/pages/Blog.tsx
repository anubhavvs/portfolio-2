import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { animated } from '@react-spring/web';
import readingTime from 'reading-time';

import styles from './Blog.module.css';
import { posts } from '../content/content';
import { portableTextToPlainText } from '../lib/portable-text-plain';
import { formatPostDate } from '../lib/format-date';
import type { PageProps } from '../types';

const PostList = ({ style, mouseEnter, mouseLeave }: PageProps) => {
  useEffect(() => {
    document.title = 'Blog';
  }, []);

  return (
    <animated.section style={style} className={styles.posts_wrapper}>
      <div className={styles.posts}>
        <div className={styles.breadcrumb}>
          <Link onMouseEnter={mouseEnter} onMouseLeave={mouseLeave} to='/'>
            <span className={styles.inactive}>Home</span>
          </Link>
          <span className={styles.active}> / Blog</span>
        </div>
        {posts.length > 0 &&
          posts.map(post => {
            const plainText = portableTextToPlainText(post.body);
            const excerpt =
              plainText.split(/\s+/).filter(Boolean).slice(0, 20).join(' ') +
              '...';
            const time = Math.floor(readingTime(plainText).minutes);
            return (
              <div key={post.id} className={styles.post}>
                <Link
                  tabIndex={-1}
                  className={styles.card_link}
                  to={`/post/${post.slug}`}
                />
                <div>
                  <h2 className={styles.post_title}>{post.title}.</h2>
                  <p>{formatPostDate(post.date)}</p>
                </div>
                <div className={styles.post_excerpt}>
                  <p>{excerpt}</p>
                </div>
                <div className={styles.post_tags}>
                  {post.tags.map((tag, i) => {
                    return (
                      <p key={i} className={styles.post_tag}>
                        {tag}
                      </p>
                    );
                  })}
                </div>
                <div className={styles.post_details}>
                  <div>
                    <p className={styles.post_reading_time}>
                      Reading Time ~{' '}
                      {time === 1 ? `${time} min` : `${time} mins`}.
                    </p>
                  </div>

                  <div>
                    <Link
                      className={styles.post_link}
                      to={`/post/${post.slug}`}
                    >
                      Start Reading &#8594;
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
      </div>
    </animated.section>
  );
};

export default PostList;
