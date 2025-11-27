import { connectToDatabase } from './db.js';
import { Tweet } from './scraper.js';

export async function saveTweets(handle: string, tweets: Tweet[]): Promise<void> {
    const db = await connectToDatabase();
    const collection = db.collection('tweets');

    let newCount = 0;

    for (const tweet of tweets) {
        if (!tweet.id) continue;

        // Upsert the tweet based on its ID
        // This ensures we don't create duplicates if the tweet already exists
        const result = await collection.updateOne(
            { id: tweet.id },
            { $set: { ...tweet, handle, updatedAt: new Date() } },
            { upsert: true }
        );

        if (result.upsertedCount > 0) {
            newCount++;
        }
    }

    if (newCount > 0) {
        console.log(`Saved ${newCount} new tweets for ${handle} to MongoDB`);
    } else {
        console.log(`No new tweets for ${handle} (all duplicates)`);
    }
}
