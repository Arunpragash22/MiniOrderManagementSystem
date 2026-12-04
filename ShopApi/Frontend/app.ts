/* ========================================
   1. Interfaces
======================================== */

interface Product {
    id: number;
    name: string;
    price: number;
    stock: number;
    isActive: boolean;
    createdAt: string;
}

interface CartItem {
    product: Product;
    quantity: number;
}

interface LoginResponse {
    token: string;
    username: string;
    role: string;
}

interface PagedResult<T> {
    items: T[];
    totalCount: number;
    pageNumber: number;
    pageSize: number;
    totalPages: number;
}

interface Customer {
    id: number;
    name: string;
    email: string;
    city: string;
}

interface OrderItem {
    productId: number;
    productName: string;
    quantity: number;
    unitPrice: number;
    subTotal: number;
}

interface Order {
    id: number;
    customerId: number;
    customerName: string;
    orderDate: string;
    status: string;
    totalAmount: number;
    items: OrderItem[];
}

interface SalesReport {
    productName: string;
    totalQuantitySold: number;
    totalRevenue: number;
}

interface ProductRequest {
    name: string;
    price: number;
    stock: number;
    isActive: boolean;
}

interface CreateOrderRequest {
    customerId: number;
    items: {
        productId: number;
        quantity: number;
    }[];
}

interface ApiMessage {
    message: string;
}

interface ApiError {
    message?: string;
    title?: string;
    errors?: Record<string, string[]>;
}


/* ========================================
   2. Global Variables
======================================== */

const API_URL = "/api";

let token = sessionStorage.getItem("token") ?? "";

let username = sessionStorage.getItem("username") ?? "";

let role = sessionStorage.getItem("role") ?? "";

let products: Product[] = [];

let adminProducts: Product[] = [];

let cart: CartItem[] = [];

let currentPage = 1;

let pageSize = 10;

let totalPages = 1;

let searchTerm = "";

let notificationTimer: number | undefined;

let productRequestId = 0;

let placingOrder = false;


/* ========================================
   3. Helper Functions
======================================== */

function getElement<T extends HTMLElement>(
    id: string
): T {

    const element = document.getElementById(id);

    if (!element) {
        throw new Error(`Element not found: ${id}`);
    }

    return element as T;
}


