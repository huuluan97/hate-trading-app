#!/usr/bin/env node

import { Command } from 'commander';
import { sendMessage, sendDirectMessage, scheduleMessage } from './slack';
import dotenv from 'dotenv';

dotenv.config();

const program = new Command();

program
  .name('slack-cli')
  .description('CLI tool to send and schedule Slack messages')
  .version('1.0.0');

program
  .command('send')
  .description('Send a message to a Slack channel or group')
  .option('-c, --channel <channel>', 'Channel ID or name (e.g., #general or C1234567890)')
  .option('-m, --message <message>', 'Message to send')
  .option('-t, --time <time>', 'Schedule time (format: HH:MM or YYYY-MM-DD HH:MM)')
  .action(async (options: any) => {
    try {
      if (!options.channel || !options.message) {
        console.error('Error: --channel and --message are required');
        process.exit(1);
      }

      if (options.time) {
        await scheduleMessage(options.channel, options.message, options.time);
      } else {
        await sendMessage(options.channel, options.message);
      }
    } catch (error: any) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('dm')
  .description('Send a direct message to a user')
  .option('-u, --user <user>', 'User ID or email')
  .option('-m, --message <message>', 'Message to send')
  .option('-t, --time <time>', 'Schedule time (format: HH:MM or YYYY-MM-DD HH:MM)')
  .action(async (options: any) => {
    try {
      if (!options.user || !options.message) {
        console.error('Error: --user and --message are required');
        process.exit(1);
      }

      if (options.time) {
        await scheduleMessage(options.user, options.message, options.time);
      } else {
        await sendDirectMessage(options.user, options.message);
      }
    } catch (error: any) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('list-channels')
  .description('List all channels')
  .action(async () => {
    try {
      const { listChannels } = await import('./slack');
      await listChannels();
    } catch (error: any) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program
  .command('list-users')
  .description('List all users')
  .action(async () => {
    try {
      const { listUsers } = await import('./slack');
      await listUsers();
    } catch (error: any) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

program.parse(process.argv);
