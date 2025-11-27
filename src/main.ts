import { Actor } from 'apify';
import { scrapeTwitter } from './scraper.js';
import { saveTweets } from './storage.js';
import { closeDatabase } from './db.js';
import { config, randomDelay, getRandomDelay } from './config.js';

// Initialize the Apify Actor
await Actor.init();

// Get input of the actor (here only for demonstration purposes).
// If you'd like to have your input checked and have Apify display
// a user interface for it, add INPUT_SCHEMA.json file to your actor.
interface Input {
    handles?: string[];
}

const input = await Actor.getInput<Input>() || {};
const handles = input.handles || config.DEFAULT_HANDLES;

console.log(`Scraping tweets for handles: ${handles.join(', ')}`);

try {
    for (const handle of handles) {
        console.log(`Processing handle: ${handle}`);
        const tweets = await scrapeTwitter(handle);
        if (tweets && tweets.length > 0) {
            await saveTweets(handle, tweets);
        }

        // Random delay between handles to avoid rate limiting
        if (handles.indexOf(handle) < handles.length - 1) {
            const waitTime = getRandomDelay(config.DELAY_BETWEEN_HANDLES_MIN, config.DELAY_BETWEEN_HANDLES_MAX);
            if (waitTime > 0) {
                console.log(`Waiting ${waitTime}ms before next handle...`);
                await randomDelay(config.DELAY_BETWEEN_HANDLES_MIN, config.DELAY_BETWEEN_HANDLES_MAX);
            }
        }
    }
} catch (error) {
    console.error('Scraping failed:', error);
}

// Exit successfully
await closeDatabase();
await Actor.exit();
