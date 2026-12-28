using System.ComponentModel.DataAnnotations;

namespace TodoApi.Models;

public record Todo(int Id, string Title, bool IsDone, DateTime CreatedAt);

public record TodoInput(
    [property: Required, StringLength(200)] string Title,
    bool IsDone = false);
