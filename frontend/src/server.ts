import express from 'express';
import { join } from 'path';
import render from './main.server';

const app = express();
const PORT = process.env['PORT'] ?? '4000';
const DIST_FOLDER = join(process.cwd(), 'dist/cotizaciones-gruas');

// Serve static files from the client bundle. Use a regex route instead of `*.*`
// to avoid the path-to-regexp parsing error (missing param name for `*`).
app.get(/^\/.*\.[^\/]+$/, express.static(join(DIST_FOLDER, 'client'), { maxAge: '1y' }));

// All regular routes use the server renderer. Use a regex route to avoid
// path-to-regexp parsing errors with a bare '*'.
app.get(/.*/, async (req, res) => {
  try {
    const html = await render({ url: req.url });
    res.status(200).send(html);
  } catch (err) {
    console.error(err);
    res.status(500).send('Internal Server Error');
  }
});

// Don't listen here during build/SSR, export the app so a separate entry can
// start the server for production. This avoids starting a server during build/route extraction in dev.
export default app;

// Provide a convenience script to start the server when executed directly
if (typeof require !== 'undefined' && typeof module !== 'undefined' && (require as any).main === module) {
  app.listen(Number(PORT), () => {
    // eslint-disable-next-line no-console
    console.log(`Node server listening on http://localhost:${PORT}`);
  });
}