function money(amount: number): string {

    return "Rs. " + amount.toLocaleString("en-LK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}


function formatDate(date: string): string {

    return new Date(date).toLocaleString("en-LK");
}


function escapeHtml(value: string): string {

    const div = document.createElement("div");

    div.textContent = value;

    return div.innerHTML
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}


function isAdmin(): boolean {

    return role === "Admin";
}


function errorMessage(error: unknown): string {

    return error instanceof Error
        ? error.message
        : "Something went wrong.";
}


function notify(
    message: string,
    type: "success" | "error" | "warning" | "info" = "info"
): void {

    const element = getElement<HTMLDivElement>(
        "notification"
    );

    element.textContent = message;

    element.className = `notification ${type}`;

    element.hidden = false;

    window.clearTimeout(notificationTimer);

    notificationTimer = window.setTimeout(() => {

        element.hidden = true;

    }, 4000);
}


/* ========================================
   4. Generic API Fetch
======================================== */

async function apiFetch<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {

    const headers = new Headers(options.headers);

    if (options.body) {

        headers.set("Content-Type", "application/json");
    }

    if (token) {

        headers.set("Authorization", `Bearer ${token}`);
    }

    const response = await fetch(
        `${API_URL}${endpoint}`,
        {
            ...options,
            headers
        }
    );

    if (!response.ok) {

        if (
            response.status === 401 &&
            !endpoint.startsWith("/auth/")
        ) {

            logout();

            throw new Error(
                "Session expired. Please login again."
            );
        }

        if (response.status === 403) {

            throw new Error(
                "You do not have permission."
            );
        }

        let message = `Request failed: ${response.status}`;

        try {

            const error = await response.json() as ApiError;

            message = error.message ?? error.title ?? message;

            if (error.errors) {

                message = Object.values(error.errors)
                    .flat()
                    .join(" ");
            }

        } catch {

            // Use default error message.
        }

        throw new Error(message);
    }

    if (response.status === 204) {

        return undefined as T;
    }

    return await response.json() as T;
}


/* ========================================
   5. Authentication
======================================== */

function showLogin(): void {

    getElement("loginForm").hidden = false;

    getElement("registerForm").hidden = true;
}


function showRegister(): void {

    getElement("loginForm").hidden = true;

    getElement("registerForm").hidden = false;
}


async function login(event: Event): Promise<void> {

    event.preventDefault();

    const loginUsername =
        getElement<HTMLInputElement>("loginUsername")
            .value.trim();

    const password =
        getElement<HTMLInputElement>("loginPassword")
            .value;

    try {

        const result = await apiFetch<LoginResponse>(
            "/auth/login",
            {
                method: "POST",
                body: JSON.stringify({
                    username: loginUsername,
                    password
                })
            }
        );

        token = result.token;

        username = result.username;

        role = result.role;

        sessionStorage.setItem("token", token);

        sessionStorage.setItem("username", username);

        sessionStorage.setItem("role", role);

        getElement<HTMLFormElement>("loginForm").reset();

        await showApplication();

        notify("Login successful!", "success");

    } catch (error) {

        notify(errorMessage(error), "error");
    }
}


async function register(event: Event): Promise<void> {

    event.preventDefault();

    const registerUsername =
        getElement<HTMLInputElement>("registerUsername")
            .value.trim();

    const password =
        getElement<HTMLInputElement>("registerPassword")
            .value;

    const confirmPassword =
        getElement<HTMLInputElement>("confirmPassword")
            .value;

    if (password !== confirmPassword) {

        notify("Passwords do not match.", "error");

        return;
    }

    try {

        await apiFetch<ApiMessage>(
            "/auth/register",
            {
                method: "POST",
                body: JSON.stringify({
                    username: registerUsername,
                    password
                })
            }
        );

        getElement<HTMLFormElement>(
            "registerForm"
        ).reset();

        showLogin();

        notify(
            "Registration successful. Please login.",
            "success"
        );

    } catch (error) {

        notify(errorMessage(error), "error");
    }
}


function logout(): void {

    token = "";

    username = "";

    role = "";

    cart = [];

    products = [];

    adminProducts = [];

    productRequestId++;

    sessionStorage.removeItem("token");

    sessionStorage.removeItem("username");

    sessionStorage.removeItem("role");

    getElement("authSection").hidden = false;

    getElement("appSection").hidden = true;

    const dialog =
        getElement<HTMLDialogElement>("orderDetailsDialog");

    if (dialog.open) {
        dialog.close();
    }

    getElement("productFormPanel").hidden = true;

    getElement<HTMLSelectElement>(
        "customerSelect"
    ).value = "";

    renderCart();

    showLogin();
}


/* ========================================
   6. Application and Navigation
======================================== */

async function showApplication(): Promise<void> {

    getElement("authSection").hidden = true;

    getElement("appSection").hidden = false;

    getElement("currentUsername").textContent = username;

    getElement("currentRole").textContent = role;

    document.querySelectorAll<HTMLElement>(
        ".admin-only"
    ).forEach(element => {

        element.hidden = !isAdmin();
    });

    currentPage = 1;

    searchTerm = "";

    getElement<HTMLInputElement>("searchInput").value = "";

    await Promise.all([
        showSection("productsSection"),
        loadCustomers()
    ]);

    renderCart();
}


async function showSection(
    sectionId: string
): Promise<void> {

    if (
        (sectionId === "adminSection" ||
            sectionId === "reportsSection") &&
        !isAdmin()
    ) {

        notify("Access denied.", "error");

        return;
    }

    document.querySelectorAll<HTMLElement>(
        ".page-section"
    ).forEach(section => {

        section.hidden = section.id !== sectionId;
    });

    document.querySelectorAll<HTMLButtonElement>(
        ".nav-btn"
    ).forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.section === sectionId
        );
    });

    if (sectionId === "productsSection") {

        await loadProducts();
    }

    if (sectionId === "ordersSection") {

        await loadOrders();
    }

    if (sectionId === "adminSection") {

        await loadAdminProducts();
    }
}


