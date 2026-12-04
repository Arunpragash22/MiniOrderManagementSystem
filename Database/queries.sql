USE ShopDb;
GO

-- =============================================
-- Q1: Top 3 customers by total order amount
-- =============================================

SELECT TOP 3
    c.Id AS CustomerId,
    c.Name AS CustomerName,
    SUM(o.TotalAmount) AS TotalOrderAmount
FROM Customers c
INNER JOIN Orders o
    ON c.Id = o.CustomerId
GROUP BY c.Id, c.Name
ORDER BY TotalOrderAmount DESC;


-- =============================================
-- Q2: Customers who have never placed an order
-- =============================================

SELECT
    c.Id,
    c.Name,
    c.Email,
    c.City
FROM Customers c
LEFT JOIN Orders o
    ON c.Id = o.CustomerId
WHERE o.Id IS NULL;


-- =============================================
-- Q3: Monthly sales for the current year
-- =============================================

SELECT
    MONTH(OrderDate) AS MonthNumber,
    DATENAME(MONTH, OrderDate) AS MonthName,
    SUM(TotalAmount) AS TotalSales
FROM Orders
WHERE OrderDate >= DATEFROMPARTS(YEAR(GETDATE()), 1, 1)
AND OrderDate < DATEFROMPARTS(YEAR(GETDATE()) + 1, 1, 1)
AND Status = 'Completed'
GROUP BY
    MONTH(OrderDate),
    DATENAME(MONTH, OrderDate)
ORDER BY MonthNumber;


-- =============================================
-- Q4: Products that have never been ordered
-- =============================================

SELECT
    p.Id,
    p.Name,
    p.Price,
    p.Stock
FROM Products p
LEFT JOIN OrderItems oi
    ON p.Id = oi.ProductId
WHERE oi.Id IS NULL;


-- =============================================
-- Q5: Product with the second highest price
-- =============================================

WITH RankedProducts AS
(
    SELECT
        Id,
        Name,
        Price,
        DENSE_RANK() OVER
        (
            ORDER BY Price DESC
        ) AS PriceRank
    FROM Products
)

SELECT
    Id,
    Name,
    Price
FROM RankedProducts
WHERE PriceRank = 2;


-- =============================================
-- Q6: Orders with more than 2 line items
-- =============================================

SELECT
    o.Id AS OrderId,
    c.Name AS CustomerName,
    COUNT(oi.Id) AS TotalLineItems,
    o.TotalAmount
FROM Orders o
INNER JOIN OrderItems oi
    ON o.Id = oi.OrderId
INNER JOIN Customers c
    ON o.CustomerId = c.Id
GROUP BY
    o.Id,
    c.Name,
    o.TotalAmount
HAVING COUNT(oi.Id) > 2;