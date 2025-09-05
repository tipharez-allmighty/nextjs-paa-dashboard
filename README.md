# Next.js PAA Dashboard

A simple dashboard to fetch Google **People Also Ask (PAA)** questions for a keyword and generate answers using **Google Gemini AI**. Users can also request a correction for an answer by pressing a button and adding a comment if they don’t like a particular response.

---

## Features

- Input a keyword and fetch PAA questions using **Apify Google Search Scraper**
- Generate AI answers using **Google Gemini**
- Request corrections/improvements for answers via user feedback
- Simple, clean UI built with **Next.js 13** (App Router)

---

## Setup

1. **Clone the repo**
```bash
git clone https://github.com/<YOUR_USERNAME>/<REPO_NAME>.git
```
2. **Install dependencies**
```bash
npm install
```
3. **Set environment variables (.env.local)**

```bash
APIFY_API_TOKEN=your_apify_token
GEMINI_API_KEY=your_gemini_api_key
```
4. **Run the development server**

```bash
npm run dev
```
