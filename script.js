let bills = JSON.parse(localStorage.getItem('waterBills')) || [];

const form = document.getElementById('billForm');
const preview = document.getElementById('billPreview');
const billsBody = document.getElementById('billsBody');

function calculateBill(prev, curr) {
  const consumption = Math.max(0, curr - prev);
  let amount = 0;

  // Tiered Pricing (per m³)
  if (consumption <= 10) amount = consumption * 25;
  else if (consumption <= 20) amount = (10*25) + (consumption-10)*35;
  else if (consumption <= 30) amount = (10*25) + (10*35) + (consumption-20)*50;
  else amount = (10*25) + (10*35) + (10*50) + (consumption-30)*70;

  return { consumption, amount: Math.round(amount) };
}

form.addEventListener('submit', (e) => {
  e.preventDefault();

  const customerName = document.getElementById('customerName').value;
  const meterNumber = document.getElementById('meterNumber').value;
  const prevReading = parseFloat(document.getElementById('prevReading').value);
  const currReading = parseFloat(document.getElementById('currReading').value);

  if (currReading < prevReading) {
    alert("Current reading cannot be less than previous reading!");
    return;
  }

  const { consumption, amount } = calculateBill(prevReading, currReading);
  const date = new Date().toLocaleDateString('en-IN');

  const bill = {
    id: Date.now(),
    date,
    customerName,
    meterNumber,
    prevReading,
    currReading,
    consumption,
    amount
  };

  bills.unshift(bill);
  localStorage.setItem('waterBills', JSON.stringify(bills));

  showPreview(bill);
  renderBills();
  form.reset();
});

function showPreview(bill) {
  preview.style.display = 'block';
  preview.innerHTML = `
    <h3>Bill Preview</h3>
    <p><strong>Date:</strong> ${bill.date}</p>
    <p><strong>Customer:</strong> ${bill.customerName}</p>
    <p><strong>Meter No:</strong> ${bill.meterNumber}</p>
    <p><strong>Consumption:</strong> ${bill.consumption} m³</p>
    <h2 style="color:#1e40af;">Total: ₹${bill.amount}</h2>
    <button onclick="printBill(${bill.id})">Print Bill</button>
  `;
}

function renderBills() {
  billsBody.innerHTML = '';
  
  bills.forEach(bill => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${bill.date}</td>
      <td>${bill.customerName}</td>
      <td>${bill.meterNumber}</td>
      <td>${bill.consumption} m³</td>
      <td><strong>₹${bill.amount}</strong></td>
      <td><button onclick="deleteBill(${bill.id})" style="background:#ef4444;color:white;padding:5px 10px;border:none;border-radius:5px;">Delete</button></td>
    `;
    billsBody.appendChild(row);
  });
}

function filterBills() {
  const search = document.getElementById('searchInput').value.toLowerCase();
  const rows = billsBody.getElementsByTagName('tr');
  
  Array.from(rows).forEach(row => {
    const text = row.textContent.toLowerCase();
    row.style.display = text.includes(search) ? '' : 'none';
  });
}

function deleteBill(id) {
  if (confirm("Delete this bill?")) {
    bills = bills.filter(b => b.id !== id);
    localStorage.setItem('waterBills', JSON.stringify(bills));
    renderBills();
  }
}

function printBill(id) {
  const bill = bills.find(b => b.id === id);
  if (!bill) return;

  const printWindow = window.open('', '_blank');
  printWindow.document.write(`
    <html>
      <head><title>Water Bill</title>
      <style>
        body { font-family: Arial; padding: 40px; }
        .bill { border: 3px solid #1e3a8a; padding: 30px; max-width: 600px; margin: auto; }
      </style>
      </head>
      <body>
        <div class="bill">
          <h1 style="text-align:center;color:#1e3a8a;">Water Supply Department</h1>
          <h2>Invoice</h2>
          <p><strong>Date:</strong> ${bill.date}</p>
          <p><strong>Customer:</strong> ${bill.customerName}</p>
          <p><strong>Meter Number:</strong> ${bill.meterNumber}</p>
          <hr>
          <p>Previous Reading: ${bill.prevReading} m³</p>
          <p>Current Reading: ${bill.currReading} m³</p>
          <p><strong>Consumption:</strong> ${bill.consumption} m³</p>
          <h2 style="color:#1e40af;">Total Amount: ₹${bill.amount}</h2>
          <p style="text-align:center;margin-top:50px;">Thank You for Paying on Time!</p>
        </div>
      </body>
    </html>
  `);
  printWindow.document.close();
  printWindow.print();
}

// Initial render
renderBills();