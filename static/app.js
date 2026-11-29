let monthlyChart;
let voltageChart;

function setText(id, value) {
    const el = document.getElementById(id);
    if (el) {
        el.textContent = value;
    }
}


// ---------------- SIDEBAR NAVIGATION ----------------

document.querySelectorAll(".menu-item").forEach(item => {

    item.addEventListener("click", function () {

        const sectionId =
            this.getAttribute("data-section");

        const section =
            document.getElementById(sectionId);

        if (section) {

            section.scrollIntoView({
                behavior: "smooth"
            });

        }

        document
            .querySelectorAll(".menu-item")
            .forEach(menu => {
                menu.classList.remove("active");
            });

        this.classList.add("active");

    });

});


// ---------------- DASHBOARD ----------------

async function updateDashboard() {

    try {

        const response =
            await fetch("/api/dashboard");

        const data =
            await response.json();


        // Main values

        setText("solar", data.solar);
        setText("battery", data.battery);
        setText("load", data.load);
        setText("voltage", data.voltage);


        // Energy section

        setText("energySolar", data.solar);
        setText("backup", data.backup_hours);
        setText("fuel", data.fuel);


        // Panel information

        setText("totalPanels", data.total_panels);
        setText("activePanels", `${data.active_panels} / ${data.total_panels}`);
        setText("panelEfficiency", `${data.panel_efficiency}%`);
        setText("housingPanels", `${data.active_panels} / ${data.total_panels}`);


        // Voltage

        setText("panelVoltage", `${data.voltage} V`);


        // Protection status

        const status =
            document.getElementById("protectionStatus");

        const protectionBox =
            document.getElementById("protectionBox");

        const panelStatus =
            document.getElementById("panelStatus");


        if (status) {
            status.textContent = data.protection;
        }

        if (panelStatus) {
            panelStatus.textContent = data.protection;
        }


        if (protectionBox) {
            protectionBox.classList.remove(
                "warning",
                "danger"
            );
        }


        if (data.protection === "AUTO CUT-OFF") {

            if (protectionBox) protectionBox.classList.add("danger");
            if (status) status.style.color = "#c52d2d";
            if (panelStatus) panelStatus.className = "status red";

        }

        else if (data.protection === "REGULATING") {

            if (protectionBox) protectionBox.classList.add("warning");
            if (status) status.style.color = "#d28713";
            if (panelStatus) panelStatus.className = "status orange";

        }

        else {

            if (status) status.style.color = "#16824b";
            if (panelStatus) panelStatus.className = "status green";

        }


        // Recommendations

        const recommendationBox =
            document.getElementById("recommendations");

        if (recommendationBox && Array.isArray(data.recommendations)) {

            recommendationBox.innerHTML = "";

            data.recommendations.forEach(message => {

                const div =
                    document.createElement("div");

                div.className =
                    "recommendation";

                div.textContent =
                    message;

                recommendationBox.appendChild(div);

            });

        }

    }

    catch (error) {

        console.error(
            "Dashboard error:",
            error
        );

    }

}


// ---------------- RESET PROTECTION ----------------

const resetProtectionBtn =
    document.getElementById("resetProtection");

if (resetProtectionBtn) {

    resetProtectionBtn.addEventListener("click", async function () {

        const response =
            await fetch("/api/reset-protection");

        const data =
            await response.json();

        alert(data.message);

        updateDashboard();

    });

}


// ---------------- MONTHLY CHART ----------------

async function loadMonthlyChart() {

    try {

        const canvas =
            document.getElementById("monthlyChart");

        if (!canvas) return;

        const response =
            await fetch("/api/monthly");

        const data =
            await response.json();


        const ctx =
            canvas.getContext("2d");


        monthlyChart =
            new Chart(ctx, {

                type: "bar",

                data: {

                    labels: data.months,

                    datasets: [

                        {

                            label:
                                "Solar Production (kWh)",

                            data:
                                data.production,

                            borderWidth: 1

                        }

                    ]

                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    scales: {

                        y: {

                            beginAtZero: true

                        }

                    }

                }

            });

    }

    catch (error) {

        console.error(
            "Monthly chart error:",
            error
        );

    }

}


// ---------------- VOLTAGE CHART ----------------

async function loadVoltageChart() {

    try {

        const canvas =
            document.getElementById("voltageChart");

        if (!canvas) return;

        const response =
            await fetch("/api/voltage");

        const data =
            await response.json();


        const ctx =
            canvas.getContext("2d");


        voltageChart =
            new Chart(ctx, {

                type: "line",

                data: {

                    labels: data.time,

                    datasets: [

                        {

                            label:
                                "System Voltage (V)",

                            data:
                                data.voltage,

                            fill: true,

                            tension: 0.35,

                            borderWidth: 3

                        },

                        {

                            label:
                                "Safety Limit (245 V)",

                            data:
                                data.time.map(
                                    () => 245
                                ),

                            borderDash:
                                [8, 6],

                            fill: false,

                            borderWidth: 2

                        }

                    ]

                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    scales: {

                        y: {

                            min: 210,

                            max: 255

                        }

                    }

                }

            });

    }

    catch (error) {

        console.error(
            "Voltage chart error:",
            error
        );

    }

}


// ---------------- START ----------------

updateDashboard();

loadMonthlyChart();

loadVoltageChart();


// Update dashboard every 5 seconds

setInterval(
    updateDashboard,
    5000
);