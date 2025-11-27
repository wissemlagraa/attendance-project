// ---------------------------
// UPDATE TABLE (Absences + Participation + Message)
// ---------------------------
function updateTable() {
  $("#attendanceTable tbody tr").each(function() {
    const presences = $(this).find(".presence");
    const participations = $(this).find(".participation");

    const absCount = presences.filter(":not(:checked)").length;
    const partCount = participations.filter(":checked").length;

    // Write numbers
    $(this).find("td:eq(14)").text(absCount);
    $(this).find("td:eq(15)").text(partCount);

    // Remove old colors
    $(this).removeClass("green yellow red");

    // Set row color + message
    let message = "";
    if (absCount < 3) {
      $(this).addClass("green");
      message = "Good attendance – Excellent participation";
    } else if (absCount < 5) {
      $(this).addClass("yellow");
      message = "Warning – attendance low – You need to participate more";
    } else {
      $(this).addClass("red");
      message = "Excluded – too many absences – You need to participate more";
    }

    $(this).find("td:eq(16)").text(message);
  });
}

// Trigger update when checking a box
$("#attendanceTable").on("change", ".presence, .participation", updateTable);

// Initial update
$(document).ready(updateTable);

// ---------------------------
// DELETE STUDENT
// ---------------------------
$("#attendanceTable").on("click", ".deleteBtn", function() {
  $(this).closest("tr").remove();
  updateTable();
});

// ---------------------------
// ADD STUDENT + VALIDATION
// ---------------------------
$("#studentForm").submit(function(e) {
  e.preventDefault();

  let id = $("#studentId").val().trim();
  let last = $("#lastName").val().trim();
  let first = $("#firstName").val().trim();
  let email = $("#email").val().trim();
  let valid = true;

  // Reset errors
  $("#idError, #lastNameError, #firstNameError, #emailError").text("");

  // Validation
  if (!/^[0-9]+$/.test(id)) { $("#idError").text("ID must be numeric"); valid=false; }
  if (!/^[A-Za-z]+$/.test(last)) { $("#lastNameError").text("Letters only"); valid=false; }
  if (!/^[A-Za-z]+$/.test(first)) { $("#firstNameError").text("Letters only"); valid=false; }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { $("#emailError").text("Invalid email"); valid=false; }

  if (!valid) return;

  // Create row
  let row = `<tr><td>${last}</td><td>${first}</td>`;
  for (let i = 0; i < 6; i++) {
    row += `<td><input type="checkbox" class="presence"></td>`;
    row += `<td><input type="checkbox" class="participation"></td>`;
  }
  row += "<td>0</td><td>0</td><td></td>";
  row += `<td><button class="deleteBtn">❌</button></td></tr>`;

  $("#attendanceTable tbody").append(row);

  $("#confirmation").text("Student added successfully!");
  $("#studentForm")[0].reset();
  updateTable();
});

// ---------------------------
// SEARCH STUDENT
// ---------------------------
$("#searchName").on("keyup", function() {
  const value = $(this).val().toLowerCase();
  $("#attendanceTable tbody tr").each(function() {
    const last = $(this).find("td:eq(0)").text().toLowerCase();
    const first = $(this).find("td:eq(1)").text().toLowerCase();
    $(this).toggle(last.includes(value) || first.includes(value));
  });
});

// ---------------------------
// SORT TABLE
// ---------------------------
function sortTable(compareFn, msg) {
  const rows = $("#attendanceTable tbody tr").get();
  rows.sort(compareFn);
  $("#attendanceTable tbody").empty().append(rows);
  $("#sortMessage").text(msg);
}

$("#sortAbs").click(function() {
  sortTable(
    (a, b) => parseInt($(a).find("td:eq(14)").text()) - parseInt($(b).find("td:eq(14)").text()),
    "Sorted by absences (ascending)"
  );
});

$("#sortPart").click(function() {
  sortTable(
    (a, b) => parseInt($(b).find("td:eq(15)").text()) - parseInt($(a).find("td:eq(15)").text()),
    "Sorted by participation (descending)"
  );
});

// ---------------------------
// HIGHLIGHT EXCELLENT STUDENTS
// ---------------------------
$("#highlightBtn").click(function() {
  $("#attendanceTable tbody tr").each(function() {
    const abs = parseInt($(this).find("td:eq(14)").text());
    if (abs < 3) {
      $(this).fadeOut(200).fadeIn(200).css("background-color", "#a5d6a7");
    }
  });
});

// Reset colors
$("#resetBtn").click(function() {
  $("#attendanceTable tbody tr").css("background-color", "");
  updateTable();
});

// ---------------------------
// HOVER + CLICK ALERT
// ---------------------------
$("#attendanceTable tbody").on("mouseenter", "tr", function() {
  $(this).css("background-color", "#e1bee7");
}).on("mouseleave", "tr", function() {
  updateTable();
});

$("#attendanceTable tbody").on("click", "tr", function(e) {
  if (!$(e.target).is("input")) {
    const name = $(this).find("td:eq(0)").text() + " " + $(this).find("td:eq(1)").text();
    const abs = $(this).find("td:eq(14)").text();
    const part = $(this).find("td:eq(15)").text();
    const msg = $(this).find("td:eq(16)").text();
    alert(`Student: ${name}\nAbsences: ${abs}\nParticipation: ${part}\nMessage: ${msg}`);
  }
});

// ---------------------------
// REPORT + CHART
// ---------------------------
$("#showReport").click(function() {
  const rows = $("#attendanceTable tbody tr");
  let totalStudents = rows.length;
  let totalPres = 0;
  let totalPart = 0;

  rows.each(function() {
    totalPres += $(this).find(".presence:checked").length;
    totalPart += $(this).find(".participation:checked").length;
  });

  $("#report").html(`
    <h3>Report Summary</h3>
    <p><strong>Total Students:</strong> ${totalStudents}</p>
    <p><strong>Total Presences:</strong> ${totalPres}</p>
    <p><strong>Total Participation:</strong> ${totalPart}</p>
  `);

  const ctx = $("#reportChart");
  if (window.reportChartInstance) window.reportChartInstance.destroy();

  window.reportChartInstance = new Chart(ctx, {
    type: "bar",
    data: {
      labels: ["Students", "Presences", "Participations"],
      datasets: [{
        label: "Report Data",
        data: [totalStudents, totalPres, totalPart],
        backgroundColor: ["#3b1b9a", "#8e24aa", "#d81b60"]
      }]
    },
    options: {
      responsive: true,
      scales: { y: { beginAtZero: true } }
    }
  });
});

// ---------------------------
// SMOOTH SCROLL NAVBAR
// ---------------------------
$(".navbar a").click(function(e) {
  e.preventDefault();
  const target = $(this).attr("href");
  if ($(target).length) {
    $("html, body").animate({ scrollTop: $(target).offset().top - 50 }, 500);
  }
});
