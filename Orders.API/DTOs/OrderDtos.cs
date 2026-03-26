using System.ComponentModel.DataAnnotations;

namespace Orders.API.DTOs;

public class OrderDto
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public string OrderNumber { get; set; } = string.Empty;
    public string ProductName { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal TotalAmount { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}

public class CreateOrderDto
{
    [Required]
    [Range(1, int.MaxValue)]
    public int UserId { get; set; }

    [Required]
    [MaxLength(150)]
    public string ProductName { get; set; } = string.Empty;

    [Range(1, 1000)]
    public int Quantity { get; set; } = 1;

    [Range(typeof(decimal), "0.01", "9999999")]
    public decimal UnitPrice { get; set; }

    [Required]
    [MaxLength(40)]
    public string Status { get; set; } = "Created";
}

public class UpdateOrderDto : CreateOrderDto
{
}
