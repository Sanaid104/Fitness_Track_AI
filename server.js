const http = require('http');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: '.env.local' });
const Groq = require('groq-sdk');

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const PORT = 3000;

const server = http.createServer(async (req, res) => {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // Serve index.html
  if (req.url === '/' || req.url === '/index.html') {
    const filePath = path.join(__dirname, 'index.html');
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error loading page');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(data);
    });
    return;
  }

  // API endpoint for calculating calories
  if (req.url === '/api/calculate-calories' && req.method === 'POST') {
    let body = '';
    
    req.on('data', chunk => {
      body += chunk.toString();
    });

    req.on('end', async () => {
      try {
        const { workout, duration } = JSON.parse(body);

        if (!workout || !duration) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Workout and duration are required' }));
          return;
        }

        if (!process.env.GROQ_API_KEY) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'GROQ_API_KEY is not configured' }));
          return;
        }

        // Create a prompt for Groq to calculate calories
        const prompt = `Calculate the approximate number of calories burned for the following workout:
- Activity: ${workout}
- Duration: ${duration} minutes

Please provide only a single number representing the estimated calories burned. Consider that this is for an average person (weighing approximately 70kg/154lbs). Base your calculation on standard MET (Metabolic Equivalent of Task) values for this activity.

Respond with ONLY the number, no text or explanation.`;

        const completion = await groq.chat.completions.create({
          messages: [
            {
              role: 'system',
              content: 'You are a fitness expert that calculates calories burned based on workout type and duration. Always respond with only a number.',
            },
            {
              role: 'user',
              content: prompt,
            },
          ],
          model: 'llama-3.1-8b-instant',
          temperature: 0.3,
          max_tokens: 50,
        });

        const responseText = completion.choices[0]?.message?.content?.trim() || '';
        
        // Extract number from response (in case there's any extra text)
        const caloriesMatch = responseText.match(/\d+/);
        const calories = caloriesMatch ? parseInt(caloriesMatch[0]) : null;

        if (!calories || isNaN(calories)) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Could not parse calories from AI response' }));
          return;
        }

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ calories }));

      } catch (error) {
        console.error('Error calculating calories:', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Failed to calculate calories. Please try again.' }));
      }
    });
    return;
  }

  // 404 for other routes
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not Found');
});

server.listen(PORT, () => {
  console.log(`🚀 Fitness Tracker AI server running at http://localhost:${PORT}`);
  console.log(`📝 Make sure your GROQ_API_KEY is set in .env.local`);
});

