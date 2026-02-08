let worshipDates = [];

function setDates() {
    const monthValue = document.getElementById("monthPicker").value;
    if (!monthValue) return alert("Please select a month.");

    const [year, month] = monthValue.split("-");
    const date = new Date(year, month - 1, 1);
    worshipDates = [];

    // Find Sundays
    while (date.getMonth() === month - 1) {
        if (date.getDay() === 0) {
            worshipDates.push(
                new Date(date).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric"
                })
            );
        }
        date.setDate(date.getDate() + 1);
    }

    // Update title
    document.getElementById("title").innerText =
        "SCHEDULE FOR THE MONTH OF " +
        new Date(year, month - 1)
            .toLocaleString("en-US", { month: "long" })
            .toUpperCase();

    // Apply to Worship (first 4 Sundays)
    document.querySelectorAll(".worship-sunday").forEach((cell, i) => {
        cell.innerText = worshipDates[i] || "";
    });

    // Apply to Sunday School (first 4 Sundays)
    document.querySelectorAll(".school-sunday").forEach((cell, i) => {
        cell.innerText = worshipDates[i] || "";
    });

    // Soaking Prayer
    document.querySelector(".date.second").innerText =
        worshipDates[1]
            ? `${worshipDates[1]} (2nd WEEK of the MONTH)`
            : "";
    document.querySelector(".date.last").innerText =
        worshipDates[worshipDates.length - 1]
            ? `${worshipDates[worshipDates.length - 1]} (LAST WEEK of the MONTH)`
            : "";

    // Check if 5th Sunday exists
    if (worshipDates.length === 5) {
        document.getElementById("fifthSundayBox").style.display = "flex";
    } else {
        document.getElementById("fifthSundayBox").style.display = "none";
        document.getElementById("addFifthSunday").checked = false;
        document.getElementById("school-fifth").style.display = "none";
        document.getElementById("worship-fifth").style.display = "none";
    }
}

function toggleFifthSunday() {
    const checked = document.getElementById("addFifthSunday").checked;
    if (checked && worshipDates[4]) {
        document.getElementById("school-fifth").style.display = "table-row";
        document.querySelector("#school-fifth .date.school-sunday").innerText = worshipDates[4];

        // Optional: show in Worship as well
        document.getElementById("worship-fifth").style.display = "table-row";
        document.querySelector("#worship-fifth .date.worship-sunday").innerText = worshipDates[4];
    } else {
        document.getElementById("school-fifth").style.display = "none";
        document.getElementById("worship-fifth").style.display = "none";
    }
}

function exportPNG() {
    html2canvas(document.getElementById("schedule"), {
        scale: 2,
        backgroundColor: "#ffffff"
    }).then(canvas => {
        const link = document.createElement("a");
        link.download = "church-schedule.png";
        link.href = canvas.toDataURL("image/png");
        link.click();
    });
}
