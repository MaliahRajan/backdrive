import { createServer } from 'node:http';
let n = 0;
createServer((_req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ id: `order_${Date.now()}_${++n}` }));
}).listen(8798);
