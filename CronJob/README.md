# Coffee Buddies Cron Job

This script triggers batch recommendation processing for all active Coffee Buddy users.

## Environment Variables

Create a `.env` file in this directory with the following variables:

```env
# Required: Backend API URL
API_URL=http://localhost:3000

# Required: API key for cron authentication (must match backend CRON_API_KEY)
CRON_API_KEY=your-secure-api-key

# Optional: Interval in hours between runs (default: 24)
CRON_INTERVAL_HOURS=24
```

## Installation

```bash
npm install
```

## Usage

### Run Once

Executes recommendations immediately and exits:

```bash
node cron-recommendations.js
```

### Run in Background (Daemon Mode)

Runs immediately, then repeats every `CRON_INTERVAL_HOURS`:

```bash
node cron-recommendations.js --background
```
