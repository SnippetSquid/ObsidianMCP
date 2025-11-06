/**
 * Client for interacting with Obsidian Local REST API
 */

export interface ObsidianConfig {
  apiUrl: string;
  apiKey: string;
}

export interface Note {
  path: string;
  content: string;
  tags?: string[];
  frontmatter?: Record<string, any>;
}

export interface SearchResult {
  filename: string;
  score: number;
  matches?: Array<{ context: string }>;
}

export interface DirectoryEntry {
  path: string;
  isFolder: boolean;
}

export class ObsidianClient {
  private baseUrl: string;
  private apiKey: string;

  constructor(config: ObsidianConfig) {
    this.baseUrl = config.apiUrl.replace(/\/$/, '');
    this.apiKey = config.apiKey;
  }

  private async request<T>(
    method: string,
    path: string,
    body?: any,
    headers?: Record<string, string>
  ): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const response = await fetch(url, {
      method,
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP ${response.status}: ${errorText}`);
    }

    // Handle empty responses
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      return await response.json();
    }

    return await response.text() as T;
  }

  /**
   * Get content of a specific note
   */
  async getNote(path: string): Promise<string> {
    return await this.request<string>('GET', `/vault/${encodeURIComponent(path)}`);
  }

  /**
   * Create or update a note
   */
  async putNote(path: string, content: string): Promise<void> {
    await this.request('PUT', `/vault/${encodeURIComponent(path)}`, content, {
      'Content-Type': 'text/markdown',
    });
  }

  /**
   * Update a specific section of a note
   */
  async patchNote(path: string, content: string, heading?: string): Promise<void> {
    const params = heading ? `?heading=${encodeURIComponent(heading)}` : '';
    await this.request('PATCH', `/vault/${encodeURIComponent(path)}${params}`, content, {
      'Content-Type': 'text/markdown',
    });
  }

  /**
   * Delete a note
   */
  async deleteNote(path: string): Promise<void> {
    await this.request('DELETE', `/vault/${encodeURIComponent(path)}`);
  }

  /**
   * List files in the vault
   */
  async listFiles(): Promise<string[]> {
    return await this.request<string[]>('GET', '/vault/');
  }

  /**
   * Search for notes
   */
  async search(query: string): Promise<SearchResult[]> {
    return await this.request<SearchResult[]>('POST', '/search/', { query });
  }

  /**
   * Get the daily note (or create it if it doesn't exist)
   */
  async getDailyNote(): Promise<string> {
    return await this.request<string>('GET', '/periodic/daily/');
  }

  /**
   * Get a specific periodic note
   */
  async getPeriodicNote(period: 'daily' | 'weekly' | 'monthly', date?: string): Promise<string> {
    const path = date ? `/periodic/${period}/${date}` : `/periodic/${period}/`;
    return await this.request<string>('GET', path);
  }

  /**
   * List available commands
   */
  async listCommands(): Promise<Array<{ id: string; name: string }>> {
    return await this.request<Array<{ id: string; name: string }>>('GET', '/commands/');
  }

  /**
   * Execute a command
   */
  async executeCommand(commandId: string): Promise<void> {
    await this.request('POST', `/commands/${encodeURIComponent(commandId)}/`);
  }

  /**
   * Get active file path
   */
  async getActiveFile(): Promise<string> {
    return await this.request<string>('GET', '/active/');
  }

  /**
   * Open a specific file
   */
  async openFile(path: string, newLeaf?: boolean): Promise<void> {
    const params = newLeaf ? '?newLeaf=true' : '';
    await this.request('POST', `/open/${encodeURIComponent(path)}${params}`);
  }
}
