# MCP Basics: Restaurant Tool Server

A small [MCP](https://modelcontextprotocol.io) server that offers restaurant tools. Any MCP client, such as an agent, an IDE or the MCP Inspector, can connect to it and call them.

## The idea in 30 seconds

- A **tool** is a function with a name, typed arguments and a description.
- An **MCP server** publishes tools.
- An **MCP client** lists those tools and calls them.

```text
MCP client  --- list tools / call tool --->  mcp_server.py  --->  data.py
```

## Tools

| Tool | Arguments | Returns |
|---|---|---|
| `search_restaurants_by_cuisine` | `cuisine_type` | Restaurants with rating and price |
| `check_reservation_availability` | `restaurant_name`, `date`, `party_size` | Whether that date is free |
| `get_specialities` | `query` (cuisine, dish or empty) | Signature dishes and who serves them |

All data is sample data written into [backend/data.py](backend/data.py). Cuisines are Indian, Italian, Chinese and Mexican. Availability exists only for **2024-11-15 to 2024-11-17**, `party_size` does not change the answer, and nothing is actually booked.

## Requirements

- Python 3.10 or newer
- No API keys

## Setup

```bash
git clone https://github.com/manishpolishetty51-pixel/mcp-basics.git
cd mcp-basics/backend
python -m venv .venv
```

Activate the environment:

```bash
# Windows (PowerShell)
.venv\Scripts\Activate.ps1

# macOS / Linux
source .venv/bin/activate
```

Install the dependencies:

```bash
pip install -r requirements.txt
```

## Run the server

Run these from `backend/` with the environment active.

```bash
# Over HTTP, at http://127.0.0.1:8080/mcp
python mcp_server.py --http

# Over stdio, for clients that start the server themselves
python mcp_server.py
```

In stdio mode the server waits silently for a client. That is expected.

When hosting it, add `--host 0.0.0.0 --port <port>`. The server has no authentication, so anyone who has the address can call every tool.

## Try it

### Option 1: MCP Inspector (a web page, needs Node.js)

Start the server with `--http`, then in a second terminal:

```bash
npx @modelcontextprotocol/inspector
```

Choose **Streamable HTTP**, enter `http://127.0.0.1:8080/mcp`, connect, and open **Tools**.

### Option 2: a few lines of Python

Start the server with `--http`. Save this as `client.py` and run it in a second terminal with the same environment:

```python
import asyncio

from mcp import Client


async def main():
    async with Client("http://127.0.0.1:8080/mcp") as client:
        for tool in (await client.list_tools()).tools:
            print(tool.name, "-", tool.description)

        result = await client.call_tool(
            "search_restaurants_by_cuisine", {"cuisine_type": "Indian"}
        )
        print(result.structured_content)


asyncio.run(main())
```

### Option 3: add it to an MCP client

Point your client at the server with absolute paths:

```json
{
  "mcpServers": {
    "restaurant": {
      "command": "/absolute/path/to/backend/.venv/bin/python",
      "args": ["/absolute/path/to/backend/mcp_server.py"]
    }
  }
}
```

On Windows the command ends in `.venv/Scripts/python.exe`. The included [.mcp.json](.mcp.json) uses that Windows path.

## Run the tests

From `backend/`:

```bash
pip install pytest
python -m pytest tests
```

## Add your own tool

Add a function in [backend/mcp_server.py](backend/mcp_server.py):

```python
@mcp.tool()
def count_restaurants(cuisine_type: str) -> int:
    """Count the restaurants for a cuisine."""
    return len(search_restaurants_by_cuisine(cuisine_type))
```

The type hints become the argument schema and the docstring becomes the description. Restart the server to see it. Then add the name to `EXPECTED_TOOLS` in [backend/tests/test_mcp_server.py](backend/tests/test_mcp_server.py), or the listing test will fail.

## Use it from an agent

[Full-Restaurant-Agent](https://github.com/manishpolishetty51-pixel/Full-Restaurant-Agent) is an app whose LLM calls these tools over MCP.

## Project layout

```text
backend/
  mcp_server.py    the MCP server and its tools
  data.py          sample restaurant data
  tests/           MCP tests
```
