ODYSSEY SPORTS - HOW TO PUT THIS ON GOOGLE

Files
  index.html      the website (home page)
  netlify/functions/scores.js   optional score helper (only runs with Git or CLI deploys on Netlify)
  netlify.toml    tells Netlify where the function is
  app/index.html  the Odyssey Sports app, opened by the website buttons
  robots.txt      tells search engines they may visit
  sitemap.xml     lists your pages for Google

Steps
1. Get a web address (domain) from a registrar such as Namecheap or Cloudflare.
2. Upload this whole folder to a free host such as Netlify, Cloudflare Pages, or GitHub Pages, and connect your domain.
3. Replace YOUR-DOMAIN.com with your real domain in robots.txt and sitemap.xml.
4. In index.html, add this line inside <head> (with your real address):
   <link rel="canonical" href="https://YOUR-DOMAIN.com/">
5. Go to Google Search Console (search.google.com/search-console), add your site, verify ownership, and submit https://YOUR-DOMAIN.com/sitemap.xml
6. Wait. Google usually takes a few days to a few weeks to list a new site.

Notes
- Searching for the exact words "Odyssey Sports" may bring up other businesses with a similar name. A more distinctive name, or a phrase like "Odyssey Sports app", helps.
- The scores and news in the app are a snapshot and need to be refreshed by hand. Google ranks sites that stay fresh and useful.


HOW TO PUT THIS ON NETLIFY (easiest way, about 5 minutes)
1. Unzip odyssey-sports-website.zip so you have a folder called odyssey-sports-website.
2. Go to app.netlify.com and sign up for a free account (or log in).
3. Go to app.netlify.com/drop.
4. Drag the odyssey-sports-website folder (or the zip file) onto the drop zone.
5. Wait a few seconds. Netlify shows your site's address, ending in netlify.app.
6. Your website is at that address, and your app is at that address plus /app/ (for example yourname.netlify.app/app/).
To update later, drag the updated folder onto the deploy area on your site's Deploys page.
Tip: the folder you drag must be the one that has index.html directly inside it.

LIVE SCORES FROM ESPN (every 2 minutes)
The app checks ESPN for new scores every 2 minutes while it is open, and the refresh button does it right away. It covers the NFL, college football, NBA, NHL, MLB, and Soccer (Premier League, La Liga, MLS). Money lines (DraftKings lines that ESPN shows) appear on cards when ESPN has them. Tennis, MMA, and cricket stay as a snapshot. No ESPN account or key is needed.
Two ways it gets the scores:
  A) Straight from your visitor's browser to ESPN. This is what happens with the drag-and-drop steps above. It works only if ESPN allows browsers to read its scoreboard from other websites. I could not confirm that, so test it: open /app/ and look for "Last update" at the bottom of a sport tab after a few seconds. If it never appears, ESPN is blocking it, so use option B.
  B) Through the small function in netlify/functions/scores.js. It runs only when you deploy with Git (GitHub) or the Netlify command-line tool. Netlify's drag-and-drop does NOT run functions. This option also caches results for about two minutes, so many visitors share one set of ESPN requests.
IMPORTANT: ESPN does not offer an official public API. This uses the same web addresses ESPN's own site uses, so they can change or stop working at any time, and ESPN's terms may limit commercial use. Keep it for personal or hobby use, and if you ever sell or advertise on the site, switch to a licensed data provider.

REFRESH BUTTON
The circular-arrow button at the top right of the app refreshes the live scores right away. The app still refreshes by itself every 2 minutes.

INSTALL IT AS AN APP (phone or computer)
The app at /app/ is now an installable web app (a PWA). After you host it on https (Netlify does this for free):
  iPhone/iPad: open the site in Safari, tap Share, then Add to Home Screen.
  Android: open it in Chrome, tap the menu, then Install app (or Add to Home screen).
  Computer: in Chrome or Edge, click the install icon in the address bar.
It opens full screen with its own icon, and shows the last saved scores if you are offline.
Files added: app/manifest.webmanifest, app/sw.js, app/icons/ (4 icons).
To put it in the Apple App Store or Google Play, wrap it with a free tool such as PWABuilder or Capacitor. Apple needs a Mac and a $99/year developer account, and Google Play needs a one-time $25 account.

PLAYER LOOKUP (any player, from ESPN)
Type 3 or more letters of a player's name in the magnifying-glass search. Besides the players already in the Stats tab, the app asks ESPN's public data and lists matching players as "live lookup". Tap one to see a card with team, position, jersey, age, height, weight, experience, draft, hometown, season stats, and a link to the player's ESPN page. This covers pro and college players ESPN lists, in any sport it covers, so there is no player list to upload or keep up to date.
How it connects: it first tries the small function netlify/functions/player.js (works with GitHub or command-line deploys on Netlify), and if that is not there it asks ESPN straight from the visitor's browser. The browser route only works if ESPN allows it, which I could not confirm. If the "live lookup" results never appear, use a Git or command-line deploy so the function runs.
ESPN does not offer an official public API, so this can change or stop working at any time, and ESPN's terms may limit commercial use. Keep it for personal or hobby use.

VIDEOS ON THE WEBSITE
The home page now has a looping video background at the top, a scrolling sports ticker, a "Watch and learn" section with two guide videos, and fade-in effects as you scroll. The video files are in the videos folder: hero.mp4 (the loop), netlify-guide.mp4, and api-guide.mp4, plus a poster picture for each. Keep the videos folder next to index.html when you upload. If a visitor's device is set to reduce motion, the background video is replaced by a still picture.

