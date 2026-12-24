
(function () {
    try {
        var ID = "gyro-ball";
        var STATUS = "gyro-status";

        // Toggle off if already running
        if (document.getElementById(ID)) {
            window.removeEventListener("deviceorientation", window.gyroMove);
            window.removeEventListener("resize", window.gyroResize);
            document.getElementById(ID).remove();
            var oldStatus = document.getElementById(STATUS);
            if (oldStatus) oldStatus.remove();
            alert("Gyroscope controller removed.");
            return;
        }

        // Create diagnostic panel
        var panel = document.createElement("div");
        panel.id = STATUS;

        var log = function (message) {
            panel.innerHTML += "<br>" + message;
        };

        Object.assign(panel.style, {
            position: "fixed",
            top: "10px",
            left: "10px",
            padding: "10px",
            background: "black",
            color: "lime",
            fontSize: "13px",
            fontFamily: "monospace",
            zIndex: "2147483647",
            pointerEvents: "none"
        });

        panel.innerHTML = "GYROSCOPE INITIALIZING";
        document.documentElement.appendChild(panel);

        // Create circle
        var ball = document.createElement("div");
        ball.id = ID;

        Object.assign(ball.style, {
            position: "fixed",
            width: "70px",
            height: "70px",
            background: "red",
            border: "4px solid white",
            borderRadius: "50%",
            boxSizing: "border-box",
            zIndex: "2147483647",
            pointerEvents: "none"
        });

        document.documentElement.appendChild(ball);
        log("Circle created");

        // Position variables
        var x = window.innerWidth / 2;
        var y = window.innerHeight / 2;
        var radius = 35;
        var sensitivity = 0.15;
        var received = false;

        // Draw circle
        function draw() {
            x = Math.max(radius, Math.min(window.innerWidth - radius, x));
            y = Math.max(radius, Math.min(window.innerHeight - radius, y));

            ball.style.left = x + "px";
            ball.style.top = y + "px";
            ball.style.transform = "translate(-50%, -50%)";
        }

        // Center on resize
        window.gyroResize = function () {
            x = window.innerWidth / 2;
            y = window.innerHeight / 2;
            draw();
            log("Viewport resized / recentered");
        };

        // Orientation handling
        function getOrientation() {
            if (screen.orientation && typeof screen.orientation.angle === "number") {
                return screen.orientation.angle;
            }

            if (typeof window.orientation === "number") {
                return (window.orientation + 360) % 360;
            }

            return 0;
        }

        // Gyroscope movement
        window.gyroMove = function (event) {
            try {
                if (event.gamma === null || event.beta === null) return;

                var gx = event.gamma;
                var gy = event.beta;
                var angle = getOrientation();

                if (angle === 90) {
                    gx = event.beta;
                    gy = -event.gamma;
                } else if (angle === 180) {
                    gx = -event.gamma;
                    gy = -event.beta;
                } else if (angle === 270) {
                    gx = -event.beta;
                    gy = event.gamma;
                }

                // Move circle
                x += gx * sensitivity;
                y += gy * sensitivity;

                draw();

                if (!received) {
                    received = true;
                    log("Gyroscope data received!");
                }
            } catch (error) {
                log("SENSOR ERROR: " + error.message);
            }
        };

        // Register listeners
        window.addEventListener("deviceorientation", window.gyroMove, false);
        window.addEventListener("resize", window.gyroResize, false);

        if (screen.orientation && screen.orientation.addEventListener) {
            screen.orientation.addEventListener("change", window.gyroResize);
        }

        // Initial positioning
        draw();

        log("Initialization complete");
        log("Waiting for sensor data...");

        // iOS permission handling
        if (typeof DeviceOrientationEvent !== "undefined" &&
            typeof DeviceOrientationEvent.requestPermission === "function") {

            log("iOS sensor permission required");

            // Note: Permission must be requested from a user interaction.
            // The bookmarklet loader should call the permission function.

            window.gyroRequestPermission = function () {
                DeviceOrientationEvent.requestPermission()
                    .then(function (permission) {
                        log("Permission: " + permission);

                        if (permission !== "granted") {
                            log("Sensor permission denied");
                        }
                    })
                    .catch(function (error) {
                        log("Permission error: " + error.message);
                    });
            };
        }

        alert("Gyroscope controller initialized!");

    } catch (error) {
        alert("GYROSCOPE ERROR: " + error.message);
    }
})();
