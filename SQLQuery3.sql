USE ShopDb;

UPDATE dbo.Users
SET Role = 'Admin'
WHERE Username = 'admin';

SELECT Id, Username, Role
FROM dbo.Users;