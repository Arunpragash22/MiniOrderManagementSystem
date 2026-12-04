

SELECT
    o.Id AS OrderId,
    COUNT(oi.Id) AS LineItemCount
FROM Orders o
INNER JOIN OrderItems oi
    ON o.Id = oi.OrderId
GROUP BY o.Id
HAVING COUNT(oi.Id) > 2;