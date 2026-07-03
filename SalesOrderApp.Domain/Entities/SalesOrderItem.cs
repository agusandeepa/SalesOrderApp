namespace SalesOrderApp.Domain.Entities
{
    public class SalesOrderItem
    {
        public int OrderItemId { get; set; }
        public int OrderId { get; set; }
        public int ItemId { get; set; }
        public string? Note { get; set; }
        public decimal Quantity { get; set; }
        public decimal Price { get; set; }
        public decimal TaxRate { get; set; }
        public decimal ExclAmount { get; set; }
        public decimal TaxAmount { get; set; }
        public decimal InclAmount { get; set; }

        public SalesOrder? SalesOrder { get; set; }
        public Item? Item { get; set; }
    }
}