ANIMATED HOME PAGE
The home page top section also draws its own moving neon scene (glowing lights, waves, and an orbit ring) with no video file needed, so it still moves if a device or browser will not play the video. When the video plays, it fades in over that scene. A rotating line ("Everything about scores, news, stats, players, teams") and counting numbers add more motion.

LIVE NEWS HEADLINES (every 2 minutes)
The News tab now fills itself with the latest headlines from ESPN's public news feeds (NFL, college football, NBA, NHL, MLB, MLS, and the Premier League), newest first, with a link to each story on ESPN. It refreshes every 2 minutes along with the scores, and the refresh button updates it too. ESPN gives about 10 articles per league at a time, and the app shows the newest 30 in total. If ESPN cannot be reached, the News tab keeps the stories that were already on the page.
It uses the optional function netlify/functions/news.js when you deploy with Git or the command line, and otherwise asks ESPN straight from the visitor's browser (this works only if ESPN allows it). ESPN's news and scores are unofficial public feeds that can change or stop at any time, and ESPN's terms may limit commercial use.
Money lines: the cards show the DraftKings lines ESPN includes with its scoreboard. These refresh with the scores. Lines from several sportsbooks would need a paid odds service.

AI HELPER (chat box on the home page)
The home page has an "Ask Sporto" button in the bottom-right corner that opens a small chat with an AI assistant. It answers questions about how to use Odyssey Sports, explains sports terms such as a money line, and helps with putting the site online. It cannot see live scores or odds and it is told not to give betting advice. A note under the chat box says AI can make mistakes.
To turn it on you need a Claude API key (console.anthropic.com):
1. Deploy with Git or the Netlify command line (functions do not run with drag-and-drop).
2. In Netlify, open your site's settings, then Environment variables, and add ANTHROPIC_API_KEY with your key. Optional: ANTHROPIC_MODEL to choose a model (check Anthropic's docs for current model names; the default is in netlify/functions/helper.js).
3. Redeploy, open the home page, and ask a question.
Every question costs money on your Anthropic account. In the Anthropic console, set a monthly spend limit. The function allows each visitor 8 questions a minute and keeps answers short to hold costs down. Until the key is added, the chat box says "The helper is not connected yet."

LANGUAGE BUTTON (home page)
A globe button in the top-right corner of the home page lets visitors read it in English, Spanish, French, Portuguese, German, Chinese (Simplified), or Japanese. The first time someone visits, the page picks their browser's language if it is one of these; after that it remembers what they chose on their device. The Sporto AI helper answers in the chosen language. Only the home page is translated. The app itself is still in English. To add a language, add a new list of translations in the translations block near the bottom of index.html, using the same keys as an existing language, and add its name to the language list.

ALL SPORTS MENU, COLLEGE TAB, AND PICKLEBALL (in the app)
The row of tabs at the top of the app is now one "All sports" button that shows the current tab. Tapping it opens a full-screen menu with the tabs grouped (Start here, Pro leagues, College, Around the world, Big events). Picking one closes the menu. If scripts are turned off, the tabs show as a wrapped list instead.
The College tab combines college football scores, college basketball (live scores once the season starts, when you host it with live updates), and a list of every NCAA sport. The Pickleball tab is a guide to the rules and the pro tours; there are no live pickleball scores because ESPN's feeds do not cover the sport. The Olympics tab lists every Summer and Winter Olympic sport.
Sporto, the AI helper, is now in the app too. It reads the text of the tab the person is viewing to answer questions. It uses the same helper function and key as the home page.

BLACK, RED AND GRAY LOOK
The home page, the app, and the guide videos now use a black, red, and gray color scheme with red glows and gray highlights. The colors are set in a few places near the top of the style sections in index.html and app/index.html. Search for #ff2a3d (the main red) and #9aa0a8 (the main gray) to change them.


THESPORTSDB (team badges and player photos)
Team and player profiles in the app now show a badge or photo and a few facts (league, stadium, founded, position, and so on) from TheSportsDB, a free, crowd-sourced sports database. It needs no signup: TheSportsDB documents a shared public key, 123, that goes in the web address, for example https://www.thesportsdb.com/api/v1/json/123/searchteams.php?t=Arsenal . The free key allows about 30 requests a minute and caps results on most lookups, so the app asks through netlify/functions/sportsdb.js, which remembers each answer for 30 minutes. If that function is not available, the app asks TheSportsDB directly from the visitor's browser (this works only if TheSportsDB allows it).
The free key does not include live scores. Those, a personal key, and the newer v2 API need a paid TheSportsDB plan (from about $9 a month). If you get a personal key, add it in Netlify as THESPORTSDB_KEY and redeploy. Keep keys out of the page files.
TheSportsDB asks users to give credit, so profiles show "Data and images from TheSportsDB". Names must match closely, so some teams or players will not have a badge or photo.

STADIUM NIGHT LOOK (home page and app)
The colors are now a deep navy background with orange and gold glows and steel-blue accents. The home page layout is editorial: a scrolling scores crawl across the very top, a centered nav with the logo in the middle, a big headline over three scoreboard graphics, a swipeable row of sport cards, a feature explorer where you tap a feature on the left to see it on the right, a video theater with tabs, accordion steps, and a large outlined ODYSSEY word in the footer. The guide videos were recolored to match. The main orange is #ff7a18 and the gold is #ffc531 if you want to change them.

NEW APP LAYOUT
The app (app/index.html) now has a left sidebar and a grid of score tiles on computers, and a bottom tab bar on phones. Live ESPN scores, news and search work the same as before.

APP UPDATE (Dec 7, 2026)
The app (app/index.html) has the new layout: left sidebar and tile grid on computers, bottom bar on phones (News, All, College, Search). The Sporto chat was removed from the app. The home page still has it.
