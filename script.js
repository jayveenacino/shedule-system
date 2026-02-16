let worshipDates = [];

function initTableRows() {
    const worshipBody = document.getElementById('worshipBody');
    const youthBody = document.getElementById('youthBody');
    const schoolBody = document.getElementById('schoolBody');

    for (let i = 0; i < 4; i++) {
        worshipBody.innerHTML += `
            <tr>
                <td class="date worship-sunday"></td>
                <td><input class="save-input" data-id="mod-${i}" placeholder="Insert Moderator"></td>
                <td>
                    <select class="save-select" data-id="preach-sel-${i}" onchange="handleDropdown(this)">
                        <option value="" disabled selected>Select Preacher</option>
                        <option>Pastor Boy</option>
                        <option>Pastora Ning</option>
                        <option value="ADD"> + Add Preacher</option>
                    </select>
                    <input type="text" class="custom-input save-input" data-id="preach-inp-${i}" placeholder="Enter Name" onblur="resetIfEmpty(this)">
                </td>
            </tr>`;
        
        youthBody.innerHTML += `
            <tr>
                <td><input class="save-input" data-id="youth-d-${i}" placeholder="TBA"></td>
                <td><input class="save-input" data-id="youth-s-${i}" placeholder="Insert Speaker"></td>
            </tr>`;

        schoolBody.innerHTML += `
            <tr>
                <td class="date school-sunday"></td>
                <td>
                    <select class="save-select" data-id="story-sel-${i}" onchange="handleDropdown(this)">
                        <option value="" disabled selected>Select Teacher</option>
                        <option>Erin Melody Aguirre</option>
                        <option>Biane Aguirre</option>
                        <option>Joy Tomada</option>
                        <option>Hazel Faith Fernandez</option>
                        <option>Rubilyn Carreon</option>
                        <option value="ADD"> + Add Teacher</option>
                    </select>
                    <input type="text" class="custom-input save-input" data-id="story-inp-${i}" placeholder="Enter Name" onblur="resetIfEmpty(this)">
                </td>
            </tr>`;
    }
}

function saveToLocal() {
    const data = {};
    document.querySelectorAll('.save-input').forEach(el => data[el.getAttribute('data-id')] = el.value);
    document.querySelectorAll('.save-select').forEach(el => data[el.getAttribute('data-id')] = el.value);
    data['monthVal'] = document.getElementById('monthPicker').value;
    data['isFifthChecked'] = document.getElementById('addFifthSunday').checked;
    localStorage.setItem('churchScheduleBackup', JSON.stringify(data));
}

function loadFromLocal() {
    const saved = JSON.parse(localStorage.getItem('churchScheduleBackup'));
    if (!saved) return;
    document.getElementById('monthPicker').value = saved['monthVal'] || "";
    if(saved['monthVal']) setDates();
    document.querySelectorAll('.save-input').forEach(el => {
        const val = saved[el.getAttribute('data-id')];
        if (val) {
            el.value = val;
            if(el.classList.contains('custom-input') && val !== "") {
                el.style.display = "block";
                el.previousElementSibling.style.display = "none";
            }
        }
    });
    document.querySelectorAll('.save-select').forEach(el => {
        if (saved[el.getAttribute('data-id')]) el.value = saved[el.getAttribute('data-id')];
    });
    if(saved['isFifthChecked']) {
        document.getElementById('addFifthSunday').checked = true;
        toggleFifthSunday();
    }
}

