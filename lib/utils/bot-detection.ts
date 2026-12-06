/**
 * @fileoverview Forke Platform
 * @copyright (c) 2026 Forke Inc. (https://www.forke.space/)
 *
 * Source-Available License (Non-Commercial / Fair Source).
 * This source code is open for inspection, learning, and personal development.
 * Commercial use, hosting, or resale as a paid service without an explicit
 * commercial license from Forke Inc. is strictly prohibited.
 */

import { isProbePath } from '@/lib/utils/probe-paths'

export interface BotDetectionResult {
  isBot: boolean
  category?: 'search_engine' | 'ai_agent' | 'social_preview' | 'malicious_scanner' | 'uptime_monitor'
  name?: string
}

const SEARCH_ENGINE_PATTERNS: Record<string, RegExp> = {
  MJ12bot: /\bMJ12bot\b/i,
  Googlebot: /googlebot|adsbot|mediapartners-google/i,
  Bingbot: /bingbot|bingpreview|msnbot/i,
  Baiduspider: /baiduspider/i,
  YandexBot: /yandexbot|yandeximages/i,
  DuckDuckBot: /duckduckbot|duckassistbot/i,
  Sogou: /sogou/i,
  SeznamBot: /seznambot/i,
}

const AI_AGENT_PATTERNS: Record<string, RegExp> = {
  GPTBot: /gptbot/i,
  ChatGPTUser: /chatgpt-user/i,
  OAISearchBot: /oai-searchbot/i,
  ClaudeBot: /claudebot|anthropic-ai/i,
  PerplexityBot: /perplexitybot/i,
  Applebot: /applebot/i,
  MetaAgent: /meta-externalagent/i,
  Amazonbot: /amazonbot/i,
  Bytespider: /bytespider/i,
  Cohere: /cohere-ai/i,
  QwenBot: /qwenbot/i,
  GrokBot: /grokbot/i,
  HuaweiCrawler: /huaweicrawler/i,
  ClaudeUser: /claude-user|claude-searchbot/i,
  PerplexityUser: /perplexity-user/i,
  ElevenLabs: /elevenlabscrawler/i,
  CommonCrawl: /ccbot/i,
  GoogleExtended: /google-extended|google-cloudvertexbot/i,
  MistralAI: /mistralai-user/i,
  DeepSeek: /deepseekbot/i,
  YouBot: /youbot/i,
  Diffbot: /diffbot/i,
  Timpibot: /timpibot/i,
}

const SOCIAL_PREVIEW_PATTERNS: Record<string, RegExp> = {
  WhatsApp: /whatsapp/i,
  TelegramBot: /telegrambot/i,
  Twitterbot: /twitterbot/i,
  FacebookExternalHit: /facebookexternalhit/i,
  Slackbot: /slackbot/i,
  Discordbot: /discordbot/i,
  LinkedInBot: /linkedinbot/i,
  Embedly: /embedly/i,
  Pinterest: /pinterest/i,
}

const MONITOR_PATTERNS: Record<string, RegExp> = {
  UptimeRobot: /uptimerobot/i,
  Pingdom: /pingdom/i,
  BetterUptime: /betteruptime/i,
  UptimeKuma: /uptime-kuma/i,
}

const SCANNER_AGENT_PATTERNS: Record<string, RegExp> = {
  PaloAlto: /paloalto|cortex-xpanse/i,
  Censys: /censys/i,
  Shodan: /shodan/i,
  Masscan: /masscan/i,
  Zgrab: /zgrab/i,
  InternetMeasurement: /internet-measurement/i,
  Netcraft: /netcraft/i,
  BinaryEdge: /binaryedge/i,
  SecurityScan: /leakix|projectdiscovery|nuclei|nikto/i,
}


/** What the browser sent with the page request, forwarded by the middleware (absent when the client pings). */
export interface RequestSignals {
  secFetchMode: string
  acceptLanguage: string
}

const DAY = 86_400_000
/** Chrome and Firefox ship a new major about every four weeks; this is roughly the current one for a given date. */
function currentMajor(base: number, baseDate: number, now = Date.now()) {
  return base + Math.floor((now - baseDate) / (28 * DAY))
}

/**
 * Browsers update themselves, so a real visitor is almost never more than a year behind. Scrapers keep using whatever
 * user agent they shipped with (old Chrome on Linux, "iPhone OS 13_2_3", and so on), so a very old version is a
 * reliable bot signal. The cut-off moves with the calendar, so it never needs updating.
 */
function staleBrowser(ua: string): string | null {
  const chrome = ua.match(/(?:Chrome|CriOS)\/(\d+)/)
  if (chrome && !/Edg|OPR|SamsungBrowser|YaBrowser|UCBrowser/.test(ua)) {
    if (Number(chrome[1]) < currentMajor(120, Date.UTC(2023, 11, 5)) - 8) return 'Outdated Chrome' // Chrome updates itself; real visitors are within a few versions
  }
  const firefox = ua.match(/(?:Firefox|FxiOS)\/(\d+)/)
  if (firefox && Number(firefox[1]) < currentMajor(121, Date.UTC(2023, 11, 19)) - 24) return 'Outdated Firefox' // allows for ESR
  const ios = ua.match(/(?:iPhone|iPad|iPod)[^)]*? OS (\d+)_/)
  if (ios && Number(ios[1]) < 16) return 'Outdated iOS'
  return null
}

