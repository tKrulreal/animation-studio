import timing from '../episodes/ep001/timing.json';
import type {Caption} from '@remotion/captions';
export type Scene = (typeof timing.scenes)[number];
export const episode=timing;
export const captions: Caption[]=timing.captions;
