# Todo API

A small REST API for managing tasks, built with **ASP.NET Core 10** (Minimal APIs). No external packages.

## Features

- Create, read, update and delete tasks
- Filter tasks by status
- Input validation
- Data saved to a local `todos.json` file

## Run it

You need the [.NET 10 SDK](https://dotnet.microsoft.com/en-us/download/dotnet/10.0).

```bash
dotnet run
```

The React interface is served at http://localhost:5000 from the included wwwroot directory. See the [project guide](../README.md) for frontend development. Try the requests in `requests.http` with Visual Studio or the VS Code REST Client extension, or open http://localhost:5000/api/todos in a browser.

## Endpoints

| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/todos` | List all tasks |
| GET | `/api/todos?isDone=true` | List finished tasks |
| GET | `/api/todos/{id}` | Get one task |
| POST | `/api/todos` | Create a task |
| PUT | `/api/todos/{id}` | Update a task |
| DELETE | `/api/todos/{id}` | Delete a task |

Example body for POST and PUT:

```json
{ "title": "Learn ASP.NET Core", "isDone": false }
```

## Project structure

```
Program.cs       App setup
Models/          Data types and storage
Endpoints/       API routes
```