/* ========================================
   7. Products - Fetch and Pagination
======================================== */

async function loadProducts(): Promise<void> {

    const requestId = ++productRequestId;

    const productList = getElement("productList");

    productList.innerHTML =
        '<p class="loading">Loading products...</p>';

    try {

        const params = new URLSearchParams({
            search: searchTerm,
            pageNumber: currentPage.toString(),
            pageSize: pageSize.toString()
        });

        const result = await apiFetch<PagedResult<Product>>(
            `/products?${params.toString()}`
        );

        if (requestId !== productRequestId) {

            return;
        }

        products = result.items;

        totalPages = Math.max(1, result.totalPages);

        if (currentPage > totalPages) {

            currentPage = totalPages;

            await loadProducts();

            return;
        }

        getElement("productCount").textContent =
            `${result.totalCount} products`;

        renderProducts();

        updatePagination();

    } catch (error) {

        if (requestId !== productRequestId) {
            return;
        }

        productList.innerHTML =
            '<p class="empty-state">Unable to load products.</p>';

        notify(errorMessage(error), "error");
    }
}


function renderProducts(): void {

    const container = getElement("productList");

    if (products.length === 0) {

        container.innerHTML =
            '<p class="empty-state">No products found.</p>';

        return;
    }

    container.innerHTML = products.map(product => {

        const available =
            product.isActive && product.stock > 0;

        return `
            <article class="product-card">

                <div class="product-icon">
                    📦
                </div>

                <h3>${escapeHtml(product.name)}</h3>

                <div class="product-price">
                    ${money(product.price)}
                </div>

                <p class="product-stock">
                    Stock: ${product.stock}
                </p>

                <span class="status-badge
                    ${available ? "active" : "inactive"}">

                    ${!product.isActive
                ? "Inactive"
                : available
                    ? "Available"
                    : "Out of Stock"}

                </span>

                <button
                    class="btn primary"
                    data-action="add-cart"
                    data-id="${product.id}"
                    ${available ? "" : "disabled"}>

                    Add to Cart

                </button>

            </article>
        `;

    }).join("");
}


function updatePagination(): void {

    getElement("pageInfo").textContent =
        `Page ${currentPage} of ${totalPages}`;

    getElement<HTMLButtonElement>(
        "prevPageBtn"
    ).disabled = currentPage <= 1;

    getElement<HTMLButtonElement>(
        "nextPageBtn"
    ).disabled = currentPage >= totalPages;
}


/* ========================================
   8. Search with Closure Debounce
======================================== */

function debounce<T extends unknown[]>(
    callback: (...args: T) => void,
    delay: number
): (...args: T) => void {

    let timer: number | undefined;

    return (...args: T): void => {

        window.clearTimeout(timer);

        timer = window.setTimeout(() => {

            callback(...args);

        }, delay);
    };
}


const debouncedSearch = debounce(
    (value: string): void => {

        if (!token) {
            return;
        }

        searchTerm = value.trim();

        currentPage = 1;

        void loadProducts();

    },
    400
);


/* ========================================
   9. Shopping Cart
======================================== */

function addToCart(productId: number): void {

    const product = products.find(
        item => item.id === productId
    );

    if (!product) {

        return;
    }

    if (!product.isActive || product.stock <= 0) {

        notify("Product is unavailable.", "warning");

        return;
    }

    const existing = cart.find(
        item => item.product.id === productId
    );

    if (existing) {

        if (existing.quantity >= product.stock) {

            notify("Insufficient stock.", "warning");

            return;
        }

        existing.product = product;

        existing.quantity++;

    } else {

        cart.push({
            product: product,
            quantity: 1
        });
    }

    renderCart();

    notify("Product added to cart.", "success");
}


