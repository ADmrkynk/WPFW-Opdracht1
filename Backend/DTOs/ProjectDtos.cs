namespace Backend.DTOs;

public record ProjectDto(
    int Id,
    string Title,
    string Description,
    string Category,
    string GitHubUrl,
    DateTime CreatedDate,
    string? ImageUrl = null
);

public record CreateProjectDto(
    string Title,
    string Description,
    string Category,
    string GitHubUrl,
    string? ImageUrl = null
);

public record UpdateProjectDto (
    string Title,
    string Description,
    string Category,
    string GitHubUrl,
    string? ImageUrl = null
);

