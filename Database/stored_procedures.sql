USE ShopDb;
GO

-- =============================================
-- Stored Procedure: usp_GetSalesReport
-- Purpose: Generate product-wise sales report
-- =============================================

CREATE OR ALTER PROCEDURE dbo.usp_GetSalesReport
    @FromDate DATE,
    @ToDate DATE
AS
BEGIN

    SET NOCOUNT ON;

    SELECT
        p.Name AS ProductName,
        SUM(oi.Quantity) AS TotalQuantitySold,
        SUM(oi.Quantity * oi.UnitPrice) AS TotalRevenue

    FROM Products p

    INNER JOIN OrderItems oi
        ON p.Id = oi.ProductId

    INNER JOIN Orders o
        ON oi.OrderId = o.Id

    WHERE o.OrderDate >= @FromDate

    AND o.OrderDate < DATEADD(DAY, 1, @ToDate)

    AND o.Status = 'Completed'

    GROUP BY p.Id, p.Name

    ORDER BY TotalRevenue DESC;

END;
GO

-- =============================================
-- Example execution
-- =============================================

-- EXEC dbo.usp_GetSalesReport
--     @FromDate = '2026-01-01',
--     @ToDate = '2026-12-31';