import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DATA_DIR = path.join(ROOT, "data");
const DATA_FILE = path.join(DATA_DIR, "daily.json");
const README_FILE = path.join(ROOT, "README.md");

const WEEKDAYS = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];

const QUOTES = [
  { text: "把复杂的事情拆成今天能完成的一小步，就已经赢了一半。", author: "Daily 笔记" },
  { text: "完成的价值，永远大于停留在脑海里的完美。", author: "日常法则" },
  { text: "每一次 commit，都是你向前走过的一枚脚印。", author: "Git 哲学" },
  { text: "先让它跑起来，再让它变更好。", author: "工程习惯" },
  { text: "专注当下这 25 分钟，其余的交给下一个番茄。", author: "时间管理" },
  { text: "自动化不是偷懒，而是把精力留给更值得创造的事。", author: "开发者思维" },
  { text: "种一棵树最好的时间是十年前，其次是现在。", author: "日常灵感" },
  { text: "小步快跑、持续迭代，时间会给你复利。", author: "长期主义" },
];

const TIPS = [
  "挑一件最不想做的小事，先花 5 分钟开个头。",
  "起身喝杯温水，伸展一下肩颈，让大脑重启 2 分钟。",
  "睡前花 3 分钟复盘今天最满意的一件小事。",
  "给手机开 25 分钟勿扰模式，专心完成一个番茄钟。",
  "把脑子里反复打转的事情写进随手便签，立刻清内存。",
  "整理桌面或浏览器标签页，顺手关掉不需要的窗口。",
];

function getBeijingNow() {
  const now = new Date();
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
  return new Date(utcMs + 8 * 3600000);
}

function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function pad(n) {
  return String(n).padStart(2, "0");
}

function buildProgressBar(percent, width = 16) {
  const filled = Math.round((percent / 100) * width);
  return "█".repeat(filled) + "░".repeat(Math.max(0, width - filled));
}

function main() {
  const bj = getBeijingNow();
  const year = bj.getFullYear();
  const month = bj.getMonth() + 1;
  const day = bj.getDate();
  const dateStr = `${year}-${pad(month)}-${pad(day)}`;
  const timeStr = `${pad(bj.getHours())}:${pad(bj.getMinutes())}:${pad(bj.getSeconds())}`;
  const weekday = WEEKDAYS[bj.getDay()];

  const startOfYear = new Date(year, 0, 1);
  const currentDay = new Date(year, bj.getMonth(), day);
  const dayOfYear = Math.floor((currentDay - startOfYear) / 86400000) + 1;
  const daysInYear = isLeapYear(year) ? 366 : 365;
  const yearProgress = Number(((dayOfYear / daysInYear) * 100).toFixed(1));

  let prevRunCount = 0;
  if (fs.existsSync(DATA_FILE)) {
    try {
      const prev = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
      prevRunCount = Number(prev.runCount) || 0;
    } catch {
      prevRunCount = 0;
    }
  }

  const runCount = prevRunCount + 1;
  const quote = QUOTES[(dayOfYear + runCount) % QUOTES.length];
  const tip = TIPS[(dayOfYear + runCount) % TIPS.length];

  const payload = {
    date: dateStr,
    weekday,
    updatedAt: `${dateStr} ${timeStr} (北京时间)`,
    year,
    dayOfYear,
    daysInYear,
    yearProgress,
    runCount,
    quote,
    tip,
  };

  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, `${JSON.stringify(payload, null, 2)}\n`, "utf8");

  if (fs.existsSync(README_FILE)) {
    const readme = fs.readFileSync(README_FILE, "utf8");
    const startTag = "<!-- DAILY_BOT_START -->";
    const endTag = "<!-- DAILY_BOT_END -->";
    if (readme.includes(startTag) && readme.includes(endTag)) {
      const bar = buildProgressBar(yearProgress);
      const botSection = [
        startTag,
        `| 项目 | 最新云端状态 |`,
        `| :--- | :--- |`,
        `| 📅 日期 | **${dateStr}**（${weekday}） |`,
        `| 📊 ${year} 年进度 | \`${bar}\` **${yearProgress}%**（第 ${dayOfYear} / ${daysInYear} 天） |`,
        `| 💡 今日微行动 | ${tip} |`,
        `| 💬 每日一句 | “${quote.text}” —— ${quote.author} |`,
        `| 🤖 机器人运行次数 | 第 **${runCount}** 次自动更新（${payload.updatedAt}） |`,
        endTag,
      ].join("\n");

      const updatedReadme = readme.replace(
        new RegExp(`${startTag}[\\s\\S]*?${endTag}`),
        botSection
      );
      fs.writeFileSync(README_FILE, updatedReadme, "utf8");
    }
  }

  console.log(`Updated daily data successfully (run #${runCount} at ${payload.updatedAt})`);
}

main();
