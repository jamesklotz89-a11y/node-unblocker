const http = require('http');
const Unblocker = require('../../lib/unblocker.js');

const unblocker = new Unblocker({
  prefix: '/p/',
  requestMiddleware: [
    function (data) {
      // Force HTTPS headers behind Railway's reverse proxy
      data.clientRequest.headers['x-forwarded-proto'] = 'https';
    }
  ],
  responseMiddleware: [
    function (data) {
      delete data.headers['x-frame-options'];
      delete data.headers['content-security-policy'];
      delete data.headers['content-security-policy-report-only'];
      // Rewrite http:// redirects on our own domain to https://
      if (data.headers.location && data.headers.location.startsWith('http://')) {
        data.headers.location = data.headers.location.replace('http://', 'https://');
      }
    }
  ]
});

const server = http.createServer((req, res) => {
  unblocker(req, res, () => {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Math Fact Searcher</title>
        <style>
          body, html {
            margin: 0;
            padding: 0;
            height: 100%;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background: #121212;
            color: #ffffff;
            overflow: hidden;
          }
          #home {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 100vh;
          }
          h1 { margin-bottom: 20px; font-size: 28px; }
          .search-row { display: flex; gap: 8px; }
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
          button {
            padding: 12px 20px;
            border-radius: 8px;
            border: none;
            background: #4f46e5;
            color: white;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
          }
          .calc-btn { margin-top: 16px; background: #10b981; }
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
          }
          #viewer {
            display: none;
            width: 100vw;
            height: 100vh;
            border: none;
            background: #ffffff;
          }
          #back-btn {
            display: none;
            position: fixed;
            bottom: 16px;
            left: 16px;
            z-index: 9999;
            padding: 8px 14px;
            font-size: 13px;
            background: rgba(17, 24, 39, 0.85);
            border: 1px solid #374151;
          }
        </style>
      </head>
      <body>
        <div id="home">
          <h1>Math Fact Searcher</h1>
          <form class="search-row" onsubmit="event.preventDefault(); openSite(document.getElementById('url').value);">
            <input id="url" type="text" placeholder="Search math facts or enter URL..." required />
            <button type="submit">Search</button>
          </form>
          <button class="calc-btn" onclick="openSite('https://desmos.com')">
            Calculator
          </button>
          <div class="credit-bubble">
            James Klotz created this website so thank you for visiting....
          </div>
        </div>

        <button id="back-btn" onclick="goHome()">← Home</button>
        <iframe id="viewer"></iframe>

        <script>
          function openSite(raw) {
            let u = raw.trim();
            if (!u.includes('.') || u.includes(' ')) {
              u = 'https://duckduckgo.com' + encodeURIComponent(u);
            } else if (!u.startsWith('http')) {
              u = 'https://' + u;
            }
            document.getElementById('home').style.display = 'none';
            document.getElementById('back-btn').style.display = 'block';
            const frame = document.getElementById('viewer');
            frame.style.display = 'block';
            frame.src = '/p/' + u;
          }
          function goHome() {
            const frame = document.getElementById('viewer');
            frame.style.display = 'none';
            frame.src = 'about:blank';
            document.getElementById('back-btn').style.display = 'none';
            document.getElementById('home').style.display = 'flex';
          }
        </script>
      </body>
      </html>
    `);
  });
});

const port = process.env.PORT || 8080;
server.listen(port, () => console.log('Running on port ' + port)).on('upgrade', unblocker.onUpgrade);
