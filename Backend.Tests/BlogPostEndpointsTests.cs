using System.Net;
using System.Net.Http.Json;
using Backend.DTOs;

namespace Backend.Tests;

public class BlogPostEndpointsTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly CustomWebApplicationFactory _factory;

    public BlogPostEndpointsTests(CustomWebApplicationFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task GetAllBlogposts_Public_ReturnsOk()
    {
        //Arrange
        var client = _factory.CreateClientWithCookies();

        //Act
        var response = await client.GetAsync("/api/blogposts");

        //Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var posts = await response.Content.ReadFromJsonAsync<List<BlogPostDto>>();
        Assert.NotNull(posts);

    }

    [Fact]
    public async Task GetBlogPostById_UnknownId_ReturnsNotFound()
    {
        //Arrange
        var client = _factory.CreateClientWithCookies();

        //Act
        var response = await client.GetAsync("/api/blogposts/99999");

        //Assert
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Theory]
    [InlineData("POST", "/api/blogposts")]
    [InlineData("PUT", "/api/blogposts/1")]
    [InlineData("DELETE", "/api/blogposts/1")]
    public async Task WriteEndpoints_Unauthenticated_ReturnsUnauthorized(string method, string url)
    {
        // Arrange
        var client = _factory.CreateClientWithCookies();
        var request = new HttpRequestMessage(new HttpMethod(method), url);
        if (method is "POST" or "PUT")
        {
            request.Content = JsonContent.Create(new CreateBlogPostDto("Test Blog", "Inhoud"));
        }

        // Act
        var response = await client.SendAsync(request);

        // Assert
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Theory]
    [InlineData("POST", "/api/blogposts")]
    [InlineData("PUT", "/api/blogposts/1")]
    [InlineData("DELETE", "/api/blogposts/1")]
    public async Task WriteEndpoints_AsGast_ReturnsForbidden(string method, string url)
    {
        // Arrange
        var client = _factory.CreateClientWithCookies();
        var email = $"gast_blog_{Guid.NewGuid()}@test.local";
        const string password = "Password123!";
        await _factory.PostWithCsrfAsync(client, "/auth/register", new { email, password });
        await _factory.PostWithCsrfAsync(client, "/auth/login", new { email, password });

        var request = new HttpRequestMessage(new HttpMethod(method), url);
        if (method is "POST" or "PUT")
        {
            request.Content = JsonContent.Create(new CreateBlogPostDto("Gast Blog", "Mag niet"));
        }

        // Act
        var response = await _factory.SendWithCsrfAsync(client, request);

        // Assert
        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Theory]
    [InlineData("editor@test.local", "Editor123!")]
    [InlineData("admin@test.local", "Admin123!")]
    public async Task CreateBlogPost_AsEditorOrAdmin_CreatesAndPersistsBlogPost(string email, string password)
    {
        //Arrange
        var client = await _factory.CreateAuthenticatedClientAsync (email, password);
        var dto = new CreateBlogPostDto ("Identity in .NET", "Uitleg over cookies en rollen.");

        //Act
        var response = await _factory.PostWithCsrfAsync(client, "/api/blogposts", dto);

        //Assert
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var created = await response.Content.ReadFromJsonAsync<BlogPostDto>();
        Assert.NotNull(created);
        Assert.Equal("Identity in .NET", created.Title);

        var getResponse = await client.GetAsync($"/api/blogposts/{created.Id}");
        Assert.Equal(HttpStatusCode.OK, getResponse.StatusCode);
    }

    [Theory]
    [InlineData("editor@test.local", "Editor123!")]
    [InlineData("admin@test.local", "Admin123!")]
    public async Task UpdateBlogPost_AsEditorOrAdmin_UpdatesExistingBlogPost(string email, string password)
    {
        // Arrange
        var client = await _factory.CreateAuthenticatedClientAsync(email, password);
        var createRes = await _factory.PostWithCsrfAsync(client, "/api/blogposts",
            new CreateBlogPostDto("Oude Blog", "Oude tekst"));
        var created = await createRes.Content.ReadFromJsonAsync<BlogPostDto>();
        var updateDto = new UpdateBlogPostDto("Bijgewerkte Blog", "Nieuwe tekst");

        // Act
        var updateRes = await _factory.PutWithCsrfAsync(client, $"/api/blogposts/{created!.Id}", updateDto);

        // Assert
        Assert.Equal(HttpStatusCode.NoContent, updateRes.StatusCode);
        var fetched = await client.GetFromJsonAsync<BlogPostDto>($"/api/blogposts/{created.Id}");
        Assert.Equal("Bijgewerkte Blog", fetched!.Title);
    }
    
    [Fact]
    public async Task UpdateBlogPost_UnknownId_ReturnsNotFound()
    {
        // Arrange
        var client = await _factory.CreateAuthenticatedClientAsync("editor@test.local", "Editor123!");
        var updateDto = new UpdateBlogPostDto("Titel", "Tekst");

        // Act
        var response = await _factory.PutWithCsrfAsync(client, "/api/blogposts/99999", updateDto);

        // Assert
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Theory]
    [InlineData("admin@test.local", "Admin123!")]
    [InlineData("editor@test.local", "Editor123!")]
    public async Task DeleteBlogPost_AsAdminOrEditor_RemovesBlogPost(string email, string password)
    {
        // Arrange
        var client = await _factory.CreateAuthenticatedClientAsync(email, password);
        var createRes = await _factory.PostWithCsrfAsync(client, "/api/blogposts",
            new CreateBlogPostDto("Te verwijderen blog", "Tekst"));
        var created = await createRes.Content.ReadFromJsonAsync<BlogPostDto>();

        // Act
        var deleteRes = await _factory.DeleteWithCsrfAsync(client, $"/api/blogposts/{created!.Id}");

        // Assert
        Assert.Equal(HttpStatusCode.NoContent, deleteRes.StatusCode);
        var getRes = await client.GetAsync($"/api/blogposts/{created.Id}");
        Assert.Equal(HttpStatusCode.NotFound, getRes.StatusCode);
    }
}