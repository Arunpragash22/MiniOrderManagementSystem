using Microsoft.EntityFrameworkCore;
using ShopApi.Models;

namespace ShopApi.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(
            DbContextOptions<AppDbContext> options)
            : base(options)
        {
        }

        public DbSet<User> Users { get; set; }
        public DbSet<Customer> Customers { get; set; }
        public DbSet<Product> Products { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<OrderItem> OrderItems { get; set; }

        protected override void OnModelCreating(
            ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Users
            modelBuilder.Entity<User>(entity =>
            {
                entity.HasIndex(u => u.Username).IsUnique();

                entity.Property(u => u.Username)
                    .IsRequired().HasMaxLength(100);

                entity.Property(u => u.PasswordHash)
                    .IsRequired();

                entity.Property(u => u.Role)
                    .IsRequired().HasMaxLength(20);

                entity.ToTable(t =>
                    t.HasCheckConstraint(
                        "CK_Users_Role",
                        "[Role] IN ('Admin', 'User')"));
            });

            // Customers
            modelBuilder.Entity<Customer>(entity =>
            {
                entity.HasIndex(c => c.Email).IsUnique();

                entity.Property(c => c.Name)
                    .IsRequired().HasMaxLength(100);

                entity.Property(c => c.Email)
                    .IsRequired().HasMaxLength(200);

                entity.Property(c => c.City)
                    .IsRequired().HasMaxLength(100);
            });

            // Products
            modelBuilder.Entity<Product>(entity =>
            {
                entity.HasIndex(p => p.Name);

                entity.Property(p => p.Name)
                    .IsRequired().HasMaxLength(100);

                entity.Property(p => p.Price)
                    .HasPrecision(18, 2);

                entity.ToTable(t =>
                {
                    t.HasCheckConstraint(
                        "CK_Products_Price",
                        "[Price] > 0");

                    t.HasCheckConstraint(
                        "CK_Products_Stock",
                        "[Stock] >= 0");
                });
            });

            // Orders
            modelBuilder.Entity<Order>(entity =>
            {
                entity.HasIndex(o => o.CustomerId);

                entity.Property(o => o.TotalAmount)
                    .HasPrecision(18, 2);

                entity.Property(o => o.Status)
                    .IsRequired().HasMaxLength(20);

                entity.ToTable(t =>
                {
                    t.HasCheckConstraint(
                        "CK_Orders_Status",
                        "[Status] IN ('Pending', 'Completed', 'Cancelled')");

                    t.HasCheckConstraint(
                        "CK_Orders_Total",
                        "[TotalAmount] >= 0");
                });

                entity.HasOne(o => o.Customer)
                    .WithMany(c => c.Orders)
                    .HasForeignKey(o => o.CustomerId)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            // OrderItems
            modelBuilder.Entity<OrderItem>(entity =>
            {
                entity.Property(oi => oi.UnitPrice)
                    .HasPrecision(18, 2);

                entity.ToTable(t =>
                {
                    t.HasCheckConstraint(
                        "CK_OrderItems_Quantity",
                        "[Quantity] > 0");

                    t.HasCheckConstraint(
                        "CK_OrderItems_UnitPrice",
                        "[UnitPrice] > 0");
                });

                entity.HasOne(oi => oi.Order)
                    .WithMany(o => o.OrderItems)
                    .HasForeignKey(oi => oi.OrderId);

                entity.HasOne(oi => oi.Product)
                    .WithMany(p => p.OrderItems)
                    .HasForeignKey(oi => oi.ProductId)
                    .OnDelete(DeleteBehavior.Restrict);
            });
        }
    }
}