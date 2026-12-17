
// ========================================
// SPENDWISE - PERSONAL EXPENSE TRACKER
// ========================================


// 1. GET HTML ELEMENTS

const form = document.getElementById("expense-form");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const dateInput = document.getElementById("transaction-date");
const categoryInput = document.getElementById("category");
const typeInput = document.getElementById("type");

const balanceDisplay = document.getElementById("balance");
const incomeDisplay = document.getElementById("income");
const expenseDisplay = document.getElementById("expenses");

const transactionList = document.getElementById("transaction-list");

const currencySelect = document.getElementById("currency");

const searchInput = document.getElementById("search-input");
const typeFilter = document.getElementById("type-filter");
const categoryFilter = document.getElementById("category-filter");

const submitButton = document.getElementById("submit-button");


// 2. CURRENCY SYMBOLS

const currencySymbols = {
    MUR: "Rs",
    INR: "₹",
    USD: "$",
    EUR: "€",
    GBP: "£",
    AUD: "A$",
    CAD: "C$",
    ZAR: "R",
    AED: "د.إ",
    SGD: "S$"
};


// 3. LOAD SAVED TRANSACTIONS

let transactions = [];

try {
    const savedTransactions = JSON.parse(
        localStorage.getItem("spendwiseTransactions")
    );

    if (Array.isArray(savedTransactions)) {
        transactions = savedTransactions.filter(function(item) {
            return (
                item &&
                Number.isFinite(Number(item.amount)) &&
                Number(item.amount) > 0 &&
                typeof item.description === "string" &&
                typeof item.id === "number"
            );
        });
    }

} catch (error) {
    console.log("Could not load saved transactions.");
}


// 4. LOAD SAVED CURRENCY

const savedCurrency = localStorage.getItem("spendwiseCurrency");

if (savedCurrency && currencySymbols[savedCurrency]) {
    currencySelect.value = savedCurrency;
}


// 5. SET TODAY'S DATE

function getTodayDate() {

    const today = new Date();

    const year = today.getFullYear();

    const month = String(today.getMonth() + 1).padStart(2, "0");

    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

dateInput.value = getTodayDate();


// 6. SAVE TRANSACTIONS

function saveTransactions() {

    localStorage.setItem(
        "spendwiseTransactions",
        JSON.stringify(transactions)
    );

}


// 7. FORMAT CURRENCY

function formatMoney(amount) {

    const currency = currencySelect.value;

    const symbol = currencySymbols[currency];

    return `${symbol} ${Number(amount).toFixed(2)}`;

}


// 8. ADD NEW TRANSACTION

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const description = descriptionInput.value.trim();

    const amount = Number(amountInput.value);

    const date = dateInput.value;

    const category = categoryInput.value;

    const type = typeInput.value;

    if (
        !description ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        !date ||
        !category ||
        !["Income", "Expense"].includes(type)
    ) {

        alert("Please enter valid transaction details.");

        return;
    }

    const transaction = {

        id: Date.now() + Math.random(),

        description: description,

        amount: amount,

        date: date,

        category: category,

        type: type

    };

    transactions.push(transaction);

    saveTransactions();

    updateDashboard();

    form.reset();

    dateInput.value = getTodayDate();

});


// 9. UPDATE DASHBOARD

function updateDashboard() {

    let income = 0;

    let expenses = 0;

    transactions.forEach(function(transaction) {

        if (transaction.type === "Income") {

            income += Number(transaction.amount);

        } else {

            expenses += Number(transaction.amount);

        }

    });

    const balance = income - expenses;

    balanceDisplay.textContent = formatMoney(balance);

    incomeDisplay.textContent = formatMoney(income);

    expenseDisplay.textContent = formatMoney(expenses);

    displayTransactions();

    updateSpendingChart();
    updateBudget();

}


// 10. DISPLAY TRANSACTIONS

// MONTHLY BUDGET FEATURE

let monthlyBudget = Number(
    localStorage.getItem("spendWiseMonthlyBudget")
) || 0;

