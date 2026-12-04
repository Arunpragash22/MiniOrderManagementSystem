using System.ComponentModel.DataAnnotations;

namespace ShopApi.DTOs
{
    public class CreateOrderDto
    {
        [Range(1, int.MaxValue)]
        public int CustomerId { get; set; }

        [Required]
        [MinLength(1)]
        public List<CreateOrderItemDto> Items { get; set; }
            = new List<CreateOrderItemDto>();
    }

    public class CreateOrderItemDto
    {
        [Range(1, int.MaxValue)]
        public int ProductId { get; set; }

        [Range(1, int.MaxValue)]
        public int Quantity { get; set; }
    }

    public class OrderDto
    {
        public int Id { get; set; }

        public int CustomerId { get; set; }

        public string CustomerName { get; set; } = "";

        public DateTime OrderDate { get; set; }

        public string Status { get; set; } = "";

        public decimal TotalAmount { get; set; }

        public List<OrderItemDto> Items { get; set; }
            = new List<OrderItemDto>();
    }

    public class OrderItemDto
    {
        public int ProductId { get; set; }

        public string ProductName { get; set; } = "";

        public int Quantity { get; set; }

        public decimal UnitPrice { get; set; }

        public decimal SubTotal { get; set; }
    }

    public class SalesReportDto
    {
        public string ProductName { get; set; } = "";

        public int TotalQuantitySold { get; set; }

        public decimal TotalRevenue { get; set; }
    }
}