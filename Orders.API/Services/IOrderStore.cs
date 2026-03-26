using Orders.API.Models;

namespace Orders.API.Services;

public interface IOrderStore
{
    IReadOnlyList<Order> GetAll();
    Order? GetById(int id);
    Order Create(Order order);
    Order? Update(int id, Order order);
    bool Delete(int id);
}
