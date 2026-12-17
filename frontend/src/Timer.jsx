import { useEffect, useRef, useState } from "react"
import { generateScramble } from "./scramble"
import { createSolve } from "./api"

function Timer({ onSolveSaved }) {
    const [time, setTime] = useState(0)
    const [status, setStatus] = useState("idle")
    const [scramble, setScramble] = useState(generateScramble)
    const [saveError, setSaveError] = useState(false)

    const startTime = useRef(0)
    const animation = useRef(null)
    const holdTimeout = useRef(null)
    const timerButton = useRef(null)

    useEffect(() => {
        let phase = "idle"
        let activeInput = null
        let disposed = false

        const button = timerButton.current

        function changeStatus(value) {
            phase = value
            setStatus(value)
        }

        function updateTimer() {
            const elapsed = performance.now() - startTime.current

            setTime(elapsed / 1000)

            animation.current = requestAnimationFrame(updateTimer)
        }

        function prepareTimer(input) {
            if (phase === "running") {
                stopTimer()
                return
            }

            if (phase !== "idle" || saveError) return

            activeInput = input
            changeStatus("holding")

            holdTimeout.current = setTimeout(() => {
                changeStatus("ready")
            }, 300)
        }

        function releaseTimer(input) {
            if (input !== activeInput) return

            clearTimeout(holdTimeout.current)
            activeInput = null

            if (phase === "ready") {
                startTime.current = performance.now()
                setTime(0)
                changeStatus("running")
                animation.current = requestAnimationFrame(updateTimer)
            } else if (phase === "holding") {
                changeStatus("idle")
            }
        }

        async function stopTimer() {
            cancelAnimationFrame(animation.current)

            const elapsed = performance.now() - startTime.current
            const finalTime = Math.max(
                0.01,
                Math.floor(elapsed / 10) / 100
            )

            setTime(finalTime)
            changeStatus("saving")

            try {
                await createSolve({
                    time: finalTime,
                    penalty: "None",
                    scramble: scramble
                })

                if (disposed) return

                changeStatus("idle")
                setScramble(generateScramble())
                onSolveSaved()
            } catch {
                if (disposed) return

                changeStatus("idle")
                setSaveError(true)
            }
        }

        function cancelTimer() {
            if (phase === "saving" || phase === "idle") return

            clearTimeout(holdTimeout.current)
            cancelAnimationFrame(animation.current)

            activeInput = null
            setTime(0)
            changeStatus("idle")
        }

        function handleKeyDown(event) {
            if (document.querySelector("dialog[open]")) return
            if (event.key === "Escape") {
                cancelTimer()
                return
            }

            if (event.code !== "Space") return

            if (
                event.target.closest("input, textarea, select, [contenteditable]") ||
                (event.target.closest("button") && event.target !== button)
            ) return

            event.preventDefault()

            if (event.repeat) return

            prepareTimer("keyboard")
        }

        function handleKeyUp(event) {
            if (document.querySelector("dialog[open]")) return
            if (event.code === "Space") {
                releaseTimer("keyboard")
            }
        }

        function handlePointerDown(event) {
            if (!event.isPrimary || event.button !== 0) return

            button.setPointerCapture(event.pointerId)
            prepareTimer("pointer")
        }

        function handlePointerUp() {
            releaseTimer("pointer")
        }

        function cancelHold() {
            if (phase === "holding" || phase === "ready") {
                cancelTimer()
            }
        }

        window.addEventListener("keydown", handleKeyDown)
        window.addEventListener("keyup", handleKeyUp)
        window.addEventListener("blur", cancelHold)

        button.addEventListener("pointerdown", handlePointerDown)
        button.addEventListener("pointerup", handlePointerUp)
        button.addEventListener("pointercancel", cancelHold)

        return () => {
            disposed = true

            window.removeEventListener("keydown", handleKeyDown)
            window.removeEventListener("keyup", handleKeyUp)
            window.removeEventListener("blur", cancelHold)

            button.removeEventListener("pointerdown", handlePointerDown)
            button.removeEventListener("pointerup", handlePointerUp)
            button.removeEventListener("pointercancel", cancelHold)

            clearTimeout(holdTimeout.current)
            cancelAnimationFrame(animation.current)
        }
    }, [scramble, onSolveSaved, saveError])

    const hints = {
        idle: "Hold space or touch the timer to begin",
        holding: "Hold...",
        ready: "Release to start",
        running: "Press space or tap to stop",
        saving: "Saving solve..."
    }

    return (
        <section className="timerSection">

            <p className="scramble">
                {scramble}
            </p>

            <button
                ref={timerButton}
                type="button"
                className={`timerDisplay ${status}`}
                aria-label="Speedcubing timer"
            >
                {time.toFixed(2)}
            </button>

            <p className="timerHint" aria-live="polite">
                {hints[status]}
            </p>

            {saveError && (
                <div className="errorMessage">
                    <p>
                        Could not confirm save. Check your solve history
                        before entering this time manually.
                    </p>

                    <button
                        type="button"
                        className="dismissError"
                        onClick={() => setSaveError(false)}
                    >
                        Dismiss
                    </button>
                </div>
            )}

        </section>
    )
}

export default Timer