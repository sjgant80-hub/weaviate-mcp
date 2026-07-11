#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';

const TOOLS = [
  {
    "name": "weaviateRoot",
    "description": "GET / · List available endpoints",
    "inputSchema": {
      "type": "object",
      "properties": {}
    }
  },
  {
    "name": "weaviateWellknownLiveness",
    "description": "GET /.well-known/live · Check application liveness",
    "inputSchema": {
      "type": "object",
      "properties": {}
    }
  },
  {
    "name": "weaviateWellknownReadiness",
    "description": "GET /.well-known/ready · Check application readiness",
    "inputSchema": {
      "type": "object",
      "properties": {}
    }
  },
  {
    "name": "getWellKnownOpenidConfiguration",
    "description": "GET /.well-known/openid-configuration · Get OIDC configuration",
    "inputSchema": {
      "type": "object",
      "properties": {}
    }
  },
  {
    "name": "replicate",
    "description": "POST /replication/replicate · Initiate a replica movement",
    "inputSchema": {
      "type": "object",
      "properties": {
        "body": {
          "type": "string"
        }
      }
    }
  },
  {
    "name": "deleteAllReplications",
    "description": "DELETE /replication/replicate · Delete all replication operations",
    "inputSchema": {
      "type": "object",
      "properties": {}
    }
  },
  {
    "name": "forceDeleteReplications",
    "description": "POST /replication/replicate/force-delete · Force delete replication operations",
    "inputSchema": {
      "type": "object",
      "properties": {
        "body": {
          "type": "string"
        }
      }
    }
  },
  {
    "name": "replicationDetails",
    "description": "GET /replication/replicate/{id} · Retrieve a replication operation",
    "inputSchema": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        },
        "includeHistory": {
          "type": "string"
        }
      }
    }
  },
  {
    "name": "deleteReplication",
    "description": "DELETE /replication/replicate/{id} · Delete a replication operation",
    "inputSchema": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        }
      }
    }
  },
  {
    "name": "listReplication",
    "description": "GET /replication/replicate/list · List replication operations",
    "inputSchema": {
      "type": "object",
      "properties": {
        "targetNode": {
          "type": "string"
        },
        "collection": {
          "type": "string"
        },
        "shard": {
          "type": "string"
        },
        "includeHistory": {
          "type": "string"
        }
      }
    }
  },
  {
    "name": "cancelReplication",
    "description": "POST /replication/replicate/{id}/cancel · Cancel a replication operation",
    "inputSchema": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        }
      }
    }
  },
  {
    "name": "getCollectionShardingState",
    "description": "GET /replication/sharding-state · Get sharding state",
    "inputSchema": {
      "type": "object",
      "properties": {
        "collection": {
          "type": "string"
        },
        "shard": {
          "type": "string"
        }
      }
    }
  },
  {
    "name": "getReplicationScalePlan",
    "description": "GET /replication/scale · Get replication scale plan",
    "inputSchema": {
      "type": "object",
      "properties": {
        "collection": {
          "type": "string"
        },
        "replicationFactor": {
          "type": "string"
        }
      }
    }
  },
  {
    "name": "applyReplicationScalePlan",
    "description": "POST /replication/scale · Apply replication scaling plan",
    "inputSchema": {
      "type": "object",
      "properties": {
        "body": {
          "type": "string"
        }
      }
    }
  },
  {
    "name": "getOwnInfo",
    "description": "GET /users/own-info · Get current user info",
    "inputSchema": {
      "type": "object",
      "properties": {}
    }
  },
  {
    "name": "listAllUsers",
    "description": "GET /users/db · List all users",
    "inputSchema": {
      "type": "object",
      "properties": {
        "includeLastUsedTime": {
          "type": "string"
        }
      }
    }
  },
  {
    "name": "getUserInfo",
    "description": "GET /users/db/{user_id} · Get user info",
    "inputSchema": {
      "type": "object",
      "properties": {
        "user_id": {
          "type": "string"
        },
        "includeLastUsedTime": {
          "type": "string"
        }
      }
    }
  },
  {
    "name": "createUser",
    "description": "POST /users/db/{user_id} · Create a new user",
    "inputSchema": {
      "type": "object",
      "properties": {
        "user_id": {
          "type": "string"
        },
        "body": {
          "type": "string"
        }
      }
    }
  },
  {
    "name": "deleteUser",
    "description": "DELETE /users/db/{user_id} · Delete a user",
    "inputSchema": {
      "type": "object",
      "properties": {
        "user_id": {
          "type": "string"
        }
      }
    }
  },
  {
    "name": "rotateUserApiKey",
    "description": "POST /users/db/{user_id}/rotate-key · Rotate API key of a user",
    "inputSchema": {
      "type": "object",
      "properties": {
        "user_id": {
          "type": "string"
        }
      }
    }
  },
  {
    "name": "activateUser",
    "description": "POST /users/db/{user_id}/activate · Activate a user",
    "inputSchema": {
      "type": "object",
      "properties": {
        "user_id": {
          "type": "string"
        }
      }
    }
  },
  {
    "name": "deactivateUser",
    "description": "POST /users/db/{user_id}/deactivate · Deactivate a user",
    "inputSchema": {
      "type": "object",
      "properties": {
        "user_id": {
          "type": "string"
        },
        "body": {
          "type": "string"
        }
      }
    }
  },
  {
    "name": "getRoles",
    "description": "GET /authz/roles · Get all roles",
    "inputSchema": {
      "type": "object",
      "properties": {}
    }
  },
  {
    "name": "createRole",
    "description": "POST /authz/roles · Create new role",
    "inputSchema": {
      "type": "object",
      "properties": {
        "body": {
          "type": "string"
        }
      }
    }
  },
  {
    "name": "addPermissions",
    "description": "POST /authz/roles/{id}/add-permissions · Add permissions to a role",
    "inputSchema": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        },
        "body": {
          "type": "string"
        }
      }
    }
  },
  {
    "name": "removePermissions",
    "description": "POST /authz/roles/{id}/remove-permissions · Remove permissions from a role",
    "inputSchema": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        },
        "body": {
          "type": "string"
        }
      }
    }
  },
  {
    "name": "getRole",
    "description": "GET /authz/roles/{id} · Get a role",
    "inputSchema": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        }
      }
    }
  },
  {
    "name": "deleteRole",
    "description": "DELETE /authz/roles/{id} · Delete a role",
    "inputSchema": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        }
      }
    }
  },
  {
    "name": "hasPermission",
    "description": "POST /authz/roles/{id}/has-permission · Check whether a role possesses a permission",
    "inputSchema": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        },
        "body": {
          "type": "string"
        }
      }
    }
  },
  {
    "name": "getUsersForRoleDeprecated",
    "description": "GET /authz/roles/{id}/users · Get users assigned to a role",
    "inputSchema": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        }
      }
    }
  },
  {
    "name": "getUsersForRole",
    "description": "GET /authz/roles/{id}/user-assignments · Get users assigned to a role",
    "inputSchema": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        }
      }
    }
  },
  {
    "name": "getGroupsForRole",
    "description": "GET /authz/roles/{id}/group-assignments · Get groups that have a specific role assigned",
    "inputSchema": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        }
      }
    }
  },
  {
    "name": "getRolesForUserDeprecated",
    "description": "GET /authz/users/{id}/roles · Get roles assigned to a user",
    "inputSchema": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        }
      }
    }
  },
  {
    "name": "getRolesForUser",
    "description": "GET /authz/users/{id}/roles/{userType} · Get roles assigned to a user",
    "inputSchema": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        },
        "userType": {
          "type": "string"
        },
        "includeFullRoles": {
          "type": "string"
        }
      }
    }
  },
  {
    "name": "assignRoleToUser",
    "description": "POST /authz/users/{id}/assign · Assign a role to a user",
    "inputSchema": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        },
        "body": {
          "type": "string"
        }
      }
    }
  },
  {
    "name": "revokeRoleFromUser",
    "description": "POST /authz/users/{id}/revoke · Revoke a role from a user",
    "inputSchema": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        },
        "body": {
          "type": "string"
        }
      }
    }
  },
  {
    "name": "assignRoleToGroup",
    "description": "POST /authz/groups/{id}/assign · Assign a role to a group",
    "inputSchema": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        },
        "body": {
          "type": "string"
        }
      }
    }
  },
  {
    "name": "revokeRoleFromGroup",
    "description": "POST /authz/groups/{id}/revoke · Revoke a role from a group",
    "inputSchema": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        },
        "body": {
          "type": "string"
        }
      }
    }
  },
  {
    "name": "getRolesForGroup",
    "description": "GET /authz/groups/{id}/roles/{groupType} · Get roles assigned to a specific group",
    "inputSchema": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        },
        "groupType": {
          "type": "string"
        },
        "includeFullRoles": {
          "type": "string"
        }
      }
    }
  },
  {
    "name": "getGroups",
    "description": "GET /authz/groups/{groupType} · List all groups of a specific type",
    "inputSchema": {
      "type": "object",
      "properties": {
        "groupType": {
          "type": "string"
        }
      }
    }
  }
];
const UPSTREAM = process.env.UPSTREAM || 'https://weaviate.io';
const APIKEY = process.env.WEAVIATE_KEY || process.env.API_KEY || '';

const server = new Server({ name: 'weaviate-mcp', version: '1.0.0' }, { capabilities: { tools: {} } });
server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));
server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const tool = TOOLS.find(t => t.name === req.params.name);
  if (!tool) throw new Error('unknown tool');
  const args = req.params.arguments || {};
  const path = tool.description.match(/(GET|POST|PUT|PATCH|DELETE) (\S+)/) || [];
  const method = path[1] || 'GET';
  let url = new URL(path[2] || '/', UPSTREAM);
  for (const [k, v] of Object.entries(args)) if (typeof v === 'string' && url.pathname.includes('{' + k + '}')) url.pathname = url.pathname.replace('{' + k + '}', v);
  const opts = { method, headers: { Authorization: APIKEY ? 'Bearer ' + APIKEY : '' } };
  if (method !== 'GET' && Object.keys(args).length) { opts.body = JSON.stringify(args); opts.headers['Content-Type'] = 'application/json'; }
  const res = await fetch(url, opts);
  const txt = await res.text();
  return { content: [{ type: 'text', text: txt.slice(0, 4000) }] };
});

await server.connect(new StdioServerTransport());
console.error('weaviate-mcp v1.0.0 · stdio ready · 40 tools');
