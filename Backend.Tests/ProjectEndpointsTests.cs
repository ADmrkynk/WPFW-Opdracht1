using System.Net;
using System.Net.Http.Json;
using Backend.DTOs;

namespace Backend.Tests;

public class ProjectEndpointsTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly CustomWebApplicationFactory _factory;

    public ProjectEndpointsTests(CustomWebApplicationFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task GetAllProjects_Public_ReturnsOk()
    {
        // Arrange
        var client = _factory.CreateClientWithCookies();

        // Act
        var response = await client.GetAsync("/api/projects");

        // Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var projects = await response.Content.ReadFromJsonAsync<List<ProjectDto>>();
        Assert.NotNull(projects);
    }

    [Fact]
    public async Task GetProjectById_UnknownId_ReturnsNotFound()
    {
        // Arrange
        var client = _factory.CreateClientWithCookies();

        // Act
        var response = await client.GetAsync("/api/projects/99999");

        // Assert
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task CreateProject_Unauthenticated_ReturnsUnauthorized()
    {
        // Arrange
        var client = _factory.CreateClientWithCookies();
        var dto = new CreateProjectDto("Test", "Beschrijving", "Web", "https://github.com/test");

        // Act
        var response = await client.PostAsJsonAsync("/api/projects", dto);

        // Assert
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task CreateProject_AsGast_ReturnsForbidden()
    {
        // Arrange
        var client = _factory.CreateClientWithCookies();
        var email = $"gast_proj_{Guid.NewGuid()}@test.local";
        const string password = "Password123!";
        await client.PostAsJsonAsync("/auth/register", new { email, password });
        await client.PostAsJsonAsync("/auth/login", new { email, password });

        var dto = new CreateProjectDto("Gast Project", "Mag niet", "Web", "https://github.com/test");

        // Act
        var response = await client.PostAsJsonAsync("/api/projects", dto);

        // Assert
        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }
}
