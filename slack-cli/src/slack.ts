import { WebClient } from '@slack/web-api';
import cron from 'node-cron';

const token = process.env.SLACK_BOT_TOKEN;

if (!token) {
  console.error('Error: SLACK_BOT_TOKEN environment variable is not set');
  console.error('Please create a .env file with your Slack bot token');
  process.exit(1);
}

const client = new WebClient(token);

export async function sendMessage(channel: string, text: string): Promise<any> {
  try {
    let channelId = channel;
    
    if (channel.startsWith('#')) {
      channelId = channel.substring(1);
    }

    const result = await client.chat.postMessage({
      channel: channelId,
      text: text,
    });

    console.log('✅ Message sent successfully!');
    console.log(`Channel: ${channel}`);
    console.log(`Message: ${text}`);
    console.log(`Timestamp: ${result.ts}`);
    
    return result;
  } catch (error: any) {
    throw new Error(`Failed to send message: ${error.message}`);
  }
}

export async function sendDirectMessage(user: string, text: string): Promise<any> {
  try {
    let userId = user;
    
    if (user.includes('@')) {
      const userInfo = await client.users.lookupByEmail({ email: user });
      userId = userInfo.user?.id as string;
    }

    const conversation = await client.conversations.open({
      users: userId,
    });

    const result = await client.chat.postMessage({
      channel: conversation.channel?.id as string,
      text: text,
    });

    console.log('✅ Direct message sent successfully!');
    console.log(`User: ${user}`);
    console.log(`Message: ${text}`);
    console.log(`Timestamp: ${result.ts}`);
    
    return result;
  } catch (error: any) {
    throw new Error(`Failed to send direct message: ${error.message}`);
  }
}

export async function scheduleMessage(channel: string, text: string, time: string): Promise<any> {
  try {
    const scheduleTime = parseScheduleTime(time);
    const cronExpression = convertToCronExpression(scheduleTime);

    console.log(`📅 Message scheduled for: ${scheduleTime.toLocaleString()}`);
    console.log(`Channel: ${channel}`);
    console.log(`Message: ${text}`);

    const task = cron.schedule(cronExpression, async () => {
      try {
        if (channel.includes('@')) {
          await sendDirectMessage(channel, text);
        } else {
          await sendMessage(channel, text);
        }
        task.stop();
        console.log('🎉 Scheduled message sent and task completed!');
        process.exit(0);
      } catch (error: any) {
        console.error('Error sending scheduled message:', error.message);
        task.stop();
        process.exit(1);
      }
    });

    console.log('⏰ Scheduler is running... Press Ctrl+C to cancel');
    
    return task;
  } catch (error: any) {
    throw new Error(`Failed to schedule message: ${error.message}`);
  }
}

function parseScheduleTime(time: string): Date {
  const now = new Date();
  
  if (time.match(/^\d{2}:\d{2}$/)) {
    const [hours, minutes] = time.split(':').map(Number);
    const scheduleDate = new Date();
    scheduleDate.setHours(hours, minutes, 0, 0);
    
    if (scheduleDate <= now) {
      scheduleDate.setDate(scheduleDate.getDate() + 1);
    }
    
    return scheduleDate;
  }
  
  if (time.match(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/)) {
    const [datePart, timePart] = time.split(' ');
    const [year, month, day] = datePart.split('-').map(Number);
    const [hours, minutes] = timePart.split(':').map(Number);
    
    return new Date(year, month - 1, day, hours, minutes, 0, 0);
  }
  
  throw new Error('Invalid time format. Use HH:MM or YYYY-MM-DD HH:MM');
}

function convertToCronExpression(date: Date): string {
  const minutes = date.getMinutes();
  const hours = date.getHours();
  const day = date.getDate();
  const month = date.getMonth() + 1;
  
  return `${minutes} ${hours} ${day} ${month} *`;
}

export async function listChannels(): Promise<any> {
  try {
    const result = await client.conversations.list({
      types: 'public_channel,private_channel',
      limit: 100,
    });

    console.log('\n📺 Available Channels:');
    console.log('='.repeat(50));
    
    result.channels?.forEach((channel: any) => {
      console.log(`#${channel.name} (${channel.id})`);
    });
    
    return result;
  } catch (error: any) {
    throw new Error(`Failed to list channels: ${error.message}`);
  }
}

export async function listUsers(): Promise<any> {
  try {
    const result = await client.users.list();

    console.log('\n👥 Available Users:');
    console.log('='.repeat(50));
    
    result.members?.forEach((user: any) => {
      if (!user.is_bot && !user.deleted) {
        console.log(`${user.real_name || user.name} (${user.id}) - ${user.profile?.email || 'No email'}`);
      }
    });
    
    return result;
  } catch (error: any) {
    throw new Error(`Failed to list users: ${error.message}`);
  }
}