function changeQuantity(
    productId: number,
    change: number
): void {

    const item = cart.find(
        item => item.product.id === productId
    );

    if (!item) {

        return;
    }

    const quantity = item.quantity + change;

    if (quantity <= 0) {

        removeFromCart(productId);

        return;
    }

    if (quantity > item.product.stock) {

        notify("Insufficient stock.", "warning");

        return;
    }

    item.quantity = quantity;

    renderCart();
}


function removeFromCart(productId: number): void {

    cart = cart.filter(
        item => item.product.id !== productId
    );

    renderCart();
}


function clearCart(): void {

    cart = [];

    renderCart();
}


function renderCart(): void {

    const container = getElement("cartItems");

    if (cart.length === 0) {

        container.innerHTML =
            "<p>Your cart is empty.</p>";

    } else {

        container.innerHTML = cart.map(item => `

            <div class="cart-item">

                <h4>
                    ${escapeHtml(item.product.name)}
                </h4>

                <p class="cart-item-price">
                    ${money(
            item.product.price * item.quantity
        )}
                </p>

                <div class="cart-item-controls">

                    <button
                        class="quantity-btn"
                        data-action="decrease"
                        data-id="${item.product.id}">
                        -
                    </button>

                    <span>${item.quantity}</span>

                    <button
                        class="quantity-btn"
                        data-action="increase"
                        data-id="${item.product.id}">
                        +
                    </button>

                    <button
                        class="remove-btn"
                        data-action="remove"
                        data-id="${item.product.id}">
                        Remove
                    </button>

                </div>

            </div>

        `).join("");
    }

    const totalQuantity = cart.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    const totalAmount = cart.reduce(
        (sum, item) =>
            sum + item.product.price * item.quantity,
        0
    );

    getElement("cartCount").textContent =
        totalQuantity.toString();

    getElement("cartTotal").textContent =
        money(totalAmount);

    updatePlaceOrderButton();
}


function updatePlaceOrderButton(): void {

    const customerId =
        getElement<HTMLSelectElement>(
            "customerSelect"
        ).value;

    getElement<HTMLButtonElement>(
        "placeOrderBtn"
    ).disabled =
        placingOrder ||
        cart.length === 0 ||
        customerId === "";
}


/* ========================================
   10. Load Customers
======================================== */

async function loadCustomers(): Promise<void> {

    try {

        const customers = await apiFetch<Customer[]>(
            "/customers"
        );

        const select = getElement<HTMLSelectElement>(
            "customerSelect"
        );

        select.innerHTML =
            '<option value="">Select a customer</option>';

        customers.forEach(customer => {

            const option = document.createElement("option");

            option.value = customer.id.toString();

            option.textContent =
                `${customer.name} - ${customer.city}`;

            select.appendChild(option);
        });

        updatePlaceOrderButton();

    } catch (error) {

        notify(errorMessage(error), "error");
    }
}


/* ========================================
   11. Place Order
======================================== */

async function placeOrder(): Promise<void> {

    if (placingOrder) {
        return;
    }

    const customerId = Number(
        getElement<HTMLSelectElement>(
            "customerSelect"
        ).value
    );

    if (customerId <= 0) {

        notify("Please select a customer.", "warning");

        return;
    }

    if (cart.length === 0) {

        notify("Your cart is empty.", "warning");

        return;
    }

    const order: CreateOrderRequest = {

        customerId: customerId,

        items: cart.map(item => ({

            productId: item.product.id,

            quantity: item.quantity

        }))
    };

    placingOrder = true;

    updatePlaceOrderButton();

    try {

        const result = await apiFetch<Order>(
            "/orders",
            {
                method: "POST",
                body: JSON.stringify(order)
            }
        );

        clearCart();

        notify(
            `Order #${result.id} placed successfully!`,
            "success"
        );

        await loadProducts();

    } catch (error) {

        notify(errorMessage(error), "error");

    } finally {

        placingOrder = false;

        updatePlaceOrderButton();
    }
}


