using Microsoft.AspNetCore.Mvc;
using SalesOrderApp.Application.Interfaces;
using SalesOrderApp.Domain.Entities;

namespace SalesOrderApp.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SalesOrderController : ControllerBase
    {
        private readonly ISalesOrderRepository _orderRepository;

        public SalesOrderController(ISalesOrderRepository orderRepository)
        {
            _orderRepository = orderRepository;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var orders = await _orderRepository.GetAllAsync();
            return Ok(orders);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var order = await _orderRepository.GetByIdAsync(id);
            if (order == null) return NotFound();
            return Ok(order);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] SalesOrder order)
        {
            CalculateAmounts(order);
            var created = await _orderRepository.AddAsync(order);
            return CreatedAtAction(nameof(GetById), new { id = created.OrderId }, created);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] SalesOrder order)
        {
            if (id != order.OrderId) return BadRequest();
            CalculateAmounts(order);
            await _orderRepository.UpdateAsync(order);
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _orderRepository.DeleteAsync(id);
            return NoContent();
        }

        // Server-side line + total calculations (per PDF business rules)
        private void CalculateAmounts(SalesOrder order)
        {
            decimal totalExcl = 0, totalTax = 0, totalIncl = 0;

            if (order.SalesOrderItems != null)
            {
                foreach (var line in order.SalesOrderItems)
                {
                    line.ExclAmount = line.Quantity * line.Price;
                    line.TaxAmount = line.ExclAmount * line.TaxRate / 100;
                    line.InclAmount = line.ExclAmount + line.TaxAmount;

                    totalExcl += line.ExclAmount;
                    totalTax += line.TaxAmount;
                    totalIncl += line.InclAmount;
                }
            }

            order.TotalExcl = totalExcl;
            order.TotalTax = totalTax;
            order.TotalIncl = totalIncl;
        }
    }
}