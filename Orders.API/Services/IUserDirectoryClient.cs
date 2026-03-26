namespace Orders.API.Services;

public interface IUserDirectoryClient
{
    Task<bool> UserExistsAsync(int userId, CancellationToken cancellationToken = default);
}
