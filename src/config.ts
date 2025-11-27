import dotenv from 'dotenv';

dotenv.config();

export const config = {
    // General
    SCREENSHOT_FOLDER: process.env.SCREENSHOT_FOLDER || 'screenshots',
    DEFAULT_HANDLES: process.env.DEFAULT_HANDLES ? process.env.DEFAULT_HANDLES.split(',').map(h => h.trim()) : ['apify', 'elonmusk'],

    // Rate Limiting / Delays
    ENABLE_DELAYS: process.env.ENABLE_DELAYS === 'true',

    // Delays in milliseconds
    DELAY_NAVIGATION_MIN: parseInt(process.env.DELAY_NAVIGATION_MIN || '1000'),
    DELAY_NAVIGATION_MAX: parseInt(process.env.DELAY_NAVIGATION_MAX || '3000'),

    DELAY_INTERACTION_MIN: parseInt(process.env.DELAY_INTERACTION_MIN || '2000'),
    DELAY_INTERACTION_MAX: parseInt(process.env.DELAY_INTERACTION_MAX || '5000'),

    DELAY_CLICK_MIN: parseInt(process.env.DELAY_CLICK_MIN || '500'),
    DELAY_CLICK_MAX: parseInt(process.env.DELAY_CLICK_MAX || '1500'),

    DELAY_EXTRACTION_MIN: parseInt(process.env.DELAY_EXTRACTION_MIN || '1000'),
    DELAY_EXTRACTION_MAX: parseInt(process.env.DELAY_EXTRACTION_MAX || '2000'),

    DELAY_BETWEEN_HANDLES_MIN: parseInt(process.env.DELAY_BETWEEN_HANDLES_MIN || '5000'),
    DELAY_BETWEEN_HANDLES_MAX: parseInt(process.env.DELAY_BETWEEN_HANDLES_MAX || '10000'),
};

// Helper to get a random delay within configured range
export const getRandomDelay = (min: number, max: number): number => {
    if (!config.ENABLE_DELAYS) return 0;
    return Math.floor(Math.random() * (max - min + 1) + min);
};

export const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const randomDelay = async (min: number, max: number) => {
    const ms = getRandomDelay(min, max);
    if (ms > 0) {
        await sleep(ms);
    }
};
