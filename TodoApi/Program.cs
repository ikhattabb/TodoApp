using TodoApi.Endpoints;
using TodoApi.Models;

var builder = WebApplication.CreateBuilder(args);

// One shared store for the whole app.
builder.Services.AddSingleton(
    new TodoStore(Path.Combine(builder.Environment.ContentRootPath, "todos.json")));

var app = builder.Build();

// Serve the React build at / and keep the JSON API at /api/todos.
app.UseDefaultFiles();
app.UseStaticFiles();
app.MapTodoEndpoints();

app.Run();
