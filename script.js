// ---- Safe helpers ----
const $ = (id) => document.getElementById(id);
const addInputListener = (id, fn) => {
  const el = $(id);
  if (el) el.addEventListener("input", fn);
};

let pensionChart; // global chart reference

// ---- Main calculator updater ----
function updateCalculator() {
  // Stop if calculator elements aren't present
  if (
    !(
      $("salary") &&
      $("years75") &&
      $("years05") &&
      $("years15") &&
      $("monthlyContribution") &&
      $("employerMatch") &&
      $("civilianYears") &&
      $("growthRate")
    )
  ) {
    return;
  }

  // --- INPUT VALUES ---
  const salary = parseFloat($("salary").value) || 0;
  const years75 = parseFloat($("years75").value) || 0;
  const years05 = parseFloat($("years05").value) || 0;
  const years15 = parseFloat($("years15").value) || 0;
  const monthlyContribution = parseFloat($("monthlyContribution").value) || 0;
  const employerMatch = parseFloat($("employerMatch").value) || 0;
  const civilianYears = parseFloat($("civilianYears").value) || 0;
  const growthRate = parseFloat($("growthRate").value) || 0;

  // --- UPDATE SLIDER LABELS ---
  $("salaryValue").textContent = salary.toLocaleString();
  $("years75Value").textContent = years75;
  $("years05Value").textContent = years05;
  $("years15Value").textContent = years15;
  $("monthlyContributionValue").textContent = monthlyContribution.toLocaleString();
  $("employerMatchValue").textContent = employerMatch;
  $("civilianYearsValue").textContent = civilianYears;
  $("growthRateValue").textContent = growthRate;

  // --- MILITARY PENSION FORMULAS ---
  const accrual75 = 1 / 60;
  const accrual05 = 1 / 70;
  const accrual15 = 1 / 47;

  const pension75 = salary * accrual75 * years75;
  const pension05 = salary * accrual05 * years05 * 1.05;
  const pension15 = salary * accrual15 * years15 * 0.95;

  // --- CIVILIAN PENSION ---
  const employeeAnnual = monthlyContribution * 12;
  const employerAnnual = employeeAnnual * (employerMatch / 100);
  const totalAnnualContribution = employeeAnnual + employerAnnual;

  const growthFactor = Math.pow(1 + growthRate / 100, civilianYears);
  const civilianPot = totalAnnualContribution * civilianYears * growthFactor;
  const civilianIncome = civilianPot * 0.04; // 4% drawdown

  // --- TOTALS ---
  const totalAnnual = pension75 + pension05 + pension15 + civilianIncome;
  const monthlyPension = totalAnnual / 12;

  // --- DISPLAY NUMBERS ---
  $("pension75").textContent = Math.round(pension75).toLocaleString();
  $("pension05").textContent = Math.round(pension05).toLocaleString();
  $("pension15").textContent = Math.round(pension15).toLocaleString();
  $("civilianPension").textContent = Math.round(civilianPot).toLocaleString();
  $("totalPension").textContent = Math.round(totalAnnual).toLocaleString();
  $("monthlyPension").textContent = Math.round(monthlyPension).toLocaleString();

  // --- SUMMARY BOX ---
  const summaryEl = $("summaryText");
  if (summaryEl) {
    const totalFormatted = Math.round(monthlyPension).toLocaleString();
    if (monthlyPension > 0) {
      summaryEl.textContent = `Based on your inputs, your estimated combined pension income could be about £${totalFormatted} per month.`;
    } else {
      summaryEl.textContent = "Adjust the sliders to see your pension estimate here.";
    }
  }

  // --- CHART UPDATE ---
  const ctx = $("pensionChart");
  if (ctx) {
    const data = [pension75, pension05, pension15, civilianIncome];
    const labels = ["AFPS 75", "AFPS 05", "AFPS 15", "Civilian"];

    if (pensionChart) {
      // Update existing chart
      pensionChart.data.datasets[0].data = data;
      pensionChart.update();
    } else {
      // Create chart for first time
      pensionChart = new Chart(ctx, {
        type: "doughnut",
        data: {
          labels: labels,
          datasets: [
            {
              data: data,
              backgroundColor: ["#00509e", "#0074cc", "#66a3ff", "#ffcc00"],
              borderWidth: 1,
            },
          ],
        },
        options: {
          plugins: {
            legend: {
              position: "bottom",
            },
            datalabels: {
              color: "#000",
              font: {
                weight: "bold",
              },
              formatter: (value, ctx) => {
                if (value < 1) return "";
                const total = ctx.chart.data.datasets[0].data.reduce((a, b) => a + b, 0);
                const percent = ((value / total) * 100).toFixed(1);
                return `£${Math.round(value).toLocaleString()} (${percent}%)`;
              },
            },
          },
        },
        plugins: [ChartDataLabels],
      });
    }
  }
} // closes updateCalculator()

// --- EVENT LISTENERS ---
[
  "salary",
  "years75",
  "years05",
  "years15",
  "monthlyContribution",
  "employerMatch",
  "civilianYears",
  "growthRate",
].forEach((id) => {
  addInputListener(id, updateCalculator);
});

// --- INITIAL RUN ---
document.addEventListener("DOMContentLoaded", updateCalculator);
