// Serves the AI agent instructions at /AGENTS.md: the same file @sanketux/react ships, so the
// copy on the site never differs from the one in the package.
import agents from '@sanketux/react/AGENTS.md?raw';

export const GET = () =>
  new Response(agents, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
