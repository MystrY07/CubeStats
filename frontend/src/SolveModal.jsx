import { useEffect, useRef, useState } from "react"
import { createSolve, updateSolve, deleteSolve } from "./api"
import "./SolveModal.css"

function SolveModal({ solve, onClose, onSaved }) {
    const dialog = useRef(null)

    const [time, setTime] = useState(solve?.time ?? "")
    const [penalty, setPenalty] = useState(solve?.penalty ?? "None")
    const [scramble, setScramble] = useState(solve?.scramble ?? "")
    const [notes, setNotes] = useState(solve?.notes ?? "")
    const [error, setError] = useState("")
    const [saving, setSaving] = useState(false)

    const isEditing = Boolean(solve) //determines which funcitnality the modal will provide

    useEffect(() => {
        const modal = dialog.current

        modal.showModal()

        return () => modal.close()
    }, [])

    async function handleSubmit(event) {
        event.preventDefault()

        if (saving) return

        if (!Number.isFinite(Number(time)) || Number(time) <= 0) {
            setError("Enter a valid solve time.")
            return
        }

        const solveData = {
            time: Number(time),
            penalty,
            scramble: scramble.trim() || null,
            notes: notes.trim() || null
        }

        try {
            setSaving(true)
            setError("")

            if (isEditing) {
                await updateSolve(solve.id, solveData)
            } else {
                await createSolve(solveData)
            }

            await onSaved()
            onClose()

        } catch {
            setError("Unable to save solve.")
            setSaving(false)
        }
    }

    async function handleDelete() {
        if (saving) return

        const confirmed = window.confirm(
            "Are you sure you want to delete this solve?"
        )

        if (!confirmed) return

        try {
            setSaving(true)
            setError("")

            await deleteSolve(solve.id)
            await onSaved()

            onClose()

        } catch {
            setError("Unable to delete solve.")
            setSaving(false)
        }
    }

    return (
        <dialog
            ref={dialog}
            className="solveModal"
            aria-labelledby="modalTitle"
            onCancel={(event) => {
                event.preventDefault()

                if (!saving) onClose()
            }}
        >
            <form onSubmit={handleSubmit}>

                <div className="modalHeader">
                    <h2 id="modalTitle">
                        {isEditing ? "Edit solve" : "Add solve"}
                    </h2>

                    <button
                        type="button"
                        className="closeButton"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="Close dialog"
                    >
                        ×
                    </button>
                </div>

                <div className="row g-3">

                    <div className="col-7">
                        <label htmlFor="time">
                            Time (seconds)
                        </label>

                        <input
                            id="time"
                            type="number"
                            min="0.01"
                            step="0.01"
                            placeholder="15.32"
                            value={time}
                            onChange={(e) => setTime(e.target.value)}
                            required
                        />
                    </div>

                    <div className="col-5">
                        <label htmlFor="penalty">
                            Penalty
                        </label>

                        <select
                            id="penalty"
                            value={penalty}
                            onChange={(e) => setPenalty(e.target.value)}
                        >
                            <option value="None">None</option>
                            <option value="+2">+2</option>
                            <option value="DNF">DNF</option>
                        </select>
                    </div>

                    <div className="col-12">
                        <label htmlFor="scramble">
                            Scramble
                        </label>

                        <input
                            id="scramble"
                            type="text"
                            placeholder="Optional"
                            maxLength={500}
                            value={scramble}
                            onChange={(e) => setScramble(e.target.value)}
                        />
                    </div>

                    <div className="col-12">
                        <label htmlFor="notes">
                            Notes
                        </label>

                        <textarea
                            id="notes"
                            rows="3"
                            placeholder="Optional"
                            maxLength={500}
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                        />
                    </div>

                </div>

                {error && (
                    <p className="errorMessage mt-3" role="alert">
                        {error}
                    </p>
                )}

                <div className="modalActions">

                    {isEditing && (
                        <button
                            type="button"
                            className="deleteButton"
                            onClick={handleDelete}
                            disabled={saving}
                        >
                            Delete
                        </button>
                    )}

                    <button
                        type="submit"
                        className="saveButton"
                        disabled={saving}
                    >
                        {saving
                            ? "Saving..."
                            : isEditing
                                ? "Save changes"
                                : "Add solve"
                        }
                    </button>

                </div>

            </form>
        </dialog>
    )
}

export default SolveModal