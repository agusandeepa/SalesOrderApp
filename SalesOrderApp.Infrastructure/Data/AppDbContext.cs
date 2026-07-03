using Microsoft.EntityFrameworkCore;
using SalesOrderApp.Domain.Entities;

namespace SalesOrderApp.Infrastructure.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<Client> Clients { get; set; }
        public DbSet<Item> Items { get; set; }
        public DbSet<SalesOrder> SalesOrders { get; set; }
        public DbSet<SalesOrderItem> SalesOrderItems { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<Client>().ToTable("Client");
            modelBuilder.Entity<Item>().ToTable("Item");

            modelBuilder.Entity<SalesOrder>().ToTable("SalesOrder");
            modelBuilder.Entity<SalesOrder>().HasKey(o => o.OrderId);

            modelBuilder.Entity<SalesOrderItem>().ToTable("SalesOrderItem");
            modelBuilder.Entity<SalesOrderItem>().HasKey(oi => oi.OrderItemId);

            modelBuilder.Entity<Client>().HasData(
                new Client { ClientId = 1, CustomerName = "ABC Traders", Address1 = "No 12, Main Street", Address2 = "Kollupitiya", Address3 = "", City = "Colombo", State = "Western", PostCode = "00300" },
                new Client { ClientId = 2, CustomerName = "Lanka Retail (Pvt) Ltd", Address1 = "45 Galle Road", Address2 = "", Address3 = "", City = "Colombo", State = "Western", PostCode = "00600" },
                new Client { ClientId = 3, CustomerName = "Highland Distributors", Address1 = "78 Kandy Road", Address2 = "", Address3 = "", City = "Kandy", State = "Central", PostCode = "20000" }
            );

            modelBuilder.Entity<Item>().HasData(
                new Item { ItemId = 1, ItemCode = "ITM001", Description = "A4 Paper Ream", Price = 850m },
                new Item { ItemId = 2, ItemCode = "ITM002", Description = "Ball Pen (Box of 12)", Price = 480m },
                new Item { ItemId = 3, ItemCode = "ITM003", Description = "Stapler", Price = 650m },
                new Item { ItemId = 4, ItemCode = "ITM004", Description = "Office Chair", Price = 15500m },
                new Item { ItemId = 5, ItemCode = "ITM005", Description = "USB Flash Drive 32GB", Price = 1200m }
            );
        }
    }
}