/* ========================================
   12. Order History
======================================== */

async function loadOrders(): Promise<void> {

    const tbody = getElement("ordersTableBody");

    tbody.innerHTML = `
        <tr>
            <td colspan="6">Loading orders...</td>
        </tr>
    `;

    try {

        const orders = await apiFetch<Order[]>(
            "/orders"
        );

        if (orders.length === 0) {

            tbody.innerHTML = `
                <tr>
                    <td colspan="6">No orders found.</td>
                </tr>
            `;

            return;
        }

        tbody.innerHTML = orders.map(order => `

            <tr>

                <td>#${order.id}</td>

                <td>
                    ${escapeHtml(order.customerName)}
                </td>

                <td>
                    ${formatDate(order.orderDate)}
                </td>

                <td>

                    <span class="status-badge
                        ${escapeHtml(
            order.status.toLowerCase()
        )}">

                        ${escapeHtml(order.status)}

                    </span>

                </td>

                <td>
                    ${money(order.totalAmount)}
                </td>

                <td>

                    <div class="table-actions">

                        <button
                            class="btn primary small"
                            data-action="view-order"
                            data-id="${order.id}">

                            View

                        </button>

                        ${isAdmin() &&
                order.status === "Pending"
                ? `
                                <button
                                    class="btn danger small"
                                    data-action="cancel-order"
                                    data-id="${order.id}">

                                    Cancel

                                </button>
                            `
                : ""}

                    </div>

                </td>

            </tr>

        `).join("");

    } catch (error) {

        tbody.innerHTML = `
            <tr>
                <td colspan="6">Unable to load orders.</td>
            </tr>
        `;

        notify(errorMessage(error), "error");
    }
}


/* ========================================
   13. Order Details
======================================== */

async function viewOrder(orderId: number): Promise<void> {

    try {

        const order = await apiFetch<Order>(
            `/orders/${orderId}`
        );

        getElement("orderDetailsContent").innerHTML = `

            <p><strong>Order ID:</strong> #${order.id}</p>

            <p>
                <strong>Customer:</strong>
                ${escapeHtml(order.customerName)}
            </p>

            <p>
                <strong>Date:</strong>
                ${formatDate(order.orderDate)}
            </p>

            <p>
                <strong>Status:</strong>
                ${escapeHtml(order.status)}
            </p>

            <p>
                <strong>Total:</strong>
                ${money(order.totalAmount)}
            </p>

            <div class="table-wrapper">

                <table>

                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Quantity</th>
                            <th>Unit Price</th>
                            <th>Subtotal</th>
                        </tr>
                    </thead>

                    <tbody>

                        ${order.items.map(item => `

                            <tr>

                                <td>
                                    ${escapeHtml(
            item.productName
        )}
                                </td>

                                <td>${item.quantity}</td>

                                <td>
                                    ${money(item.unitPrice)}
                                </td>

                                <td>
                                    ${money(item.subTotal)}
                                </td>

                            </tr>

                        `).join("")}

                    </tbody>

                </table>

            </div>
        `;

        getElement<HTMLDialogElement>(
            "orderDetailsDialog"
        ).showModal();

    } catch (error) {

        notify(errorMessage(error), "error");
    }
}


/* ========================================
   14. Cancel Order
======================================== */

async function cancelOrder(orderId: number): Promise<void> {

    if (!isAdmin()) {

        return;
    }

    const confirmed = window.confirm(
        `Do you want to cancel order #${orderId}?`
    );

    if (!confirmed) {

        return;
    }

    try {

        await apiFetch<ApiMessage>(
            `/orders/${orderId}/cancel`,
            {
                method: "PUT"
            }
        );

        notify("Order cancelled successfully.", "success");

        await loadOrders();

    } catch (error) {

        notify(errorMessage(error), "error");
    }
}


