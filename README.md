# Obsidian MCP Server

A Model Context Protocol (MCP) server that integrates with Obsidian through the [Local REST API plugin](https://github.com/coddingtonbear/obsidian-local-rest-api). This enables AI assistants like Claude to interact with your Obsidian vault programmatically.

## Features

- **Note Management**: Read, create, update, and delete notes
- **Search**: Search through your vault's content
- **Periodic Notes**: Access daily, weekly, and monthly notes
- **Commands**: List and execute Obsidian commands
- **Navigation**: Get active file and open specific notes

## Prerequisites

1. **Obsidian** with the **Local REST API** plugin installed and configured
   - Install from Obsidian Community Plugins: Search for "Local REST API"
   - Configure the plugin in Settings → Local REST API
   - Note your API key and port (default: 27124)

2. **Node.js** 18 or higher

## Installation

1. Clone this repository:
```bash
git clone <repository-url>
cd ObsidianMCP
```

2. Install dependencies:
```bash
npm install
```

3. Build the project:
```bash
npm run build
```

4. Configure your environment:
```bash
cp .env.example .env
# Edit .env with your Obsidian API URL and API key
```

## Configuration

### Environment Variables

Create a `.env` file with:

```env
OBSIDIAN_API_URL=https://127.0.0.1:27124
OBSIDIAN_API_KEY=your_api_key_here
```

Get your API key from: **Obsidian → Settings → Local REST API → Show API Key**

### Claude Desktop Configuration

Add to your Claude Desktop configuration file:

**macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
**Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "obsidian": {
      "command": "node",
      "args": ["/absolute/path/to/ObsidianMCP/dist/index.js"],
      "env": {
        "OBSIDIAN_API_URL": "https://127.0.0.1:27124",
        "OBSIDIAN_API_KEY": "your_api_key_here"
      }
    }
  }
}
```

**Important**: Use the absolute path to the built `index.js` file.

## Available Tools

The server provides the following tools for AI assistants:

### Note Operations
- `read_note` - Read the content of a note
- `create_or_update_note` - Create a new note or update existing
- `append_to_note` - Append content to a note (optionally under a heading)
- `delete_note` - Delete a note
- `list_notes` - List all notes in the vault

### Search & Discovery
- `search_notes` - Search for notes using a query string
- `get_active_file` - Get the currently active file path

### Periodic Notes
- `get_daily_note` - Get or create today's daily note
- `get_periodic_note` - Get daily, weekly, or monthly notes

### Commands & Navigation
- `list_commands` - List all available Obsidian commands
- `execute_command` - Execute an Obsidian command by ID
- `open_note` - Open a specific note in Obsidian

## Usage Examples

Once configured, you can ask Claude to interact with your Obsidian vault:

- "Read my daily note"
- "Create a new note called 'Meeting Notes' with today's agenda"
- "Search for notes containing 'project alpha'"
- "List all notes in my vault"
- "Append this task list to my TODO note"

## Development

### Build
```bash
npm run build
```

### Watch Mode
```bash
npm run watch
```

## Troubleshooting

### Connection Issues
- Ensure Obsidian is running with the Local REST API plugin enabled
- Verify your API key is correct
- Check that the API URL matches your plugin configuration
- If using HTTPS (default), ensure the certificate is trusted

### API Key Location
Find your API key in: **Obsidian → Settings → Local REST API → Show API Key**

### Port Conflicts
The default port is 27124. If changed in Obsidian, update your configuration accordingly.

## Security Notes

- The API key provides full access to your Obsidian vault
- Keep your API key secure and never commit it to version control
- The Local REST API uses HTTPS by default for secure communication
- Only run this server in trusted environments

## License

MIT

## Credits

Built for use with:
- [Model Context Protocol (MCP)](https://modelcontextprotocol.io/)
- [Obsidian Local REST API](https://github.com/coddingtonbear/obsidian-local-rest-api)
