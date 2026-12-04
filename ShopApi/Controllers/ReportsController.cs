using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using ShopApi.Services;

namespace ShopApi.Controllers
{
    [ApiController]
    [Route("api/reports")]
    [Authorize(Roles = "Admin")]
    public class ReportsController : ControllerBase
    {
        private readonly ReportService _reportService;

        public ReportsController(ReportService reportService)
        {
            _reportService = reportService;
        }

        // Get Sales Report - Admin Only
        [HttpGet("sales")]
        public async Task<IActionResult> GetSalesReport(
            [FromQuery] DateTime? from,
            [FromQuery] DateTime? to)
        {
            if (!from.HasValue || !to.HasValue)
            {
                return BadRequest(new
                {
                    message = "From and To dates are required."
                });
            }

            if (from.Value.Date > to.Value.Date)
            {
                return BadRequest(new
                {
                    message = "From date cannot be greater than To date."
                });
            }

            try
            {
                var report = await _reportService
                    .GetSalesReportAsync(from.Value, to.Value);

                return Ok(report);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    message = ex.Message
                });
            }
        }
    }
}