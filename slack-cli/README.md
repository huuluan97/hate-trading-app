# Slack Message Scheduler CLI

CLI tool to send and schedule messages to Slack channels, groups, and direct messages.

## Setup

### 1. Install Dependencies

```bash
cd slack-cli
npm install
```

### 2. Get Slack Bot Token

1. Go to https://api.slack.com/apps
2. Create a new app or select existing app
3. Navigate to "OAuth & Permissions"
4. Add these scopes:
   - `chat:write`
   - `channels:read`
   - `groups:read`
   - `users:read`
   - `users:read.email`
   - `im:write`
5. Install app to workspace
6. Copy the "Bot User OAuth Token" (starts with `xoxb-`)

### 3. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and add your token:
```
SLACK_BOT_TOKEN=xoxb-your-token-here
```

### 4. Build the Project

```bash
npm run build
```

## Usage

### Send Message to Channel

```bash
npm run dev send -c "#general" -m "Hello World"
npm run dev send -c "C1234567890" -m "Hello with channel ID"
```

### Send Direct Message

```bash
npm run dev dm -u "user@example.com" -m "Hello user"
npm run dev dm -u "U1234567890" -m "Hello with user ID"
```

### Schedule Message

Schedule for specific time today (or tomorrow if time passed):
```bash
npm run dev send -c "#general" -m "Scheduled message" -t "15:30"
```

Schedule for specific date and time:
```bash
npm run dev send -c "#general" -m "Future message" -t "2025-10-20 09:00"
```

Schedule direct message:
```bash
npm run dev dm -u "user@example.com" -m "Scheduled DM" -t "14:00"
```

### List Channels

```bash
npm run dev list-channels
```

### List Users

```bash
npm run dev list-users
```

## Production Usage

After building, you can use it directly:

```bash
node dist/index.js send -c "#general" -m "Production message"
```

Or install globally:

```bash
npm link
slack-cli send -c "#general" -m "Hello"
```

## Examples

```bash
npm run dev send -c "#random" -m "Meeting at 3 PM"

npm run dev send -c "#team" -m "Deployment starting" -t "18:00"

npm run dev dm -u "john@company.com" -m "Please review the PR"

npm run dev dm -u "john@company.com" -m "Reminder: Standup" -t "2025-10-16 09:00"
```

## Time Formats

- `HH:MM` - Schedule for today at specified time (or tomorrow if time passed)
- `YYYY-MM-DD HH:MM` - Schedule for specific date and time

## Notes

- Scheduled messages run in foreground. Press Ctrl+C to cancel.
- Bot must be invited to private channels before sending messages.
- User emails work for direct messages if bot has `users:read.email` scope.
