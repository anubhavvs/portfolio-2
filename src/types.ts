import type { ComponentProps } from 'react';
import { animated } from '@react-spring/web';

export type Theme = 'day' | 'night';

export type Post = {
  id: number;
  title: string;
  author: string;
  date: string;
  time: string;
  thumbnail?: string;
  content: string;
  slug: string;
  tags: string[] | null;
  credit?: string;
};

export type Project = {
  key: number;
  name: string;
  image: string;
  description: string;
  link: string;
  type?: string;
};

export type Experience = {
  role: string;
  company: string;
  period: string;
  location?: string;
  url?: string;
  description?: string;
  tags?: string[];
};

export type HoverHandlers = {
  mouseEnter: () => void;
  mouseLeave: () => void;
};

export type AnimatedPageStyle = NonNullable<
  ComponentProps<typeof animated.div>['style']
>;

export type PageProps = HoverHandlers & { style: AnimatedPageStyle };
