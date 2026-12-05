import { BUNPOU_DETAILS_1_TO_25 } from './bunpouDetails1to25';
import { BUNPOU_DETAILS_26_TO_50 } from './bunpouDetails26to50';
import { ChapterBunpouGuide } from './types';

export const FULL_BUNPOU_GUIDE: ChapterBunpouGuide[] = [
  ...BUNPOU_DETAILS_1_TO_25,
  ...BUNPOU_DETAILS_26_TO_50,
];