function updateBudget() {
    const budgetInput = document.getElementById("monthly-budget-input");
    const spentDisplay = document.getElementById("budget-spent");
    const remainingDisplay = document.getElementById("budget-remaining");
    const progressBar = document.getElementById("budget-progress-bar");
    const budgetMessage = document.getElementById("budget-message");

    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();

    const monthlyExpenses = transactions
        .filter(function(transaction) {
            const date = new Date(transaction.date + "T00:00:00");

            return transaction.type === "Expense" &&
                date.getMonth() === currentMonth &&
                date.getFullYear() === currentYear;
        })
        .reduce(function(total, transaction) {
            return total + Number(transaction.amount);
        }, 0);

    if (budgetInput) {
        budgetInput.value = monthlyBudget || "";
    }

    spentDisplay.textContent = formatMoney(monthlyExpenses);

    if (monthlyBudget <= 0) {
        remainingDisplay.textContent = formatMoney(0);
        progressBar.style.width = "0%";
        budgetMessage.textContent = "Set a budget to start tracking your spending.";
        return;
    }

    const remaining = monthlyBudget - monthlyExpenses;
    const percentage = (monthlyExpenses / monthlyBudget) * 100;

    remainingDisplay.textContent = formatMoney(remaining);
    progressBar.style.width = Math.min(percentage, 100) + "%";

    if (percentage >= 100) {
        budgetMessage.textContent = "Warning! You have reached or exceeded your budget.";
        progressBar.style.background = "#e53935";
    } else if (percentage >= 80) {
        budgetMessage.textContent = "Careful! You have used " + percentage.toFixed(1) + "% of your budget.";
        progressBar.style.background = "#f59e0b";
    } else {
        budgetMessage.textContent = percentage.toFixed(1) + "% of your monthly budget used.";
        progressBar.style.background = "#22a765";
    }
}

document.getElementById("save-budget-btn").addEventListener("click", function() {
    const amount = Number(document.getElementById("monthly-budget-input").value);

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid budget amount.");
        return;
    }

    monthlyBudget = amount;

    localStorage.setItem("spendWiseMonthlyBudget", monthlyBudget);

    updateBudget();
});

function displayTransactions() {

    transactionList.innerHTML = "";

    const searchText = searchInput.value.toLowerCase().trim();

    const selectedType = typeFilter.value;

    const selectedCategory = categoryFilter.value;

    const filteredTransactions = transactions.filter(function(transaction) {

        const matchesSearch =
            transaction.description.toLowerCase().includes(searchText);

        const matchesType =
            selectedType === "All" ||
            transaction.type === selectedType;

        const matchesCategory =
            selectedCategory === "All" ||
            transaction.category === selectedCategory;

        return matchesSearch && matchesType && matchesCategory;

    });

    if (filteredTransactions.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.className = "empty";

        emptyMessage.textContent = transactions.length === 0
            ? "No transactions yet."
            : "No matching transactions found.";

        transactionList.appendChild(emptyMessage);

        return;
    }

    filteredTransactions
        .slice()
        .sort(function(a, b) {
            return new Date(b.date || 0) - new Date(a.date || 0);
        })
        .forEach(function(transaction) {

            const item = document.createElement("div");

            item.className = "transaction-item";

            // Transaction information

            const details = document.createElement("div");

            const name = document.createElement("strong");

            name.textContent = transaction.description;

            const category = document.createElement("p");

            category.textContent = transaction.category;

            const date = document.createElement("p");

            date.textContent = transaction.date || "Date not available";

            details.appendChild(name);

            details.appendChild(category);

            details.appendChild(date);


            // Amount and buttons

            const actions = document.createElement("div");

            actions.className = "transaction-actions";

            const amount = document.createElement("strong");

            const sign = transaction.type === "Income" ? "+" : "-";

            amount.textContent = sign + formatMoney(transaction.amount);


            // Edit button

            const editButton = document.createElement("button");

            editButton.className = "edit-btn";

            editButton.textContent = "Edit";

            editButton.dataset.id = transaction.id;


            // Delete button

            const deleteButton = document.createElement("button");

            deleteButton.className = "delete-btn";

            deleteButton.textContent = "Delete";

            deleteButton.dataset.id = transaction.id;


            actions.appendChild(amount);

            actions.appendChild(editButton);

            actions.appendChild(deleteButton);

            item.appendChild(details);

            item.appendChild(actions);

            transactionList.appendChild(item);

        });

}


// 11. EDIT AND DELETE TRANSACTIONS

