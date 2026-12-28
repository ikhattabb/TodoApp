using System.ComponentModel.DataAnnotations;
using TodoApi.Models;

namespace TodoApi.Endpoints;

public static class TodoEndpoints
{
    public static void MapTodoEndpoints(this WebApplication app)
    {
        var todos = app.MapGroup("/api/todos");

        // List all tasks. Optional filter: /api/todos?isDone=true
        todos.MapGet("/", (TodoStore store, bool? isDone) => store.GetAll(isDone));

        todos.MapGet("/{id:int}", (int id, TodoStore store) =>
            store.Get(id) is { } todo ? Results.Ok(todo) : Results.NotFound());

        todos.MapPost("/", (TodoInput input, TodoStore store) =>
        {
            if (Validate(input) is { } errors)
                return Results.ValidationProblem(errors);

            var todo = store.Add(input);
            return Results.Created($"/api/todos/{todo.Id}", todo);
        });

        todos.MapPut("/{id:int}", (int id, TodoInput input, TodoStore store) =>
        {
            if (Validate(input) is { } errors)
                return Results.ValidationProblem(errors);

            return store.Update(id, input) is { } todo ? Results.Ok(todo) : Results.NotFound();
        });

        todos.MapDelete("/{id:int}", (int id, TodoStore store) =>
            store.Delete(id) ? Results.NoContent() : Results.NotFound());
    }

    // Returns null when the input is valid.
    private static Dictionary<string, string[]>? Validate(TodoInput input)
    {
        var results = new List<ValidationResult>();
        var context = new ValidationContext(input);

        if (Validator.TryValidateObject(input, context, results, validateAllProperties: true))
            return null;

        return results.ToDictionary(
            r => r.MemberNames.FirstOrDefault() ?? "",
            r => new[] { r.ErrorMessage ?? "Invalid value" });
    }
}
