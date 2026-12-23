import type { ComponentProps } from 'react';
import { animated } from '@react-spring/web';

export type {
  Contact,
  ContentImage,
  Experience,
  NavigationPath,
  Post,
  PostBodyBlock,
  PostBodyCodeBlock,
  PostBodyImageBlock,
  Profile,
  Project,
  SiteContent,
  SiteSettings,
} from './content/schema';

export type Theme = 'day' | 'night';

export type HoverHandlers = {
  mouseEnter: () => void;
  mouseLeave: () => void;
};

export type AnimatedPageStyle = NonNullable<
  ComponentProps<typeof animated.div>['style']
>;

export type PageProps = HoverHandlers & { style: AnimatedPageStyle };