transactionList.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button) return;

    const id = Number(button.dataset.id);

    const transaction = transactions.find(function(item) {

        return item.id === id;

    });

    if (!transaction) return;


    // DELETE TRANSACTION

    if (button.classList.contains("delete-btn")) {

        const confirmDelete = confirm(
            "Are you sure you want to delete this transaction?"
        );

        if (!confirmDelete) return;

        transactions = transactions.filter(function(item) {

            return item.id !== id;

        });

        saveTransactions();

        updateDashboard();

    }


    // EDIT TRANSACTION

    if (button.classList.contains("edit-btn")) {

        const newDescription = prompt(
            "Enter description:",
            transaction.description
        );

        if (newDescription === null) return;

        const newAmount = prompt(
            "Enter amount:",
            transaction.amount
        );

        if (newAmount === null) return;

        const newCategory = prompt(
            "Enter category (Food, Shopping, Transport, Education, Entertainment, Bills, Health, Other):",
            transaction.category
        );

        if (newCategory === null) return;

        const newType = prompt(
            "Enter type (Income or Expense):",
            transaction.type
        );

        if (newType === null) return;

        const newDate = prompt(
            "Enter date (YYYY-MM-DD):",
            transaction.date || getTodayDate()
        );

        if (newDate === null) return;

        const validCategories = [
            "Food",
            "Shopping",
            "Transport",
            "Education",
            "Entertainment",
            "Bills",
            "Health",
            "Other"
        ];

        const amount = Number(newAmount);

        
const dateParts = newDate.split("-").map(Number);
const [year, month, day] = dateParts;
const dateObject = new Date(year, month - 1, day);

const dateIsValid =
    /^\d{4}-\d{2}-\d{2}$/.test(newDate) &&
    dateObject.getFullYear() === year &&
    dateObject.getMonth() === month - 1 &&
    dateObject.getDate() === day;


        if (
            !newDescription.trim() ||
            !Number.isFinite(amount) ||
            amount <= 0 ||
            !validCategories.includes(newCategory) ||
            !["Income", "Expense"].includes(newType) ||
            !dateIsValid
        ) {

            alert("Invalid details. Please try again.");

            return;
        }

        transaction.description = newDescription.trim();

        transaction.amount = amount;

        transaction.category = newCategory;

        transaction.type = newType;

        transaction.date = newDate;

        saveTransactions();

        updateDashboard();

    }

});


// 12. SEARCH AND FILTERS

searchInput.addEventListener("input", displayTransactions);

typeFilter.addEventListener("change", displayTransactions);

categoryFilter.addEventListener("change", displayTransactions);


// 13. CURRENCY SELECTION

currencySelect.addEventListener("change", function() {

    localStorage.setItem(
        "spendwiseCurrency",
        currencySelect.value
    );

    updateDashboard();

});


// 14. MONTHLY SPENDING CHART

let spendingChart = null;

function updateSpendingChart() {

    const chartCanvas = document.getElementById("spending-chart");

    if (!chartCanvas || typeof Chart === "undefined") {

        return;

    }

    const now = new Date();

    const monthlyExpenses = transactions.filter(function(transaction) {

        if (
            transaction.type !== "Expense" ||
            !transaction.date
        ) {

            return false;

        }

        const date = new Date(transaction.date + "T00:00:00");

        return (
            date.getMonth() === now.getMonth() &&
            date.getFullYear() === now.getFullYear()
        );

    });

    const categories = {};

    monthlyExpenses.forEach(function(transaction) {

        categories[transaction.category] =
            (categories[transaction.category] || 0) +
            Number(transaction.amount);

    });

    const labels = Object.keys(categories);

    const values = Object.values(categories);

    if (spendingChart) {

        spendingChart.destroy();

    }

    spendingChart = new Chart(chartCanvas, {

        type: "doughnut",

        data: {

            labels: labels.length ? labels : ["No expenses yet"],

            datasets: [{

                data: labels.length ? values : [1],

                backgroundColor: [
                    "#1d7654",
                    "#55b98b",
                    "#f2b45b",
                    "#7197d5",
                    "#a88bd5",
                    "#e18a8a",
                    "#6c9ca6",
                    "#9aab76"
                ],

                borderWidth: 0

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: true,

            plugins: {

                legend: {

                    position: "bottom"

                },

                tooltip: {

                    callbacks: {

                        label: function(context) {

                            if (!labels.length) {
                                return "No expenses yet";
                            }

                            return context.label + ": " +
                                formatMoney(context.raw);

                        }

                    }

                }

            }

        }

    });

}


// 15. START APPLICATION

updateDashboard();

const exportButton = document.getElementById("export-btn");

exportButton.addEventListener("click", function () {
    if (transactions.length === 0) {
        alert("There are no transactions to export.");
        return;
    }

    const headers = ["Description", "Amount", "Category", "Type", "Date"];

    const rows = transactions.map(function (transaction) {
        return [
            transaction.description,
            transaction.amount,
            transaction.category,
            transaction.type,
            transaction.date
        ];
    });

    const csvContent = [headers, ...rows]
        .map(function (row) {
            return row.map(function (value) {
                return `"${String(value ?? "").replace(/"/g, '""')}"`;
            }).join(",");
        })
        .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "spendwise-transactions.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
});
