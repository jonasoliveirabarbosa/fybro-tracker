/**
 * The six Symptoms every install starts with. Their IDs are the same on every phone, so that
 * Backups from two phones agree on them. Never change an ID or the direction of a Rating.
 */
export const BUILT_IN_SYMPTOMS = [
  { id: '1bd9ab01-b5ca-47c1-9672-71504a64f13f', key: 'pain', higherIsBetter: false, sortOrder: 0 },
  {
    id: 'e2f74f95-50de-4ecf-8f9b-d78645c84c61',
    key: 'fatigue',
    higherIsBetter: false,
    sortOrder: 1,
  },
  {
    id: '17798390-4dcc-40a8-a0ba-119fb89bf3a5',
    key: 'sleep_quality',
    higherIsBetter: true,
    sortOrder: 2,
  },
  {
    id: 'bfcff3b3-865b-4e67-9533-2aea14bf5eb5',
    key: 'fibro_fog',
    higherIsBetter: false,
    sortOrder: 3,
  },
  {
    id: '28d34eb7-01ac-4b5f-9f5c-6b5e19844bc5',
    key: 'stiffness',
    higherIsBetter: false,
    sortOrder: 4,
  },
  { id: '4b331e35-9e4e-424f-bdda-2eab28a804a9', key: 'mood', higherIsBetter: true, sortOrder: 5 },
] as const;

export type BuiltInSymptomKey = (typeof BUILT_IN_SYMPTOMS)[number]['key'];