function setDates() {
    const monthValue = document.getElementById("monthPicker").value;
    if (!monthValue) return;
    const [year, month] = monthValue.split("-");
    const date = new Date(year, month - 1, 1);
    worshipDates = [];
    while (date.getMonth() === month - 1) {
        if (date.getDay() === 0) {
            worshipDates.push(new Date(date).toLocaleDateString("en-US", { month: "long", day: "numeric" }));
        }
        date.setDate(date.getDate() + 1);
    }
    document.getElementById("title").innerText = "SCHEDULE FOR THE MONTH OF " + new Date(year, month - 1).toLocaleString("en-US", { month: "long" }).toUpperCase();
    document.querySelectorAll(".worship-sunday").forEach((cell, i) => cell.innerText = worshipDates[i] || "");
    document.querySelectorAll(".school-sunday").forEach((cell, i) => cell.innerText = worshipDates[i] || "");
    document.querySelector(".date.second").innerText = worshipDates[1] ? `${worshipDates[1]} (2nd WEEK)` : "";
    document.querySelector(".date.last").innerText = worshipDates[worshipDates.length - 1] ? `${worshipDates[worshipDates.length - 1]} (LAST WEEK)` : "";
    const is5th = worshipDates.length === 5;
    document.getElementById("fifthSundayBox").style.display = is5th ? "flex" : "none";
    if(!is5th) {
        document.getElementById("addFifthSunday").checked = false;
        toggleFifthSunday();
    }
    saveToLocal();
}

function toggleFifthSunday() {
    const checked = document.getElementById("addFifthSunday").checked;
    const display = (checked && worshipDates[4]) ? "table-row" : "none";
    document.getElementById("school-fifth").style.display = display;
    document.getElementById("worship-fifth").style.display = display;
    if(checked) {
        document.querySelector("#school-fifth .date").innerText = worshipDates[4];
        document.querySelector("#worship-fifth .date").innerText = worshipDates[4];
    }
    saveToLocal();
}

function handleDropdown(selectElement) {
    if (selectElement.value === "ADD") {
        selectElement.style.display = "none";
        const input = selectElement.nextElementSibling;
        input.style.display = "block";
        input.focus();
    }
    saveToLocal();
}

function resetIfEmpty(inputElement) {
    if (inputElement.value.trim() === "") {
        inputElement.style.display = "none";
        const select = inputElement.previousElementSibling;
        select.style.display = "block";
        select.selectedIndex = 0;
    }
    saveToLocal();
}

function validateAndSetDates() {
    if (!document.getElementById('monthPicker').value) {
        Swal.fire({ icon: 'error', title: 'Oops...', text: 'Please pick a month first!' });
    } else {
        setDates();
        Swal.fire({ icon: 'success', title: 'Dates Set!', timer: 1000, showConfirmButton: false });
    }
}

function validateAndExport() {
    const isVisible = (el) => el.offsetParent !== null;
    let missing = false;
    const targets = document.querySelectorAll('input[placeholder="Insert Moderator"], .worship-sunday ~ td select, .school-sunday ~ td select');
    targets.forEach(el => {
        if (isVisible(el)) {
            if (el.tagName === "SELECT") {
                const custom = el.nextElementSibling;
                if ((el.value === "" && !isVisible(custom)) || (isVisible(custom) && custom.value.trim() === "")) missing = true;
            } else if (el.value.trim() === "") {
                missing = true;
            }
        }
    });
    if (!document.getElementById('monthPicker').value) {
        Swal.fire({ icon: 'warning', title: 'No Date Set', text: 'Pick a month and click Set Dates first.' });
    } else if (missing) {
        Swal.fire({ icon: 'error', title: 'Required Fields', text: 'Moderator, Preacher, and Story Teller cannot be empty.' });
    } else {
        exportPNG();
    }
}

function exportPNG() {
    Swal.fire({ title: 'Generating HD Image...', text: 'Please wait...', allowOutsideClick: false, didOpen: () => { Swal.showLoading(); }});
    html2canvas(document.getElementById("schedule"), { scale: 3, useCORS: true, backgroundColor: "#ffffff" }).then(canvas => {
        const link = document.createElement("a");
        link.download = `Schedule-${document.getElementById('monthPicker').value}.png`;
        link.href = canvas.toDataURL("image/png", 1.0);
        link.click();
        Swal.close();
    });
}

document.addEventListener('input', (e) => {
    if (e.target.tagName === 'INPUT' && e.target.type === 'text') {
        let words = e.target.value.split(' ');
        e.target.value = words.map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    }
    saveToLocal();
});

initTableRows();
loadFromLocal();