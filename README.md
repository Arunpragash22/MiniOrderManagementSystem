\# Mini Order Management System



\## Project Overview



Mini Order Management System is a full-stack web application

developed to manage products, customers, orders and sales reports.



The system provides secure JWT authentication and role-based

authorization for Admin and User accounts.



\## Technologies Used



\### Backend

\- ASP.NET Core Web API

\- C#

\- Entity Framework Core

\- JWT Authentication

\- Swagger UI



\### Frontend

\- HTML5

\- CSS3

\- TypeScript

\- JavaScript

\- Fetch API



\### Database

\- Microsoft SQL Server

\- SQL Server LocalDB

\- T-SQL

\- Stored Procedures



\### Development Tools

\- Visual Studio Community

\- Node.js

\- npm

\- Git

\- GitHub



\## Features



\### Authentication

\- User registration

\- User login

\- Password hashing

\- JWT token authentication

\- Role-based authorization



\### Product Management

\- View products

\- Search products

\- Pagination

\- Create products

\- Update products

\- Soft delete products

\- Stock management



\### Order Management

\- Shopping cart

\- Customer selection

\- Quantity management

\- Automatic total calculation

\- Order placement

\- Order history

\- Order details

\- Order cancellation

\- Insufficient stock validation

\- Database transaction and rollback



\### Sales Reports

\- Date range filtering

\- Product-wise sales reports

\- Total quantity sold

\- Total revenue

\- SQL stored procedure integration



\## User Roles



| Feature | Admin | User |

|---------|-------|------|

| View Products | Yes | Yes |

| Search Products | Yes | Yes |

| Place Orders | Yes | Yes |

| View Orders | Yes | Yes |

| Create Products | Yes | No |

| Update Products | Yes | No |

| Delete Products | Yes | No |

| Cancel Orders | Yes | No |

| Sales Reports | Yes | No |



\## Project Structure



```text

MiniOrderManagementSystem/

│

├── Database/

│   ├── schema.sql

│   ├── seed.sql

│   ├── queries.sql

│   └── stored\_procedures.sql

│

├── ShopApi/

│   ├── Controllers/

│   ├── Models/

│   ├── DTOs/

│   ├── Data/

│   ├── Services/

│   ├── Middleware/

│   ├── Migrations/

│   ├── Frontend/

│   ├── wwwroot/

│   ├── Program.cs

│   ├── appsettings.json

│   └── tsconfig.json

│

└── README.md

```



\## Database Design



The database contains five main tables:



\- Users

\- Customers

\- Products

\- Orders

\- OrderItems



The database uses primary keys, foreign keys,

unique indexes, nonclustered indexes and check constraints

to maintain data integrity.



\## Prerequisites



Install the following software:



\- Compatible .NET SDK

\- Microsoft SQL Server or SQL Server LocalDB

\- Visual Studio Community

\- Node.js and npm



\## Installation and Setup



\### 1. Clone the Repository



Clone this repository and open the solution

in Visual Studio.



\### 2. Restore Dependencies



Open a terminal inside the ShopApi folder.



```bash

dotnet restore

npm install

```



\### 3. Configure Database Connection



Update the connection string in appsettings.json

according to your SQL Server instance.



```json

"ConnectionStrings": {

&#x20; "DefaultConnection": "Server=(localdb)\\\\MSSQLLocalDB;Database=ShopDb;Trusted\_Connection=True;TrustServerCertificate=True;"

}

```



\### 4. Configure JWT Secret



Run the following command inside ShopApi.



```bash

dotnet user-secrets init

```



Generate a secure random secret of at least 32 bytes

and configure it using:



```bash

dotnet user-secrets set "Jwt:Key" "YOUR\_SECURE\_RANDOM\_KEY"

```



Replace the placeholder with the generated secret.

Never commit the actual JWT secret to GitHub.



\### 5. Create the Database



Open Visual Studio Package Manager Console.



```powershell

Update-Database

```



Alternatively, create an empty ShopDb database

and execute Database/schema.sql.



Do not execute both schema creation methods

against the same database.



After creating the database, execute:



1\. Database/seed.sql

2\. Database/stored\_procedures.sql



The seed script must only be executed against

empty sample-data tables.



Database/queries.sql contains six reporting queries.



\### 6. Compile TypeScript



Inside the ShopApi folder:



```bash

npx tsc

```



\### 7. Run the Application



```bash

dotnet run

```



Open the application using the URL displayed

in the terminal.



Example:



http://localhost:5052



Swagger API documentation:



http://localhost:5052/swagger/index.html



\## Test Accounts



Register two accounts through the application.



Example Admin account:



\- Username: admin

\- Password: Admin@123



Example User account:



\- Username: testuser

\- Password: User@123



These are local demonstration credentials only.



Newly registered accounts receive the User role.



To assign the Admin role, execute:



```sql

USE ShopDb;



UPDATE Users

SET Role = 'Admin'

WHERE Username = 'admin';

```



Log in again after changing the role.



\## API Endpoints



| Method | Endpoint | Purpose |

|--------|----------|---------|

| POST | /api/auth/register | Register user |

| POST | /api/auth/login | Login |

| GET | /api/products | List products |

| GET | /api/products/{id} | Product details |

| POST | /api/products | Create product |

| PUT | /api/products/{id} | Update product |

| DELETE | /api/products/{id} | Deactivate product |

| GET | /api/customers | List customers |

| GET | /api/customers/{id} | Customer details |

| GET | /api/orders | List orders |

| GET | /api/orders/{id} | Order details |

| POST | /api/orders | Place order |

| PUT | /api/orders/{id}/cancel | Cancel order |

| GET | /api/reports/sales | Sales report |



\## Security



\- Passwords are stored as hashes.

\- JWT tokens are used for authentication.

\- Admin endpoints are protected by role authorization.

\- Server-side input validation is implemented.

\- Global exception handling is implemented.

\- Product prices are calculated on the server.

\- Database transactions protect order consistency.

\- JWT secrets are stored outside source control.



\## Manual Testing



The following scenarios were manually tested:



| Test Case | Result |

|-----------|--------|

| User registration | Passed |

| Admin login | Passed |

| User login | Passed |

| Product listing | Passed |

| Pagination | Passed |

| Add product | Passed |

| Update product | Passed |

| Soft delete product | Passed |

| Add items to cart | Passed |

| Place order | Passed |

| Stock reduction | Passed |

| Order cancellation | Passed |

| Stock restoration | Passed |

| Unauthorized access - 401 | Passed |

| Forbidden access - 403 | Passed |

| Insufficient stock - 400 | Passed |

| Existing database migration history | Passed |



\## Assumptions



\- Only completed orders contribute to sales revenue.

\- Products are soft deleted to preserve order history.

\- Newly registered accounts have the User role.

\- Only pending orders can be cancelled.

\- Order cancellation restores reserved stock.

\- Authenticated users can select existing customers

&#x20; and view orders.

\- Product prices are determined by the backend.



\## Limitations



\- Online payment integration is not implemented.

\- Product images are represented by placeholders.

\- The application is configured for local execution.

\- Automated unit testing is not yet verified.

\- Fresh database setup requires final verification.



\## Migration Note



The original development database was created manually.

Its schema was subsequently aligned with Entity Framework

Core migrations and the initial migration was recorded

as applied.



For a new installation, use the migration-based setup

or the supplied schema script.



\## Conclusion



This project demonstrates full-stack web development,

REST API design, relational database management,

authentication, authorization, TypeScript programming

and transaction-based order processing.

