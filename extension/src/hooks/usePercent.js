import { useEffect, useState, useRef } from "react";

function usePercent(maxSeconds = 30, callback) {
  const [percent, setPercent] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const callbackRef = useRef(callback)

  useEffect(() => {
    callbackRef.current = callback
  }, [callback])

  useEffect(() => {
    const interval = setInterval(() => {
      setSeconds(prev => {
        if (prev >= maxSeconds) {
          setPercent(0)
          if (callbackRef.current) callbackRef.current()
          return 0
        }
        setPercent((prev + 1) / maxSeconds * 100)
        return prev + 1
      })
    }, 1000);

    return () => clearInterval(interval);
  }, [maxSeconds])

  return {
    percent,
    seconds,
  }
}

export default usePercent