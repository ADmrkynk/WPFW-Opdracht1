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

    [Theory]
    [InlineData("POST", "/api/projects")]
    [InlineData("PUT", "/api/projects/1")]
    [InlineData("DELETE", "/api/projects/1")]
    public async Task WriteEndpoints_Unauthenticated_ReturnsUnauthorized(string method, string url)
    {
        // Arrange
        var client = _factory.CreateClientWithCookies();
        var request = new HttpRequestMessage(new HttpMethod(method), url);
        if (method is "POST" or "PUT")
        {
            request.Content = JsonContent.Create(new CreateProjectDto("Test", "Beschrijving", "Web", "https://github.com/test"));
        }

        // Act
        var response = await client.SendAsync(request);

        // Assert
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Theory]
    [InlineData("POST", "/api/projects")]
    [InlineData("PUT", "/api/projects/1")]
    [InlineData("DELETE", "/api/projects/1")]
    public async Task WriteEndpoints_AsGast_ReturnsForbidden(string method, string url)
    {
        // Arrange
        var client = _factory.CreateClientWithCookies();
        var email = $"gast_proj_{Guid.NewGuid()}@test.local";
        const string password = "Password123!";
        await _factory.PostWithCsrfAsync(client, "/auth/register", new { email, password });
        await _factory.PostWithCsrfAsync(client, "/auth/login", new { email, password });

        var request = new HttpRequestMessage(new HttpMethod(method), url);
        if (method is "POST" or "PUT")
        {
            request.Content = JsonContent.Create(new CreateProjectDto("Gast Project", "Mag niet", "Web", "https://github.com/test"));
        }

        // Act
        var response = await _factory.SendWithCsrfAsync(client, request);

        // Assert
        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }
    

    [Theory]
    [InlineData("editor@test.local", "Editor123!")]
    [InlineData("admin@test.local", "Admin123!")]
    public async Task CreateProject_AsEditorOrAdmin_CreatesAndPersistsProject(string email, string password)
    {
        // Arrange
        var client = await _factory.CreateAuthenticatedClientAsync(email, password);
        var dto = new CreateProjectDto("Portfolio API", "Beveiligd project", "Backend", "https://github.com/test");

        // Act
        var response = await _factory.PostWithCsrfAsync(client, "/api/projects", dto);

        // Assert
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var created = await response.Content.ReadFromJsonAsync<ProjectDto>();
        Assert.NotNull(created);
        Assert.Equal("Portfolio API", created.Title);

        var getResponse = await client.GetAsync($"/api/projects/{created.Id}");
        Assert.Equal(HttpStatusCode.OK, getResponse.StatusCode);
    }

    [Theory]
    [InlineData("editor@test.local", "Editor123!")]
    [InlineData("admin@test.local", "Admin123!")]
    public async Task UpdateProject_AsEditorOrAdmin_UpdatesExistingProject(string email, string password)
    {
        // Arrange
        var client = await _factory.CreateAuthenticatedClientAsync(email, password);
        var createRes = await _factory.PostWithCsrfAsync(client, "/api/projects",
            new CreateProjectDto("Oude Titel", "Oude desc", "Web", "https://github.com/oud"));
        var created = await createRes.Content.ReadFromJsonAsync<ProjectDto>();

        var updateDto = new UpdateProjectDto("Nieuwe Titel", "Nieuwe desc", "API", "https://github.com/nieuw");

        // Act
        var updateRes = await _factory.PutWithCsrfAsync(client, $"/api/projects/{created!.Id}", updateDto);

        // Assert
        Assert.Equal(HttpStatusCode.NoContent, updateRes.StatusCode);
        var fetched = await client.GetFromJsonAsync<ProjectDto>($"/api/projects/{created.Id}");
        Assert.Equal("Nieuwe Titel", fetched!.Title);
    }

    [Fact]
    public async Task UpdateProject_UnknownId_ReturnsNotFound()
    {
        // Arrange
        var client = await _factory.CreateAuthenticatedClientAsync("editor@test.local", "Editor123!");
        var updateDto = new UpdateProjectDto("Titel", "Desc", "API", "https://github.com/x");

        // Act
        var response = await _factory.PutWithCsrfAsync(client, "/api/projects/99999", updateDto);

        // Assert
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Theory]
    [InlineData("admin@test.local", "Admin123!")]
    [InlineData("editor@test.local", "Editor123!")]
    public async Task DeleteProject_AsAdminOrEditor_RemovesProject(string email, string password)
    {
        // Arrange
        var client = await _factory.CreateAuthenticatedClientAsync(email, password);
        var createRes = await _factory.PostWithCsrfAsync(client, "/api/projects",
            new CreateProjectDto("Te verwijderen", "Desc", "Web", "https://github.com/del"));
        var created = await createRes.Content.ReadFromJsonAsync<ProjectDto>();

        // Act
        var deleteRes = await _factory.DeleteWithCsrfAsync(client, $"/api/projects/{created!.Id}");

        // Assert
        Assert.Equal(HttpStatusCode.NoContent, deleteRes.StatusCode);
        var getRes = await client.GetAsync($"/api/projects/{created.Id}");
        Assert.Equal(HttpStatusCode.NotFound, getRes.StatusCode);
    }

    [Fact]
    public async Task CreateProject_WithoutCsrfToken_ReturnsBadRequest()
    {
        // Arrange
        var client = await _factory.CreateAuthenticatedClientAsync("editor@test.local", "Editor123!");
        var dto = new CreateProjectDto("Zonder CSRF", "Moet geblokkeerd worden", "Backend", "https://github.com/test");

        // Act
        var response = await client.PostAsJsonAsync("/api/projects", dto);

        // Assert
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }
}

