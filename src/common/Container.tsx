import type { ReactNode } from 'react';

import styles from './style.module.css';

type ContainerProps = {
  children: ReactNode;
};

export default function Container({ children }: ContainerProps) {
  const style = styles.container;

  return (
    <div className={style}>
      <div className={styles.wrapper}>{children}</div>
    </div>
  );
}
