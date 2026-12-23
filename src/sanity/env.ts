export interface StudioEnv {
  projectId: string;
  dataset: string;
}

export function requireStudioEnv(): StudioEnv {
  const projectId = process.env.SANITY_STUDIO_PROJECT_ID;
  const dataset = process.env.SANITY_STUDIO_DATASET;

  if (!projectId || !dataset) {
    throw new Error(
      'Missing or blank SANITY_STUDIO_PROJECT_ID and/or SANITY_STUDIO_DATASET. ' +
        'Set both environment variables before running the Studio; see .env.example for the expected values.'
    );
  }

  return { projectId, dataset };
}
