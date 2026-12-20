import React from 'react';
import { config, useTransition } from '@react-spring/web';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from 'react-router-dom';

import Intro from './Intro';
import Project from './Project';
import Contact from './Contact';
import Post from './Post';
import Blog from './Blog';
import NotFound from './NotFound';

const AnimatedRoutes = ({ mouseEnter, mouseLeave }) => {
  const location = useLocation();

  const transitions = useTransition(location, {
    keys: loc => loc.pathname.split('/')[1] || '/',
    from: {
      transform: 'translateY(200px)',
      opacity: 0,
      position: 'absolute',
    },
    enter: {
      transform: 'translateY(0px)',
      opacity: 1,
      position: 'relative',
    },
    leave: {
      transform: 'translateY(-200px)',
      opacity: 0,
      position: 'absolute',
    },
    config: { ...config.molasses, duration: 750 },
  });

  return transitions((style, loc, state) => (
    <Routes location={state?.phase === 'update' ? location : loc}>
      <Route
        path='/'
        element={
          <Intro
            style={style}
            mouseEnter={mouseEnter}
            mouseLeave={mouseLeave}
          />
        }
      />
      <Route
        path='/projects'
        element={
          <Project
            style={style}
            mouseEnter={mouseEnter}
            mouseLeave={mouseLeave}
          />
        }
      />
      <Route
        path='/contact'
        element={
          <Contact
            style={style}
            mouseEnter={mouseEnter}
            mouseLeave={mouseLeave}
          />
        }
      />
      <Route
        path='/blog'
        element={
          <Blog style={style} mouseEnter={mouseEnter} mouseLeave={mouseLeave} />
        }
      />
      <Route
        path='/post/:id'
        element={
          <Post style={style} mouseEnter={mouseEnter} mouseLeave={mouseLeave} />
        }
      />
      <Route
        path='*'
        element={
          <NotFound
            style={style}
            mouseEnter={mouseEnter}
            mouseLeave={mouseLeave}
          />
        }
      />
    </Routes>
  ));
};

const Main = ({ mouseEnter, mouseLeave }) => {
  return (
    <main>
      <Router>
        <AnimatedRoutes mouseEnter={mouseEnter} mouseLeave={mouseLeave} />
      </Router>
    </main>
  );
};

export default Main;
