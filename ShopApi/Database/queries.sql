SELECT TOP 3
    c.Id,
    c.Name,
    SUM(o.TotalAmount) AS TotalSpent
FROM Customers c
INNER JOIN Orders o
    ON c.Id = o.CustomerId
GROUP BY c.Id, c.Name
ORDER BY TotalSpent DESC;


SELECT
    c.Id,
    c.Name,
    c.Email,
    c.City
FROM Customers c
LEFT JOIN Orders o
    ON c.Id = o.CustomerId
WHERE o.Id IS NULL;


SELECT
    MONTH(OrderDate) AS MonthNumber,
    DATENAME(MONTH, OrderDate) AS MonthName,
    SUM(TotalAmount) AS TotalSales
FROM Orders
WHERE YEAR(OrderDate) = YEAR(GETDATE())
    AND Status = 'Completed'
GROUP BY
    MONTH(OrderDate),
    DATENAME(MONTH, OrderDate)
ORDER BY MonthNumber;

SELECT
    p.Id,
    p.Name,
    p.Price,
    p.Stock
FROM Products p
LEFT JOIN OrderItems oi
    ON p.Id = oi.ProductId
WHERE oi.Id IS NULL;

WITH RankedProducts AS
(
    SELECT
        Id,
        Name,
        Price,
        DENSE_RANK() OVER
        (ORDER BY Price DESC) AS PriceRank
    FROM Products
)
SELECT Id, Name, Price
FROM RankedProducts
WHERE PriceRank = 2;

SELECT
    o.Id AS OrderId,
    COUNT(oi.Id) AS LineItemCount
FROM Orders o
INNER JOIN OrderItems oi
    ON o.Id = oi.OrderId
GROUP BY o.Id
HAVING COUNT(oi.Id) > 2;