export function detectBot(
  ua?: string | null,
  landingPath?: string | null,
  host?: string | null,
  signals?: RequestSignals,
): BotDetectionResult {
  // 1. Path-based malicious probe detection
  if (landingPath && isProbePath(landingPath)) {
    return { isBot: true, category: 'malicious_scanner', name: 'Vulnerability Probe' }
  }

  // 2. Direct-to-IP access check (scanners hitting raw server IP instead of domain)
  if (host && /^[0-9.]+(:[0-9]+)?$/.test(host)) {
    return { isBot: true, category: 'malicious_scanner', name: 'Raw IP Scanner' }
  }

  // 3. Empty or generic script tool User-Agent
  if (!ua || ua.trim() === '') {
    return { isBot: true, category: 'malicious_scanner', name: 'Empty User-Agent' }
  }
  if (/^(curl|wget|python-requests|python|node-fetch|axios|go-http-client|okhttp|libwww-perl|headless|phantomjs|puppeteer|playwright|postman)/i.test(ua)) {
    return { isBot: true, category: 'malicious_scanner', name: 'HTTP Script / CLI' }
  }
  // automation anywhere in the string (e.g. "Mozilla/5.0 ... HeadlessChrome/131")
  if (/headlesschrome|headless|phantomjs|puppeteer|playwright|selenium|webdriver|lighthouse|scrapy|httpclient|java\//i.test(ua)) {
    return { isBot: true, category: 'malicious_scanner', name: 'Headless / Automation' }
  }
  // bots that sign their user agent with a contact link, e.g. "(+https://example.com/bot.html)"
  if (/\+https?:\/\/|https?:\/\/\S+\.(html|htm|php)\)?$/i.test(ua)) {
    return { isBot: true, category: 'search_engine', name: 'Declared Crawler' }
  }

  // 4. Search Engines
  for (const [name, regex] of Object.entries(SEARCH_ENGINE_PATTERNS)) {
    if (regex.test(ua)) return { isBot: true, category: 'search_engine', name }
  }

  // 5. AI Agents
  for (const [name, regex] of Object.entries(AI_AGENT_PATTERNS)) {
    if (regex.test(ua)) return { isBot: true, category: 'ai_agent', name }
  }

  // 6. Social Previews
  for (const [name, regex] of Object.entries(SOCIAL_PREVIEW_PATTERNS)) {
    if (regex.test(ua)) {
      // Differentiate: Real human clicking link in WhatsApp in-app browser has full browser engine (Mozilla + WebKit/Safari/Chrome)
      // vs WhatsApp preview crawler which only fetches og:image card metadata and lacks Mozilla browser engine.
      if (name === 'WhatsApp' && /mozilla/i.test(ua) && /webkit|safari|chrome/i.test(ua)) {
        continue // Real human user in WhatsApp mobile app
      }
      return { isBot: true, category: 'social_preview', name }
    }
  }

  // 7. Monitors
  for (const [name, regex] of Object.entries(MONITOR_PATTERNS)) {
    if (regex.test(ua)) return { isBot: true, category: 'uptime_monitor', name }
  }

  // 8. Security Scanners
  for (const [name, regex] of Object.entries(SCANNER_AGENT_PATTERNS)) {
    if (regex.test(ua)) return { isBot: true, category: 'malicious_scanner', name }
  }

  // 9. General fallback bot pattern. "bot" also counts glued to a name (MJ12bot/, SemrushBot;).
  if (/\bbot\b|bot[/;)\s]|bot$|crawl|spider|slurp|monitor|scraper|checker|radar|lightpanda|google-lens|grid-station/i.test(ua)) {
    return { isBot: true, category: 'search_engine', name: 'Generic Crawler' }
  }

  // Every real browser names its platform in parentheses ("Mozilla/5.0 (Windows NT 10.0; ...)").
  // "Mozilla/5.0" alone or "Mozilla/5.0 Chrome/145.0.0.0" is a script pretending to be one.
  if (/^mozilla\/\d/i.test(ua) && !ua.includes('(')) {
    return { isBot: true, category: 'malicious_scanner', name: 'Bare User-Agent' }
  }

  // 10. A browser version far older than anyone runs
  const stale = staleBrowser(ua)
  if (stale) return { isBot: true, category: 'malicious_scanner', name: stale }

  // 11. Claims to be a modern desktop/Android browser but did not send what every such browser sends on a page
  // visit (Sec-Fetch-Mode, Accept-Language). Only checked when the middleware forwarded the request's headers.
  if (signals) {
    const modern = /Chrome\/\d+|Firefox\/\d+/.test(ua) && !/iPhone|iPad|iPod/.test(ua)
    if (modern && !signals.secFetchMode) return { isBot: true, category: 'malicious_scanner', name: 'Spoofed Browser' }
    if (!signals.acceptLanguage) return { isBot: true, category: 'malicious_scanner', name: 'No Accept-Language' }
  }

  return { isBot: false }
}
