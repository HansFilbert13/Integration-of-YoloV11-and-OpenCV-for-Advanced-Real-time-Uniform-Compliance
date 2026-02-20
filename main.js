/*jshint esversion:6*/

$(function () {
    const { InferenceEngine, CVImage } = inferencejs;
    const inferEngine = new InferenceEngine();
    const video = $("video")[0];
    let workerId;

    // Start Webcam Button
    $("#start-webcam").on("click", function () {
        navigator.mediaDevices
            .getUserMedia({
                audio: false,
                video: { facingMode: "environment" }
            })
            .then(function (stream) {
                console.log("Webcam stream started successfully:", stream); // Debug: Verify webcam feed
                video.srcObject = stream;
                video.onloadeddata = function () {
                    video.play();
                    $("video").show(); // Show video element
                    $("button#start-webcam").hide(); // Hide start button
                    $("body").removeClass("loading");
                    resizeCanvas();
                    detectFrame();
                };
            })
            .catch(function (err) {
                console.error("Error accessing the webcam:", err); // Debug: Log webcam errors
                alert("Webcam access is required to use this feature.");
            });
    });

    // Load Model
    const loadModelPromise = inferEngine
        .startWorker("school-uniform-policy", "5", "rf_cR92vq21nCV0fKMt3Smt7cN1gLg2")
        .then(function (id) {
            workerId = id;
            console.log("Model loaded successfully. Worker ID:", workerId); // Debug: Confirm model loaded
        })
        .catch(function (error) {
            console.error("Failed to load the model:", error); // Debug: Log model loading errors
            alert("Model loading failed. Check your API key, model name, and version.");
        });

    let canvas, ctx;

    // Resize Canvas
    const resizeCanvas = function () {
        $("canvas").remove();
        canvas = $("<canvas/>");
        ctx = canvas[0].getContext("2d");
        const dimensions = videoDimensions(video);
        canvas[0].width = video.videoWidth;
        canvas[0].height = video.videoHeight;
        canvas.css({
            width: dimensions.width,
            height: dimensions.height,
            left: ($(window).width() - dimensions.width) / 2,
            top: ($(window).height() - dimensions.height) / 2
        });
        $("body").append(canvas);
    };

    // Calculate Video Dimensions
    const videoDimensions = function (video) {
        const videoRatio = video.videoWidth / video.videoHeight;
        let width = video.offsetWidth,
            height = video.offsetHeight;
        const elementRatio = width / height;
        if (elementRatio > videoRatio) {
            width = height * videoRatio;
        } else {
            height = width / videoRatio;
        }
        return { width, height };
    };

    // Render Predictions
    const renderPredictions = function (predictions) {
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        const classesList = $("#classes-list");
        classesList.empty(); // Clear previous predictions

        if (predictions.length === 0) {
            console.log("No predictions detected."); // Debug: Log when no predictions
        }

        predictions.forEach(function (prediction) {
            console.log("Prediction:", prediction); // Debug: Log each prediction

            // Draw bounding box
            ctx.strokeStyle = prediction.color || "#00FF00"; // Default color: green
            ctx.lineWidth = 4;
            ctx.strokeRect(
                prediction.bbox.x - prediction.bbox.width / 2,
                prediction.bbox.y - prediction.bbox.height / 2,
                prediction.bbox.width,
                prediction.bbox.height
            );

            // Append class name and confidence score
            classesList.append(`
                <li>
                    ${prediction.class}
                    <span style="color: #00FF00; font-weight: bold;">
                        (${(prediction.confidence * 100).toFixed(1)}%)
                    </span>
                </li>
            `);
        });
    };

    // Detect Frame
    const detectFrame = function () {
        if (!workerId) {
            console.warn("Worker ID is not set. Waiting..."); // Debug: Log when workerId is missing
            return requestAnimationFrame(detectFrame);
        }

        const image = new CVImage(video);
        inferEngine
            .infer(workerId, image)
            .then(function (predictions) {
                console.log("Predictions received:", predictions); // Debug: Log all predictions
                renderPredictions(predictions);
                requestAnimationFrame(detectFrame);
            })
            .catch(function (e) {
                console.error("Error during inference:", e); // Debug: Log inference errors
                requestAnimationFrame(detectFrame);
            });
    };

    // Adjust Canvas on Window Resize
    $(window).resize(function () {
        resizeCanvas();
    });
});
