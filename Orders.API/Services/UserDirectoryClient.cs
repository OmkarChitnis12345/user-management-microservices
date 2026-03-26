using System.Text.Json;

namespace Orders.API.Services;

public class UserDirectoryClient(IHttpClientFactory httpClientFactory, IConfiguration configuration) : IUserDirectoryClient
{
    private readonly IHttpClientFactory _httpClientFactory = httpClientFactory;
    private readonly string _usersBaseUrl =
        configuration["UsersApi:BaseUrl"] ?? "http://localhost:5001/api/users";

    public async Task<bool> UserExistsAsync(int userId, CancellationToken cancellationToken = default)
    {
        var client = _httpClientFactory.CreateClient();
        using var response = await client.GetAsync($"{_usersBaseUrl}/{userId}", cancellationToken);
        if (!response.IsSuccessStatusCode) return false;

        var payload = await response.Content.ReadAsStringAsync(cancellationToken);
        using var doc = JsonDocument.Parse(payload);
        var root = doc.RootElement;
        var success = root.TryGetProperty("success", out var successProp) && successProp.GetBoolean();
        return success;
    }
}
