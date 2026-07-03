using SalesOrderApp.Domain.Entities;

namespace SalesOrderApp.Application.Interfaces
{
    public interface ISalesOrderRepository
    {
        Task<IEnumerable<SalesOrder>> GetAllAsync();
        Task<SalesOrder?> GetByIdAsync(int id);
        Task<SalesOrder> AddAsync(SalesOrder order);
        Task UpdateAsync(SalesOrder order);
        Task DeleteAsync(int id);
    }
}