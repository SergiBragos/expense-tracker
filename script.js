const balanceEl = document.getElementById("balance");
const incomeAmountEl = document.getElementById("income-amount");
const expenseAmountEl = document.getElementById("expense-amount");
const transactionListEl = document.getElementById("transaction-list");
const transactionFormEl = document.getElementById("transaction-form");
const descriptionEl = document.getElementById("description");
const categorySelector = document.getElementById("category");
const amountEl = document.getElementById("amount");

let transactions;
try {
  transactions = JSON.parse(localStorage.getItem("transactions")) || [];
} catch {
  transactions = [];
}

//Si es clica el boitó d'Add Transaction es crida la funció addTransaction
transactionFormEl.addEventListener("submit", addTransaction)

//***********
//FUNCIONS
//***********

function addTransaction(e){
  //quan apretes el botó de submit, el comportament del formulari és refrescar-se directament. Cridem una funció que ho evita.
  e.preventDefault();
  //crear una variable per a cada valor dins del form
  const description = descriptionEl.value.trim();
  const amount = parseFloat(amountEl.value);
  const category = categorySelector.value;
  //creem una transaction nova i hi afegim les dades
  transactions.push({
    id:Date.now(),
    description,
    category,
    amount
  })
  //guardem el diccionari de transactions al localStorage. Si s'hagués d'escalar l'app, es podria guardar a un servidor del núvol.
  localStorage.setItem("transactions",JSON.stringify(transactions));
  //cridar una funció per actualitzar la llista de transaccions a l'app i una altra per actualitzar el quadre de resum
  updateTransactionList();
  updateSummary();
  renderExpenseChart();
  //buidar el contingut del formulari
  transactionFormEl.reset();
}

function updateTransactionList(){
  //Buidar l'objecte HTML que representa totes les transaccions (no buida la llista emmagatzemada de transaccions, només la visualització)
  transactionListEl.innerHTML = ""
  //Ordenar la llista de transaccions de més recent a més antiga (ja conté la transacció que estem afegint, ja que s'ha adjuntat amb l'addEventListener)
  const sortedTransactions = [...transactions].reverse()
  //Per cada transacció de la llista es crea un element HTML per poder-los representar tots al contenidor de transaccions.
  sortedTransactions.forEach((transaction) => {
    const transactionEl = createHTMLtransaction(transaction);
    transactionListEl.appendChild(transactionEl);
  })
}

function createHTMLtransaction(transaction){
  //Creem l'element HTML que contindrà una transacció i li afegim la classe transaction
  const list = document.createElement("li");
  list.classList.add("transaction");
  //Si és positiu afegim classe income, si és negatiu afegim expense
  if(transaction.amount < 0){
    list.classList.add("expense");
  }else if(transaction.amount >= 0){
    list.classList.add("income");
  }
  //creem tots els subelements que ha de tenir la llista. Com que hi ha parts que s'han d'afegir com a paràmetres s'utilitza l'accent obert com a cometes... 
  list.innerHTML = `
  <span>${transaction.description}</span>
  <span class="mini-text">${transaction.category}</span>
  <span>${transaction.amount.toFixed(2)} €
    <button class="delete-btn" onclick="removeTransaction(${transaction.id})">x</button>
  </span>
  `;

  //Retornar l'element HTML creat
  return list;
}

function updateSummary(){
  let totalIncome = 0;
  let totalExpense = 0;
  transactions.forEach((transaction) => {
    if(transaction.amount < 0){
      totalExpense -= transaction.amount;
    }else if(transaction.amount >= 0){
      totalIncome += transaction.amount;
    }
    summary = totalIncome - totalExpense;
  })
  updateHTMLsummary(summary, totalIncome, totalExpense);
}

function updateHTMLsummary(sum, inc, exp){
  incomeAmountEl.textContent = `${inc.toFixed(2)}€`;
  expenseAmountEl.textContent = `${exp.toFixed(2)}€`;
  balanceEl.textContent =  `${sum.toFixed(2)}€`;
}

function removeTransaction(id){
  transactions = transactions.filter(transaction => transaction.id !== id);
  //Guardem la nova llista de transaccions a localStorage
  localStorage.setItem("transactions", JSON.stringify(transactions));
  //redibuixem els elements del summary a la UI
  updateTransactionList();
  updateSummary();
}

//Funcions per dibuixar un gràfic de com es reparteixen les despeses:

//Funció 1: crea un diccionari on les claus son category i els valors son amount.
function getExpensesByCategory() {
  const expenseData = {};

  transactions.forEach(t => {
    if (t.amount < 0) {
      const category = t.category;
      const amount = Math.abs(t.amount);
      const date = t.date;
      if (!expenseData[category]) {
        expenseData[category] = 0;
      }
      expenseData[category] += amount;
    }
  });
  return expenseData;
}

//Dibuixa un gràfic amb els valors del diccionari (crida la funció anterior a dins d'aquesta mateixa funció)
let expenseChart; //crear l'objecte gràfic
function renderExpenseChart() {
  const data = getExpensesByCategory();
  const labels = Object.keys(data);
  const values = Object.values(data);

  if (expenseChart) expenseChart.destroy(); // per refrescar-lo quan canviïn dades

  const ctx = document.getElementById("expenses-graph").getContext("2d");

  expenseChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels,
      datasets: [{
        data: values,
        backgroundColor: ["#ff6384", "#36a2eb", "#ffcd56", "#ff9d41ff", "#9966ff", "#acff40ff"]
      }]
    },
    options: {
      plugins: {
        tooltip: {
          callbacks: {
            label: function(context) {
              return context.raw + "€";
            }
          }
        },
        legend: {
          position: "bottom",
          labels: { color: "white" }
        }
      },
      scales: {
        x: {
          ticks: {
            color: "white"       // ← etiquetes eix X
          },
          grid: {
            color: "rgba(255, 255, 255, .2)" // ← línies horitzontals
          }
        },
        y: {
          ticks: {
            color: "white",
            callback: function(value) {
              return value + "€";
            }       // ← etiquetes eix Y
          },
          grid: {
            color: "rgba(255, 255, 255, .2)" // ← línies verticals
          }
        }
      }
    }
  });
}


updateTransactionList();
updateSummary();
renderExpenseChart();