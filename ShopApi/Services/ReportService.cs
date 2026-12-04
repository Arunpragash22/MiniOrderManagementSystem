using Microsoft.EntityFrameworkCore;
using Microsoft.Data.SqlClient;
using System.Data;
using ShopApi.Data;
using ShopApi.DTOs;

namespace ShopApi.Services
{
    public class ReportService
    {
        private readonly AppDbContext _context;

        public ReportService(AppDbContext context)
        {
            _context = context;
        }

        // Get Sales Report
        public async Task<List<SalesReportDto>> GetSalesReportAsync(
            DateTime fromDate,
            DateTime toDate)
        {
            if (fromDate.Date > toDate.Date)
            {
                throw new ArgumentException(
                    "From date cannot be greater than To date.");
            }

            var fromParameter = new SqlParameter(
                "@FromDate", SqlDbType.Date)
            {
                Value = fromDate.Date
            };

            var toParameter = new SqlParameter(
                "@ToDate", SqlDbType.Date)
            {
                Value = toDate.Date
            };

            var report = await _context.Database
                .SqlQueryRaw<SalesReportDto>(
                    "EXEC dbo.usp_GetSalesReport @FromDate, @ToDate",
                    fromParameter,
                    toParameter)
                .ToListAsync();

            return report;
        }
    }
}