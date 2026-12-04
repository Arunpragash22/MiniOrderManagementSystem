using Microsoft.EntityFrameworkCore;
using System.Data;
using ShopApi.Data;
using ShopApi.Models;
using ShopApi.DTOs;

namespace ShopApi.Services
{
    public class OrderService
    {
        private readonly AppDbContext _context;

        public OrderService(AppDbContext context)
        {
            _context = context;
        }

        // Create New Order
        public async Task<OrderDto> CreateOrderAsync(
            CreateOrderDto dto)
        {
            await using var transaction =
                await _context.Database.BeginTransactionAsync(
                    IsolationLevel.Serializable);

            try
            {
                // Check Customer
                var customer = await _context.Customers
                    .FindAsync(dto.CustomerId);

                if (customer == null)
                {
                    throw new ArgumentException(
                        "Customer not found.");
                }

                if (dto.Items == null || dto.Items.Count == 0)
                {
                    throw new ArgumentException(
                        "Order must contain at least one item.");
                }

                var order = new Order
                {
                    CustomerId = dto.CustomerId,
                    OrderDate = DateTime.UtcNow,
                    Status = "Pending",
                    TotalAmount = 0
                };

                var responseItems = new List<OrderItemDto>();

                // Process Order Items
                foreach (var item in dto.Items)
                {
                    if (item.Quantity <= 0)
                    {
                        throw new ArgumentException(
                            "Quantity must be greater than zero.");
                    }

                    var product = await _context.Products
                        .FindAsync(item.ProductId);

                    // Check Product
                    if (product == null)
                    {
                        throw new ArgumentException(
                            $"Product {item.ProductId} not found.");
                    }

                    // Check Active Status
                    if (!product.IsActive)
                    {
                        throw new ArgumentException(
                            $"{product.Name} is inactive.");
                    }

                    // Check Stock
                    if (product.Stock < item.Quantity)
                    {
                        throw new ArgumentException(
                            $"Insufficient stock for {product.Name}.");
                    }

                    // Calculate Subtotal
                    decimal subtotal =
                        product.Price * item.Quantity;

                    // Create Order Item
                    var orderItem = new OrderItem
                    {
                        ProductId = product.Id,
                        Quantity = item.Quantity,
                        UnitPrice = product.Price
                    };

                    order.OrderItems.Add(orderItem);

                    // Calculate Total Amount
                    order.TotalAmount += subtotal;

                    // Reduce Product Stock
                    product.Stock -= item.Quantity;

                    responseItems.Add(new OrderItemDto
                    {
                        ProductId = product.Id,
                        ProductName = product.Name,
                        Quantity = item.Quantity,
                        UnitPrice = product.Price,
                        SubTotal = subtotal
                    });
                }

                // Save Order
                _context.Orders.Add(order);

                await _context.SaveChangesAsync();

                // Commit Transaction
                await transaction.CommitAsync();

                return new OrderDto
                {
                    Id = order.Id,
                    CustomerId = customer.Id,
                    CustomerName = customer.Name,
                    OrderDate = order.OrderDate,
                    Status = order.Status,
                    TotalAmount = order.TotalAmount,
                    Items = responseItems
                };
            }
            catch
            {
                // Rollback Transaction
                await transaction.RollbackAsync();

                _context.ChangeTracker.Clear();

                throw;
            }
        }

        // Get All Orders
        public async Task<List<OrderDto>> GetAllAsync()
        {
            return await _context.Orders
                .AsNoTracking()
                .OrderByDescending(o => o.OrderDate)
                .Select(o => new OrderDto
                {
                    Id = o.Id,
                    CustomerId = o.CustomerId,
                    CustomerName = o.Customer.Name,
                    OrderDate = o.OrderDate,
                    Status = o.Status,
                    TotalAmount = o.TotalAmount,

                    Items = o.OrderItems
                        .Select(oi => new OrderItemDto
                        {
                            ProductId = oi.ProductId,
                            ProductName = oi.Product.Name,
                            Quantity = oi.Quantity,
                            UnitPrice = oi.UnitPrice,
                            SubTotal = oi.Quantity * oi.UnitPrice
                        }).ToList()
                })
                .ToListAsync();
        }

        // Get Order By ID
        public async Task<OrderDto?> GetByIdAsync(int id)
        {
            return await _context.Orders
                .AsNoTracking()
                .Where(o => o.Id == id)
                .Select(o => new OrderDto
                {
                    Id = o.Id,
                    CustomerId = o.CustomerId,
                    CustomerName = o.Customer.Name,
                    OrderDate = o.OrderDate,
                    Status = o.Status,
                    TotalAmount = o.TotalAmount,

                    Items = o.OrderItems
                        .Select(oi => new OrderItemDto
                        {
                            ProductId = oi.ProductId,
                            ProductName = oi.Product.Name,
                            Quantity = oi.Quantity,
                            UnitPrice = oi.UnitPrice,
                            SubTotal = oi.Quantity * oi.UnitPrice
                        }).ToList()
                })
                .FirstOrDefaultAsync();
        }

        // Cancel Order
        public async Task<bool> CancelOrderAsync(int id)
        {
            await using var transaction =
                await _context.Database.BeginTransactionAsync(
                    IsolationLevel.Serializable);

            try
            {
                var order = await _context.Orders
                    .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Product)
                    .FirstOrDefaultAsync(o => o.Id == id);

                if (order == null)
                {
                    return false;
                }

                if (order.Status != "Pending")
                {
                    throw new ArgumentException(
                        "Only pending orders can be cancelled.");
                }

                // Restore Product Stock
                foreach (var item in order.OrderItems)
                {
                    item.Product.Stock += item.Quantity;
                }

                order.Status = "Cancelled";

                await _context.SaveChangesAsync();

                await transaction.CommitAsync();

                return true;
            }
            catch
            {
                await transaction.RollbackAsync();

                _context.ChangeTracker.Clear();

                throw;
            }
        }
    }
}