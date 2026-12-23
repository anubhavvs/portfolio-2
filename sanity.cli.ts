import { defineCliConfig } from 'sanity/cli';
import { requireStudioEnv } from './src/sanity/env';

const { projectId, dataset } = requireStudioEnv();

export default defineCliConfig({
  api: { projectId, dataset },
});
