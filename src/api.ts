import express, { Request, Response } from 'express';
import { Actor } from 'apify';
import { scrapeTwitter } from './scraper.js';
import { saveTweets } from './storage.js';
import { connectToDatabase } from './db.js';

const app = express();
app.use(express.json());

const port = process.env.PORT || 3000;

// Initialize Apify Actor locally if not running in container
// This might be needed to use Actor.openKeyValueStore
// However, Actor.init() is usually for the main process.
// For the API, we might just want to use the functions.
// But saveTweets uses Actor.openKeyValueStore(), which requires Apify environment.
// If we run this API as the entry point, we should call Actor.init() here too, 
// or ensure the environment is set up.
// For simplicity, let's assume we run this API and it triggers the scraping logic directly.

await Actor.init();

interface CrawlRequest {
    handles: string[];
}

app.post('/crawl', async (req: Request, res: Response) => {
    const { handles } = req.body as CrawlRequest;

    if (!handles || !Array.isArray(handles)) {
        return res.status(400).json({ error: 'Invalid handles provided. Must be an array of strings.' });
    }

    console.log(`Received crawl request for: ${handles.join(', ')}`);

    // Log the crawl request to database
    const db = await connectToDatabase();
    const crawlRequestsCollection = db.collection('crawl_requests');

    const crawlRequestLog = {
        handles,
        requestedAt: new Date(),
        status: 'started',
        ip: req.ip,
        userAgent: req.get('user-agent')
    };

    const result = await crawlRequestsCollection.insertOne(crawlRequestLog);
    const requestId = result.insertedId;

    console.log(`Crawl request logged with ID: ${requestId}`);

    // Run scraping in the background (or await it if we want to return results)
    // For an API trigger, usually we return "Job started".
    // But since we are running in the same process here for simplicity:

    // We'll wrap it in an async function to not block the response
    (async () => {
        try {
            for (const handle of handles) {
                console.log(`Processing handle: ${handle}`);
                const tweets = await scrapeTwitter(handle, requestId.toString());
                if (tweets && tweets.length > 0) {
                    await saveTweets(handle, tweets);
                }
            }
            console.log('Crawl finished');

            // Update crawl request status to completed
            await crawlRequestsCollection.updateOne(
                { _id: requestId },
                { $set: { status: 'completed', completedAt: new Date() } }
            );
        } catch (error) {
            console.error('Crawl failed:', error);

            // Update crawl request status to failed
            await crawlRequestsCollection.updateOne(
                { _id: requestId },
                { $set: { status: 'failed', failedAt: new Date(), error: String(error) } }
            );
        }
    })();

    res.json({ message: 'Crawl started', handles, requestId: requestId.toString() });
});

app.listen(port, () => {
    console.log(`API server listening on port ${port}`);
});
