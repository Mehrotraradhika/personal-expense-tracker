
// Getting elements from HTML

const form = document.getElementById("expenseForm");
const description = document.getElementById("description");
const amount = document.getElementById("amount");
const type = document.getElementById("type");
const category = document.getElementById("category");
const date = document.getElementById("date");
const monthFilter = document.getElementById("monthFilter");

const transactionList = document.getElementById("transactionList");
const categoryList = document.getElementById("categoryList");

// Loading saved transactions

let transactions = JSON.parse(
    localStorage.getItem("transactions") || "[]"
);

// Setting today's date

function getToday() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return year + "-" + month + "-" + day;
}

date.value = getToday();
monthFilter.value = getToday().slice(0, 7);

// Formatting amount in rupees

function formatMoney(value) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    }).format(value);
}

// Saving transactions in Local Storage

function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}

// Adding a new transaction

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const enteredDescription = description.value.trim();
    const enteredAmount = Number(amount.value);
    const enteredType = type.value;
    const enteredCategory = category.value;
    const enteredDate = date.value;

    if (
        enteredDescription === "" ||
        !Number.isFinite(enteredAmount) ||
        enteredAmount <= 0 ||
        enteredDate === ""
    ) {
        alert("Please enter valid details.");
        return;
    }

    const newTransaction = {
        id: Date.now().toString() + Math.random().toString(16).slice(2),
        description: enteredDescription,
        amount: enteredAmount,
        type: enteredType,
        category: enteredCategory,
        date: enteredDate
    };

    transactions.push(newTransaction);

    saveTransactions();

    form.reset();
    date.value = getToday();

    showDashboard();
});

// Updating dashboard

function showDashboard() {

    const selectedMonth = monthFilter.value;

    const monthlyTransactions = transactions.filter(function(item) {
        return item.date.startsWith(selectedMonth);
    });

    let totalIncome = 0;
    let totalExpense = 0;

    monthlyTransactions.forEach(function(item) {

        if (item.type === "income") {
            totalIncome += item.amount;
        } else {
            totalExpense += item.amount;
        }

    });

    const balance = totalIncome - totalExpense;

    document.getElementById("balance").textContent =
        formatMoney(balance);

    document.getElementById("income").textContent =
        formatMoney(totalIncome);

    document.getElementById("expense").textContent =
        formatMoney(totalExpense);

    showTransactions(monthlyTransactions);
    showCategories(monthlyTransactions);
}

// Displaying transaction history

function showTransactions(items) {

    transactionList.innerHTML = "";

    if (items.length === 0) {
        transactionList.innerHTML =
            '<p class="empty">No transactions added yet.</p>';
        return;
    }

    const sortedTransactions = [...items].sort(function(a, b) {
        return b.date.localeCompare(a.date) ||
            b.id.localeCompare(a.id);
    });

    sortedTransactions.forEach(function(item) {

        const row = document.createElement("div");
        row.className = "transaction";

        const details = document.createElement("div");

        const title = document.createElement("strong");
        title.textContent = item.description;

        const info = document.createElement("p");
        info.textContent = item.category + " | " + item.date;

        details.appendChild(title);
        details.appendChild(info);

        const right = document.createElement("div");
        right.className = "transaction-right";

        const price = document.createElement("span");

        if (item.type === "income") {
            price.className = "income-text";
            price.textContent = "+" + formatMoney(item.amount);
        } else {
            price.className = "expense-text";
            price.textContent = "-" + formatMoney(item.amount);
        }

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            deleteTransaction(item.id);
        });

        right.appendChild(price);
        right.appendChild(deleteButton);

        row.appendChild(details);
        row.appendChild(right);

        transactionList.appendChild(row);

    });
}

// Deleting a transaction

function deleteTransaction(id) {

    transactions = transactions.filter(function(item) {
        return item.id !== id;
    });

    saveTransactions();
    showDashboard();
}

// Showing expenses by category

function showCategories(items) {

    categoryList.innerHTML = "";

    const expenses = items.filter(function(item) {
        return item.type === "expense";
    });

    if (expenses.length === 0) {
        categoryList.innerHTML =
            '<p class="empty">No expenses added yet.</p>';
        return;
    }

    const categoryTotals = {};

    expenses.forEach(function(item) {

        if (categoryTotals[item.category]) {
            categoryTotals[item.category] += item.amount;
        } else {
            categoryTotals[item.category] = item.amount;
        }

    });

    const highestAmount = Math.max(
        ...Object.values(categoryTotals)
    );

    for (let name in categoryTotals) {

        const total = categoryTotals[name];

        const percentage = (total / highestAmount) * 100;

        const row = document.createElement("div");
        row.className = "category-row";

        const info = document.createElement("div");
        info.className = "category-info";

        const categoryName = document.createElement("span");
        categoryName.textContent = name;

        const categoryAmount = document.createElement("strong");
        categoryAmount.textContent = formatMoney(total);

        info.appendChild(categoryName);
        info.appendChild(categoryAmount);

        const bar = document.createElement("div");
        bar.className = "bar";

        const fill = document.createElement("div");
        fill.className = "bar-fill";
        fill.style.width = percentage + "%";

        bar.appendChild(fill);

        row.appendChild(info);
        row.appendChild(bar);

        categoryList.appendChild(row);

    }
}

// Changing month

monthFilter.addEventListener("change", function() {
    showDashboard();
});

// Displaying dashboard when website opens

showDashboard();
