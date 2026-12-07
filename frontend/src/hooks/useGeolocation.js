import { useCallback, useEffect, useRef, useState } from "react";
import { getGeolocationErrorMessage } from "../utils/geo.js";

const OPTIONS = {
  enableHighAccuracy: true,
  timeout: 15000,
  maximumAge: 30000,
};

/**
 * Browser Geolocation API hook — shared across dashboard, map, and MediLink.
 */
export function useGeolocation({ autoRequest = false } = {}) {
  const [status, setStatus] = useState("idle");
  const [position, setPosition] = useState(null);
  const [error, setError] = useState(null);
  const watchIdRef = useRef(null);

  const clearWatch = useCallback(() => {
    if (watchIdRef.current != null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, []);

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setStatus("error");
      setError(getGeolocationErrorMessage({ message: "UNSUPPORTED" }));
      return;
    }

    setStatus("loading");
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosition({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          timestamp: pos.timestamp,
        });
        setStatus("success");
      },
      (err) => {
        setStatus("error");
        setError(getGeolocationErrorMessage(err));
      },
      OPTIONS
    );
  }, []);

  const startWatching = useCallback(() => {
    if (!navigator.geolocation) return;
    clearWatch();
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setPosition({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          timestamp: pos.timestamp,
        });
        setStatus("success");
      },
      () => {},
      OPTIONS
    );
  }, [clearWatch]);

  useEffect(() => {
    if (autoRequest) requestLocation();
    return clearWatch;
  }, [autoRequest, requestLocation, clearWatch]);

  return {
    status,
    position,
    error,
    requestLocation,
    startWatching,
    clearWatch,
    hasLocation: status === "success" && position != null,
  };
}
