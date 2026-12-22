import { build } from './build.mjs';
import { serve } from './serve.mjs';

await build();
serve(Number(process.env.PORT || 5173));
