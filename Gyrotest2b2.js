
(function () {
    try {
        var ID = "gyro-ball";
        var STATUS = "gyro-status";
        var MINI = "gyro-mini";

        // Toggle off if already running
        if (document.getElementById(ID)) {
            window.removeEventListener("deviceorientation", window.gyroMove);
            window.removeEventListener("resize", window.gyroResize);

            if (window.gyroScreenResize &&
                screen.orientation?.removeEventListener) {
                screen.orientation.removeEventListener(
                    "change", window.gyroScreenResize
                );
            }

            document.getElementById(ID).remove();

            var oldStatus = document.getElementById(STATUS);
            if (oldStatus) oldStatus.remove();
            var oldMINI = document.getElementById(MINI);
            if (oldMINI) oldMINI.remove();

            delete window.gyroMove;
            delete window.gyroResize;
            delete window.gyroScreenResize;
            delete window.gyroRequestPermission;

            alert("Gyroscope controller removed.");
            return;
        }

        // Diagnostic panel
        var panel = document.createElement("div");
        panel.id = STATUS;

        Object.assign(panel.style, {
            position: "fixed",
            top: "10px",
            left: "10px",
            padding: "10px",
            background: "black",
            color: "white",
            fontSize: "13px",
            fontFamily: "monospace",
            border: "2px solid gray",
            borderRadius: "4px",
            zIndex: "2147483646",
            pointerEvents: "auto",
            maxWidth: "90%",
            maxHeight: "45vh",
            overflow: "auto"
        });

        var heading = document.createElement("div");
        heading.textContent = "GYROSCOPE INITIALIZING";

        var output = document.createElement("div");

        function log(message) {
            var line = document.createElement("div");
            line.textContent = message;
            output.appendChild(line);
        }

        var permissionButton = document.createElement("button");
        permissionButton.textContent = "ENABLE GYROSCOPE";

        var minimizeButton = document.createElement("button");
        minimizeButton.textContent = "-";
        minimizeButton.id = MINI;

        Object.assign(permissionButton.style, {
            padding: "10px",
            margin: "8px 0",
            background: "white",
            color: "black",
            border: "0",
            fontWeight: "bold"
        });

        Object.assign(minimizeButton.style, {
            position: "fixed",
            top: "0px",
            left: "0px",
            padding: "4px",
            margin: "4px 4px",
            zIndex: "2147483647",
            background: "white",
            color: "black",
            border: "2px solid gray",
            borderRadius: "6px",
            fontWeight: "normal",
            pointerEvents: "auto",
            maxWidth: "90%",
            maxHeight: "50%",
            overflow: "auto"
        });

        document.documentElement.appendChild(minimizeButton);
        panel.appendChild(heading);
        panel.appendChild(permissionButton);
        panel.appendChild(output);

        document.documentElement.appendChild(panel);

        // Create ball
        var ball = document.createElement("div");
        ball.id = ID;

        Object.assign(ball.style, {
            position: "fixed",
            width: "50px",
            height: "50px",
            background: "black",
            border: "2px solid white",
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
        var sensitivity = 0.2;
        var received = false;

        function draw() {
            x = Math.max(radius,
                Math.min(window.innerWidth - radius, x));

            y = Math.max(radius,
                Math.min(window.innerHeight - radius, y));

            ball.style.left = x + "px";
            ball.style.top = y + "px";
            ball.style.transform = "translate(-50%, -50%)";
        }

        window.gyroResize = function () {
            x = window.innerWidth / 2;
            y = window.innerHeight / 2;
            draw();
            log("Viewport resized / recentered");
        };

        function getOrientation() {
            if (screen.orientation &&
                typeof screen.orientation.angle === "number") {
                return screen.orientation.angle;
            }

            if (typeof window.orientation === "number") {
                return (window.orientation + 360) % 360;
            }

            return 0;
        }

        // Gyroscope movement
        window.gyroMove = function (event) {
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

            x += gx * sensitivity;
            y += gy * sensitivity;

            draw();

            if (!received) {
                received = true;
                log("SUCCESS: Sensor data received!");
            }
        };

        window.gyroScreenResize = window.gyroResize;

        window.addEventListener(
            "deviceorientation", window.gyroMove, false
        );

        window.addEventListener(
            "resize", window.gyroResize, false
        );

        if (screen.orientation?.addEventListener) {
            screen.orientation.addEventListener(
                "change", window.gyroScreenResize
            );
        }

        draw();

        log("Initialization complete");
        log("Waiting for permission...");

        // Permission request must happen on button tap
        window.gyroRequestPermission = async function () {
            permissionButton.disabled = true;

            try {
                if (typeof DeviceOrientationEvent === "undefined") {
                    log("ERROR: Orientation API unavailable");
                    permissionButton.disabled = false;
                    return;
                }

                if (typeof DeviceOrientationEvent.requestPermission ===
                    "function") {

                    log("Requesting iOS sensor permission...");

                    var permission =
                        await DeviceOrientationEvent.requestPermission();

                    log("Permission result: " + permission);

                    if (permission !== "granted") {
                        log("Permission denied.");
                        permissionButton.disabled = false;
                        return;
                    }
                } else {
                    log("No explicit permission API detected.");
                    log("Checking whether sensor events are available.");
                }

                permissionButton.textContent = "PERMISSION CHECKED";
                log("Move your iPhone to test sensor data.");

            } catch (error) {
                log("PERMISSION ERROR: " + error.message);
                permissionButton.disabled = false;
            }
        };

        permissionButton.addEventListener(
            "click", window.gyroRequestPermission
        );
        var i = 0;
        minimizeButton.addEventListener(
            "click", () => {
  if (panel.isConnected) {
    panel.remove();
    minimizeButton.textContent = "+";
  } else {
    document.body.appendChild(panel);
    minimizeButton.textContent = "-";
  }
});

        log("Tap ENABLE GYROSCOPE to continue, if on phone.");

    } catch (error) {
        alert("GYROSCOPE ERROR: " + error.message);
    }
})();
