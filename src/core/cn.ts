import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Merge class names; later Tailwind classes win conflicts, so caller classes override variants */
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