/* ========================================
   15. Admin - Load Products
======================================== */

async function loadAdminProducts(): Promise<void> {

    if (!isAdmin()) {

        return;
    }

    const tbody = getElement("adminProductsBody");

    tbody.innerHTML = `
        <tr>
            <td colspan="6">Loading products...</td>
        </tr>
    `;

    try {

        const allProducts: Product[] = [];

        let page = 1;

        let pages = 1;

        do {

            const result =
                await apiFetch<PagedResult<Product>>(
                    `/products?pageNumber=${page}&pageSize=100`
                );

            allProducts.push(...result.items);

            pages = result.totalPages;

            page++;

        } while (page <= pages);

        adminProducts = allProducts;

        renderAdminProducts();

    } catch (error) {

        tbody.innerHTML = `
            <tr>
                <td colspan="6">
                    Unable to load products.
                </td>
            </tr>
        `;

        notify(errorMessage(error), "error");
    }
}


function renderAdminProducts(): void {

    const tbody = getElement("adminProductsBody");

    if (adminProducts.length === 0) {

        tbody.innerHTML = `
            <tr>
                <td colspan="6">No products found.</td>
            </tr>
        `;

        return;
    }

    tbody.innerHTML = adminProducts.map(product => `

        <tr>

            <td>${product.id}</td>

            <td>${escapeHtml(product.name)}</td>

            <td>${money(product.price)}</td>

            <td>${product.stock}</td>

            <td>

                <span class="status-badge
                    ${product.isActive
            ? "active"
            : "inactive"}">

                    ${product.isActive
            ? "Active"
            : "Inactive"}

                </span>

            </td>

            <td>

                <div class="table-actions">

                    <button
                        class="btn primary small"
                        data-action="edit-product"
                        data-id="${product.id}">

                        Edit

                    </button>

                    <button
                        class="btn danger small"
                        data-action="delete-product"
                        data-id="${product.id}"
                        ${product.isActive ? "" : "disabled"}>

                        Delete

                    </button>

                </div>

            </td>

        </tr>

    `).join("");
}


/* ========================================
   16. Add Product Form
======================================== */

function showAddProduct(): void {

    if (!isAdmin()) {
        return;
    }

    getElement<HTMLFormElement>(
        "productForm"
    ).reset();

    getElement<HTMLInputElement>(
        "productId"
    ).value = "";

    getElement<HTMLInputElement>(
        "productActive"
    ).checked = true;

    getElement("productFormTitle").textContent =
        "Add Product";

    getElement("productFormPanel").hidden = false;
}


/* ========================================
   17. Edit Product Form
======================================== */

function editProduct(productId: number): void {

    if (!isAdmin()) {
        return;
    }

    const product = adminProducts.find(
        item => item.id === productId
    );

    if (!product) {

        return;
    }

    getElement<HTMLInputElement>(
        "productId"
    ).value = product.id.toString();

    getElement<HTMLInputElement>(
        "productName"
    ).value = product.name;

    getElement<HTMLInputElement>(
        "productPrice"
    ).value = product.price.toString();

    getElement<HTMLInputElement>(
        "productStock"
    ).value = product.stock.toString();

    getElement<HTMLInputElement>(
        "productActive"
    ).checked = product.isActive;

    getElement("productFormTitle").textContent =
        "Edit Product";

    getElement("productFormPanel").hidden = false;

    getElement("productFormPanel").scrollIntoView({
        behavior: "smooth"
    });
}


/* ========================================
   18. Save Product - Create / Update
======================================== */

