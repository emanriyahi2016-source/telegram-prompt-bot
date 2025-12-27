import TelegramBot from "node-telegram-bot-api";

// ENV (sätts vid deploy)
const BOT_TOKEN = process.env.BOT_TOKEN;
const CHANNEL_ID = process.env.CHANNEL_ID;
const CHANNEL_URL = process.env.CHANNEL_URL;

// En test-prompt
const PROMPTS = {
  prompt01: `
TEST PROMPT

This is a test prompt.
Replace this later with your real prompt.
`
};

if (!BOT_TOKEN || !CHANNEL_ID || !CHANNEL_URL) {
  console.error("Missing environment variables");
  process.exit(1);
}

const bot = new TelegramBot(BOT_TOKEN, { polling: true });

console.log("Bot is running");

bot.onText(/\/start(?:\s+(.+))?/, async (msg, match) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const promptKey = match[1];

  if (!promptKey || !PROMPTS[promptKey]) {
    await bot.sendMessage(chatId, "Invalid or missing prompt code.");
    return;
  }

  try {
    const member = await bot.getChatMember(CHANNEL_ID, userId);
    const allowed = ["member", "administrator", "creator"];

    if (!allowed.includes(member.status)) {
      await bot.sendMessage(
        chatId,
        "🔒 Access required\n\nYou must join the channel to unlock this prompt.",
        {
          reply_markup: {
            inline_keyboard: [[
              { text: "Join channel", url: CHANNEL_URL }
            ]]
          }
        }
      );
      return;
    }

    await bot.sendMessage(chatId, "✅ Access granted\n\nHere is the full prompt 👇");
    await bot.sendMessage(chatId, PROMPTS[promptKey]);

  } catch (err) {
    console.error(err);
    await bot.sendMessage(chatId, "Error checking channel membership.");
  }
});