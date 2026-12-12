const http = require('http');
const Unblocker = require('../../lib/unblocker.js');

const unblocker = new Unblocker({ prefix: '/proxy/' });

const handler = (req, res) => {
  unblocker(req, res, () => {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Math Fact Searcher</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background: #121212;
            color: #ffffff;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 100vh;
            margin: 0;
          }
          h1 {
            margin-bottom: 20px;
            font-size: 28px;
          }
          .search-row {
            display: flex;
            gap: 8px;
          }
          input {
            padding: 12px 16px;
            width: 340px;
            border-radius: 8px;
            border: 1px solid #333;
            background: #1e1e1e;
            color: #fff;
            font-size: 16px;
            outline: none;
          }
          input:focus {
            border-color: #4f46e5;
          }
          button {
            padding: 12px 20px;
            border-radius: 8px;
            border: none;
            background: #4f46e5;
            color: white;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            transition: background 0.2s;
          }
          button:hover {
            background: #4338ca;
          }
          .calc-btn {
            margin-top: 16px;
            background: #10b981;
          }
          .calc-btn:hover {
            background: #059669;
          }
          .credit-bubble {
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: #1f2937;
            color: #e5e7eb;
            padding: 12px 18px;
            border-radius: 999px;
            border: 1px solid #374151;
            font-size: 14px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
          }
        </style>
      </head>
      <body>
        <h1>Math Fact Searcher</h1>
        
        <form class="search-row" onsubmit="event.preventDefault(); let u = document.getElementById('url').value.trim(); if (!u.startsWith('http')) u = 'https://' + u; window.location.href = '/proxy/' + u;">
          <input id="url" type="text" placeholder="Search math facts or enter URL..." required />
          <button type="submit">Search</button>
        </form>

        <button class="calc-btn" onclick="window.location.href = '/proxy/https://anura.pro';">
          Calculator
        </button>

        <div class="credit-bubble">
          James Klotz created this website so thank you for visiting....
        </div>
      </body>
      </html>
    `);
  });
};

module.exports = handler;

if (require.main === module) {
  const port = process.env.PORT || 8080;
  http.createServer(handler).listen(port, () => console.log('Running on port ' + port)).on('upgrade', unblocker.onUpgrade);
}
