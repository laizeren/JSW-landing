import worker from '../public/_worker.js';
export default function liveDriveDev() {
  return {
    name: 'live-drive-dev',
    configureServer(server) {
      server.middlewares.use('/api/drive', async (req, res) => {
        const request = new Request(`http://localhost/api/drive${req.url}`, {method: req.method});
        const response = await worker.fetch(request, {}, {waitUntil() {}});
        res.writeHead(response.status, Object.fromEntries(response.headers));
        res.end(Buffer.from(await response.arrayBuffer()));
      });
    },
  };
}