async function saveProduct(event: Event): Promise<void> {

    event.preventDefault();

    if (!isAdmin()) {

        return;
    }

    const id = getElement<HTMLInputElement>(
        "productId"
    ).value;

    const product: ProductRequest = {

        name: getElement<HTMLInputElement>(
            "productName"
        ).value.trim(),

        price: Number(
            getElement<HTMLInputElement>(
                "productPrice"
            ).value
        ),

        stock: Number(
            getElement<HTMLInputElement>(
                "productStock"
            ).value
        ),

        isActive: getElement<HTMLInputElement>(
            "productActive"
        ).checked
    };

    if (
        !product.name ||
        !Number.isFinite(product.price) ||
        product.price <= 0 ||
        !Number.isInteger(product.stock) ||
        product.stock < 0
    ) {

        notify("Invalid product details.", "error");

        return;
    }

    try {

        if (id) {

            await apiFetch<ApiMessage>(
                `/products/${id}`,
                {
                    method: "PUT",
                    body: JSON.stringify(product)
                }
            );

            notify(
                "Product updated successfully.",
                "success"
            );

        } else {

            await apiFetch<Product>(
                "/products",
                {
                    method: "POST",
                    body: JSON.stringify(product)
                }
            );

            notify(
                "Product created successfully.",
                "success"
            );
        }

        getElement("productFormPanel").hidden = true;

        await loadAdminProducts();

    } catch (error) {

        notify(errorMessage(error), "error");
    }
}


/* ========================================
   19. Delete Product
======================================== */

async function deleteProduct(
    productId: number
): Promise<void> {

    if (!isAdmin()) {

        return;
    }

    if (!window.confirm(
        "Do you want to deactivate this product?"
    )) {

        return;
    }

    try {

        await apiFetch<void>(
            `/products/${productId}`,
            {
                method: "DELETE"
            }
        );

        removeFromCart(productId);

        notify(
            "Product deactivated successfully.",
            "success"
        );

        await loadAdminProducts();

    } catch (error) {

        notify(errorMessage(error), "error");
    }
}


/* ========================================
   20. Sales Report
======================================== */

async function generateReport(
    event: Event
): Promise<void> {

    event.preventDefault();

    if (!isAdmin()) {

        return;
    }

    const from = getElement<HTMLInputElement>(
        "fromDate"
    ).value;

    const to = getElement<HTMLInputElement>(
        "toDate"
    ).value;

    if (!from || !to || from > to) {

        notify("Please select a valid date range.", "error");

        return;
    }

    try {

        const params = new URLSearchParams({
            from: from,
            to: to
        });

        const report = await apiFetch<SalesReport[]>(
            `/reports/sales?${params.toString()}`
        );

        renderReport(report);

        notify("Report generated successfully.", "success");

    } catch (error) {

        renderReport([]);

        notify(errorMessage(error), "error");
    }
}


function renderReport(report: SalesReport[]): void {

    const tbody = getElement("reportTableBody");

    if (report.length === 0) {

        tbody.innerHTML = `
            <tr>
                <td colspan="3">No sales data found.</td>
            </tr>
        `;

    } else {

        tbody.innerHTML = report.map(item => `

            <tr>

                <td>
                    ${escapeHtml(item.productName)}
                </td>

                <td>${item.totalQuantitySold}</td>

                <td>${money(item.totalRevenue)}</td>

            </tr>

        `).join("");
    }

    const totalQuantity = report.reduce(
        (sum, item) =>
            sum + item.totalQuantitySold,
        0
    );

    const totalRevenue = report.reduce(
        (sum, item) =>
            sum + item.totalRevenue,
        0
    );

    getElement("reportTotalQuantity").textContent =
        totalQuantity.toString();

    getElement("reportTotalRevenue").textContent =
        money(totalRevenue);
}


/* ========================================
   21. Event Delegation
======================================== */

