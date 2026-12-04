USE ShopDb;
GO

SET XACT_ABORT ON;

BEGIN TRY

    BEGIN TRANSACTION;

    -- Prevent duplicate sample data
    IF EXISTS (SELECT 1 FROM Products)
       OR EXISTS (SELECT 1 FROM Customers)
       OR EXISTS (SELECT 1 FROM Orders)
       OR EXISTS (SELECT 1 FROM OrderItems)
    BEGIN
        THROW 50001, 'Sample data requires empty tables.', 1;
    END;

    -- =========================================
    -- 1. Insert 10 Products
    -- =========================================

    SET IDENTITY_INSERT Products ON;

    INSERT INTO Products
    (Id, Name, Price, Stock, IsActive, CreatedAt)
    VALUES
    (1, 'Laptop', 150000, 20, 1, SYSUTCDATETIME()),
    (2, 'Mouse', 2500, 50, 1, SYSUTCDATETIME()),
    (3, 'Keyboard', 4500, 40, 1, SYSUTCDATETIME()),
    (4, 'Monitor', 35000, 15, 1, SYSUTCDATETIME()),
    (5, 'Headphones', 6000, 30, 1, SYSUTCDATETIME()),
    (6, 'Printer', 45000, 10, 1, SYSUTCDATETIME()),
    (7, 'USB Drive', 3000, 60, 1, SYSUTCDATETIME()),
    (8, 'Webcam', 8500, 25, 1, SYSUTCDATETIME()),
    (9, 'Speaker', 7500, 20, 1, SYSUTCDATETIME()),
    (10, 'Router', 12000, 15, 1, SYSUTCDATETIME());

    SET IDENTITY_INSERT Products OFF;

    -- =========================================
    -- 2. Insert 5 Customers
    -- =========================================

    SET IDENTITY_INSERT Customers ON;

    INSERT INTO Customers
    (Id, Name, Email, City)
    VALUES
    (1, 'Arun', 'arun@example.com', 'Jaffna'),
    (2, 'Nila', 'nila@example.com', 'Colombo'),
    (3, 'Kumar', 'kumar@example.com', 'Kandy'),
    (4, 'Priya', 'priya@example.com', 'Vavuniya'),
    (5, 'Ravi', 'ravi@example.com', 'Batticaloa');

    SET IDENTITY_INSERT Customers OFF;

    -- =========================================
    -- 3. Insert 10 Orders
    -- =========================================

    SET IDENTITY_INSERT Orders ON;

    INSERT INTO Orders
    (Id, CustomerId, OrderDate, Status, TotalAmount)
    VALUES
    (1, 1, SYSUTCDATETIME(), 'Completed', 155000),
    (2, 2, SYSUTCDATETIME(), 'Completed', 4500),
    (3, 3, SYSUTCDATETIME(), 'Pending', 35000),
    (4, 4, SYSUTCDATETIME(), 'Completed', 12000),
    (5, 1, SYSUTCDATETIME(), 'Pending', 45000),
    (6, 2, SYSUTCDATETIME(), 'Completed', 9000),
    (7, 3, SYSUTCDATETIME(), 'Cancelled', 8500),
    (8, 4, SYSUTCDATETIME(), 'Completed', 15000),
    (9, 1, SYSUTCDATETIME(), 'Pending', 12000),
    (10, 2, SYSUTCDATETIME(), 'Completed', 13000);

    SET IDENTITY_INSERT Orders OFF;

    -- =========================================
    -- 4. Insert Order Items
    -- =========================================

    INSERT INTO OrderItems
    (OrderId, ProductId, Quantity, UnitPrice)
    VALUES
    (1, 1, 1, 150000),
    (1, 2, 2, 2500),
    (2, 3, 1, 4500),
    (3, 4, 1, 35000),
    (4, 5, 2, 6000),
    (5, 6, 1, 45000),
    (6, 7, 3, 3000),
    (7, 8, 1, 8500),
    (8, 9, 2, 7500),
    (9, 10, 1, 12000),
    (10, 2, 1, 2500),
    (10, 3, 1, 4500),
    (10, 5, 1, 6000);

    -- =========================================
    -- 5. Adjust stock for non-cancelled orders
    -- =========================================

    UPDATE p
    SET p.Stock = p.Stock - s.SoldQuantity
    FROM Products p
    INNER JOIN
    (
        SELECT oi.ProductId,
               SUM(oi.Quantity) AS SoldQuantity
        FROM OrderItems oi
        INNER JOIN Orders o
            ON oi.OrderId = o.Id
        WHERE o.Status <> 'Cancelled'
        GROUP BY oi.ProductId
    ) s ON p.Id = s.ProductId;

    COMMIT TRANSACTION;

    PRINT 'Sample data inserted successfully.';

END TRY
BEGIN CATCH

    IF @@TRANCOUNT > 0
        ROLLBACK TRANSACTION;

    THROW;

END CATCH;
GO

-- =========================================
-- 6. Verify Sample Data
-- =========================================

SELECT * FROM Products;
SELECT * FROM Customers;
SELECT * FROM Orders;
SELECT * FROM OrderItems;