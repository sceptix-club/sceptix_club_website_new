const projectId = process.env.SANITY_STUDIO_PROJECT_ID?.trim()
const dataset = process.env.SANITY_STUDIO_DATASET?.trim()

if (!projectId || !dataset) {
  throw new Error('Set SANITY_STUDIO_PROJECT_ID and SANITY_STUDIO_DATASET in studio/.env.local')
}

export const api = {projectId, dataset}
