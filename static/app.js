let monthlyChart;
let voltageChart;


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

        document.getElementById("solar").textContent =
            data.solar;

        document.getElementById("battery").textContent =
            data.battery;

        document.getElementById("load").textContent =
            data.load;

        document.getElementById("voltage").textContent =
            data.voltage;


        // Energy section

        document.getElementById("energySolar").textContent =
            data.solar;

        document.getElementById("backup").textContent =
            data.backup_hours;

        document.getElementById("fuel").textContent =
            data.fuel;


        // Panel information

        document.getElementById("totalPanels").textContent =
            data.total_panels;

        document.getElementById("activePanels").textContent =
            `${data.active_panels} / ${data.total_panels}`;

        document.getElementById("panelEfficiency").textContent =
            `${data.panel_efficiency}%`;

        document.getElementById("housingPanels").textContent =
            `${data.active_panels} / ${data.total_panels}`;


        // Voltage

        document.getElementById("panelVoltage").textContent =
            `${data.voltage} V`;


        // Protection status

        const status =
            document.getElementById("protectionStatus");

        const protectionBox =
            document.getElementById("protectionBox");

        const panelStatus =
            document.getElementById("panelStatus");


        status.textContent =
            data.protection;

        panelStatus.textContent =
            data.protection;


        protectionBox.classList.remove(
            "warning",
            "danger"
        );


        if (data.protection === "AUTO CUT-OFF") {

            protectionBox.classList.add("danger");

            status.style.color = "#c52d2d";

            panelStatus.className =
                "status red";

        }

        else if (data.protection === "REGULATING") {

            protectionBox.classList.add("warning");

            status.style.color = "#d28713";

            panelStatus.className =
                "status orange";

        }

        else {

            status.style.color = "#16824b";

            panelStatus.className =
                "status green";

        }


        // Recommendations

        const recommendationBox =
            document.getElementById("recommendations");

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

    catch (error) {

        console.error(
            "Dashboard error:",
            error
        );

    }

}


// ---------------- RESET PROTECTION ----------------

document
    .getElementById("resetProtection")
    .addEventListener("click", async function () {

        const response =
            await fetch("/api/reset-protection");

        const data =
            await response.json();

        alert(data.message);

        updateDashboard();

    });


// ---------------- MONTHLY CHART ----------------

async function loadMonthlyChart() {

    try {

        const response =
            await fetch("/api/monthly");

        const data =
            await response.json();


        const ctx =
            document
                .getElementById("monthlyChart")
                .getContext("2d");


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

        const response =
            await fetch("/api/voltage");

        const data =
            await response.json();


        const ctx =
            document
                .getElementById("voltageChart")
                .getContext("2d");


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