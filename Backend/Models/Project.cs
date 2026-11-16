namespace Backend.Models;

public class Project
{
    public int Id { get; set; }
    public string Title {get; set;} = string.Empty;
    public string Description {get; set;} = string.Empty;
    public string Category {get; set;} = string.Empty; 
    public string GitHubUrl {get; set;} = string.Empty;
    public string? ImageUrl { get; set; }
    public DateTime CreatedDate {get; set;} = DateTime.UtcNow;
}