using Orders.API.Models;

namespace Orders.API.Services;

public class InMemoryOrderStore : IOrderStore
{
    private readonly object _lock = new();
    private readonly List<Order> _orders;
    private int _nextId;

    public InMemoryOrderStore()
    {
        _orders =
        [
            new() { Id = 1, UserId = 1, OrderNumber = "ORD-1001", ProductName = "Laptop", Quantity = 1, UnitPrice = 900, Status = "Created", CreatedAt = DateTime.UtcNow.AddDays(-2) },
            new() { Id = 2, UserId = 2, OrderNumber = "ORD-1002", ProductName = "Keyboard", Quantity = 2, UnitPrice = 40, Status = "Shipped", CreatedAt = DateTime.UtcNow.AddDays(-1) }
        ];
        _nextId = _orders.Max(x => x.Id) + 1;
    }

    public IReadOnlyList<Order> GetAll()
    {
        lock (_lock)
        {
            return _orders
                .OrderByDescending(x => x.CreatedAt)
                .Select(Clone)
                .ToList();
        }
    }

    public Order? GetById(int id)
    {
        lock (_lock)
        {
            var item = _orders.FirstOrDefault(x => x.Id == id);
            return item is null ? null : Clone(item);
        }
    }

    public Order Create(Order order)
    {
        lock (_lock)
        {
            order.Id = _nextId++;
            order.OrderNumber = $"ORD-{1000 + order.Id}";
            order.CreatedAt = DateTime.UtcNow;
            _orders.Add(Clone(order));
            return Clone(order);
        }
    }

    public Order? Update(int id, Order order)
    {
        lock (_lock)
        {
            var idx = _orders.FindIndex(x => x.Id == id);
            if (idx < 0) return null;

            var existing = _orders[idx];
            existing.UserId = order.UserId;
            existing.ProductName = order.ProductName;
            existing.Quantity = order.Quantity;
            existing.UnitPrice = order.UnitPrice;
            existing.Status = order.Status;
            existing.UpdatedAt = DateTime.UtcNow;
            return Clone(existing);
        }
    }

    public bool Delete(int id)
    {
        lock (_lock)
        {
            var item = _orders.FirstOrDefault(x => x.Id == id);
            if (item is null) return false;
            _orders.Remove(item);
            return true;
        }
    }

    private static Order Clone(Order order) =>
        new()
        {
            Id = order.Id,
            UserId = order.UserId,
            OrderNumber = order.OrderNumber,
            ProductName = order.ProductName,
            Quantity = order.Quantity,
            UnitPrice = order.UnitPrice,
            Status = order.Status,
            CreatedAt = order.CreatedAt,
            UpdatedAt = order.UpdatedAt
        };
}
