import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

export interface Tweet {
    id: string | null;
    text: string;
    timestamp: string;
    url: string | null;
    handle?: string;
    updatedAt?: Date;
}

export async function scrapeTwitter(handle: string, requestId?: string): Promise<Tweet[]> {
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();

    try {
        // Navigate to the user's profile
        // Note: Twitter often requires login to view profiles. 
        // We will attempt to view the public profile, but this might fail without auth.
        // For a robust solution, we would need to handle login or use cookies.
        await page.goto(`https://twitter.com/${handle}`);

        // Wait for tweets to load
        await page.waitForSelector('article[data-testid="tweet"]', { timeout: 30000 });

        // Extract tweets
        const tweets = await page.$$eval('article[data-testid="tweet"]', (articles) => {
            return articles.map(article => {
                const text = article.querySelector('div[data-testid="tweetText"]')?.innerText || '';
                const timeElement = article.querySelector('time');
                const timestamp = timeElement ? timeElement.getAttribute('datetime') : new Date().toISOString();
                // Extract ID from the tweet link
                const link = article.querySelector('a[href*="/status/"]');
                const id = link ? link.getAttribute('href').split('/status/')[1] : null;

                return {
                    id,
                    text,
                    timestamp,
                    url: link ? `https://twitter.com${link.getAttribute('href')}` : null
                };
            });
        });

        console.log(`Extracted ${tweets.length} tweets for ${handle}`);
        return tweets as Tweet[];

    } catch (error) {
        console.error(`Error scraping ${handle}:`, error);
        // Take a screenshot for debugging
        try {
            const screenshotFolder = process.env.SCREENSHOT_FOLDER || 'screenshots';

            // Ensure screenshot folder exists
            if (!fs.existsSync(screenshotFolder)) {
                fs.mkdirSync(screenshotFolder, { recursive: true });
            }

            const screenshotName = requestId
                ? `error_screenshot_${handle}_${requestId}.png`
                : `error_screenshot_${handle}.png`;
            const screenshotPath = path.join(screenshotFolder, screenshotName);

            await page.screenshot({ path: screenshotPath });
            console.log(`Screenshot saved to ${screenshotPath}`);
            console.log(`Current URL: ${page.url()}`);
        } catch (screenshotError) {
            console.error('Failed to take screenshot:', screenshotError);
        }
        return [];
    } finally {
        await browser.close();
    }
}


