# Twitter Bot

A Twitter scraper built with Apify and Playwright that ingests tweets incrementally (avoiding duplicates), stores them in MongoDB, and exposes an API to trigger crawling.

## Features

- ✅ **Incremental Scraping**: Automatically avoids duplicate tweets using MongoDB upsert
- ✅ **API Endpoint**: Trigger crawling via REST API
- ✅ **Request Tracking**: All crawl requests are logged to MongoDB with status tracking
- ✅ **Error Handling**: Screenshots saved on errors with request ID for debugging
- ✅ **TypeScript**: Fully typed codebase
- ✅ **Configurable**: Environment-based configuration
- ✅ **Docker Ready**: Dockerfile included for Apify deployment

## Prerequisites

- Node.js >= 18.0.0
- MongoDB (local or remote)
- npm or yarn

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd twitter-bot
```

2. Install dependencies:
```bash
npm install
```

3. Install Playwright browsers:
```bash
npx playwright install
```

4. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

## Configuration

Create a `.env` file in the project root with the following variables:

```env
# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB_NAME=twitter_bot

# Server Configuration
PORT=3000

# Screenshot Storage
SCREENSHOT_FOLDER=screenshots

# Default Handles (comma-separated)
DEFAULT_HANDLES=apify,elonmusk
```

## Usage

### Rate Limiting Configuration

To simulate human behavior and avoid blocking, you can configure random delays between actions.

| Variable | Default (ms) | Description |
|----------|--------------|-------------|
| `ENABLE_DELAYS` | `true` | Enable/disable all delays |
| `DELAY_NAVIGATION_MIN` | `1000` | Min delay before navigating to profile |
| `DELAY_NAVIGATION_MAX` | `3000` | Max delay before navigating to profile |
| `DELAY_INTERACTION_MIN` | `2000` | Min delay before interacting with page |
| `DELAY_INTERACTION_MAX` | `5000` | Max delay before interacting with page |
| `DELAY_CLICK_MIN` | `500` | Min delay between clicks |
| `DELAY_CLICK_MAX` | `1500` | Max delay between clicks |
| `DELAY_EXTRACTION_MIN` | `1000` | Min delay before extracting tweets |
| `DELAY_EXTRACTION_MAX` | `2000` | Max delay before extracting tweets |
| `DELAY_BETWEEN_HANDLES_MIN` | `5000` | Min delay between processing handles |
| `DELAY_BETWEEN_HANDLES_MAX` | `10000` | Max delay between processing handles |

### Running the Scraper

```bash
npm start
```

This will scrape tweets from the configured default handles and store them in MongoDB.

### Running the API Server

```bash
npm run api
```

The API server will start on `http://localhost:3000` (or the configured PORT).

### API Endpoints

#### POST /crawl

Trigger a crawl for specific Twitter handles.

**Request:**
```bash
curl -X POST http://localhost:3000/crawl \
  -H "Content-Type: application/json" \
  -d '{"handles": ["username1", "username2"]}'
```

**Response:**
```json
{
  "message": "Crawl started",
  "handles": ["username1", "username2"],
  "requestId": "674678a1b2c3d4e5f6789012"
}
```

## MongoDB Collections

### tweets

Stores scraped tweets with automatic deduplication.

```javascript
{
  id: "1234567890",           // Tweet ID
  text: "Tweet content...",   // Tweet text
  timestamp: "2025-11-27...", // Tweet timestamp
  url: "https://twitter...",  // Tweet URL
  handle: "username",         // Twitter handle
  updatedAt: ISODate("...")   // Last update time
}
```

### crawl_requests

Logs all crawl requests for tracking and debugging.

```javascript
{
  _id: ObjectId("..."),
  handles: ["user1", "user2"],  // Requested handles
  requestedAt: ISODate("..."),  // Request timestamp
  status: "completed",          // started | completed | failed
  ip: "::1",                    // Client IP
  userAgent: "curl/...",        // Client user agent
  completedAt: ISODate("..."),  // Completion timestamp
  error: "..."                  // Error message (if failed)
}
```

## Development

### Build

```bash
npm run build
```

Compiles TypeScript to JavaScript in the `dist/` directory.

### Project Structure

```
twitter-bot/
├── src/
│   ├── main.ts       # Main scraper entry point
│   ├── api.ts        # Express API server
│   ├── scraper.ts    # Playwright scraping logic
│   ├── storage.ts    # MongoDB storage operations
│   └── db.ts         # MongoDB connection
├── screenshots/      # Error screenshots
├── dist/            # Compiled JavaScript
├── Dockerfile       # Docker configuration
├── tsconfig.json    # TypeScript configuration
└── package.json     # Dependencies
```

## Deployment

### Docker

Build the Docker image:
```bash
docker build -t twitter-bot .
```

Run the container:
```bash
docker run -e MONGODB_URI=<your-mongodb-uri> twitter-bot
```

### Apify

1. Push the code to Apify
2. Configure environment variables in Apify console
3. Run the actor

## Error Handling

When scraping fails, screenshots are automatically saved to the configured screenshot folder with the format:

```
screenshots/error_screenshot_{handle}_{requestId}.png
```

This allows you to track which request caused the error and debug the issue.

## Limitations

- Twitter may require authentication for some profiles
- Rate limiting may apply
- Public profiles only (without authentication)

## Future Enhancements

- [ ] Twitter API integration
- [ ] Authentication support
- [ ] Rate limiting
- [ ] Webhook notifications
- [ ] Dashboard UI

## License

MIT
