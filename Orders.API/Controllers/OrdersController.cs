using Microsoft.AspNetCore.Mvc;
using Orders.API.DTOs;
using Orders.API.Models;
using Orders.API.Services;

namespace Orders.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OrdersController(IOrderStore orderStore, IUserDirectoryClient userDirectoryClient) : ControllerBase
{
    [HttpGet]
    public IActionResult GetAll()
    {
        var data = orderStore.GetAll().Select(MapToDto).ToList();
        return Ok(ApiResponse<List<OrderDto>>.Ok(data));
    }

    [HttpGet("{id:int}")]
    public IActionResult GetById(int id)
    {
        var order = orderStore.GetById(id);
        if (order is null)
            return NotFound(ApiResponse<OrderDto>.Fail($"Order {id} not found."));

        return Ok(ApiResponse<OrderDto>.Ok(MapToDto(order)));
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateOrderDto dto, CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
            return BadRequest(ApiResponse<OrderDto>.Fail("Validation failed."));

        if (!await userDirectoryClient.UserExistsAsync(dto.UserId, cancellationToken))
            return BadRequest(ApiResponse<OrderDto>.Fail($"User {dto.UserId} does not exist."));

        var order = new Order
        {
            UserId = dto.UserId,
            ProductName = dto.ProductName.Trim(),
            Quantity = dto.Quantity,
            UnitPrice = dto.UnitPrice,
            Status = dto.Status.Trim()
        };

        var created = orderStore.Create(order);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, ApiResponse<OrderDto>.Ok(MapToDto(created), "Order created."));
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateOrderDto dto, CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
            return BadRequest(ApiResponse<OrderDto>.Fail("Validation failed."));

        if (!await userDirectoryClient.UserExistsAsync(dto.UserId, cancellationToken))
            return BadRequest(ApiResponse<OrderDto>.Fail($"User {dto.UserId} does not exist."));

        var payload = new Order
        {
            UserId = dto.UserId,
            ProductName = dto.ProductName.Trim(),
            Quantity = dto.Quantity,
            UnitPrice = dto.UnitPrice,
            Status = dto.Status.Trim()
        };

        var updated = orderStore.Update(id, payload);
        if (updated is null)
            return NotFound(ApiResponse<OrderDto>.Fail($"Order {id} not found."));

        return Ok(ApiResponse<OrderDto>.Ok(MapToDto(updated), "Order updated."));
    }

    [HttpDelete("{id:int}")]
    public IActionResult Delete(int id)
    {
        var deleted = orderStore.Delete(id);
        if (!deleted)
            return NotFound(ApiResponse<object>.Fail($"Order {id} not found."));

        return Ok(ApiResponse<object>.Ok(null, "Order deleted."));
    }

    private static OrderDto MapToDto(Order order) => new()
    {
        Id = order.Id,
        UserId = order.UserId,
        OrderNumber = order.OrderNumber,
        ProductName = order.ProductName,
        Quantity = order.Quantity,
        UnitPrice = order.UnitPrice,
        TotalAmount = order.Quantity * order.UnitPrice,
        Status = order.Status,
        CreatedAt = order.CreatedAt
    };
}
