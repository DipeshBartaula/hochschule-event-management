# EventCraft MCP Server

Natural language interface to the EventCraft API using the Model Context Protocol (MCP).

## Overview

This MCP server automatically generates tools from the EventCraft OpenAPI specification, enabling you to interact with the EventCraft backend using natural language in Antigravity IDE.

**Features:**
- 🔄 Auto-generates ~50 tools from OpenAPI spec
- 🔐 Built-in authentication with JWT token management
- 📝 Intelligent tool descriptions for better LLM understanding
- 🏷️ Tools organized by category (Auth, Events, Users, Organizer, etc.)
- ⚡ Real-time API communication

## Installation

```bash
cd Backend/mcp-server
npm install
npm run build
```

## Configuration

The MCP server will be automatically available in Antigravity IDE. Configure it in your MCP settings:

```json
{
  "mcpServers": {
    "eventcraft-api": {
      "command": "node",
      "args": ["/path/to/gdsd-project-group-3/Backend/mcp-server/dist/index.js"],
      "env": {
        "API_BASE_URL": "http://localhost:3000"
      }
    }
  }
}
```

## Usage

### Authentication

First, login to get access to protected endpoints:

```
Login to EventCraft as admin@hs-fulda.de with password Password123!
```

The server will call the `auth-login` tool and store your JWT token for subsequent requests.

### Example Queries

**Event Management:**
```
List all pending events
Show me upcoming events
Get details for event with ID 5
Approve event with ID 3
```

**User Management:**
```
Get my profile
List all users (admin only)
Get user profile for user ID 10
```

**Search & Filter:**
```
Search for events about "tech"
Find events in Berlin
Show me conference events
```

**Organizer Dashboard:**
```
Show my dashboard statistics
Get my top performing events
Show recent reviews for my events
```

## Available Tools

The server provides ~50 tools organized into categories:

### Auth
- `auth-login` - Login with email and password
- `auth-logout` - Clear authentication token
- `auth-status` - Check current auth status
- `AuthController_me` - Get current user profile
- `AuthController_signin` - Register new user

### Events
- `EventsController_findAll` - List all approved events
- `EventsController_searchByTitle` - Search events by title
- `EventsController_searchAndFilter` - Advanced search with filters
- `EventsController_createEvent` - Create new event (owner)
- `EventsController_updateEvent` - Update event (owner)
- `EventsController_approve` - Approve event (admin)
- `EventsController_disapprove` - Disapprove event (admin)
- And many more...

### Users
- `UsersController_getProfile` - Get your profile
- `UsersController_findUsersForAdmin` - List users (admin)
- `UsersController_getUserProfile` - Get user profile (admin)
- `UsersController_updateUserStatus` - Toggle user status (admin)

### Organizer
- `OrganizerController_getDashboardStats` - Dashboard statistics
- `OrganizerController_getTopEvents` - Top performing events
- `OrganizerController_getAnalyticsInsights` - Analytics insights

### Chat
- `ChatController_chatWithOwner` - Start chat with event owner
- `ChatController_handlePivateChat` - Private chat
- `ChatController_getChatInbox` - Get chat inbox

### Categories, Filter, Home
- Various tools for categories, filtering, and home page data

## Development

**Build:**
```bash
npm run build
```

**Watch mode:**
```bash
npm run dev
```

**Test with MCP Inspector:**
```bash
npm run inspector
```

## Architecture

The EventCraft MCP Server acts as a bridge between the Model Context Protocol (used by Antigravity) and the EventCraft REST API.

### System Flow

```mermaid
graph TD
    User([User]) <--> LLM[Antigravity LLM]
    LLM <--> MCP[MCP Server]
    
    subgraph "MCP Server Components"
        MCP --> Parser[OpenAPI Parser]
        MCP --> Gen[Tool Generator]
        MCP --> Client[API Client]
        Client --> Auth[Auth Manager]
    end
    
    Client <--> API[EventCraft Backend]
    API <--> DB[(Prisma / MySQL)]
```

### Component Breakdown

| Component | Responsibility |
| :--- | :--- |
| **Index (`index.ts`)** | Main entry point. Implements MCP lifecycle (ListTools, CallTool) and routes requests. |
| **OpenAPI Parser (`openapi-parser.ts`)** | Loads and validates the `openapi.json` specification from the backend. |
| **Tool Generator (`tool-generator.ts`)** | Dynamically maps OpenAPI endpoints to MCP tool definitions with descriptions and schemas. |
| **API Client (`api-client.ts`)** | Handles raw HTTP communication with the backend using Axios. |
| **Auth Manager (`auth-manager.ts`)** | Manages JWT tokens and injects `Authorization` headers into API requests. |

## Tool Call Lifecycle

1.  **Discovery**: On startup, the server parses `openapi.json` and announces available tools to the LLM.
2.  **Request**: The LLM selects a tool Based on your query (e.g., `list-events`) and prepares the arguments.
3.  **Validation**: The MCP server validates the provided arguments against the tool's schema.
4.  **Auth Injection**: If the endpoint requires authentication, the `Auth Manager` provides the stored JWT token.
5.  **Execution**: The `API Client` executes the HTTP request (GET, POST, etc.) to the backend.
6.  **Response**: The backend result is returned to the LLM, formatted as a standard MCP text response.

## Error Handling

The server provides helpful error messages:
- **401**: Authentication failed - prompts to login again
- **403**: Access forbidden - insufficient permissions
- **404**: Resource not found - check ID or path
- **Other**: Detailed API error messages

## Troubleshooting

**Server not appearing in Antigravity:**
- Ensure the server is built: `npm run build`
- Check the path in MCP configuration is correct
- Restart Antigravity IDE

**Authentication errors:**
- Use `auth-login` tool before accessing protected endpoints
- Check your credentials are correct
- Verify the backend is running on `http://localhost:3000`

**API connection errors:**
- Ensure EventCraft backend is running
- Check `API_BASE_URL` environment variable
- Verify network connectivity

## License

MIT