function setupEventDelegation(): void {

    document.addEventListener("click", event => {

        if (!(event.target instanceof Element)) {

            return;
        }

        const button =
            event.target.closest<HTMLButtonElement>(
                "button[data-action]"
            );

        if (!button || button.disabled || !token) {

            return;
        }

        const action = button.dataset.action;

        const id = Number(button.dataset.id);

        if (!Number.isInteger(id) || id <= 0) {

            return;
        }

        switch (action) {

            case "add-cart":

                addToCart(id);

                break;

            case "increase":

                changeQuantity(id, 1);

                break;

            case "decrease":

                changeQuantity(id, -1);

                break;

            case "remove":

                removeFromCart(id);

                break;

            case "view-order":

                void viewOrder(id);

                break;

            case "cancel-order":

                void cancelOrder(id);

                break;

            case "edit-product":

                editProduct(id);

                break;

            case "delete-product":

                void deleteProduct(id);

                break;
        }
    });
}


/* ========================================
   22. Event Listeners
======================================== */

function setupEventListeners(): void {

    getElement("loginForm")
        .addEventListener("submit", login);

    getElement("registerForm")
        .addEventListener("submit", register);

    getElement("showRegisterBtn")
        .addEventListener("click", showRegister);

    getElement("showLoginBtn")
        .addEventListener("click", showLogin);

    getElement("logoutBtn")
        .addEventListener("click", logout);


    // Navigation

    getElement("navigation")
        .addEventListener("click", event => {

            if (!(event.target instanceof Element)) {

                return;
            }

            const button =
                event.target.closest<HTMLButtonElement>(
                    "button[data-section]"
                );

            const section = button?.dataset.section;

            if (section && token) {

                void showSection(section);
            }
        });


    // Search

    getElement<HTMLInputElement>(
        "searchInput"
    ).addEventListener("input", event => {

        const input = event.target as HTMLInputElement;

        debouncedSearch(input.value);
    });


    // Page Size

    getElement<HTMLSelectElement>(
        "pageSizeSelect"
    ).addEventListener("change", event => {

        const select = event.target as HTMLSelectElement;

        pageSize = Number(select.value);

        currentPage = 1;

        void loadProducts();
    });


    // Previous Page

    getElement("prevPageBtn")
        .addEventListener("click", () => {

            if (currentPage > 1) {

                currentPage--;

                void loadProducts();
            }
        });


    // Next Page

    getElement("nextPageBtn")
        .addEventListener("click", () => {

            if (currentPage < totalPages) {

                currentPage++;

                void loadProducts();
            }
        });


    // Cart

    getElement("clearCartBtn")
        .addEventListener("click", clearCart);

    getElement("customerSelect")
        .addEventListener(
            "change",
            updatePlaceOrderButton
        );

    getElement("placeOrderBtn")
        .addEventListener("click", placeOrder);


    // Orders

    getElement("refreshOrdersBtn")
        .addEventListener("click", loadOrders);

    getElement("closeOrderDetailsBtn")
        .addEventListener("click", () => {

            getElement<HTMLDialogElement>(
                "orderDetailsDialog"
            ).close();
        });


    // Admin Product Management

    getElement("addProductBtn")
        .addEventListener("click", showAddProduct);

    getElement("cancelProductBtn")
        .addEventListener("click", () => {

            getElement("productFormPanel").hidden = true;
        });

    getElement("productForm")
        .addEventListener("submit", saveProduct);


    // Sales Report

    getElement("reportForm")
        .addEventListener("submit", generateReport);


    setupEventDelegation();
}


/* ========================================
   23. Initialize Application
======================================== */

function localDateString(date: Date): string {

    const year = date.getFullYear();

    const month = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        date.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


async function initialize(): Promise<void> {

    setupEventListeners();

    const today = new Date();

    const firstDay = new Date(
        today.getFullYear(),
        today.getMonth(),
        1
    );

    getElement<HTMLInputElement>(
        "fromDate"
    ).value = localDateString(firstDay);

    getElement<HTMLInputElement>(
        "toDate"
    ).value = localDateString(today);

    if (token) {

        await showApplication();

    } else {

        showLogin();
    }
}


document.addEventListener(
    "DOMContentLoaded",
    () => {

        void initialize().catch(error => {

            notify(errorMessage(error), "error");
        });
    }
);