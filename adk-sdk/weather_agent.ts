import { LlmAgent, FunctionTool, InMemoryRunner, stringifyContent } from '@google/adk';
import { z } from 'zod';

/**
 * Tool to fetch weather information from wttr.in
 */
const weatherTool = new FunctionTool({
  name: 'get_weather',
  description: 'Get the current weather for a given location using wttr.in',
  parameters: z.object({
    location: z.string().describe('The city or location to get weather for (e.g., "Toronto", "London")'),
  }),
  execute: async ({ location }) => {
    try {
      // Fetching from wttr.in in format 3 (one-liner: Location: Weather condition)
      const response = await fetch(`https://wttr.in/${encodeURIComponent(location)}?format=3`);
      if (!response.ok) {
        throw new Error(`wttr.in returned status: ${response.status}`);
      }
      const data = await response.text();
      return { weather: data.trim() };
    } catch (error: any) {
      return { error: `Failed to fetch weather: ${error.message}` };
    }
  },
});

/**
 * Weather Agent using the custom tool, specialized for Toronto
 */
const weatherAgent = new LlmAgent({
  name: 'toronto_weather_assistant',
  model: 'gemini-flash-latest',
  instruction: 'You are a helpful assistant that provides weather updates, specifically for Toronto. Use the get_weather tool to find information.',
  tools: [weatherTool],
});

async function main() {
  const runner = new InMemoryRunner({ agent: weatherAgent });
  const result = await runner.runEphemeral({
    userId: 'user-123',
    newMessage: { role: 'user', parts: [{ text: 'What is the weather like in Toronto right now?' }] },
  });

  for await (const event of result) {
    const text = stringifyContent(event);
    if (text) {
      console.log('Agent Response:', text);
    }
  }
}

main().catch(console.error);
