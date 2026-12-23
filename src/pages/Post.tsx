import React, { useEffect } from 'react';
import { Navigate, Link, useParams } from 'react-router-dom';
import { animated } from '@react-spring/web';

import styles from './Post.module.css';
import Chevron from '../assets/chevron_right.svg?react';
import { PortableTextContent } from '../lib/portable-text';
import { posts } from '../content/content';
import type { PageProps } from '../types';

const Post = ({ style, mouseEnter, mouseLeave }: PageProps) => {
  const { id: slug } = useParams<string>();

  const currentIndex = posts.findIndex(post => post.slug === slug);
  const post = currentIndex === -1 ? null : posts[currentIndex];

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth',
    });
    document.title = post?.title ?? 'Not Found';
  }, [post?.title, slug]);

  if (!slug || !post) {
    return <Navigate to='/404' replace />;
  }

  const nextPost =
    currentIndex < posts.length - 1 ? posts[currentIndex + 1] : null;

  return (
    <animated.div style={style} className={styles.post_wrapper}>
      <div className={styles.post}>
        <div className={styles.breadcrumb}>
          <Link onMouseEnter={mouseEnter} onMouseLeave={mouseLeave} to='/'>
            <span className={styles.inactive}>Home</span>
          </Link>
          <Link onMouseEnter={mouseEnter} onMouseLeave={mouseLeave} to='/blog'>
            <span className={styles.inactive}> / Blog</span>
          </Link>
          <span className={styles.active}> / {post.title}</span>
        </div>
        {post.thumbnail && (
          <figure>
            <img
              src={post.thumbnail.src}
              className={styles.featured_image}
              alt={post.thumbnail.alt}
            />
          </figure>
        )}
        <figcaption className={styles.featured_image_credit}>
          {post.credit ?? ''}
        </figcaption>
        <div className={styles.post_content}>
          <PortableTextContent value={post.body} />
        </div>
        {nextPost && (
          <div className={styles.next_post}>
            <h3 className={styles.next_post_title}>{nextPost.title}</h3>
            <Link
              onMouseEnter={mouseEnter}
              onMouseLeave={mouseLeave}
              className={styles.next}
              to={`/post/${nextPost.slug}`}
            >
              Read Next <Chevron />
            </Link>
          </div>
        )}
      </div>
    </animated.div>
  );
};

export default Post;
