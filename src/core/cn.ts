import { clsx, type ClassValue } from 'clsx';
import { createTailwindMerge } from 'tailwind-merge';
import { mergeConfig } from './merge-config';

const merge = createTailwindMerge(() => mergeConfig);

/** Merge class names. A later class replaces an earlier one that KiUI's components use, so caller classes override variants */
export const cn = (...inputs: ClassValue[]) => merge(clsx(inputs));
