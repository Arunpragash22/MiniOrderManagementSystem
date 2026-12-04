USE ShopDb;
GO

CREATE OR ALTER PROCEDURE usp_GetSalesReport
    @FromDate DATE,
    @ToDate DATE
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        p.Name AS ProductName,
        SUM(oi.Quantity) AS TotalQuantitySold,
        SUM(oi.Quantity * oi.UnitPrice) AS TotalRevenue

    FROM OrderItems oi

    INNER JOIN Products p
        ON oi.ProductId = p.Id

    INNER JOIN Orders o
        ON oi.OrderId = o.Id

    WHERE o.OrderDate >= @FromDate
        AND o.OrderDate < DATEADD(DAY, 1, @ToDate)
        AND o.Status = 'Completed'

    GROUP BY p.Id, p.Name

    ORDER BY TotalRevenue DESC;
END;
GO

EXEC usp_GetSalesReport
    @FromDate = '2026-01-01',
    @ToDate = '2026-12-31';