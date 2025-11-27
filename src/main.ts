import { Actor } from 'apify';
import { scrapeTwitter } from './scraper.js';
import { saveTweets } from './storage.js';
import { closeDatabase } from './db.js';

// Initialize the Apify Actor
await Actor.init();

// Get input of the actor (here only for demonstration purposes).
// If you'd like to have your input checked and have Apify display
// a user interface for it, add INPUT_SCHEMA.json file to your actor.
interface Input {
    handles?: string[];
}

const input = await Actor.getInput<Input>() || {};
const defaultHandles = process.env.DEFAULT_HANDLES
    ? process.env.DEFAULT_HANDLES.split(',').map(h => h.trim())
    : ['apify', 'elonmusk'];
const handles = input.handles || defaultHandles;

console.log(`Scraping tweets for handles: ${handles.join(', ')}`);

try {
    for (const handle of handles) {
        console.log(`Processing handle: ${handle}`);
        const tweets = await scrapeTwitter(handle);
        if (tweets && tweets.length > 0) {
            await saveTweets(handle, tweets);
        }
    }
} catch (error) {
    console.error('Scraping failed:', error);
}

// Exit successfully
await closeDatabase();
await Actor.exit();
