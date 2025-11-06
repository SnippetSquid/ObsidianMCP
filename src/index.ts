#!/usr/bin/env node

/**
 * MCP Server for Obsidian Local REST API
 *
 * This server provides tools for AI assistants to interact with Obsidian vaults
 * through the Local REST API plugin.
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';
import { ObsidianClient } from './obsidian-client.js';

// Configuration from environment variables
const OBSIDIAN_API_URL = process.env.OBSIDIAN_API_URL;
const OBSIDIAN_API_KEY = process.env.OBSIDIAN_API_KEY;

if (!OBSIDIAN_API_URL || !OBSIDIAN_API_KEY) {
  console.error('Error: OBSIDIAN_API_URL and OBSIDIAN_API_KEY environment variables must be set');
  process.exit(1);
}

const client = new ObsidianClient({
  apiUrl: OBSIDIAN_API_URL,
  apiKey: OBSIDIAN_API_KEY,
});

// Define available tools
const TOOLS: Tool[] = [
  {
    name: 'read_note',
    description: 'Read the content of a note from the Obsidian vault',
    inputSchema: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          description: 'Path to the note (e.g., "folder/note.md")',
        },
      },
      required: ['path'],
    },
  },
  {
    name: 'create_or_update_note',
    description: 'Create a new note or update an existing one in the Obsidian vault',
    inputSchema: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          description: 'Path where the note should be created/updated (e.g., "folder/note.md")',
        },
        content: {
          type: 'string',
          description: 'The markdown content to write to the note',
        },
      },
      required: ['path', 'content'],
    },
  },
  {
    name: 'append_to_note',
    description: 'Append content to an existing note. Creates the note if it doesn\'t exist.',
    inputSchema: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          description: 'Path to the note',
        },
        content: {
          type: 'string',
          description: 'Content to append',
        },
        heading: {
          type: 'string',
          description: 'Optional: Append content under a specific heading',
        },
      },
      required: ['path', 'content'],
    },
  },
  {
    name: 'delete_note',
    description: 'Delete a note from the Obsidian vault',
    inputSchema: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          description: 'Path to the note to delete',
        },
      },
      required: ['path'],
    },
  },
  {
    name: 'list_notes',
    description: 'List all notes in the Obsidian vault',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'search_notes',
    description: 'Search for notes in the vault using a query string',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Search query',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'get_daily_note',
    description: 'Get or create today\'s daily note',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'get_periodic_note',
    description: 'Get a periodic note (daily, weekly, or monthly)',
    inputSchema: {
      type: 'object',
      properties: {
        period: {
          type: 'string',
          enum: ['daily', 'weekly', 'monthly'],
          description: 'Type of periodic note',
        },
        date: {
          type: 'string',
          description: 'Optional: Specific date (YYYY-MM-DD format)',
        },
      },
      required: ['period'],
    },
  },
  {
    name: 'list_commands',
    description: 'List all available Obsidian commands',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'execute_command',
    description: 'Execute an Obsidian command by its ID',
    inputSchema: {
      type: 'object',
      properties: {
        commandId: {
          type: 'string',
          description: 'The ID of the command to execute',
        },
      },
      required: ['commandId'],
    },
  },
  {
    name: 'get_active_file',
    description: 'Get the path of the currently active file in Obsidian',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'open_note',
    description: 'Open a specific note in Obsidian',
    inputSchema: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          description: 'Path to the note to open',
        },
        newLeaf: {
          type: 'boolean',
          description: 'Whether to open in a new tab/pane',
        },
      },
      required: ['path'],
    },
  },
];

// Create MCP server
const server = new Server(
  {
    name: 'obsidian-mcp-server',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Handle tool listing
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools: TOOLS };
});

// Handle tool execution
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'read_note': {
        const content = await client.getNote(args.path as string);
        return {
          content: [
            {
              type: 'text',
              text: content,
            },
          ],
        };
      }

      case 'create_or_update_note': {
        await client.putNote(args.path as string, args.content as string);
        return {
          content: [
            {
              type: 'text',
              text: `Successfully created/updated note at: ${args.path}`,
            },
          ],
        };
      }

      case 'append_to_note': {
        await client.patchNote(
          args.path as string,
          args.content as string,
          args.heading as string | undefined
        );
        return {
          content: [
            {
              type: 'text',
              text: `Successfully appended content to: ${args.path}`,
            },
          ],
        };
      }

      case 'delete_note': {
        await client.deleteNote(args.path as string);
        return {
          content: [
            {
              type: 'text',
              text: `Successfully deleted note: ${args.path}`,
            },
          ],
        };
      }

      case 'list_notes': {
        const files = await client.listFiles();
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(files, null, 2),
            },
          ],
        };
      }

      case 'search_notes': {
        const results = await client.search(args.query as string);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(results, null, 2),
            },
          ],
        };
      }

      case 'get_daily_note': {
        const content = await client.getDailyNote();
        return {
          content: [
            {
              type: 'text',
              text: content,
            },
          ],
        };
      }

      case 'get_periodic_note': {
        const content = await client.getPeriodicNote(
          args.period as 'daily' | 'weekly' | 'monthly',
          args.date as string | undefined
        );
        return {
          content: [
            {
              type: 'text',
              text: content,
            },
          ],
        };
      }

      case 'list_commands': {
        const commands = await client.listCommands();
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(commands, null, 2),
            },
          ],
        };
      }

      case 'execute_command': {
        await client.executeCommand(args.commandId as string);
        return {
          content: [
            {
              type: 'text',
              text: `Successfully executed command: ${args.commandId}`,
            },
          ],
        };
      }

      case 'get_active_file': {
        const path = await client.getActiveFile();
        return {
          content: [
            {
              type: 'text',
              text: path,
            },
          ],
        };
      }

      case 'open_note': {
        await client.openFile(args.path as string, args.newLeaf as boolean | undefined);
        return {
          content: [
            {
              type: 'text',
              text: `Opened note: ${args.path}`,
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${errorMessage}`,
        },
      ],
      isError: true,
    };
  }
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Obsidian MCP Server running on stdio');
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
