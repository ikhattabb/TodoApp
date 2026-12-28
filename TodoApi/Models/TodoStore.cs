using System.Text.Json;

namespace TodoApi.Models;

public class TodoStore
{
    private readonly string _path;
    private readonly List<Todo> _todos;
    private readonly Lock _lock = new();

    public TodoStore(string path)
    {
        _path = path;
        _todos = File.Exists(path)
            ? JsonSerializer.Deserialize<List<Todo>>(File.ReadAllText(path)) ?? []
            : [];
    }

    public List<Todo> GetAll(bool? isDone)
    {
        lock (_lock)
            return _todos.Where(t => isDone == null || t.IsDone == isDone).ToList();
    }

    public Todo? Get(int id)
    {
        lock (_lock)
            return _todos.FirstOrDefault(t => t.Id == id);
    }

    public Todo Add(TodoInput input)
    {
        lock (_lock)
        {
            var id = _todos.Count == 0 ? 1 : _todos.Max(t => t.Id) + 1;
            var todo = new Todo(id, input.Title.Trim(), input.IsDone, DateTime.UtcNow);
            _todos.Add(todo);
            Save();
            return todo;
        }
    }

    public Todo? Update(int id, TodoInput input)
    {
        lock (_lock)
        {
            var index = _todos.FindIndex(t => t.Id == id);
            if (index < 0) return null;

            _todos[index] = _todos[index] with { Title = input.Title.Trim(), IsDone = input.IsDone };
            Save();
            return _todos[index];
        }
    }

    public bool Delete(int id)
    {
        lock (_lock)
        {
            if (_todos.RemoveAll(t => t.Id == id) == 0) return false;
            Save();
            return true;
        }
    }

    private void Save() => File.WriteAllText(_path, JsonSerializer.Serialize(_todos));
}
