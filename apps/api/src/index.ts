// apps/api/src/index.ts
import { createServer } from './server';

const port = process.env.PORT || 8080;
const app = createServer();

app.listen(port, () => {
  console.log(`API running on http://localhost:${port}`);
});
