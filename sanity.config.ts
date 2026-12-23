import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { requireStudioEnv } from './src/sanity/env';
import { schemaTypes } from './src/sanity/schemaTypes';
import { structure } from './src/sanity/structure';

const { projectId, dataset } = requireStudioEnv();

export default defineConfig({
  name: 'portfolio',
  title: 'Portfolio Studio',
  projectId,
  dataset,
  plugins: [structureTool({ structure })],
  schema: { types: schemaTypes },
});
