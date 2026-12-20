import React, { useEffect } from 'react';
import { Navigate, Link, useParams } from 'react-router-dom';
import { animated } from '@react-spring/web';
import Markdown from 'react-markdown';
import hljs from 'highlight.js/lib/core';
import javascript from 'highlight.js/lib/languages/javascript';
import css from 'highlight.js/lib/languages/css';
import xml from 'highlight.js/lib/languages/xml';

import postsData from '../data/posts.json';
import styles from './Post.module.css';
import Chevron from '../assets/chevron_right.svg?react';
import type { PageProps, Post as PostData } from '../types';

const postlist: PostData[] = postsData;

const Post = ({ style, mouseEnter, mouseLeave }: PageProps) => {
  const { id: slug } = useParams<string>();

  hljs.registerLanguage('javascript', javascript);
  hljs.registerLanguage('css', css);
  hljs.registerLanguage('xml', xml);

  const currentIndex = postlist.findIndex(post => post.slug === slug);
  const post = currentIndex === -1 ? null : postlist[currentIndex];
  const fetchedPost = {
    title: post?.title ? post.title : 'No title given',
    date: post?.date ? post.date : 'No date given',
    content: post?.content ? post.content : 'No content given',
    thumbnail: post?.thumbnail ? post.thumbnail : '',
    credit: post?.credit ? post.credit : '',
  };

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth',
    });
    document.title = fetchedPost.title;
  }, [fetchedPost.title, slug]);

  if (!slug || !post) {
    return <Navigate to='/404' replace />;
  }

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
          <span className={styles.active}> / {fetchedPost.title}</span>
        </div>
        {fetchedPost.thumbnail && (
          <figure>
            <img
              src={fetchedPost.thumbnail}
              className={styles.featured_image}
              alt='thumbnail'
            />
          </figure>
        )}
        <figcaption className={styles.featured_image_credit}>
          {fetchedPost.credit}
        </figcaption>
        <div className={styles.post_content}>
          <Markdown>{fetchedPost.content}</Markdown>
        </div>
        {currentIndex !== postlist.length - 1 && (
          <div className={styles.next_post}>
            <h3 className={styles.next_post_title}>
              {postlist[currentIndex + 1].title}
            </h3>
            <Link
              onMouseEnter={mouseEnter}
              onMouseLeave={mouseLeave}
              className={styles.next}
              to={`/post/${postlist[currentIndex + 1].slug}`}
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
