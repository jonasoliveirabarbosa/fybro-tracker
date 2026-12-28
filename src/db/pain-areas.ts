/** The 19 body regions of the Widespread Pain Index. Fixed by the WPI, so not a database table. */
export const PAIN_AREAS = [
  'neck',
  'jaw_left',
  'jaw_right',
  'shoulder_girdle_left',
  'shoulder_girdle_right',
  'upper_arm_left',
  'upper_arm_right',
  'lower_arm_left',
  'lower_arm_right',
  'chest',
  'abdomen',
  'upper_back',
  'lower_back',
  'hip_left',
  'hip_right',
  'upper_leg_left',
  'upper_leg_right',
  'lower_leg_left',
  'lower_leg_right',
] as const;

export type PainArea = (typeof PAIN_AREAS)[number];
