import { PortableText, type PortableTextComponents } from '@portabletext/react';
import type {
  PostBodyBlock,
  PostBodyCodeBlock,
  PostBodyImageBlock,
} from '../content/schema';

type PortableTextValue = PostBodyBlock[];

const components: PortableTextComponents = {
  types: {
    codeBlock: ({ value }: { value: PostBodyCodeBlock }) => {
      const code = typeof value.code === 'string' ? value.code : '';
      const language =
        typeof value.language === 'string' ? value.language : undefined;
      return language === undefined ? (
        <pre>
          <code>{code}</code>
        </pre>
      ) : (
        <pre>
          <code data-language={language}>{code}</code>
        </pre>
      );
    },
    image: ({ value }: { value: PostBodyImageBlock }) => {
      const url = typeof value.url === 'string' ? value.url : '';
      const alt = typeof value.alt === 'string' ? value.alt : '';
      return url === '' ? null : <img src={url} alt={alt} />;
    },
  },
  block: {
    h2: ({ children }) => <h2>{children}</h2>,
    h3: ({ children }) => <h3>{children}</h3>,
    h4: ({ children }) => <h4>{children}</h4>,
  },
  marks: {
    link: ({ value, children }) => {
      const href = typeof value.href === 'string' ? value.href : undefined;
      return <a href={href}>{children}</a>;
    },
  },
};

export const PortableTextContent = ({
  value,
}: {
  value: PortableTextValue;
}) => (
  <PortableText
    value={value}
    components={components}
    onMissingComponent={false}
  />
);
