import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Webcam from "react-webcam";
import jsQR from "jsqr";

const apiUrl = "https://backend.yeniesuq.com"; // Backend URL

const ScanOrder = () => {
  const [scanResult, setScanResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [cameraAvailable, setCameraAvailable] = useState(true);
  const [useFrontCamera, setUseFrontCamera] = useState(false); // Camera toggle state
  const webcamRef = useRef(null);

  const handleScan = (data) => {
    if (data) {
      setScanResult(data);
      setError(null);
      stopScanning();
    }
  };

  const handleError = (err) => {
    console.error(err);
    setError("Failed to scan the QR code. Please try again.");
  };

  const startScanning = () => {
    setScanning(true);
    setError(null);
  };

  const stopScanning = () => {
    setScanning(false);
  };

  const completeOrder = async () => {
    if (!scanResult) {
      setError("No valid QR code scanned! Please try again.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const orderId = scanResult.split("/").pop();
      const updateUrl = `${apiUrl}/api/payments/update-status/${orderId}`;

      const response = await axios.put(updateUrl, { payment_status: "Completed" });

      if (response.status === 200) {
        toast.success("Order successfully completed!");
        setScanResult(null);
      } else {
        toast.error(response.data.message || "Failed to complete the order. Please verify the QR code and try again.");
      }
    } catch (err) {
      console.error("Order Completion Error:", err);
      toast.error("Error completing the order. Please check your network connection or the scanned QR code.");
    } finally {
      setLoading(false);
    }
  };

  // Capture the video frame and process it for QR code scanning
  const scanForQRCode = () => {
    if (webcamRef.current) {
      const imageSrc = webcamRef.current.getScreenshot();
      if (imageSrc) {
        const img = new Image();
        img.src = imageSrc;
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");
          canvas.height = img.height;
          canvas.width = img.width;
          ctx.drawImage(img, 0, 0);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height);
          if (code) {
            handleScan(code.data);
          }
        };
      }
    }
  };

  // Toggle between front and back cameras
  const toggleCamera = () => {
    setUseFrontCamera((prev) => !prev);
  };

  useEffect(() => {
    const checkCameraAvailability = async () => {
      try {
        // Attempt to access the camera
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
  
        // If successful, we have camera access
        setCameraAvailable(true);
        stream.getTracks().forEach(track => track.stop()); // Stop the stream immediately after getting access
      } catch (error) {
        // Simply log the error for debugging, but do not update the state or display it to the user
        console.error("Camera Access Error:", error);
        setCameraAvailable(false); // Keep track of camera availability but don't show error message
      }
    };
  
    checkCameraAvailability();
  }, []);
  
  
  useEffect(() => {
    if (scanning) {
      const interval = setInterval(() => {
        scanForQRCode();
      }, 500); // Capture frames every 500ms for QR scanning

      return () => clearInterval(interval);
    }
  }, [scanning]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-6 py-12 mt-4">
      <h1 className="text-3xl font-extrabold text-green-700 mb-8 text-center">
        Scan QR Code to Complete Order
      </h1>

      <div className="w-full max-w-md bg-white p-6 rounded-lg shadow-lg">
        {cameraAvailable === false && (
          <div className="bg-red-100 border-l-4 border-red-600 p-4 mb-4 rounded-md">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        <div className="flex flex-col items-center mb-4">
          <Webcam
            ref={webcamRef}
            videoConstraints={{
              facingMode: useFrontCamera ? "user" : "environment",
            }}
            screenshotFormat="image/jpeg"
            width="100%"
            height="auto"
            onUserMediaError={handleError}
          />
        </div>

        {loading && <p className="text-center text-blue-600 font-medium">Processing order, please wait...</p>}

        {scanResult && !loading && (
          <div className="mt-4 bg-green-100 border-l-4 border-green-600 p-4 rounded-md">
            <p className="text-sm text-gray-700 break-words">
              <strong>Scanned URL:</strong> {scanResult}
            </p>
          </div>
        )}

        {error && !loading && !scanResult && (
          <div className="mt-4 bg-red-100 border-l-4 border-red-600 p-4 rounded-md">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        <button
          onClick={scanning ? stopScanning : startScanning}
          className="mt-6 w-full bg-blue-700 text-white font-semibold py-2 px-4 rounded-md shadow hover:bg-blue-800 transition duration-200"
        >
          {scanning ? "Stop Scanning" : "Start Scanning"}
        </button>

        <button
          onClick={toggleCamera}
          className="mt-4 w-full bg-gray-700 text-white font-semibold py-2 px-4 rounded-md shadow hover:bg-gray-800 transition duration-200"
        >
          {useFrontCamera ? "Switch to Back Camera" : "Switch to Front Camera"}
        </button>

        {scanResult && !loading && (
          <button
            onClick={completeOrder}
            className="mt-6 w-full bg-green-700 text-white font-semibold py-2 px-4 rounded-md shadow hover:bg-green-800 transition duration-200"
          >
            Complete Order
          </button>
        )}
      </div>

      <ToastContainer />
    </div>
  );
};

export default ScanOrder;
