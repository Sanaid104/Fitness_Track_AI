# Fitness Tracker AI

A Next.js fitness tracking application that uses Groq AI to calculate calories burned based on workout type and duration.

## Features

- Input workout type and duration
- AI-powered calorie calculation using Groq API
- Clean and modern UI with Tailwind CSS
- TypeScript for type safety

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env.local` file in the root directory:
```
GROQ_API_KEY=your_groq_api_key_here
```

3. Get your Groq API key from [https://console.groq.com/](https://console.groq.com/)

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

1. Enter the type of workout you did (e.g., "Running", "Weightlifting", "Swimming")
2. Enter the duration in minutes
3. Click "Calculate Calories" to get an AI-powered estimate of calories burned

